/* The operating system shell: logon, desktop, taskbar, start menu, balloons and dialogs. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;
  const apps = {};           // id -> {name, icon, open(arg), badge()}
  const desktopOrder = ['computer', 'files', 'bin', 'browser', 'messages', 'notes', 'photos', 'terminal', 'logs', 'board'];
  const $ = (id) => document.getElementById(id);
  let popup = null;

  function registerApp(id, definition) {
    apps[id] = definition;
  }

  function openApp(id, arg) {
    closePopup();
    if (!apps[id]) return;
    document.body.classList.add('busy');     // the little hourglass moment
    setTimeout(() => document.body.classList.remove('busy'), 350);
    apps[id].open(arg);
  }

  function openFile(fileId) {
    const file = LS.story.fs.get(fileId);
    if (!file) return;
    if (file.type === 'img' || file.type === 'doc') LS.viewer.open(file);
    else LS.viewer.openText(file);
  }

  /* ---------- Pinning clues ---------- */
  function pin(clueId) {
    const clue = LS.story.clues[clueId];
    if (!clue || LS.store.state.clues.includes(clueId)) return;
    LS.store.update((s) => s.clues.push(clueId));
    LS.sfx.play('pin');
    toast({ title: 'Pinned to Case Board', text: clue.title, app: 'board', quiet: true });
  }

  /** A button that pins one clue and reflects whether it is already on the board. */
  function pinButton(clueId, compact) {
    if (!clueId) return null;
    const button = h('button', { class: `pin-btn${compact ? ' compact' : ''}`, type: 'button', dataset: { clue: clueId }, onClick: () => pin(clueId) });
    paintPin(button);
    return button;
  }

  function paintPin(button) {
    const done = LS.store.state.clues.includes(button.dataset.clue);
    const label = done ? 'Pinned' : 'Pin clue';
    button.classList.toggle('done', done);
    button.innerHTML = LS.icon(done ? 'check' : 'pin', 14) + (button.classList.contains('compact') ? '' : `<span>${label}</span>`);
    button.setAttribute('aria-label', done ? 'Pinned to Case Board' : 'Pin to Case Board');
    button.title = button.getAttribute('aria-label');
  }

  /* ---------- Balloons ---------- */
  function toast({ title, text, app, quiet, onClick }) {
    const box = $('toasts');
    const node = h('button', { class: 'toast', type: 'button' },
      app ? LS.tile(app, apps[app] && apps[app].glyph) : null,
      h('span', { class: 'toast-copy' }, h('strong', null, title), h('span', null, text)));
    const dismiss = () => node.remove();
    node.addEventListener('click', () => {
      dismiss();
      if (onClick) onClick();
      else if (app) openApp(app);
    });
    box.append(node);
    while (box.children.length > 3) box.firstElementChild.remove();
    setTimeout(dismiss, quiet ? 3200 : 7500);
  }

  /* ---------- Dialogs ---------- */
  function modal({ title, content, actions = [], className = '', icon = 'warn' }) {
    const previous = document.activeElement;
    const close = () => {
      backdrop.remove();
      document.removeEventListener('keydown', onKey, true);
      if (previous && previous.isConnected) previous.focus();
    };
    const buttons = actions.map((action) => h('button', {
      class: `btn${action.primary ? ' primary' : ''}${action.danger ? ' danger' : ''}`,
      type: action.submit ? 'submit' : 'button',
      onClick: action.submit ? null : () => { if (!action.onClick || action.onClick() !== false) close(); }
    }, action.label));
    const submit = actions.find((a) => a.submit);
    const form = h('form', {
      class: `modal ${className}`,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': title,
      onSubmit: (event) => {
        event.preventDefault();
        if (submit && submit.onClick() !== false) close();
      }
    },
    h('header', { class: 'dlg-bar' }, h('span', null, title),
      h('button', { type: 'button', class: 'win-btn win-btn-close', 'aria-label': 'Close', html: LS.icon('close', 14), onClick: close })),
    h('div', { class: 'dlg-body' }, LS.xp(icon), content),
    h('div', { class: 'modal-actions' }, buttons));
    const backdrop = h('div', { class: 'backdrop' }, form);
    const onKey = (event) => {
      if (event.key === 'Escape') { event.stopPropagation(); close(); }
    };
    document.addEventListener('keydown', onKey, true);
    $('popups').append(backdrop);
    const first = form.querySelector('input') || buttons[buttons.length - 1];
    if (first) first.focus();
    return { close, form };
  }

  function confirmReset() {
    closePopup();
    modal({
      title: 'Reset Case',
      content: h('p', null, 'Are you sure you want to erase all unlocked folders, pinned clues and your ending? You will start again from the logon screen.'),
      actions: [{ label: 'Cancel' }, { label: 'Reset case', danger: true, onClick: () => LS.store.reset() }]
    });
  }

  /* ---------- Clock ---------- */
  const START = Date.UTC(2026, 11, 24, 23, 12);
  const now = () => new Date(START + LS.store.state.elapsed * 1000);
  const two = (n) => String(n).padStart(2, '0');
  const timeText = () => `${two(now().getUTCHours())}:${two(now().getUTCMinutes())}`;
  const dateText = () => `${two(now().getUTCDate())}/${two(now().getUTCMonth() + 1)}/${now().getUTCFullYear()}`;

  function tick() {
    if (document.hidden || $('desktop').hidden) return;
    LS.store.state.elapsed += 1;
    if (LS.store.state.elapsed % 5 === 0) LS.store.save();
    paintClock();
  }

  function paintClock() {
    const el = $('clock');
    if (!el) return;
    el.textContent = timeText();
    el.title = dateText();
  }

  /* ---------- Popups (start menu, calendar) ---------- */
  function closePopup() {
    if (popup) { popup.el.remove(); popup = null; }
  }

  function togglePopup(name, build) {
    const same = popup && popup.name === name;
    closePopup();
    if (same) return;
    const el = build();
    popup = { name, el };
    $('popups').append(el);
  }

  const userPicture = () => h('img', { class: 'user-pic', src: LS.artURL('avatar'), alt: '' });

  function startMenu() {
    const item = (label, iconEl, onClick) => h('button', { type: 'button', onClick: () => { closePopup(); onClick(); } }, iconEl, h('span', null, label));
    const appItem = (id) => item(apps[id].name, LS.tile(id, apps[id].glyph), () => openApp(id));
    const place = (label, glyph, onClick) => item(label, LS.tile('files', glyph), onClick);
    const left = h('div');
    const pinned = ['browser', 'messages', 'notes', 'terminal', 'logs', 'board'];
    const programs = ['calc', 'paint', 'media', 'taskmgr'];
    const fill = (all) => {
      clear(left).append(...(all ? programs : pinned).map(appItem), h('hr'),
        h('button', { type: 'button', class: 'all-programs', onClick: () => { fill(!all); left.querySelector('.all-programs').focus(); } },
          h('span', null, all ? '◀  Back' : 'All Programs  ▶')));
    };
    fill(false);
    return h('nav', { class: 'start-menu', 'aria-label': 'Start menu' },
      h('div', { class: 'menu-user' }, userPicture(), 'Mara Venn'),
      h('div', { class: 'menu-cols' },
        left,
        h('div', null,
          place('My Documents', 'folder', () => LS.files.open('documents')),
          place('My Pictures', 'image', () => LS.files.open('pictures')),
          place('Downloads', 'folder', () => LS.files.open('downloads')),
          appItem('computer'),
          appItem('bin'),
          h('hr'),
          appItem('control'),
          place('Run…', 'run', () => LS.system.run()),
          h('hr'),
          place('Priya’s briefing', 'text', () => openFile('readme')),
          place('Help me (hints)', 'info', () => openApp('board', 'threads')),
          place('Reset Case', 'error', confirmReset))),
      h('div', { class: 'menu-foot' },
        h('button', { type: 'button', onClick: shutDown, html: '<b>⇤</b> Log Off' }),
        h('button', { type: 'button', onClick: shutDown, html: `<b>${LS.icon('power', 14)}</b> Turn Off Computer` })));
  }

  function calendar() {
    const marks = { 10: 'Pier 9 fire', 18: 'Last message from Mara', 24: 'Today' };
    const cells = [h('span')];                            // 1 December 2026 is a Tuesday
    for (let d = 1; d <= 31; d++) {
      const note = marks[d];
      cells.push(h('span', { class: note ? (d === 24 ? 'today' : 'mark') : '', title: note || '' }, d));
    }
    return h('div', { class: 'calendar' },
      h('strong', null, 'Date and Time — December 2026'),
      h('div', { class: 'cal-grid' }, ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => h('b', null, d)), cells),
      h('ul', null, h('li', null, 'Thu 10 — ', h('em', null, '“Pier 9??”')), h('li', null, 'Fri 18 — ', h('em', null, '“File or else (D.)”')), h('li', null, 'Thu 24 — ', h('em', null, '“Priya’s. Bring nothing.”'))));
  }

  /* ---------- Taskbar and desktop icons ---------- */
  function renderTaskbar() {
    const bar = $('taskbar');
    if (!bar.firstChild) buildTaskbar(bar);
    const running = clear($('task-apps'));
    LS.wm.list().forEach((win) => {
      const active = LS.wm.focused === win.id && !win.minimized;
      const meta = apps[win.app] || {};
      const nagging = win.app === 'messages' && !active && apps.messages.badge() > 0;
      running.append(h('button', {
        class: `task-btn${active ? ' active' : ''}${nagging ? ' flash' : ''}`, type: 'button', title: win.title, 'aria-label': win.title, dataset: { task: win.id },
        onClick: () => (active ? LS.wm.minimize(win.id) : LS.wm.restore(win.id))
      }, LS.tile(win.app, meta.glyph), h('span', null, win.title)));
    });
    const unread = apps.messages.badge();
    const tray = $('tray-chat');
    clear(tray).append(LS.tile('messages'), ...(unread ? [h('span', { class: 'badge' }, unread)] : []));
    tray.classList.toggle('nag', unread > 0);
    tray.title = unread ? `${unread} unread message${unread === 1 ? '' : 's'}` : 'Messenger';
    tray.setAttribute('aria-label', tray.title);
  }

  function buildTaskbar(bar) {
    bar.append(
      h('button', { class: 'start', type: 'button', 'aria-label': 'Start menu', onClick: () => togglePopup('start', startMenu) },
        LS.xp('logo'), h('span', null, 'start')),
      h('div', { class: 'quick' },
        [['desktop', 'Show the Desktop', () => LS.wm.showDesktop()], ['globe', 'Internet', () => openApp('browser')], ['media', 'Media Player', () => openApp('media')]]
          .map(([glyph, label, onClick]) => h('button', { type: 'button', title: label, 'aria-label': label, onClick }, LS.xp(glyph)))),
      h('div', { class: 'task-apps', id: 'task-apps' }),
      h('div', { class: 'tray' },
        h('span', { class: 'tray-ico', title: 'Network disabled by remote user' }, LS.xp('offline')),
        h('button', { class: 'tray-btn', id: 'tray-chat', type: 'button', onClick: () => openApp('messages') }),
        h('button', { class: 'tray-btn', id: 'crt-toggle', type: 'button', html: LS.icon('screen', 16), onClick: LS.fx.toggleCrt }),
        h('button', { class: 'tray-btn', id: 'mute', type: 'button', onClick: toggleMute }),
        h('button', { class: 'tray-btn clock', id: 'clock', type: 'button', onClick: () => togglePopup('calendar', calendar) })));
    paintMute();
    LS.fx.paintCrt();
    paintClock();
  }

  function toggleMute() {
    LS.store.update((s) => { s.muted = !s.muted; });
    paintMute();
    LS.sfx.play('ping');
  }

  function paintMute() {
    const button = $('mute');
    if (!button) return;
    const muted = LS.store.state.muted;
    button.innerHTML = LS.icon(muted ? 'mute' : 'volume', 16);
    button.setAttribute('aria-pressed', String(muted));
    button.setAttribute('aria-label', muted ? 'Unmute sounds' : 'Mute sounds');
    button.title = button.getAttribute('aria-label');
  }

  function renderIcons() {
    const box = clear($('icons'));
    const add = (id, label, glyph, onClick, badge) => box.append(h('button', { class: 'desk-icon', type: 'button', onClick, dataset: { icon: id } },
      LS.tile(id, glyph), badge ? h('span', { class: 'badge' }, badge) : null, h('span', { class: 'desk-label' }, label)));
    desktopOrder.forEach((id) => add(id, apps[id].name, apps[id].glyph, () => openApp(id), apps[id].badge ? apps[id].badge() : 0));
    add('readme', 'read_me_first.txt', 'text', () => openFile('readme'));
    LS.desktop.layout();
    LS.poster.render();
  }

  /* ---------- Logon and boot ---------- */
  const bootLines = [
    'VesperBIOS 2.4  ·  VN-13 notebook',
    'Memory Test: 524288K OK',
    'Primary Master ..... 80GB (encrypted volume found)',
    'Resuming from hibernation file (saved 19 Dec 02:14)',
    'WARNING: network adapter disabled by previous session',
    'WARNING: Remote Assistance unattended access is ON',
    'Starting Vesper XP...'
  ];

  const brand = () => h('div', { class: 'brand' }, LS.xp('logo'), h('b', null, 'Vesper', h('sup', null, 'xp')));

  function logonScreen() {
    const boot = $('boot');
    const returning = LS.store.state.started;
    boot.hidden = false;
    boot.className = 'boot power-on';
    $('desktop').hidden = true;
    const user = h('button', { class: 'user-tile power', type: 'button', onClick: () => {
      LS.sfx.arm();
      runBoot(returning);
    } }, userPicture(), h('span', null,
      h('b', null, 'Mara Venn'),
      h('small', null, returning ? 'Logged on · click to resume' : 'Missing since 18 December · click to log on')));
    clear(boot).append(h('div', { class: 'logon' },
      h('div', { class: 'logon-bar top' }),
      LS.fx.logonScenery(),
      h('div', { class: 'logon-mid' },
        h('div', { class: 'logon-brand' },
          brand(),
          h('h1', null, 'Last Saved 02:14'),
          h('p', null, returning ? 'The laptop is asleep, exactly as you left it.' : 'Christmas Eve, 23:12. A missing journalist’s laptop. Somebody was in it after she left.')),
        h('div', { class: 'logon-line' }),
        user),
      h('div', { class: 'logon-bar bottom' },
        h('p', null, returning ? 'Your case has been saved.' : 'A found-desktop mystery · about 10–15 minutes · sound on'),
        returning ? h('button', { class: 'link', type: 'button', onClick: confirmReset }, 'Reset Case') : null)));
    user.focus();
  }

  function runBoot(returning) {
    const boot = $('boot');
    const log = h('pre', { class: 'bios' });
    const skip = h('p', { class: 'skip' }, 'Click or press any key to skip');
    clear(boot).append(log, skip);
    const lines = returning ? bootLines.slice(-2) : bootLines;
    const timers = [];
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      document.removeEventListener('keydown', finish);
      boot.removeEventListener('click', finish);
      showDesktop();
    };

    lines.forEach((text, i) => timers.push(setTimeout(() => {
      log.textContent += `${text}\n`;
      LS.sfx.play('key');
    }, 150 + i * 240)));
    const loading = 350 + lines.length * 240;
    timers.push(setTimeout(() => {
      clear(boot).append(h('div', { class: 'splash' }, brand(), h('div', { class: 'loader' }, h('i'))), skip);
    }, loading));
    timers.push(setTimeout(() => {
      clear(boot).append(h('div', { class: 'logon' },
        h('div', { class: 'logon-bar top' }),
        LS.fx.logonScenery(),
        h('div', { class: 'logon-mid', style: 'display:grid;place-items:center;grid-template-columns:1fr' }, h('p', { class: 'welcome' }, 'welcome')),
        h('div', { class: 'logon-bar bottom' })));
      LS.sfx.play('boot');
    }, loading + 1500));
    timers.push(setTimeout(finish, loading + 2700));
    setTimeout(() => {
      if (done) return;
      document.addEventListener('keydown', finish);
      boot.addEventListener('click', finish);
    }, 50);
  }

  function showDesktop() {
    const boot = $('boot');
    boot.classList.add('leaving');
    setTimeout(() => { boot.hidden = true; }, 400);
    $('desktop').hidden = false;
    LS.fx.buildScene();
    LS.system.paintWall();
    $('desktop').classList.add('arrive');
    setTimeout(() => $('desktop').classList.remove('arrive'), 1400);
    renderIcons();
    renderTaskbar();
    const first = !LS.store.state.started;
    LS.store.update((s) => { s.started = true; });
    if (first) openFile('readme');
    LS.progress.start();
  }

  function shutDown() {
    closePopup();
    LS.desktop.closeMenu();
    LS.sfx.play('close');
    $('desktop').classList.add('power-off');
    setTimeout(() => {
      $('desktop').classList.remove('power-off');
      LS.wm.closeAll();
      clear($('toasts'));
      LS.fx.clearScene();
      LS.store.save();
      logonScreen();
    }, 420);
  }

  function init() {
    LS.wm.onChange(renderTaskbar);
    LS.store.subscribe(() => {
      if ($('desktop').hidden) return;
      renderIcons();
      renderTaskbar();
      document.querySelectorAll('.pin-btn').forEach(paintPin);
    });
    document.addEventListener('pointerdown', (event) => {
      LS.sfx.arm();
      if (popup && !popup.el.contains(event.target) && !event.target.closest('.start, .clock')) closePopup();
    }, true);
    document.addEventListener('click', (event) => {
      if (event.target.closest('button')) LS.sfx.play('click');
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closePopup();
      if (event.target.matches('input, textarea') && (event.key.length === 1 || event.key === 'Backspace')) LS.sfx.play('key');
    });
    setInterval(tick, 1000);
    LS.fx.init();
    logonScreen();
  }

  LS.shell = { init, registerApp, openApp, openFile, pin, pinButton, toast, modal, confirmReset, timeText, closePopup };
})(window.LS);
