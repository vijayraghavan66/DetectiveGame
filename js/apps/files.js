/* The file explorer, including locked folders and the Recycle Bin. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;
  const fs = () => LS.story.fs;
  const views = {}; // window id -> navigate function

  const typeNames = { txt: 'Text document', img: 'Picture', doc: 'PDF document', enc: 'Sealed file' };
  const typeIcons = { txt: 'text', img: 'image', doc: 'pdf', enc: 'enc' };

  function promptPassword(folderId, onUnlock) {
    const folder = fs().folders[folderId];
    const input = h('input', { type: 'password', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Password', placeholder: 'Password' });
    const show = h('label', { class: 'check' }, h('input', { type: 'checkbox', onChange: (e) => { input.type = e.target.checked ? 'text' : 'password'; } }), 'Show characters');
    const error = h('p', { class: 'form-error', role: 'alert' });
    const dialog = LS.shell.modal({
      title: `“${folder.name}” is encrypted`,
      className: 'password',
      icon: 'folderlock',
      content: h('div', null,
        h('p', { class: 'muted' }, h('strong', null, 'Hint: '), folder.lock.hint),
        input, show, error),
      actions: [
        { label: 'Cancel' },
        {
          label: 'Unlock', primary: true, submit: true,
          onClick: () => {
            const guess = LS.story.normalise(input.value);
            if (LS.story.hash(guess) !== folder.lock.hash) {
              LS.sfx.play('error');
              error.textContent = 'Wrong password.';
              dialog.form.classList.remove('shake');
              void dialog.form.offsetWidth; // restart the animation
              dialog.form.classList.add('shake');
              input.select();
              return false;
            }
            LS.store.update((s) => { s.unlocked[folderId] = true; });
            LS.sfx.play('unlock');
            LS.shell.toast({ title: 'Folder unlocked', text: folder.name, app: 'files', quiet: true });
            onUnlock();
            return true;
          }
        }
      ]
    });
  }

  function restoreFile(file) {
    LS.store.update((s) => { s.restored[file.id] = true; });
    LS.sfx.play('unlock');
    LS.shell.toast({
      title: 'File restored',
      text: `${file.name} → ${fs().folders[file.from].name}. Click to open.`,
      app: 'files', quiet: true,
      onClick: () => LS.shell.openFile(file.id)
    });
  }

  function open(startFolder, windowId) {
    const id = windowId || 'files';
    const isBinWindow = id === 'bin';
    const win = LS.wm.open({
      id,
      app: isBinWindow ? 'bin' : 'files',
      glyph: isBinWindow ? 'bin' : 'folder',
      title: isBinWindow ? 'Recycle Bin' : 'My Documents',
      width: 720,
      height: 460,
      build: (body, self) => build(body, self, startFolder || 'home')
    });
    if (startFolder) views[win.id](startFolder);
  }

  function build(body, win, initial) {
    let current = initial;
    const history = [];
    const crumbs = h('nav', { class: 'crumbs', 'aria-label': 'Path' });
    const navButton = (cls, iconName, label, onClick) => h('button', { type: 'button', class: `nav ${cls}`, 'aria-label': label, title: label, onClick },
      h('i', { html: LS.icon(iconName, 14) }), h('span', null, label));
    const backBtn = navButton('back', 'back', 'Back', () => { if (history.length) go(history.pop(), true); });
    const upBtn = navButton('up', 'up', 'Up', () => { const p = fs().folders[current].parent; if (p) go(p); });
    const side = h('aside', { class: 'sidebar' });
    const list = h('div', { class: 'file-list' });
    const status = h('footer', { class: 'statusbar' });
    body.classList.add('explorer');
    body.append(
      h('div', { class: 'menubar', 'aria-hidden': 'true' }, ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'].map((t) => h('span', null, t))),
      h('div', { class: 'toolbar' }, backBtn, upBtn),
      h('div', { class: 'addressbar' }, h('span', null, 'Address'), crumbs),
      h('div', { class: 'explorer-main' }, side, list),
      status);

    function go(folderId, isBack) {
      if (!fs().isFolderOpen(folderId)) {
        promptPassword(folderId, () => go(folderId));
        return;
      }
      if (!isBack && folderId !== current) history.push(current);
      current = folderId;
      render();
    }

    function sideLink(folderId, iconName, label) {
      return h('button', { type: 'button', class: current === folderId ? 'active' : '', title: label, onClick: () => go(folderId) },
        LS.xp(iconName), h('span', null, label));
    }

    const box = (title, ...children) => h('section', { class: 'taskbox' }, h('h4', null, title), h('div', null, children));

    /* The "Details" box previews whatever the pointer or keyboard is on. */
    let details = null;

    function showDetails(title, lines, art) {
      if (!details) return;
      clear(details).append(
        ...(art ? [h('img', { class: 'preview', src: LS.artURL(art), alt: '' })] : []),
        h('strong', null, title),
        ...lines.filter(Boolean).map((line) => h('p', null, line)));
    }

    /** One XP-style tile: large icon or thumbnail, then name and two lines of detail. */
    function tileRow({ icon, art, name, lines, onClick, preview, data }) {
      const peek = () => showDetails(name, lines, preview);
      return h('div', { class: 'row', dataset: data },
        h('button', { type: 'button', class: 'row-main', onClick, onPointerenter: peek, onFocus: peek },
          art ? h('img', { class: 'thumbnail', src: LS.artURL(art), alt: '' }) : LS.xp(icon),
          h('span', { class: 'file-copy' }, h('em', null, name), lines.map((line) => h('small', null, line)))));
    }

    const group = (title) => h('h5', { class: 'group' }, title);

    function render() {
      clear(crumbs);
      fs().path(current).forEach((folderId, i) => {
        if (i) crumbs.append(h('span', { class: 'sep' }, '›'));
        crumbs.append(h('button', { type: 'button', onClick: () => go(folderId) }, fs().folders[folderId].name));
      });
      backBtn.disabled = !history.length;
      upBtn.disabled = !fs().folders[current].parent;

      const lockIcon = (id) => (fs().isFolderOpen(id) ? 'folder' : 'folderlock');
      const tip = current === 'bin' ? 'Restore a file to put it back where it was deleted from.'
        : fs().folders[current].lock ? 'This folder was encrypted by Mara.'
          : 'Select a file to open it.';
      details = h('div', { class: 'details' });
      clear(side).append(
        box(current === 'bin' ? 'Recycle Bin Tasks' : 'File and Folder Tasks', h('p', null, tip)),
        h('section', { class: 'taskbox details-box' }, h('h4', null, 'Details'), details),
        box('Other Places',
          sideLink('home', 'folder', 'Mara'),
          sideLink('documents', 'folder', 'My Documents'),
          sideLink('pictures', 'image', 'My Pictures'),
          sideLink('downloads', 'folder', 'Downloads'),
          sideLink('sources', lockIcon('sources'), 'Pier9_Sources'),
          sideLink('quiet', lockIcon('quiet'), 'IF_I_GO_QUIET'),
          sideLink('bin', 'bin', 'Recycle Bin')));

      const inBin = current === 'bin';
      clear(list);
      list.classList.toggle('in-bin', inBin);

      const subfolders = fs().subfolders(current);
      if (subfolders.length) list.append(group('File Folders'));
      subfolders.forEach((folderId) => {
        const folder = fs().folders[folderId];
        const locked = !fs().isFolderOpen(folderId);
        list.append(tileRow({
          icon: locked ? 'folderlock' : 'folder',
          name: folder.name,
          data: { folder: folderId },
          lines: [locked ? 'Encrypted folder' : 'File folder'],
          onClick: () => go(folderId)
        }));
      });

      const items = fs().list(current);
      if (items.length) list.append(group(inBin ? 'Deleted files' : 'Files stored in this folder'));
      items.forEach((file) => {
        // Binned files show only their icon: restoring is what lets you look inside.
        const art = inBin ? null : file.art;
        const entry = tileRow({
          icon: typeIcons[file.type],
          art,
          preview: art,
          name: file.name,
          data: { file: file.id },
          lines: inBin ? [`Deleted ${file.deleted}`, `From ${fs().folders[file.from].name}`] : [typeNames[file.type], file.modified],
          onClick: () => {
            if (inBin) {
              LS.sfx.play('error');
              status.textContent = `Restore “${file.name}” before opening it.`;
            } else {
              LS.shell.openFile(file.id);
            }
          }
        });
        if (inBin) entry.append(h('button', { type: 'button', class: 'btn small restore', onClick: () => restoreFile(file) }, 'Restore'));
        list.append(entry);
      });

      const count = subfolders.length + items.length;
      if (!count) list.append(h('p', { class: 'empty' }, 'This folder is empty.'));
      status.textContent = `${count} item${count === 1 ? '' : 's'}`;
      LS.wm.setTitle(win.id, fs().folders[current].name);
      showDetails(fs().folders[current].name, [fs().folders[current].lock ? 'Encrypted folder' : 'File folder', status.textContent]);
    }

    views[win.id] = go;
    win.cleanup.push(LS.store.subscribe(render), () => { delete views[win.id]; });
    render();
  }

  LS.shell.registerApp('files', { name: 'My Documents', glyph: 'folder', open: (folder) => open(folder) });
  LS.shell.registerApp('bin', { name: 'Recycle Bin', glyph: 'bin', open: () => open('bin', 'bin') });
  LS.files = { open, promptPassword };
})(window.LS);
