/* The final choice and the closing case summary. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;
  const overlay = () => document.getElementById('overlay');

  const endings = {
    publish: {
      choice: 'Publish tonight',
      blurb: 'Send everything to a national desk before anyone can stop it.',
      title: 'Front page, Boxing Day',
      text: [
        'The story lands at 06:00 on 26 December under Mara’s name. By noon, Meridian’s shares are suspended and Adrian Cole is “helping police with enquiries”. Victor Hale is arrested at the ferry terminal. Daniel Okafor resigns by text.',
        'The documents are too good to deny. They are also easy to trace. A Portguard export with an operator ID on it points straight at one gate guard. Theo loses his job and spends the winter being called a thief by men in expensive coats.',
        'Mara comes home on the 27th. She doesn’t say you were wrong. She says, quietly, “You said you’d think about Gannet.”'
      ]
    },
    prosecutor: {
      choice: 'Take it to the prosecutor',
      blurb: 'Hand the evidence over quietly and protect the source. It will be slow.',
      title: 'Sealed evidence',
      text: [
        'On 28 December a tired prosecutor reads the invoice twice, then closes her office door. Theo is entered into the file as “Witness G” and nobody outside that room learns otherwise.',
        'Daniel is the first to fold: he trades everything he knows for a lighter sentence, including who phoned him at 22:30 on the 18th. Meridian’s lawyers stall until spring.',
        'In April, Hale and Cole are charged. Mara watches from the back of the court, then goes outside and files the story she was always going to write.'
      ]
    },
    mara: {
      choice: 'Drive to Skerry first',
      blurb: 'It’s her story, and her life. Find her and decide together.',
      title: 'Where the herons are',
      text: [
        'You leave before dawn on Christmas morning. The road runs out two miles short and you walk the rest along the water. There is smoke from a stovepipe, and a heron that refuses to move.',
        'Mara opens the door holding an oar like a cricket bat. Then she sees Priya’s scarf around your neck, and sits down on the step, and can’t speak for a while.',
        'You redo the documents together at her father’s table: every operator ID and name that could find Theo, gone. She sends it to the prosecutor and the press in the same minute. “Now they can’t bury it,” she says, “and they can’t find him.” Biscuit is very pleased to see her.'
      ]
    }
  };

  const timeline = [
    ['2 Nov', 'Daniel pairs his loaner, LNT-07, to Mara’s laptop.'],
    ['10 Dec 22:00', 'Night cover at Pier 9 is cancelled by the client.'],
    ['10 Dec 22:58', 'Card ··4471 buys two jerry cans and a lighter.'],
    ['10 Dec 23:31', 'Victor Hale’s car enters Pier 9.'],
    ['10 Dec 23:47', 'Power dies. The gatehouse clock stops.'],
    ['11 Dec 00:05', 'The alarm is finally raised.'],
    ['12 Dec', 'Hale invoices Meridian. Cole approves it.'],
    ['18 Dec 22:41', 'Daniel slips: “Is Gannet all right?”'],
    ['18 Dec 22:53', 'Warned by Theo, Mara leaves without the laptop.'],
    ['19 Dec 01:52', 'LNT-07 logs in, tries her folders, bins two files.']
  ];

  function screen(className, children, actions) {
    const root = overlay();
    clear(root).append(h('div', { class: `ending ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Case outcome' },
      h('div', { class: 'wizard' },
        h('header', { class: 'dlg-bar' }, h('span', null, 'Case File — Pier 9'),
          h('button', { type: 'button', class: 'win-btn win-btn-close', 'aria-label': 'Back to desktop', html: LS.icon('close', 14), onClick: () => close() })),
        h('div', { class: 'wizard-main' },
          h('div', { class: 'wizard-banner' }, h('span', null, 'Last Saved 02:14'), LS.xp('board')),
          h('div', { class: 'ending-inner' }, children)),
        h('div', { class: 'ending-actions' }, actions))));
    const first = root.querySelector('.choice, .ending-actions .btn');
    if (first) first.focus({ preventScroll: true });
  }

  const close = () => clear(overlay());

  function choose() {
    screen('choosing', [
      h('p', { class: 'eyebrow' }, 'All four findings hold up'),
      h('h2', null, 'What happens next?'),
      h('p', null, 'You know who lit it, who paid, who sold her out and where she is. Daniel is typing.'),
      h('div', { class: 'choices' }, Object.entries(endings).map(([id, e]) => h('button', { type: 'button', class: 'choice', dataset: { ending: id }, onClick: () => {
        LS.store.update((s) => { s.ending = id; });
        LS.sfx.play('seal');
        show();
      } }, h('span', null, h('strong', null, e.choice), h('span', null, e.blurb)))))
    ], h('button', { type: 'button', class: 'btn', onClick: close }, 'Not yet'));
  }

  function show() {
    const state = LS.store.state;
    const ending = endings[state.ending];
    if (!ending) return choose();
    const minutes = Math.floor(state.solvedAt / 60);
    const seconds = String(state.solvedAt % 60).padStart(2, '0');
    const total = Object.keys(LS.story.clues).length;
    const stat = (value, label) => h('div', null, h('strong', null, value), h('span', null, label));

    screen('summary', [
      h('p', { class: 'eyebrow' }, `Case closed · ${ending.choice}`),
      h('h2', null, ending.title),
      ending.text.map((p, i) => h('p', { class: 'reveal', style: `animation-delay:${0.2 + i * 0.5}s` }, p)),
      h('div', { class: 'stats' },
        stat(`${minutes}:${seconds}`, 'time on the case'),
        stat(`${state.clues.length}/${total}`, 'clues pinned'),
        stat(String(LS.progress.hintsUsed()), 'hints used')),
      h('h3', null, 'Your findings'),
      h('ul', { class: 'verdicts' },
        h('li', null, h('b', null, 'Set the fire: '), 'Victor Hale'),
        h('li', null, h('b', null, 'Paid for it: '), 'Adrian Cole'),
        h('li', null, h('b', null, 'Sold Mara out: '), 'Daniel Okafor'),
        h('li', null, h('b', null, 'Mara: '), 'alive, at her father’s boathouse')),
      h('h3', null, 'What actually happened'),
      h('ol', { class: 'timeline' }, timeline.map(([when, what]) => h('li', null, h('time', null, when), h('span', null, what))))
    ], [
        h('button', { type: 'button', class: 'btn primary', onClick: close }, 'Return to desktop'),
        h('button', { type: 'button', class: 'btn', onClick: () => { LS.store.update((s) => { s.ending = null; }); choose(); } }, 'Choose differently'),
        h('button', { type: 'button', class: 'btn danger', onClick: () => { close(); LS.shell.confirmReset(); } }, 'Reset Case')
    ]);
  }

  LS.ending = { choose, show, close };
})(window.LS);
