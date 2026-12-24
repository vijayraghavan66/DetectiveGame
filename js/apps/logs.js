/* Event Viewer: the system log with source filters and search. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;

  const filters = [
    ['all', 'All', () => true],
    ['security', 'Security', (e) => e.source === 'remote' || e.source === 'vault'],
    ['files', 'Files', (e) => e.source === 'files'],
    ['system', 'System', (e) => e.source === 'power' || e.source === 'net' || e.source === 'system']
  ];

  function open() {
    LS.wm.open({
      id: 'logs',
      app: 'logs',
      glyph: 'logs',
      title: 'Event Viewer',
      width: 760,
      height: 460,
      build: (body) => {
        body.classList.add('logs');
        let filter = filters[0];
        const table = h('div', { class: 'log-table', role: 'table' });
        const levels = { info: 'info', warn: 'warn', error: 'error' };
        const search = h('input', { type: 'search', placeholder: 'Search log…', 'aria-label': 'Search log', onInput: () => render() });
        const chips = filters.map((f) => h('button', { type: 'button', class: 'chip', onClick: () => { filter = f; render(); } }, f[1]));

        function render() {
          chips.forEach((chip, i) => chip.classList.toggle('active', filters[i] === filter));
          const query = search.value.trim().toLowerCase();
          const rows = LS.story.logs.filter((e) => filter[2](e) && `${e.at} ${e.source} ${e.text}`.toLowerCase().includes(query));
          clear(table);
          table.append(h('div', { class: 'log head', role: 'row' }, h('span', null, 'Type'), h('span', null, 'Date and time'), h('span', null, 'Source'), h('span', null, 'Event'), h('i')));
          rows.forEach((e) => table.append(h('div', { class: `log ${e.level}`, role: 'row' },
            LS.xp(levels[e.level]), h('time', null, e.at), h('b', null, e.source), h('span', null, e.text),
            e.clue ? LS.shell.pinButton(e.clue, true) : h('i'))));
          if (!rows.length) table.append(h('p', { class: 'empty' }, 'No matching entries.'));
        }

        body.append(
          h('div', { class: 'menubar', 'aria-hidden': 'true' }, ['File', 'Action', 'View', 'Help'].map((t) => h('span', null, t))),
          h('div', { class: 'toolbar' }, chips, h('span', { class: 'spacer' }), search), table);
        render();
        // Start at the night she left.
        const night = [...table.children].find((el) => el.textContent.includes('18 Dec 22:41'));
        if (night) table.scrollTop = night.offsetTop - table.firstChild.offsetHeight;
      }
    });
  }

  LS.shell.registerApp('logs', { name: 'Event Viewer', glyph: 'logs', open });
})(window.LS);
