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
  function track(event, onMove, onEnd) {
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
      if (onEnd) onEnd();
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  /* ---------- Moving, snapping and resizing ---------- */
  let ghost = null;

  function preview(zone) {
    if (!zone) { if (ghost) ghost.remove(); ghost = null; return; }
    if (!ghost) { ghost = h('div', { class: 'snap-ghost' }); layer().append(ghost); }
    ghost.dataset.zone = zone;
  }

  /** Dragging to the top maximises; dragging to either side fills that half. */
  function zoneAt(x, y) {
    const area = layer().getBoundingClientRect();
    if (y <= area.top + 4) return 'max';
    if (x <= area.left + 6) return 'left';
    if (x >= area.right - 7) return 'right';
    return null;
  }

  function dragWindow(win, event) {
    const startX = event.clientX;
    const startY = event.clientY;
    let ox = win.x;
    let oy = win.y;
    let zone = null;
    let moving = false;
    track(event, (dx, dy) => {
      if (!moving) {
        if (Math.hypot(dx, dy) < 4) return;
        moving = true;
        if (win.maximized || win.snapped) {
          // Pull the window back to its old size, keeping the pointer on the title bar.
          const box = win.el.getBoundingClientRect();
          const ratio = (startX - box.left) / box.width;
          const area = layer().getBoundingClientRect();
          if (win.maximized) toggleMaximize(win.id);
          if (win.snapped) { Object.assign(win, win.snapped); win.snapped = null; }
          ox = startX - area.left - win.w * ratio;
          oy = startY - area.top - 15;
        }
      }
      win.x = ox + dx;
      win.y = oy + dy;
      place(win);
      zone = zoneAt(startX + dx, startY + dy);
      preview(zone);
    }, () => {
      preview(null);
      if (!zone) return;
      if (zone === 'max') { toggleMaximize(win.id); return; }
      const area = layer().getBoundingClientRect();
      win.snapped = { w: win.w, h: win.h };
      win.w = area.width / 2;
      win.h = area.height;
      win.x = zone === 'left' ? 0 : area.width / 2;
      win.y = 0;
      place(win);
    });
  }

  function resizeWindow(win, event, dir) {
    if (event.button !== 0) return;
    event.preventDefault();
    const { x, y, w, h: height } = win;
    win.snapped = null;
    track(event, (dx, dy) => {
      const bounds = layer().getBoundingClientRect();
      if (dir.includes('e')) win.w = clamp(w + dx, 300, bounds.width - x);
      if (dir.includes('s')) win.h = clamp(height + dy, 220, bounds.height - y);
      if (dir.includes('w')) { win.w = clamp(w - dx, 300, x + w); win.x = x + w - win.w; }
      if (dir.includes('n')) { win.h = clamp(height - dy, 220, y + height); win.y = y + height - win.h; }
      place(win);
    });
  }

  let tucked = [];

  /** Minimise everything, or bring it all back if it is already tucked away. */
  function showDesktop() {
    const open = [...wins.values()].filter((w) => !w.minimized)
      .sort((a, b) => Number(a.el.style.zIndex) - Number(b.el.style.zIndex));
    if (open.length) {
      tucked = open.map((w) => w.id);
      tucked.forEach(minimize);
    } else {
      tucked.forEach(restore);
      tucked = [];
    }
  }

  /** Rename a window everywhere it is shown: title bar and taskbar. */
  function setTitle(id, title) {
    const win = wins.get(id);
    if (!win || win.title === title) return;
    win.title = title;
    win.titleEl.textContent = title;
    win.el.setAttribute('aria-label', title);
    emit();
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
      if (event.button !== 0 || event.target.closest('button') || isCompact()) return;
      dragWindow(win, event);
    });
    bar.addEventListener('dblclick', (event) => {
      if (!event.target.closest('button')) toggleMaximize(win.id);
    });
    grip.addEventListener('pointerdown', (event) => resizeWindow(win, event, 'se'));
    ['n', 'e', 's', 'w', 'ne', 'nw', 'sw'].forEach((dir) => {
      win.el.append(h('div', { class: `rz rz-${dir}`, 'aria-hidden': 'true', onPointerdown: (event) => resizeWindow(win, event, dir) }));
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

  /** Point the minimise animation at this window's taskbar button. */
  function aimAtTaskbar(win) {
    const button = document.querySelectorAll('#task-apps .task-btn')[[...wins.keys()].indexOf(win.id)];
    if (!button) return;
    const scale = 0.12;
    const target = button.getBoundingClientRect();
    const x = win.maximized || isCompact() ? 0 : win.x;
    const y = win.maximized || isCompact() ? 0 : win.y;
    win.el.style.setProperty('--tx', `${target.left + target.width / 2 - win.el.offsetWidth / 2 - scale * x}px`);
    win.el.style.setProperty('--ty', `${target.top + target.height / 2 - win.el.offsetHeight / 2 - scale * y}px`);
  }

  function minimize(id) {
    const win = wins.get(id);
    if (!win) return;
    win.minimized = true;
    aimAtTaskbar(win);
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

  function close(id, instant) {
    const win = wins.get(id);
    if (!win) return;
    win.cleanup.forEach((fn) => fn());
    if (instant === true || win.minimized) {
      win.el.remove();
    } else {
      // Detach it from lookups straight away, then let the fade finish.
      delete win.el.dataset.win;
      win.el.inert = true;
      win.el.classList.add('closing');
      setTimeout(() => win.el.remove(), 160);
    }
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
    showDesktop,
    setTitle,
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    closeAll: () => [...wins.keys()].forEach((id) => close(id, true))
  };
})(window.LS);
