/* Accessories: Calculator, Paint and a Media Player with a few synthesised tunes. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;

  /* ---------- Calculator ---------- */
  function openCalc() {
    LS.wm.open({
      id: 'calc', app: 'calc', glyph: 'calc', title: 'Calculator', width: 300, height: 340,
      build: (body, win) => {
        let shown = '0';
        let total = null;
        let pending = null;
        let fresh = true;
        const screen = h('output', { class: 'calc-screen', 'aria-live': 'polite' }, shown);
        const ops = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
        const format = (n) => (Number.isFinite(n) ? String(Number(n.toPrecision(12))) : 'Cannot divide by zero');

        function press(key) {
          if (/^[0-9.]$/.test(key)) {
            if (fresh) { shown = key === '.' ? '0.' : key; fresh = false; }
            else if (!(key === '.' && shown.includes('.')) && shown.length < 16) shown = shown === '0' && key !== '.' ? key : shown + key;
          } else if (key === 'C') {
            shown = '0'; total = null; pending = null; fresh = true;
          } else if (key === '←') {
            if (!fresh) shown = shown.slice(0, -1) || '0';
          } else if (key === '±') {
            if (Number(shown)) shown = format(-Number(shown));
          } else {
            const value = Number(shown) || 0;
            if (pending && !fresh) total = ops[pending](total, value);
            else if (!pending) total = value;
            if (pending || key !== '=') shown = format(total);
            pending = key === '=' ? null : key;
            fresh = true;
          }
          screen.textContent = shown;
        }

        const keys = ['C', '←', '±', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
        body.classList.add('calc');
        body.append(screen, h('div', { class: 'calc-keys' }, keys.map((key) => h('button', {
          type: 'button', class: `btn${/[0-9.]/.test(key) ? '' : ' op'}${key === '=' ? ' wide' : ''}`, onClick: () => press(key)
        }, key))));

        const typed = { '-': '−', '*': '×', '/': '÷', Enter: '=', Backspace: '←', Escape: 'C', Delete: 'C' };
        win.el.addEventListener('keydown', (event) => {
          const key = typed[event.key] || event.key;
          if (!keys.includes(key)) return;
          event.preventDefault();
          press(key);
        });
        win.el.tabIndex = -1;
        setTimeout(() => win.el.focus(), 0);
      }
    });
  }

  /* ---------- Paint ---------- */
  let picture = null;   // the drawing survives closing the window, not a reload
  const colours = ['#000000', '#7f7f7f', '#880015', '#ed1c24', '#ff7f27', '#fff200', '#22b14c', '#00a2e8', '#3f48cc', '#a349a4', '#ffffff', '#c3c3c3', '#b97a57', '#ffaec9', '#b5e61d', '#99d9ea'];

  function openPaint() {
    LS.wm.open({
      id: 'paint', app: 'paint', glyph: 'paint', title: 'untitled — Paint', width: 640, height: 480,
      build: (body, win) => {
        let colour = colours[0];
        let size = 3;
        let erasing = false;
        const canvas = h('canvas', { width: 800, height: 500, 'aria-label': 'Drawing area' });
        const ctx = canvas.getContext('2d');
        const blank = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 800, 500); };
        blank();
        if (picture) {
          const saved = new Image();
          saved.onload = () => ctx.drawImage(saved, 0, 0);
          saved.src = picture;
        }

        const point = (e) => {
          const box = canvas.getBoundingClientRect();
          return [(e.clientX - box.left) * (800 / box.width), (e.clientY - box.top) * (500 / box.height)];
        };
        let last = null;
        const stroke = (to) => {
          ctx.strokeStyle = erasing ? '#fff' : colour;
          ctx.lineWidth = erasing ? size * 4 : size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(last[0], last[1]);
          ctx.lineTo(to[0], to[1]);
          ctx.stroke();
          last = to;
        };
        canvas.addEventListener('pointerdown', (e) => {
          canvas.setPointerCapture(e.pointerId);
          last = point(e);
          stroke([last[0] + 0.1, last[1]]);
        });
        canvas.addEventListener('pointermove', (e) => { if (last) stroke(point(e)); });
        ['pointerup', 'pointercancel'].forEach((t) => canvas.addEventListener(t, () => { last = null; }));

        const tools = h('div', { class: 'paint-tools' });
        const palette = h('div', { class: 'paint-palette' });
        function paintControls() {
          const tool = (label, active, onClick) => h('button', { type: 'button', class: `btn small${active ? ' primary' : ''}`, 'aria-pressed': String(active), onClick }, label);
          clear(tools).append(
            tool('Pencil', !erasing, () => { erasing = false; paintControls(); }),
            tool('Eraser', erasing, () => { erasing = true; paintControls(); }),
            ...[[3, 'Thin'], [8, 'Medium'], [18, 'Thick']].map(([n, label]) => tool(label, size === n, () => { size = n; paintControls(); })),
            tool('Clear', false, blank));
          clear(palette).append(...colours.map((c) => h('button', {
            type: 'button', class: c === colour && !erasing ? 'active' : '', style: `background:${c}`, 'aria-label': `Colour ${c}`,
            onClick: () => { colour = c; erasing = false; paintControls(); }
          })));
        }
        paintControls();
        body.classList.add('paint');
        body.append(tools, h('div', { class: 'paint-stage' }, canvas), palette);
        win.cleanup.push(() => { picture = canvas.toDataURL(); });
      }
    });
  }

  /* ---------- Media Player ---------- */
  // Notes are semitones above A3; null is a rest. All written for this game.
  const tunes = [
    { name: 'Harbour Lights', beat: 320, type: 'triangle', notes: [3, 7, 10, 15, 14, 10, 7, null, 5, 8, 12, 17, 15, 12, 8, null, 3, 7, 10, 14, 12, 10, 7, 5, 3, null, 7, null, 3, null, null, null] },
    { name: 'Night Shift', beat: 250, type: 'square', notes: [0, null, 0, 3, null, 0, 5, null, 3, null, 0, null, -2, null, -5, null, 0, null, 0, 3, null, 5, 7, null, 5, 3, 0, null, -2, 0, null, null] },
    { name: 'Low Tide', beat: 420, type: 'sine', notes: [12, null, 8, null, 5, 8, 12, null, 10, null, 7, null, 3, 7, 10, null, 8, null, 5, null, 1, 5, 8, null, 7, 5, 3, null, 0, null, null, null] }
  ];

  function openMedia() {
    LS.wm.open({
      id: 'media', app: 'media', glyph: 'media', title: 'Vesper Media Player', width: 420, height: 380,
      build: (body, win) => {
        let track = 0;
        let step = 0;
        let timer = 0;
        const bars = Array.from({ length: 20 }, () => h('i'));
        const viz = h('div', { class: 'viz', 'aria-hidden': 'true' }, bars);
        const now = h('p', { class: 'now' });
        const list = h('ol', { class: 'playlist' });
        const playButton = h('button', { type: 'button', class: 'btn primary', onClick: () => (timer ? pause() : play()) });

        function tick() {
          const tune = tunes[track];
          const note = tune.notes[step % tune.notes.length];
          if (note !== null) {
            const freq = 220 * Math.pow(2, note / 12);
            const gain = tune.type === 'square' ? 0.035 : 0.11;
            LS.sfx.note(freq, { type: tune.type, duration: tune.beat / 1000 * 2.2, gain });
            if (step % 8 === 0) LS.sfx.note(freq / 4, { type: 'sine', duration: tune.beat / 250, gain: 0.12 });
          }
          bars.forEach((bar, i) => {
            const near = note === null ? 0 : Math.max(0, 1 - Math.abs(i - (note + 5)) / 6);
            bar.style.transform = `scaleY(${0.06 + near * 0.8 + Math.random() * 0.14})`;
          });
          step++;
          if (step >= tune.notes.length * 3) pick(track + 1);
        }
        function play() {
          LS.sfx.arm();
          clearInterval(timer);
          timer = setInterval(tick, tunes[track].beat);
          render();
        }
        function pause() {
          clearInterval(timer);
          timer = 0;
          bars.forEach((bar) => { bar.style.transform = 'scaleY(.06)'; });
          render();
        }
        function pick(index) {
          track = (index + tunes.length) % tunes.length;
          step = 0;
          if (timer) play(); else render();
        }
        function render() {
          playButton.textContent = timer ? '❚❚ Pause' : '▶ Play';
          now.textContent = `${timer ? 'Playing' : 'Stopped'}: ${tunes[track].name}${LS.store.state.muted ? ' (sound is muted)' : ''}`;
          clear(list).append(...tunes.map((tune, i) => h('li', null, h('button', {
            type: 'button', class: i === track ? 'active' : '', onClick: () => { pick(i); if (!timer) play(); }
          }, tune.name))));
        }

        body.classList.add('media');
        body.append(viz, now,
          h('div', { class: 'media-controls' },
            h('button', { type: 'button', class: 'btn', onClick: () => pick(track - 1) }, '⏮ Prev'),
            playButton,
            h('button', { type: 'button', class: 'btn', onClick: () => pick(track + 1) }, 'Next ⏭')),
          list);
        win.cleanup.push(() => clearInterval(timer), LS.store.subscribe(render));
        render();
      }
    });
  }

  LS.shell.registerApp('calc', { name: 'Calculator', glyph: 'calc', open: openCalc });
  LS.shell.registerApp('paint', { name: 'Paint', glyph: 'paint', open: openPaint });
  LS.shell.registerApp('media', { name: 'Media Player', glyph: 'media', open: openMedia });
})(window.LS);
