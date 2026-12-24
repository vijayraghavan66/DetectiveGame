/* Window manager: drag, resize, focus, z-order, minimise, maximise, close. */
(function (LS) {
  'use strict';

  const { h } = LS;
  const wins = new Map();
  const listeners = new Set();
  let z = 10;
  let cascade = 0;
  let focused = null;

  const layer = () => document.getElementById('windows');
  const isCompact = () => window.matchMedia('(max-width: 720px)').matches;
  const emit = () => listeners.forEach((fn) => fn());
  const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));

  function place(win) {
    const area = layer().getBoundingClientRect();
    win.x = clamp(win.x, 80 - win.w, area.width - 80);
    win.y = clamp(win.y, 0, area.height - 36);
    win.el.style.width = `${win.w}px`;
    win.el.style.height = `${win.h}px`;
    win.el.style.transform = `translate3d(${Math.round(win.x)}px, ${Math.round(win.y)}px, 0)`;
  }

  /** Shared pointer-drag loop, throttled to one layout write per frame. */
  function track(event, onMove) {
    const handle = event.currentTarget;
    const startX = event.clientX;
    const startY = event.clientY;
    let frame = 0;
    let dx = 0;
    let dy = 0;
    handle.setPointerCapture(event.pointerId);
    document.body.classList.add('dragging');

    const move = (e) => {
      dx = e.clientX - startX;
      dy = e.clientY - startY;
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; onMove(dx, dy); });
    };
    const end = () => {
      if (frame) { cancelAnimationFrame(frame); frame = 0; onMove(dx, dy); }
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      document.body.classList.remove('dragging');
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  function control(name, label, onClick) {
    return h('button', { class: `win-btn win-btn-${name}`, type: 'button', 'aria-label': label, title: label, html: LS.icon(name, 14), onClick });
  }

  /**
   * Open (or re-focus) a window.
   * options: {id, app, title, width, height, build(body, win)}
   */
  function open(options) {
    const existing = wins.get(options.id);
    if (existing) {
      restore(existing.id);
      return existing;
    }

    const area = layer().getBoundingClientRect();
    const w = Math.min(options.width || 640, area.width - 16);
    const hgt = Math.min(options.height || 460, area.height - 16);
    const step = (cascade++ % 6) * 28;
    const win = {
      id: options.id,
      app: options.app,
      title: options.title,
      w,
      h: hgt,
      x: Math.max(8, (area.width - w) / 2 - 70 + step),
      y: Math.max(8, (area.height - hgt) / 2 - 60 + step),
      minimized: false,
      maximized: false,
      cleanup: []
    };

    win.titleEl = h('span', { class: 'win-title' }, options.title);
    win.body = h('div', { class: 'win-body' });
    const bar = h('header', { class: 'win-bar' },
      LS.tile(options.app, options.glyph),
      win.titleEl,
      h('div', { class: 'win-controls' },
        control('min', 'Minimise', () => minimize(win.id)),
        control('max', 'Maximise', () => toggleMaximize(win.id)),
        control('close', 'Close', () => close(win.id))));
    const grip = h('div', { class: 'win-grip', 'aria-hidden': 'true' });
    win.el = h('section', { class: 'win opening', role: 'dialog', 'aria-label': options.title, dataset: { win: options.id, app: options.app } }, bar, win.body, grip);

    win.el.addEventListener('pointerdown', () => focus(win.id));
    bar.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || event.target.closest('button') || win.maximized || isCompact()) return;
      const ox = win.x;
      const oy = win.y;
      track(event, (dx, dy) => { win.x = ox + dx; win.y = oy + dy; place(win); });
    });
    bar.addEventListener('dblclick', (event) => {
      if (!event.target.closest('button')) toggleMaximize(win.id);
    });
    grip.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      const ow = win.w;
      const oh = win.h;
      track(event, (dx, dy) => {
        const bounds = layer().getBoundingClientRect();
        win.w = clamp(ow + dx, 300, bounds.width - win.x);
        win.h = clamp(oh + dy, 220, bounds.height - win.y);
        place(win);
      });
    });
    win.el.addEventListener('animationend', () => win.el.classList.remove('opening'));

    wins.set(win.id, win);
    layer().append(win.el);
    place(win);
    options.build(win.body, win);
    focus(win.id);
    LS.sfx.play('open');
    return win;
  }

  function focus(id) {
    const win = wins.get(id);
    if (!win) return;
    if (focused !== id) {
      focused = id;
      wins.forEach((other) => other.el.classList.toggle('focused', other === win));
      win.el.style.zIndex = ++z;
      emit();
    }
  }

  function focusTopmost() {
    focused = null;
    const visible = [...wins.values()].filter((w) => !w.minimized)
      .sort((a, b) => Number(b.el.style.zIndex) - Number(a.el.style.zIndex));
    if (visible[0]) focus(visible[0].id);
    else {
      wins.forEach((w) => w.el.classList.remove('focused'));
      emit();
    }
  }

  function minimize(id) {
    const win = wins.get(id);
    if (!win) return;
    win.minimized = true;
    win.el.classList.add('minimized');
    LS.sfx.play('close');
    focusTopmost();
  }

  function restore(id) {
    const win = wins.get(id);
    if (!win) return;
    win.minimized = false;
    win.el.classList.remove('minimized');
    focused = null;
    focus(id);
  }

  function toggleMaximize(id) {
    const win = wins.get(id);
    if (!win) return;
    win.maximized = !win.maximized;
    win.el.classList.toggle('maximized', win.maximized);
    focus(id);
  }

  function close(id) {
    const win = wins.get(id);
    if (!win) return;
    win.cleanup.forEach((fn) => fn());
    win.el.remove();
    wins.delete(id);
    LS.sfx.play('close');
    focusTopmost();
  }

  window.addEventListener('resize', () => wins.forEach(place));

  LS.wm = {
    open,
    close,
    focus,
    restore,
    minimize,
    toggleMaximize,
    isCompact,
    get focused() { return focused; },
    list: () => [...wins.values()],
    get: (id) => wins.get(id),
    onChange: (fn) => listeners.add(fn),
    closeAll: () => [...wins.keys()].forEach(close)
  };
})(window.LS);
