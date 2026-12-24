/* Desktop behaviour: right-click menus, movable icons and the selection box. */
(function (LS) {
  'use strict';

  const { h } = LS;
  const CELL_W = 88;
  const CELL_H = 92;
  const $ = (id) => document.getElementById(id);
  let menu = null;

  /* ---------- Context menus ---------- */
  function closeMenu() {
    if (!menu) return;
    menu.remove();
    menu = null;
  }

  /** items: {label, onClick, bold, disabled, checked} or '-' for a divider. */
  function showMenu(x, y, items) {
    closeMenu();
    LS.shell.closePopup();
    if (!items.length) return;
    menu = h('div', { class: 'ctx', role: 'menu' }, items.map((item) => (item === '-'
      ? h('hr')
      : h('button', {
        type: 'button', role: 'menuitem', disabled: item.disabled,
        class: `${item.bold ? 'bold' : ''}${item.checked ? ' checked' : ''}`,
        onClick: () => { closeMenu(); item.onClick(); }
      }, item.label))));
    $('popups').append(menu);
    menu.style.left = `${Math.max(2, Math.min(x, window.innerWidth - menu.offsetWidth - 2))}px`;
    menu.style.top = `${Math.max(2, Math.min(y, window.innerHeight - menu.offsetHeight - 2))}px`;
    const first = menu.querySelector('button:not(:disabled)');
    if (first) first.focus();
  }

  function windowItems(id) {
    const win = LS.wm.get(id);
    if (!win) return [];
    const compact = LS.wm.isCompact();
    return [
      { label: 'Restore', disabled: !win.minimized && !win.maximized, onClick: () => (win.minimized ? LS.wm.restore(id) : LS.wm.toggleMaximize(id)) },
      { label: 'Minimise', disabled: win.minimized, onClick: () => LS.wm.minimize(id) },
      { label: 'Maximise', disabled: win.maximized || compact, onClick: () => { LS.wm.restore(id); LS.wm.toggleMaximize(id); } },
      '-',
      { label: 'Close', bold: true, onClick: () => LS.wm.close(id) }
    ];
  }

  function desktopItems() {
    return [
      { label: 'Arrange Icons', onClick: () => { LS.store.update((s) => { s.iconPos = {}; }); } },
      { label: 'Refresh', onClick: refresh },
      '-',
      { label: 'Command Prompt', onClick: () => LS.shell.openApp('terminal') },
      { label: 'Paint', onClick: () => LS.shell.openApp('paint') },
      '-',
      { label: 'Properties', onClick: () => LS.shell.openApp('control') }
    ];
  }

  function itemsFor(target) {
    const task = target.closest('.task-btn');
    if (task) return windowItems(task.dataset.task);
    const bar = target.closest('.win-bar');
    if (bar) return windowItems(bar.parentElement.dataset.win);

    const icon = target.closest('.desk-icon');
    if (icon) {
      const id = icon.dataset.icon;
      return [
        { label: 'Open', bold: true, onClick: () => (id === 'readme' ? LS.shell.openFile('readme') : LS.shell.openApp(id)) },
        '-',
        { label: 'Properties', onClick: () => (id === 'readme' ? LS.system.fileProperties('readme') : LS.system.appProperties(id)) }
      ];
    }

    const row = target.closest('.row');
    if (row && row.dataset.file) {
      const open = row.querySelector('.row-main');
      const restore = row.querySelector('.restore');
      return [
        { label: 'Open', bold: true, disabled: Boolean(restore), onClick: () => open.click() },
        ...(restore ? [{ label: 'Restore', onClick: () => restore.click() }] : []),
        '-',
        { label: 'Properties', onClick: () => LS.system.fileProperties(row.dataset.file) }
      ];
    }
    if (row && row.dataset.folder) {
      return [
        { label: 'Open', bold: true, onClick: () => row.querySelector('.row-main').click() },
        '-',
        { label: 'Properties', onClick: () => LS.system.folderProperties(row.dataset.folder) }
      ];
    }

    if (target.closest('.taskbar')) {
      return [
        { label: 'Show the Desktop', onClick: LS.wm.showDesktop },
        { label: 'Task Manager', onClick: () => LS.shell.openApp('taskmgr') },
        '-',
        { label: 'Properties', onClick: () => LS.shell.openApp('control') }
      ];
    }
    if (target.closest('.win, .poster, .toast, .start-menu, .calendar, .backdrop')) return [];
    return desktopItems();
  }

  /* ---------- Icons ---------- */
  function refresh() {
    const box = $('icons');
    box.style.visibility = 'hidden';
    setTimeout(() => { box.style.visibility = ''; }, 120);
  }

  /** Snap icons to a grid, honouring any the player has moved. Small screens keep the flowing layout. */
  function layout() {
    const box = $('icons');
    const free = !LS.wm.isCompact();
    box.classList.toggle('free', free);
    const icons = [...box.children];
    if (!free) { icons.forEach((el) => { el.style.left = ''; el.style.top = ''; }); return; }

    const rows = Math.max(1, Math.floor(box.clientHeight / CELL_H));
    const cols = Math.max(1, Math.floor(box.clientWidth / CELL_W));
    const saved = LS.store.state.iconPos;
    const taken = new Set();
    let next = 0;
    const put = (el, col, row) => {
      taken.add(`${col},${row}`);
      el.dataset.col = col;
      el.dataset.row = row;
      el.style.left = `${col * CELL_W}px`;
      el.style.top = `${row * CELL_H}px`;
    };

    const loose = icons.filter((el) => {
      const cell = saved[el.dataset.icon];
      if (!Array.isArray(cell)) return true;
      const col = Math.min(cell[0], cols - 1);
      const row = Math.min(cell[1], rows - 1);
      if (taken.has(`${col},${row}`)) return true;
      put(el, col, row);
      return false;
    });
    loose.forEach((el) => {
      while (taken.has(`${Math.floor(next / rows)},${next % rows}`)) next++;
      put(el, Math.floor(next / rows), next % rows);
    });
  }

  function dragIcon(event, icon) {
    const box = $('icons');
    const startX = event.clientX;
    const startY = event.clientY;
    let moved = false;
    icon.setPointerCapture(event.pointerId);

    const move = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      icon.classList.add('moving');
      icon.style.translate = `${dx}px ${dy}px`;
    };
    const end = (e) => {
      icon.removeEventListener('pointermove', move);
      icon.removeEventListener('pointerup', end);
      icon.removeEventListener('pointercancel', end);
      icon.classList.remove('moving');
      icon.style.translate = '';
      if (!moved) return;

      // The click that follows a drag must not open the icon.
      const swallow = (click) => { click.stopPropagation(); click.preventDefault(); };
      box.addEventListener('click', swallow, true);
      setTimeout(() => box.removeEventListener('click', swallow, true), 0);

      const rows = Math.max(1, Math.floor(box.clientHeight / CELL_H));
      const cols = Math.max(1, Math.floor(box.clientWidth / CELL_W));
      const col = Math.max(0, Math.min(cols - 1, Math.round((icon.offsetLeft + e.clientX - startX) / CELL_W)));
      const row = Math.max(0, Math.min(rows - 1, Math.round((icon.offsetTop + e.clientY - startY) / CELL_H)));
      const from = [Number(icon.dataset.col), Number(icon.dataset.row)];
      const other = [...box.children].find((el) => el !== icon && Number(el.dataset.col) === col && Number(el.dataset.row) === row);

      LS.store.update((s) => {
        // Pin every icon where it is now so that moving one never reshuffles the rest.
        [...box.children].forEach((el) => { s.iconPos[el.dataset.icon] = [Number(el.dataset.col), Number(el.dataset.row)]; });
        s.iconPos[icon.dataset.icon] = [col, row];
        if (other) s.iconPos[other.dataset.icon] = from;
      });
    };
    icon.addEventListener('pointermove', move);
    icon.addEventListener('pointerup', end);
    icon.addEventListener('pointercancel', end);
  }

  /** The dotted rectangle you get by dragging across empty desktop. */
  function selectBox(event) {
    const startX = event.clientX;
    const startY = event.clientY;
    const band = h('div', { class: 'band' });
    const icons = [...$('icons').children];
    $('popups').append(band);

    const move = (e) => {
      const left = Math.min(startX, e.clientX);
      const top = Math.min(startY, e.clientY);
      const right = Math.max(startX, e.clientX);
      const bottom = Math.max(startY, e.clientY);
      band.style.cssText = `left:${left}px;top:${top}px;width:${right - left}px;height:${bottom - top}px`;
      icons.forEach((icon) => {
        const r = icon.getBoundingClientRect();
        icon.classList.toggle('selected', r.left < right && r.right > left && r.top < bottom && r.bottom > top);
      });
    };
    const end = () => {
      band.remove();
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', end);
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', end);
  }

  function init() {
    const desktop = $('desktop');
    let press = 0;
    let lastMenu = 0;

    const openFor = (target, x, y) => {
      lastMenu = Date.now();
      showMenu(x, y, itemsFor(target));
    };

    desktop.addEventListener('contextmenu', (event) => {
      if (event.target.closest('input, textarea, pre')) return;   // keep copy and paste
      event.preventDefault();
      clearTimeout(press);
      if (Date.now() - lastMenu > 400) openFor(event.target, event.clientX, event.clientY);
    });

    desktop.addEventListener('pointerdown', (event) => {
      if (menu && !menu.contains(event.target)) closeMenu();
      if (event.button !== 0) return;
      const { target } = event;
      const icon = target.closest('.desk-icon');
      document.querySelectorAll('.desk-icon.selected').forEach((el) => { if (el !== icon) el.classList.remove('selected'); });

      if (event.pointerType === 'touch') {
        // Press and hold opens the right-click menu where the browser does not do it itself.
        const { clientX, clientY } = event;
        const cancel = (e) => {
          if (e.type === 'pointermove' && Math.hypot(e.clientX - clientX, e.clientY - clientY) < 10) return;
          clearTimeout(press);
          ['pointermove', 'pointerup', 'pointercancel'].forEach((t) => desktop.removeEventListener(t, cancel));
        };
        ['pointermove', 'pointerup', 'pointercancel'].forEach((t) => desktop.addEventListener(t, cancel));
        press = setTimeout(() => {
          if (!target.closest('.desk-icon, .row, .task-btn, .win-bar') && target !== desktop && target !== $('icons')) return;
          openFor(target, clientX, clientY);
          const swallow = (click) => { click.stopPropagation(); click.preventDefault(); };
          document.addEventListener('pointerup', () => {
            document.addEventListener('click', swallow, { capture: true, once: true });
            setTimeout(() => document.removeEventListener('click', swallow, true), 50);
          }, { once: true });
        }, 550);
        return;
      }

      if (icon && !LS.wm.isCompact()) dragIcon(event, icon);
      else if (target === desktop || target === $('icons') || target.classList.contains('wallpaper')) selectBox(event);
    });

    document.addEventListener('keydown', (event) => {
      if (!menu) return;
      if (event.key === 'Escape') closeMenu();
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const buttons = [...menu.querySelectorAll('button:not(:disabled)')];
        const at = buttons.indexOf(document.activeElement);
        buttons[(at + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus();
      }
    });
    window.addEventListener('resize', () => { closeMenu(); if (!desktop.hidden) layout(); });
    window.addEventListener('blur', closeMenu);
  }

  LS.desktop = { init, layout, showMenu, closeMenu };
})(window.LS);
