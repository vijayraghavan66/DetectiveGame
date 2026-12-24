/* A panel pinned to the desktop: the missing-person flyer and how far the case has got. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;
  let collapsed = false;

  function render() {
    const panel = document.getElementById('poster');
    const s = LS.store.state;
    const stage = LS.progress.stage();
    const steps = LS.progress.objectives.length - 1;          // the last one is the ending itself
    const done = s.ending ? steps : Math.min(stage, steps);
    const total = Object.keys(LS.story.clues).length;

    const fold = h('button', {
      type: 'button', class: 'fold', 'aria-expanded': String(!collapsed), 'aria-label': collapsed ? 'Show case file' : 'Hide case file',
      onClick: () => { collapsed = !collapsed; render(); }
    }, collapsed ? '▾' : '▴');

    clear(panel).classList.toggle('collapsed', collapsed);
    panel.append(
      h('header', null, h('span', null, 'Case file — Pier 9'), fold),
      h('div', { class: 'poster-body' },
        h('div', { class: 'flyer' },
          h('strong', null, s.ending ? 'FOUND' : 'MISSING'),
          h('img', { src: LS.artURL('pic_mara'), alt: 'Drawing of Mara Venn' }),
          h('b', null, 'Mara Venn'),
          h('small', null, s.ending ? 'Case closed, Christmas Eve' : 'Journalist · last seen Fri 18 Dec')),
        h('h4', null, 'What now?'),
        h('p', null, LS.progress.objectives[stage]),
        h('div', { class: 'meter', role: 'img', 'aria-label': `${done} of ${steps} steps done` },
          Array.from({ length: steps }, (_, i) => h('i', { class: i < done ? 'on' : '' }))),
        h('small', { class: 'count' }, `${s.clues.length} of ${total} clues pinned`),
        h('div', { class: 'poster-actions' },
          h('button', { type: 'button', class: 'btn small', onClick: () => LS.shell.openApp('board') }, 'Case Board'),
          h('button', { type: 'button', class: 'btn small', onClick: () => LS.shell.openApp('board', 'threads') }, 'Hint'))));
  }

  LS.poster = { render };
})(window.LS);
