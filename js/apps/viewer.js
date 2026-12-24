/* Evidence viewer (pictures and scans), the gallery, and the plain text reader. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;

  function metaPanel(file) {
    return h('aside', { class: 'meta', 'aria-label': 'File information' },
      h('h3', null, 'Info'),
      h('dl', null, [['File', file.name], ...(file.meta || [])].map(([k, v]) => [h('dt', null, k), h('dd', null, v)])));
  }

  function open(file) {
    LS.wm.open({
      id: `view:${file.id}`,
      app: 'photos',
      glyph: 'image',
      title: file.name,
      width: file.id === 'gatelog' ? 800 : 700,
      height: 560,
      build: (body) => {
        body.classList.add('viewer');
        let zoom = 0; // 0 means "fit to window"
        const img = h('img', { src: LS.artURL(file.art), alt: `${file.name} — evidence image`, draggable: 'false' });
        const stage = h('div', { class: 'stage fit' }, img);
        const level = h('span', { class: 'zoom-level' }, 'Fit');
        const meta = metaPanel(file);
        meta.hidden = true;

        const apply = () => {
          stage.classList.toggle('fit', zoom === 0);
          img.style.width = zoom ? `${Math.round((img.naturalWidth || 800) * zoom)}px` : '';
          level.textContent = zoom ? `${Math.round(zoom * 100)}%` : 'Fit';
        };
        const step = (factor) => {
          const current = zoom || img.clientWidth / (img.naturalWidth || 800);
          zoom = Math.min(3, Math.max(0.25, current * factor));
          apply();
        };
        const tool = (iconName, label, onClick) => h('button', { type: 'button', class: 'tool', 'aria-label': label, title: label, html: LS.icon(iconName, 16), onClick });
        const infoBtn = h('button', { type: 'button', class: 'tool text', 'aria-pressed': 'false', html: `${LS.icon('info', 16)}<span>Info</span>`, onClick: () => {
          meta.hidden = !meta.hidden;
          infoBtn.setAttribute('aria-pressed', String(!meta.hidden));
        } });

        // Drag to pan when zoomed in (touch devices scroll natively).
        stage.addEventListener('pointerdown', (event) => {
          if (event.pointerType !== 'mouse' || event.button !== 0 || !zoom) return;
          const start = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
          stage.setPointerCapture(event.pointerId);
          const move = (e) => {
            stage.scrollLeft = start.left - (e.clientX - start.x);
            stage.scrollTop = start.top - (e.clientY - start.y);
          };
          const end = () => {
            stage.removeEventListener('pointermove', move);
            stage.removeEventListener('pointerup', end);
          };
          stage.addEventListener('pointermove', move);
          stage.addEventListener('pointerup', end);
        });

        body.append(
          h('div', { class: 'viewer-main' }, stage, meta),
          h('div', { class: 'toolbar bottom' },
            tool('minus', 'Zoom out', () => step(0.8)), level, tool('plus', 'Zoom in', () => step(1.25)),
            tool('fit', 'Fit to window', () => { zoom = 0; apply(); }),
            infoBtn, LS.shell.pinButton(file.clue)));
      }
    });
  }

  function openText(file) {
    LS.wm.open({
      id: `view:${file.id}`,
      app: 'reader',
      glyph: 'text',
      title: `${file.name} - Notepad`,
      width: 580,
      height: 500,
      build: (body) => {
        body.classList.add('reader');
        const sealed = file.type === 'enc';
        const content = h('pre', { class: sealed ? 'cipher' : '' }, sealed ? LS.terminal.cipherText() : file.body);
        body.append(
          h('div', { class: 'menubar', 'aria-hidden': 'true' }, ['File', 'Edit', 'Format', 'View', 'Help'].map((t) => h('span', null, t))),
          content,
          h('div', { class: 'toolbar bottom' },
            h('span', { class: 'muted' }, `Modified ${file.modified}`),
            h('span', { class: 'spacer' }),
            LS.shell.pinButton(file.clue),
            sealed ? h('button', { type: 'button', class: 'btn small primary', onClick: () => LS.shell.openApp('terminal') }, 'Open Command Prompt') : null));
      }
    });
  }

  function openGallery() {
    LS.wm.open({
      id: 'photos',
      app: 'photos',
      glyph: 'image',
      title: 'My Pictures',
      width: 660,
      height: 440,
      build: (body, win) => {
        const grid = h('div', { class: 'gallery' });
        body.append(grid);
        const render = () => {
          clear(grid);
          LS.story.fs.all()
            .filter((f) => (f.type === 'img' || f.type === 'doc') && LS.story.fs.canOpen(f))
            .forEach((file) => grid.append(h('button', { type: 'button', class: 'thumb', onClick: () => open(file) },
              h('img', { src: LS.artURL(file.art), alt: '', loading: 'lazy', draggable: 'false' }),
              h('span', null, file.name))));
          grid.append(h('p', { class: 'muted note' }, 'Locked and deleted pictures do not appear here.'));
        };
        win.cleanup.push(LS.store.subscribe(render));
        render();
      }
    });
  }

  LS.shell.registerApp('photos', { name: 'My Pictures', glyph: 'image', open: openGallery });
  LS.shell.registerApp('reader', { name: 'Reader', glyph: 'text', open: () => LS.shell.openFile('readme') });
  LS.viewer = { open, openText };
})(window.LS);
