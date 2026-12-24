/* Atmosphere: moving scenery, the old-monitor effect and the screensaver. All cosmetic. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;
  const $ = (id) => document.getElementById(id);
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sprite = (name, cls, style) => h('img', { class: `sprite ${cls}`, src: `assets/${name}.svg`, alt: '', draggable: 'false', style });
  const bit = (cls, style) => h('i', { class: cls, style });

  /* ---------- Desktop: things that move on top of the painted wallpaper ---------- */
  // Positions are percentages of the 1600×1000 painting.
  function buildScene() {
    const scene = $('scene');
    if (scene.firstChild) return;
    scene.append(
      bit('sunglow', 'left:73.7%;top:12%'),
      sprite('cloud', 'cloud', '--w:19%;top:4%;--t:150s;--d:-30s'),
      sprite('cloud', 'cloud', '--w:11%;top:30%;--t:220s;--d:-140s;opacity:.85'),
      sprite('cloud', 'cloud', '--w:15%;top:17%;--t:185s;--d:-100s;opacity:.95'),
      sprite('cloud', 'cloud', '--w:8%;top:39%;--t:260s;--d:-55s;opacity:.75'),
      sprite('balloon', 'balloon', 'left:56%;top:27%;width:6.4%'),
      sprite('bird', 'bird', 'top:21%;width:2.2%;--d:-4s'),
      sprite('bird', 'bird', 'top:18.5%;width:1.7%;--d:-5.5s'),
      sprite('bird', 'bird', 'top:23%;width:1.9%;--d:-2.6s'),
      sprite('boat', 'boat', 'left:54%;top:62.6%;width:4.2%'),
      ...[[37, 66.6, 0], [42, 68.4, 1.2], [48, 65.6, 2.1], [58, 67, .6], [45, 67.4, 2.7], [63, 66.2, 1.7]]
        .map(([x, y, d]) => bit('glint', `left:${x}%;top:${y}%;animation-delay:${d}s`)),
      ...[0, 1.3, 2.6, 3.9].map((d) => bit('smoke', `left:32.9%;top:63.6%;animation-delay:${d}s`)),
      sprite('butterfly', 'butterfly', 'left:37%;top:88%;width:1.8%'),
      sprite('butterfly', 'butterfly second', 'left:80%;top:84%;width:1.5%'));
  }

  /* ---------- Logon screen: harbour at dusk, lighthouse beam and drifting sparks ---------- */
  function logonScenery() {
    const sparks = Array.from({ length: 26 }, (_, i) => {
      const x = (i * 37 + 11) % 100;
      return bit('spark', `left:${x}%;--t:${9 + (i % 7) * 2}s;--d:-${(i * 13) % 17}s;--s:${2 + (i % 3) * 2}px`);
    });
    return h('div', { class: 'logon-scene', 'aria-hidden': 'true' },
      h('div', { class: 'moon' }), ...sparks,
      h('div', { class: 'harbour' }, h('div', { class: 'beam' }), bit('water')));
  }

  /* ---------- Old monitor effect ---------- */
  function paintCrt() {
    const on = LS.store.state.crt;
    document.body.classList.toggle('crt-on', on);
    const button = $('crt-toggle');
    if (!button) return;
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? 'Turn screen effects off' : 'Turn screen effects on';
    button.setAttribute('aria-label', button.title);
  }

  function toggleCrt() {
    LS.store.update((s) => { s.crt = !s.crt; });
    paintCrt();
  }

  /* ---------- Screensaver: a starfield with the logo bouncing around, or fireflies ---------- */
  let idleTimer = 0;
  let saver = null;

  /** Pass a style to preview it; without one the saved choice starts after a quiet spell. */
  function startSaver(preview) {
    const kind = preview || LS.store.state.saver;
    if (saver || kind === 'none' || $('desktop').hidden || document.hidden || $('overlay').firstChild) return;
    if (!preview && calm()) return;
    const canvas = h('canvas');
    const logo = new Image();
    logo.src = LS.iconURL('logo');
    const root = h('div', { class: 'screensaver', role: 'dialog', 'aria-label': 'Screensaver. Press any key to return.' }, canvas,
      h('p', null, 'move the mouse to resume'));
    document.body.append(root);
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = window.innerWidth);
    const hgt = (canvas.height = window.innerHeight);
    const stars = Array.from({ length: 220 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
    const box = { x: w / 3, y: hgt / 3, vx: 1.6, vy: 1.2, w: Math.min(210, w * 0.55), h: 56 };
    let last = performance.now();
    const flies = Array.from({ length: 70 }, () => ({ x: Math.random() * w, y: Math.random() * hgt, a: Math.random() * 7, r: 1.5 + Math.random() * 2 }));

    const fireflies = (step, now) => {
      ctx.fillStyle = 'rgba(2, 8, 20, .22)';
      ctx.fillRect(0, 0, w, hgt);
      flies.forEach((fly) => {
        fly.a += (Math.random() - 0.5) * 0.4 * step;
        fly.x = (fly.x + Math.cos(fly.a) * step + w) % w;
        fly.y = (fly.y + Math.sin(fly.a) * step + hgt) % hgt;
        const glow = 0.45 + 0.55 * Math.abs(Math.sin(now / 700 + fly.a));
        ctx.fillStyle = `rgba(215, 255, 120, ${glow})`;
        ctx.beginPath();
        ctx.arc(fly.x, fly.y, fly.r, 0, 7);
        ctx.fill();
      });
      saver.raf = requestAnimationFrame(frame);
    };

    const frame = (now) => {
      const step = Math.min(now - last, 50) / 16.7;
      last = now;
      if (kind === 'fireflies') { fireflies(step, now); return; }
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, hgt);
      stars.forEach((star) => {
        star.z -= 0.004 * step;
        if (star.z <= 0.03) { star.z = 1; star.x = Math.random() * 2 - 1; star.y = Math.random() * 2 - 1; }
        const x = w / 2 + (star.x / star.z) * w * 0.35;
        const y = hgt / 2 + (star.y / star.z) * hgt * 0.35;
        const size = (1 - star.z) * 3 + 0.4;
        ctx.fillStyle = `rgba(255,255,255,${1 - star.z * 0.8})`;
        ctx.fillRect(x, y, size, size);
      });
      box.x += box.vx * step;
      box.y += box.vy * step;
      if (box.x <= 0 || box.x + box.w >= w) box.vx = (box.x <= 0 ? 1 : -1) * Math.abs(box.vx);
      if (box.y <= 0 || box.y + box.h >= hgt) box.vy = (box.y <= 0 ? 1 : -1) * Math.abs(box.vy);
      ctx.drawImage(logo, box.x, box.y, box.h, box.h);
      ctx.fillStyle = '#fff';
      ctx.font = 'italic 700 34px "Trebuchet MS", Tahoma, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText('Vesper', box.x + box.h + 8, box.y + box.h / 2, box.w - box.h - 8);
      saver.raf = requestAnimationFrame(frame);
    };
    saver = { root, raf: requestAnimationFrame(frame), since: performance.now() };
  }

  function stopSaver() {
    if (!saver) return;
    cancelAnimationFrame(saver.raf);
    saver.root.remove();
    saver = null;
  }

  function activity(event) {
    if (saver) {
      // Ignore the jitter of the pointer in the first moment, and swallow the waking key or click.
      if (performance.now() - saver.since < 400) return;
      if (event.type !== 'pointermove') { event.preventDefault(); event.stopPropagation(); }
      stopSaver();
    }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => startSaver(), LS.store.state.saverWait * 1000);
  }

  function init() {
    document.body.append(h('div', { class: 'crt', 'aria-hidden': 'true' }));
    ['pointermove', 'pointerdown', 'keydown', 'wheel'].forEach((type) => document.addEventListener(type, activity, { capture: true }));
    paintCrt();
    activity({ type: 'start' });
  }

  function clearScene() { clear($('scene')); }

  LS.fx = { init, buildScene, clearScene, logonScenery, paintCrt, toggleCrt, startSaver, stopSaver };
})(window.LS);
