/* A small shell over the in-game file system, including the final decrypt step. */
(function (LS) {
  'use strict';

  const { h } = LS;
  const fs = () => LS.story.fs;
  const HEADER = 'VSPR1\n';

  /* Repeating-key XOR + base64. Theatrical, not secure. */
  function xor(bytes, key) {
    const k = new TextEncoder().encode(key);
    return bytes.map((b, i) => b ^ k[i % k.length]);
  }

  let cipher = null;
  function cipherText() {
    if (!cipher) {
      const bytes = xor(new TextEncoder().encode(HEADER + LS.story.finalMessage), 'okafor');
      const b64 = btoa(String.fromCharCode(...bytes));
      cipher = `-----BEGIN VESPER SEALED FILE-----\n${b64.match(/.{1,56}/g).join('\n')}\n-----END VESPER SEALED FILE-----`;
    }
    return cipher;
  }

  function decode(key) {
    const b64 = cipherText().split('\n').slice(1, -1).join('');
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return new TextDecoder().decode(xor(bytes, key));
  }

  const dirNames = {
    home: 'C:\\Mara', documents: 'C:\\Mara\\My Documents', pictures: 'C:\\Mara\\My Pictures', downloads: 'C:\\Mara\\Downloads',
    sources: 'C:\\Mara\\My Documents\\Pier9_Sources', quiet: 'C:\\Mara\\IF_I_GO_QUIET', bin: 'C:\\RECYCLER'
  };
  const aliases = { documents: 'documents', pictures: 'pictures', recycler: 'bin', bin: 'bin', recycle: 'bin' };

  function resolveDir(path, cwd) {
    const clean = String(path || '').replace(/"/g, '').replace(/\//g, '\\').replace(/\\+$/, '');
    if (!clean || clean === '~' || clean.toLowerCase() === 'c:' || clean.toLowerCase() === 'c:\\mara') return 'home';
    if (clean === '.') return cwd;
    if (clean === '..') return fs().folders[cwd].parent || 'home';
    const tail = clean.split('\\').pop().toLowerCase();
    return aliases[tail] || Object.keys(dirNames).find((id) => fs().folders[id].name.toLowerCase() === tail) || null;
  }

  function findFile(path, cwd) {
    if (!path) return null;
    const parts = path.replace(/"/g, '').split(/[\\/]/);
    const name = parts.pop().toLowerCase();
    const scope = parts.length ? resolveDir(parts.join('/'), cwd) : cwd;
    const here = scope ? fs().list(scope).find((f) => f.name.toLowerCase() === name) : null;
    if (here || parts.length) return here || null;
    return fs().all().find((f) => fs().exists(f) && f.name.toLowerCase() === name) || null;
  }

  function open() {
    LS.wm.open({ id: 'terminal', app: 'terminal', glyph: 'terminal', title: 'Command Prompt', width: 660, height: 440, build });
    const input = LS.wm.get('terminal').body.querySelector('.term-input');
    if (input && !LS.wm.isCompact()) input.focus();
  }

  function build(body) {
    body.classList.add('terminal');
    let cwd = 'home';
    const history = [];
    let cursor = 0;
    const output = h('div', { class: 'term-output', role: 'log', 'aria-live': 'polite' });
    const prompt = h('label', { class: 'term-prompt', for: 'term-input' });
    const input = h('input', { class: 'term-input', id: 'term-input', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    const form = h('form', { class: 'term-line' }, prompt, input);
    body.append(output, form);
    body.addEventListener('click', () => { if (!window.getSelection().toString()) input.focus(); });

    const paintPrompt = () => { prompt.textContent = `${dirNames[cwd]}>`; };
    const print = (text, cls) => {
      output.append(h('pre', { class: cls || '' }, text));
      body.scrollTop = body.scrollHeight;
    };

    const locked = (dir) => !fs().isFolderOpen(dir);
    const deny = (dir) => print(`${fs().folders[dir].name}: permission denied (encrypted — unlock it in Files)`, 'err');

    const commands = {
      help: () => print([
        'DIR [folder]            list files          (also: ls)',
        'CD <folder>             change folder',
        'TYPE <file>             print a text file   (also: cat)',
        'OPEN <file>             open a file in its program',
        'LOGS [word]             search the event log',
        'DECRYPT <file> <key>    unseal a sealed file',
        'WHOAMI · DATE · CLS · HINT'
      ].join('\n')),
      ls: (args) => {
        const path = args.filter((a) => !a.startsWith('-')).join(' ');
        const dir = path ? resolveDir(path, cwd) : cwd;
        if (!dir) return print(`ls: ${path}: no such directory`, 'err');
        if (locked(dir)) return deny(dir);
        const names = [
          ...fs().subfolders(dir).map((id) => `${fs().folders[id].name}/${locked(id) ? '  [encrypted]' : ''}`),
          ...fs().list(dir).map((f) => f.name)
        ];
        print(names.join('\n') || '(empty)');
      },
      cd: (args) => {
        const path = args.join(' ');
        if (!path) return print(dirNames[cwd]);
        const dir = resolveDir(path, cwd);
        if (!dir) return print(`cd: ${path}: no such directory`, 'err');
        if (locked(dir)) return deny(dir);
        cwd = dir;
        paintPrompt();
      },
      cat: (args) => {
        const path = args.join(' ');
        const file = findFile(path, cwd);
        if (!file) return print(`cat: ${path || ''}: no such file`, 'err');
        const dir = fs().folderOf(file);
        if (dir === 'bin') return print(`cat: ${file.name}: file is in the Recycle Bin — restore it first`, 'err');
        if (locked(dir)) return deny(dir);
        if (file.type === 'enc') return print(cipherText(), 'dim');
        if (file.type !== 'txt') return print(`cat: ${file.name}: binary file. Try: open ${file.name}`, 'err');
        print(file.body);
      },
      open: (args) => {
        const path = args.join(' ');
        const file = findFile(path, cwd);
        if (!file || !fs().canOpen(file)) return print(`open: ${path || ''}: cannot open (missing, deleted or encrypted)`, 'err');
        LS.shell.openFile(file.id);
      },
      logs: ([word]) => {
        const query = (word || 'remote').toLowerCase();
        const rows = LS.story.logs.filter((e) => `${e.at} ${e.source} ${e.text}`.toLowerCase().includes(query));
        print(rows.map((e) => `${e.at}  ${e.source.padEnd(8)} ${e.text}`).join('\n') || 'no matches');
      },
      grep: ([word]) => commands.logs([word]),
      decrypt: ([name, ...keyParts]) => {
        const file = findFile(name, cwd);
        if (!name || !keyParts.length) return print('usage: decrypt <file> <key>', 'err');
        if (!file || file.type !== 'enc') return print(`decrypt: ${name}: not a sealed file`, 'err');
        if (locked(fs().folderOf(file))) return deny(fs().folderOf(file));
        const key = LS.story.normalise(keyParts.join(''));
        if (!key) return print('decrypt: empty key', 'err');
        if (LS.story.hash(key) !== LS.story.keyHash) {
          LS.sfx.play('error');
          print(decode(key).replace(/[^\x20-\x7e]/g, '·').slice(0, 112), 'dim');
          return print('decrypt: integrity check failed — wrong key', 'err');
        }
        LS.sfx.play('seal');
        print(decode(key).slice(HEADER.length), 'ok');
        if (!LS.store.state.decrypted) {
          LS.store.update((s) => {
            s.decrypted = true;
            if (!s.clues.includes('final')) s.clues.push('final');
          });
          print('\n[pinned to Case Board] · PIER9_FINAL_unsealed.txt written to IF_I_GO_QUIET', 'dim');
        }
      },
      pwd: () => print(dirNames[cwd]),
      whoami: () => print('mara  (but she is not the one typing, is she?)'),
      date: () => print(`Thu 24 Dec 2026 ${LS.shell.timeText()} GMT`),
      clear: () => { output.textContent = ''; },
      hint: () => print(LS.progress.nextHint(), 'ok'),
      sudo: () => { LS.sfx.play('error'); print('Access is denied. This incident will be reported. (Not to Daniel.)', 'err'); }
    };
    Object.assign(commands, { dir: commands.ls, type: commands.cat, cls: commands.clear, start: commands.open });

    function run(line) {
      print(`${prompt.textContent} ${line}`, 'echo');
      const [name, ...args] = line.trim().split(/\s+/);
      if (!name) return;
      const command = name.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(commands, command)) commands[command](args);
      else print(`'${name}' is not recognized as an internal or external command. Type HELP.`, 'err');
    }

    function complete() {
      const space = input.value.indexOf(' ');
      const head = space < 0 ? '' : input.value.slice(0, space + 1);
      const stub = input.value.slice(head.length).toLowerCase();
      if (!stub) return;
      const pool = head
        ? [...fs().subfolders(cwd).map((id) => fs().folders[id].name), ...(locked(cwd) ? [] : fs().list(cwd).map((f) => f.name))]
        : Object.keys(commands);
      const match = pool.find((n) => n.toLowerCase().startsWith(stub));
      if (match) input.value = head + match;
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const line = input.value;
      input.value = '';
      if (line.trim()) history.push(line);
      cursor = history.length;
      run(line);
      body.scrollTop = body.scrollHeight;
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        cursor = Math.min(history.length, Math.max(0, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
        input.value = history[cursor] || '';
      } else if (event.key === 'Tab' && input.value) {
        event.preventDefault();
        complete();
      }
    });

    print('Vesper XP [Version 5.1.2600]\n(C) Copyright 2001 Vesper Systems.\n\nType HELP for a list of commands.\n');
    paintPrompt();
  }

  LS.shell.registerApp('terminal', { name: 'Command Prompt', glyph: 'terminal', open });
  LS.terminal = { cipherText };
})(window.LS);
