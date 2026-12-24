/* Operating-system programs: My Computer, Task Manager, Control Panel, Run and Properties dialogs. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;
  const fs = () => LS.story.fs;
  const $ = (id) => document.getElementById(id);
  const OK = [{ label: 'OK', primary: true }];

  const alert = (title, text, icon) => LS.shell.modal({ title, icon: icon || 'error', content: h('p', null, text), actions: OK });
  const sheet = (rows) => h('dl', { class: 'props' }, rows.filter(Boolean).map(([k, v]) => [h('dt', null, k), h('dd', null, v)]));
  const properties = (title, icon, rows) => LS.shell.modal({ title: `${title} Properties`, icon, content: sheet(rows), actions: OK });

  /* ---------- Properties ---------- */
  const fileTypes = { txt: ['Text document', 'text'], img: ['JPEG picture', 'image'], doc: ['PDF document', 'pdf'], enc: ['Sealed file', 'enc'] };

  function fileProperties(id) {
    const file = fs().get(id);
    if (!file) return;
    const [type, icon] = fileTypes[file.type];
    const bytes = file.body ? file.body.length : 40000 + file.name.length * 7919;
    const where = fs().folderOf(file);
    properties(file.name, icon, [
      ['Type', type],
      ['Location', fs().path(where).map((f) => fs().folders[f].name).join('\\')],
      ['Size', bytes < 1024 ? `${bytes} bytes` : `${Math.round(bytes / 1024)} KB`],
      ['Modified', file.modified],
      where === 'bin' && ['Deleted', file.deleted]
    ]);
  }

  function folderProperties(id) {
    const folder = fs().folders[id];
    const open = fs().isFolderOpen(id);
    properties(folder.name, open ? 'folder' : 'folderlock', [
      ['Type', folder.lock ? 'Encrypted folder' : 'File folder'],
      ['Contains', open ? `${fs().list(id).length} files, ${fs().subfolders(id).length} folders` : 'Unavailable until unlocked']
    ]);
  }

  function appProperties(id) {
    const labels = { computer: 'System folder', bin: 'System folder', files: 'System folder' };
    const names = { computer: 'My Computer', files: 'My Documents', bin: 'Recycle Bin', browser: 'Internet', messages: 'Messenger', notes: 'Sticky Notes', photos: 'My Pictures', terminal: 'Command Prompt', logs: 'Event Viewer', board: 'Case Board' };
    properties(names[id] || id, 'info', [['Type', labels[id] || 'Shortcut to a program'], ['Created', '02 Mar 2025 09:14']]);
  }

  function about() {
    LS.shell.modal({
      title: 'About Vesper',
      icon: 'logo',
      content: h('div', null,
        h('p', null, h('strong', null, 'Vesper XP Professional')),
        h('p', null, 'Version 2002, Service Pack 2'),
        sheet([['Registered to', 'Mara Venn'], ['Computer', 'VN-13 notebook, 1.60 GHz, 512 MB RAM']])),
      actions: OK
    });
  }

  /* ---------- Run ---------- */
  const commands = {
    cmd: 'terminal', calc: 'calc', mspaint: 'paint', paint: 'paint', iexplore: 'browser', internet: 'browser',
    explorer: 'files', taskmgr: 'taskmgr', control: 'control', eventvwr: 'logs', mplayer: 'media', wmplayer: 'media', msmsgs: 'messages'
  };

  function run() {
    LS.shell.closePopup();
    const input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Open', placeholder: 'calc, cmd, mspaint, taskmgr…' });
    LS.shell.modal({
      title: 'Run',
      icon: 'run',
      className: 'password',
      content: h('div', null, h('p', null, 'Type the name of a program, and Vesper will open it for you.'), input),
      actions: [
        { label: 'Cancel' },
        {
          label: 'OK', primary: true, submit: true,
          onClick: () => {
            const name = input.value.trim().toLowerCase().replace(/\.exe$/, '');
            if (!name) return false;
            // Defer so that this dialog has closed before anything new opens.
            setTimeout(() => {
              if (name === 'winver') about();
              else if (name === 'notepad') LS.shell.openFile('readme');
              else if (commands[name]) LS.shell.openApp(commands[name]);
              else { LS.sfx.play('error'); alert(name, `Vesper cannot find '${name}'. Make sure you typed the name correctly, and then try again.`); }
            }, 0);
            return true;
          }
        }
      ]
    });
  }

  /* ---------- My Computer ---------- */
  function openComputer() {
    LS.wm.open({
      id: 'computer', app: 'computer', glyph: 'computer', title: 'My Computer', width: 620, height: 420,
      build: (body) => {
        const drive = (glyph, name, info, used, onClick) => h('button', { type: 'button', class: 'drive', onClick },
          LS.xp(glyph),
          h('span', null, h('em', null, name), h('small', null, info), used === null ? null : h('i', { class: 'usage' }, h('b', { style: `width:${used}%` }))));
        body.classList.add('computer');
        body.append(
          h('h5', { class: 'group' }, 'Files Stored on This Computer'),
          h('div', { class: 'drives' },
            drive('folder', 'Shared Documents', 'File folder', null, () => LS.files.open('documents')),
            drive('folder', 'Mara’s Documents', 'File folder', null, () => LS.files.open('home'))),
          h('h5', { class: 'group' }, 'Hard Disk Drives'),
          h('div', { class: 'drives' },
            drive('computer', 'Local Disk (C:)', '21.4 GB free of 74.5 GB', 71, () => LS.files.open('home'))),
          h('h5', { class: 'group' }, 'Devices with Removable Storage'),
          h('div', { class: 'drives' },
            drive('media', 'CD Drive (D:)', 'No disc', null, () => { LS.sfx.play('error'); alert('D:\\', 'Please insert a disc into drive D:.', 'warn'); })),
          h('h5', { class: 'group' }, 'Other'),
          h('div', { class: 'drives' },
            drive('control', 'Control Panel', 'Display and sound settings', null, () => LS.shell.openApp('control')),
            drive('info', 'System information', 'Vesper XP Professional', null, about)));
      }
    });
  }

  /* ---------- Task Manager ---------- */
  const processes = [
    ['System', 'SYSTEM', 236], ['explorer.exe', 'Mara', 18420], ['vmsgr.exe', 'Mara', 9312], ['rassist.exe', 'SYSTEM', 6128],
    ['vault.exe', 'SYSTEM', 2044], ['taskmgr.exe', 'Mara', 3980]
  ];

  function openTaskManager() {
    LS.wm.open({
      id: 'taskmgr', app: 'taskmgr', glyph: 'taskmgr', title: 'Vesper Task Manager', width: 440, height: 430,
      build: (body, win) => {
        let tab = 'apps';
        let picked = null;
        const history = Array(60).fill(3);
        const panel = h('div', { class: 'tm-panel' });
        const status = h('footer', { class: 'statusbar' });
        const tabs = h('div', { class: 'tabs', role: 'tablist' });

        const row = (cells, selected, onClick) => h('button', { type: 'button', class: `tm-row${selected ? ' selected' : ''}`, onClick }, cells.map((c) => h('span', null, c)));

        function render() {
          clear(tabs).append(...[['apps', 'Applications'], ['procs', 'Processes'], ['perf', 'Performance']].map(([id, label]) =>
            h('button', { type: 'button', role: 'tab', class: tab === id ? 'active' : '', 'aria-selected': String(tab === id), onClick: () => { tab = id; picked = null; render(); } }, label)));
          clear(panel);
          if (tab === 'apps') {
            panel.append(
              h('div', { class: 'tm-list two' }, row(['Task', 'Status']),
                LS.wm.list().map((w) => row([w.title, 'Running'], picked === w.id, () => { picked = w.id; render(); }))),
              h('div', { class: 'tm-actions' },
                h('button', { type: 'button', class: 'btn', disabled: !picked || !LS.wm.get(picked), onClick: () => { LS.wm.close(picked); } }, 'End Task'),
                h('button', { type: 'button', class: 'btn', onClick: run }, 'New Task…')));
          } else if (tab === 'procs') {
            panel.append(
              h('div', { class: 'tm-list three' }, row(['Image Name', 'User Name', 'Mem Usage']),
                processes.map(([name, user, kb]) => row([name, user, `${kb.toLocaleString('en-GB')} K`], picked === name, () => { picked = name; render(); }))),
              h('div', { class: 'tm-actions' },
                h('button', {
                  type: 'button', class: 'btn', disabled: !picked,
                  onClick: () => {
                    LS.sfx.play('error');
                    alert('Unable to Terminate Process', picked === 'rassist.exe'
                      ? 'Access is denied. Remote Assistance is set to allow unattended access. Event Viewer keeps a record of its sessions.'
                      : 'Access is denied. This process is needed to keep the computer running.');
                  }
                }, 'End Process')));
          } else {
            panel.append(h('canvas', { class: 'tm-graph', width: 360, height: 130, 'aria-label': 'CPU usage history' }),
              sheet([['Processes', String(processes.length + LS.wm.list().length)], ['Physical memory', '512 MB'], ['Available', `${318 - LS.wm.list().length * 14} MB`]]));
            draw();
          }
        }

        function draw() {
          const canvas = panel.querySelector('canvas');
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#021008';
          ctx.fillRect(0, 0, 360, 130);
          ctx.strokeStyle = '#0f5a32';
          ctx.beginPath();
          for (let x = 0; x <= 360; x += 24) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, 130); }
          for (let y = 0; y <= 130; y += 26) { ctx.moveTo(0, y + 0.5); ctx.lineTo(360, y + 0.5); }
          ctx.stroke();
          ctx.strokeStyle = '#3dff7a';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          history.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](i * (360 / 59), 128 - v * 1.25));
          ctx.stroke();
          ctx.lineWidth = 1;
        }

        const sample = () => {
          const load = Math.round(Math.min(96, 2 + LS.wm.list().length * 5 + Math.random() * 14));
          history.push(load);
          history.shift();
          status.textContent = `Processes: ${processes.length + LS.wm.list().length}    CPU Usage: ${load}%`;
          if (tab === 'perf') draw();
        };

        body.classList.add('taskmgr');
        body.append(tabs, panel, status);
        const timer = setInterval(sample, 1000);
        // Redraw the task list as windows come and go, but not while this window is still being built.
        const off = LS.wm.onChange(() => { if (tab === 'apps') render(); });
        win.cleanup.push(() => clearInterval(timer), off);
        sample();
        render();
      }
    });
  }

  /* ---------- Control Panel ---------- */
  const walls = [['meadow', 'Meadow'], ['dusk', 'Golden hour'], ['night', 'Night'], ['harbour', 'Harbour'], ['blue', 'Classic blue']];
  const savers = [['stars', 'Starfield'], ['fireflies', 'Fireflies'], ['none', 'None']];

  function paintWall() {
    $('desktop').dataset.wall = LS.store.state.wall;
  }

  function openControl() {
    LS.wm.open({
      id: 'control', app: 'control', glyph: 'control', title: 'Display Properties', width: 420, height: 470,
      build: (body) => {
        const render = () => {
          const state = LS.store.state;
          const monitor = h('div', { class: 'monitor', dataset: { wall: state.wall }, 'aria-hidden': 'true' }, h('div', { class: 'wallpaper' }));
          const choose = (label, options, value, onPick) => {
            const select = h('select', { onChange: (e) => onPick(e.target.value) },
              options.map(([v, text]) => h('option', { value: v, selected: String(v) === String(value) }, text)));
            return h('label', { class: 'field' }, h('span', null, label), select);
          };
          const toggle = (label, checked, onToggle) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked, onChange: onToggle }), label);
          const set = (key, value) => { LS.store.update((s) => { s[key] = value; }); paintWall(); render(); };
          clear(body).append(h('div', { class: 'control' },
            monitor,
            choose('Background', walls, state.wall, (v) => set('wall', v)),
            choose('Screen saver', savers, state.saver, (v) => set('saver', v)),
            choose('Wait', [[60, '1 minute'], [120, '2 minutes'], [300, '5 minutes']], state.saverWait, (v) => set('saverWait', Number(v))),
            h('button', { type: 'button', class: 'btn', disabled: state.saver === 'none', onClick: () => LS.fx.startSaver(LS.store.state.saver) }, 'Preview'),
            toggle('Old-monitor screen effect', state.crt, () => { LS.fx.toggleCrt(); render(); }),
            toggle('Play system sounds', !state.muted, () => { document.getElementById('mute').click(); render(); })));
        };
        render();
      }
    });
  }

  LS.shell.registerApp('computer', { name: 'My Computer', glyph: 'computer', open: openComputer });
  LS.shell.registerApp('taskmgr', { name: 'Task Manager', glyph: 'taskmgr', open: openTaskManager });
  LS.shell.registerApp('control', { name: 'Control Panel', glyph: 'control', open: openControl });
  LS.system = { run, about, paintWall, fileProperties, folderProperties, appProperties };
})(window.LS);
