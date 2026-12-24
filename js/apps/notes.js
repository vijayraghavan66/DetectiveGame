/* Sticky Notes: Mara's notes plus one the player can write on. */
(function (LS) {
  'use strict';

  const { h } = LS;

  function open() {
    LS.wm.open({
      id: 'notes',
      app: 'notes',
      glyph: 'note',
      title: 'Sticky Notes',
      width: 680,
      height: 500,
      build: (body) => {
        const scratch = h('textarea', {
          'aria-label': 'Your own notes',
          placeholder: 'Your notes. Saved automatically…',
          spellcheck: 'false',
          onInput: (event) => {
            LS.store.state.scratch = event.target.value;
            LS.store.save();
          }
        });
        scratch.value = LS.store.state.scratch;

        body.append(h('div', { class: 'stickies' },
          LS.story.notes.map((note) => h('article', { class: `sticky ${note.color}` },
            h('header', null, h('h3', null, note.title), h('time', null, note.date)),
            h('p', null, note.body),
            LS.shell.pinButton(note.clue))),
          h('article', { class: 'sticky mine' }, h('header', null, h('h3', null, 'your notes')), scratch)));
      }
    });
  }

  LS.shell.registerApp('notes', { name: 'Sticky Notes', glyph: 'note', open });
})(window.LS);
