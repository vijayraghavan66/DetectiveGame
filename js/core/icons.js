/* Chunky, glossy, early-2000s style icons, drawn from scratch as SVG. */
(function (LS) {
  'use strict';

  const grad = (id, top, bottom) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;

  const folderBase =
    `<defs>${grad('b', '#f4cd5c', '#c98a12')}${grad('f', '#fff5b8', '#eab52e')}</defs>` +
    '<path d="M4 12q0-3 3-3h11l4 4h19q3 0 3 3v5H4z" fill="url(#b)" stroke="#8d600a"/>' +
    '<path d="M9 13l30 1 1 12H8z" fill="#fff" stroke="#a9a99c"/>' +
    '<path d="M3 19q0-2 2-2h38q2 0 2 2l-3 20q-.4 2-2 2H8q-1.6 0-2-2z" fill="url(#f)" stroke="#9a6c0e"/>' +
    '<path d="M5 19h38" stroke="#fffbe0" stroke-width="2" opacity=".8"/>';

  const padlock = (x, y) =>
    `<g transform="translate(${x} ${y})"><path d="M5 10V7a6 6 0 0 1 12 0v3" fill="none" stroke="#5f6670" stroke-width="3.4"/>` +
    '<rect x="1" y="9" width="20" height="15" rx="2" fill="#ffd34d" stroke="#8a5a00" stroke-width="1.4"/>' +
    '<circle cx="11" cy="15" r="2.4" fill="#5c3b00"/><path d="M10 16h2v5h-2z" fill="#5c3b00"/></g>';

  const page =
    `<defs>${grad('p', '#ffffff', '#dfe7f5')}</defs>` +
    '<path d="M9 3h22l9 9v32q0 1-1 1H9q-1 0-1-1V4q0-1 1-1z" fill="url(#p)" stroke="#5b6b8c"/>' +
    '<path d="M31 3v9h9z" fill="#b9c8e6" stroke="#5b6b8c"/>';

  const shapes = {
    folder: folderBase,
    folderlock: folderBase + padlock(24, 22),

    bin: `<defs>${grad('g', '#f4fbff', '#9db6c9')}</defs>` +
      '<path d="M9 13h30l-4 29q-.4 3-3.4 3H16.400q-3 0-3.400-3z" fill="url(#g)" stroke="#4c687f" stroke-width="1.3"/>' +
      '<path d="M16 18l2 22M24 18v22M32 18l-2 22" stroke="#6f8ca3" stroke-width="1.6" opacity=".6"/>' +
      '<ellipse cx="24" cy="13" rx="17" ry="5" fill="#dceaf4" stroke="#4c687f" stroke-width="1.3"/>' +
      '<ellipse cx="24" cy="13" rx="12" ry="2.800" fill="#7f9bb1"/>' +
      '<g fill="none" stroke="#2f9a3a" stroke-width="3" stroke-linejoin="round"><path d="M20 27l4-6 4 6"/><path d="M30 30l3 6h-7"/><path d="M22 36h-7l3-6"/></g>',

    chat: `<defs>${grad('a', '#9fd0ff', '#1f66d6')}${grad('c', '#c9f59a', '#3b9b25')}</defs>` +
      '<path d="M4 9q0-4 4-4h22q4 0 4 4v13q0 4-4 4H17l-9 8 2-8H8q-4 0-4-4z" fill="url(#a)" stroke="#134a9c" stroke-width="1.3"/>' +
      '<path d="M18 22q0-4 4-4h18q4 0 4 4v11q0 4-4 4h-2l2 8-9-8h-9q-4 0-4-4z" fill="url(#c)" stroke="#2a7018" stroke-width="1.3"/>' +
      '<path d="M8 10q10-4 22 0" stroke="#fff" stroke-width="2.400" fill="none" opacity=".75"/>' +
      '<g fill="#fff"><circle cx="25" cy="27.500" r="2"/><circle cx="31" cy="27.500" r="2"/><circle cx="37" cy="27.500" r="2"/></g>',

    note: `<defs>${grad('y', '#fff9a8', '#f2d13e')}</defs>` +
      '<path d="M7 7h34v26L31 43H7z" fill="url(#y)" stroke="#9a7d10" stroke-width="1.2"/>' +
      '<path d="M31 43V33h10z" fill="#d8b52a" stroke="#9a7d10"/>' +
      '<path d="M13 17h22M13 23h22M13 29h14" stroke="#6d5a12" stroke-width="2"/>' +
      '<circle cx="24" cy="8" r="4.500" fill="#e0382c" stroke="#7a1710"/><circle cx="22.500" cy="6.500" r="1.500" fill="#ffb3ac"/>',

    image: `<defs>${grad('s', '#3f8fe8', '#bfe2ff')}${grad('h', '#8fd14f', '#3c7d1c')}</defs>` +
      '<rect x="4" y="8" width="40" height="33" rx="2" fill="#fff" stroke="#6b7690" stroke-width="1.3"/>' +
      '<rect x="8" y="12" width="32" height="25" fill="url(#s)"/>' +
      '<circle cx="32" cy="19" r="4" fill="#ffe66b"/>' +
      '<path d="M8 30q9-11 18-2t14-4v13H8z" fill="url(#h)"/>',

    terminal: `<defs>${grad('t', '#3d95ff', '#0a4fd0')}</defs>` +
      '<rect x="3" y="7" width="42" height="34" rx="3" fill="url(#t)" stroke="#08348c"/>' +
      '<rect x="6" y="15" width="36" height="23" fill="#000"/>' +
      '<rect x="36" y="9.500" width="6" height="3.800" rx="1" fill="#e2572f"/>' +
      '<path d="M10 20l5 4-5 4" fill="none" stroke="#e8e8e8" stroke-width="2.200"/><path d="M18 30h9" stroke="#e8e8e8" stroke-width="2.200"/>',

    logs: `<defs>${grad('k', '#7fb2ff', '#2459b8')}</defs>` +
      '<path d="M8 5h26q2 0 2 2v34H10q-2 0-2-2z" fill="url(#k)" stroke="#143a80"/>' +
      '<path d="M13 8h20v30H13z" fill="#fff"/>' +
      '<path d="M16 14h14M16 19h14M16 24h9M16 29h7" stroke="#5a6a8a" stroke-width="2"/>' +
      '<circle cx="31" cy="30" r="9" fill="#cfeaff" fill-opacity=".85" stroke="#59636e" stroke-width="3"/>' +
      '<path d="M37 36l8 8" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round"/>',

    board: '<rect x="3" y="7" width="42" height="34" rx="2" fill="#a8702f" stroke="#5c3a12"/>' +
      '<rect x="7" y="11" width="34" height="26" fill="#d9ab6b"/>' +
      '<path d="M15 19l18 2-9 11z" fill="none" stroke="#c0261f" stroke-width="1.6"/>' +
      '<g fill="#fff" stroke="#8a8a7a"><path d="M9 15h12v10H9z"/><path d="M28 17h11v11H28z"/><path d="M18 28h12v8H18z"/></g>' +
      '<g fill="#d8332a"><circle cx="15" cy="16" r="2.400"/><circle cx="33" cy="18" r="2.400"/><circle cx="24" cy="29" r="2.400"/></g>',

    text: page + '<path d="M14 17h18M14 22h20M14 27h20M14 32h20M14 37h12" stroke="#4a6fb5" stroke-width="1.8"/>',
    pdf: page + '<rect x="4" y="24" width="28" height="13" rx="2" fill="#d2342a" stroke="#7d140e"/>' +
      '<text x="18" y="34" font-family="Tahoma,Arial" font-size="10" font-weight="bold" fill="#fff" text-anchor="middle">PDF</text>' +
      '<path d="M14 13h13M14 18h20" stroke="#8a9ab8" stroke-width="1.8"/>',
    enc: page + '<path d="M14 14h13M14 19h20" stroke="#8a9ab8" stroke-width="1.8"/>' + padlock(14, 20),

    info: '<circle cx="24" cy="24" r="20" fill="#2a6fe0" stroke="#0e3d94" stroke-width="2"/><path d="M24 21v15" stroke="#fff" stroke-width="6"/><circle cx="24" cy="13" r="4" fill="#fff"/>',
    warn: '<path d="M24 4l21 39H3z" fill="#ffd32a" stroke="#8a6500" stroke-width="2.500" stroke-linejoin="round"/><path d="M24 17v13" stroke="#111" stroke-width="5"/><circle cx="24" cy="37" r="3" fill="#111"/>',
    error: '<circle cx="24" cy="24" r="20" fill="#e0382c" stroke="#8a140c" stroke-width="2"/><path d="M15 15l18 18M33 15L15 33" stroke="#fff" stroke-width="6"/>',

    offline: '<rect x="6" y="8" width="24" height="18" fill="#cfe4ff" stroke="#26436e" stroke-width="2"/><rect x="18" y="20" width="24" height="18" fill="#a9ccff" stroke="#26436e" stroke-width="2"/><path d="M26 24l16 16M42 24L26 40" stroke="#e0261c" stroke-width="5"/>',

    computer: `<defs>${grad('m', '#f6f4e8', '#bdb9a4')}${grad('n', '#8fd0ff', '#1e63d0')}</defs>` +
      '<rect x="6" y="6" width="36" height="27" rx="3" fill="url(#m)" stroke="#6d6a58"/><rect x="10" y="10" width="28" height="19" fill="url(#n)" stroke="#31476e"/>' +
      '<path d="M19 33h10l2 6H17z" fill="#d5d2c0" stroke="#6d6a58"/><rect x="11" y="39" width="26" height="4" rx="2" fill="url(#m)" stroke="#6d6a58"/><path d="M12 13q8-3 18 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>',

    globe: `<defs><radialGradient id="w" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#d7f0ff"/><stop offset=".5" stop-color="#3f97e8"/><stop offset="1" stop-color="#0d3f96"/></radialGradient></defs>` +
      '<circle cx="24" cy="24" r="18" fill="url(#w)" stroke="#0a2f70"/><path d="M14 14q7-3 10 2t-3 8-9 1zM28 25q8-2 11 3t-6 11q-6-1-4-7z" fill="#57b83c" stroke="#2c7a18"/>' +
      '<ellipse cx="24" cy="24" rx="22" ry="8" fill="none" stroke="#f4b52a" stroke-width="3" transform="rotate(-24 24 24)"/>',

    taskmgr: '<rect x="4" y="6" width="40" height="36" rx="3" fill="#ece9d8" stroke="#5c6275"/><rect x="4" y="6" width="40" height="8" rx="3" fill="#2a6fe0"/><rect x="8" y="18" width="32" height="20" fill="#03140a"/>' +
      '<path d="M8 23h32M8 28h32M8 33h32M16 18v20M24 18v20M32 18v20" stroke="#14603a"/><path d="M8 34l6-3 4 2 5-11 5 8 4-3 8 4" fill="none" stroke="#3dff7a" stroke-width="2"/>',

    calc: `<defs>${grad('q', '#dfe6f7', '#8d9cc4')}</defs><rect x="9" y="4" width="30" height="40" rx="3" fill="url(#q)" stroke="#475378"/><rect x="13" y="8" width="22" height="9" fill="#d6f2c8" stroke="#5c7a50"/>` +
      '<g fill="#fff" stroke="#59648a"><path d="M13 21h5v5h-5zM21 21h5v5h-5zM13 29h5v5h-5zM21 29h5v5h-5zM13 37h5v4h-5zM21 37h5v4h-5z"/></g><g fill="#e8663a" stroke="#8a2f10"><path d="M29 21h6v5h-6zM29 29h6v12h-6z"/></g>',

    paint: '<path d="M24 6C12 6 4 14 4 23s9 17 18 17c5 0 3-5 6-7s8 1 12-3c8-10-2-24-16-24z" fill="#f3d9a4" stroke="#8a6428" stroke-width="1.5"/>' +
      '<g stroke="#00000055"><circle cx="14" cy="19" r="4" fill="#e0382c"/><circle cx="24" cy="14" r="4" fill="#2a6fe0"/><circle cx="34" cy="19" r="4" fill="#3fae32"/><circle cx="15" cy="30" r="4" fill="#ffd32a"/></g>' +
      '<path d="M26 34L43 8l3 2-15 27z" fill="#a8702f" stroke="#5c3a12"/><path d="M26 34q-6 2-5 9 7 1 10-6z" fill="#333"/>',

    media: `<defs>${grad('r', '#ffb45a', '#d9540f')}</defs><circle cx="24" cy="24" r="20" fill="url(#r)" stroke="#8a3608" stroke-width="1.5"/><circle cx="24" cy="24" r="14" fill="#fff" opacity=".22"/><path d="M19 14l16 10-16 10z" fill="#fff" stroke="#8a3608"/>`,

    control: '<rect x="5" y="8" width="38" height="32" rx="3" fill="#f4f2e6" stroke="#6d6a58"/><path d="M12 16h24M12 24h24M12 32h24" stroke="#8d9ab8" stroke-width="3"/>' +
      '<g stroke="#00000066"><circle cx="30" cy="16" r="4.500" fill="#2a6fe0"/><circle cx="18" cy="24" r="4.500" fill="#3fae32"/><circle cx="28" cy="32" r="4.500" fill="#e2572f"/></g>',

    run: '<rect x="4" y="10" width="40" height="28" rx="3" fill="#fff" stroke="#35508c" stroke-width="1.5"/><rect x="4" y="10" width="40" height="7" rx="3" fill="#2a6fe0"/><path d="M12 23l7 5-7 5" fill="none" stroke="#2f9a3a" stroke-width="3.500"/><path d="M22 33h14" stroke="#333" stroke-width="3"/>',

    desktop: '<rect x="5" y="7" width="38" height="28" rx="2" fill="#4f9be8" stroke="#1d3f73" stroke-width="2"/><path d="M5 30q12-10 24-2t14-4v11H5z" fill="#62b53c"/><rect x="5" y="31" width="38" height="4" fill="#2458c8"/><path d="M17 42h14l-3-7h-8z" fill="#cfccba" stroke="#6d6a58"/>',

    logo: `<defs><radialGradient id="o" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#ffd978"/><stop offset="1" stop-color="#d9741a"/></radialGradient></defs>` +
      '<path d="M30 4a20 20 0 1 0 14 30A17 17 0 0 1 30 4z" fill="url(#o)" stroke="#8a4608" stroke-width="1.500"/>' +
      '<path d="M37 9l2.400 5.600 5.600 2.400-5.600 2.400L37 25l-2.400-5.600L29 17l5.600-2.400z" fill="#fff" stroke="#8a4608"/>'
  };

  const cache = {};
  function url(name) {
    if (!cache[name]) {
      const body = shapes[name] || shapes.text;
      cache[name] = 'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${body}</svg>`);
    }
    return cache[name];
  }

  /** An icon as an <img>, so gradient ids never collide in the page. */
  function xp(name, className) {
    return LS.h('img', { class: className || 'xp', src: url(name), alt: '', draggable: 'false' });
  }

  const byApp = { files: 'folder', messages: 'chat', notes: 'note', photos: 'image', reader: 'text', readme: 'text' };

  /** The icon for an app, used on the desktop, start menu, title bars and taskbar. */
  function tile(app, glyph) {
    const name = shapes[glyph] ? glyph : byApp[app] || app;
    return xp(name, 'tile');
  }

  Object.assign(LS, { xp, tile, iconURL: url });
})(window.LS);
