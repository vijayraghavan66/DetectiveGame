/* Case Board: pinned evidence on a cork board, open threads, and the final findings. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;
  let showTab = null;

  function open(tab) {
    LS.wm.open({ id: 'board', app: 'board', glyph: 'board', title: 'Case Board — Pier 9', width: 820, height: 580, build });
    if (tab) showTab(tab);
  }

  function build(body, win) {
    body.classList.add('board');
    let current = 'evidence';
    let observer = null;
    const tabs = [['evidence', 'Evidence'], ['threads', 'Open threads'], ['findings', 'File findings']];
    const tabBar = h('div', { class: 'tabs', role: 'tablist' });
    const panel = h('div', { class: 'tab-panel' });
    body.append(tabBar, panel);

    function renderTabs() {
      clear(tabBar).append(...tabs.map(([id, label]) => h('button', {
        type: 'button', role: 'tab', 'aria-selected': String(id === current), class: id === current ? 'active' : '',
        onClick: () => show(id)
      }, id === 'evidence' ? `${label} (${LS.store.state.clues.length})` : label)));
    }

    function show(id) {
      current = id;
      render();
    }

    function render() {
      const scroll = panel.scrollTop;
      if (observer) { observer.disconnect(); observer = null; }
      renderTabs();
      clear(panel);
      panel.className = `tab-panel ${current}`;
      ({ evidence, threads, findings })[current]();
      panel.scrollTop = scroll;
    }

    /* ----- Evidence: suspects on top, index cards below, red string between ----- */
    function evidence() {
      const { people, clues } = LS.story;
      const pinned = LS.store.state.clues;
      const strings = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      strings.setAttribute('class', 'strings');
      strings.setAttribute('aria-hidden', 'true');
      const personEls = {};
      const suspects = h('div', { class: 'suspects' }, Object.entries(people).map(([id, p]) => {
        personEls[id] = h('div', { class: 'suspect' },
          h('img', { class: 'avatar', src: LS.artURL(`pic_${id}`), alt: '', style: `border-color:${p.color}` }),
          h('strong', null, p.name), h('small', null, p.role));
        return personEls[id];
      }));
      const links = [];
      const cards = h('div', { class: 'cards' }, pinned.filter((id) => clues[id]).map((id, i) => {
        const clue = clues[id];
        const card = h('article', { class: 'card', style: `--tilt:${((i * 37) % 5) - 2}deg` },
          h('h3', null, clue.title), h('p', null, clue.detail), h('small', null, clue.source));
        clue.people.forEach((person) => links.push([personEls[person], card, person]));
        return card;
      }));
      const cork = h('div', { class: 'cork' }, strings, suspects, cards);
      if (!pinned.length) cork.append(h('p', { class: 'empty' }, 'Nothing pinned yet. Look for the pin button on notes, messages, files and logs.'));
      panel.append(cork);

      const draw = () => {
        const base = cork.getBoundingClientRect();
        strings.setAttribute('width', cork.clientWidth);
        strings.setAttribute('height', cork.scrollHeight);
        strings.textContent = '';
        links.forEach(([from, to]) => {
          const a = from.getBoundingClientRect();
          const b = to.getBoundingClientRect();
          const x1 = a.left - base.left + a.width / 2;
          const y1 = a.bottom - base.top - 4;
          const x2 = b.left - base.left + b.width / 2;
          const y2 = b.top - base.top + 6;
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('d', `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 24} ${x2} ${y2}`);
          strings.append(path);
        });
      };
      observer = new ResizeObserver(draw); // fires once on observe, then on every resize
      observer.observe(cork);
    }

    /* ----- Objectives and hints ----- */
    function threads() {
      const stage = LS.progress.stage();
      panel.append(
        h('ol', { class: 'objectives' }, LS.progress.objectives.map((text, i) =>
          h('li', { class: i < stage ? 'done' : i === stage ? 'now' : 'later' },
            h('span', { html: LS.icon(i < stage ? 'check' : i === stage ? 'search' : 'lock', 16) }),
            i <= stage ? text : 'Not yet known'))),
        h('div', { class: 'hints' },
          h('h3', { html: `${LS.icon('bulb', 16)} Stuck?` }),
          LS.progress.revealedHints().map((text) => h('p', null, text)),
          LS.progress.hasMoreHints() ? h('button', { type: 'button', class: 'btn small', onClick: () => LS.progress.nextHint() }, 'Give me a nudge') : null),
        h('button', { type: 'button', class: 'btn small danger reset', onClick: LS.shell.confirmReset }, 'Reset Case'));
    }

    /* ----- Final findings ----- */
    function findings() {
      const state = LS.store.state;
      const { questions, clues } = LS.story;

      if (!state.decrypted) {
        panel.append(h('div', { class: 'sealed', html: `${LS.icon('lock', 34)}<h3>Not yet</h3><p>Mara left a sealed message. Until you have read it, you don’t have the whole picture — and you only get to do this once you’re sure.</p>` }));
        return;
      }
      if (state.solved) {
        panel.append(h('div', { class: 'sealed', html: `${LS.icon('check', 34)}<h3>Findings filed</h3><p>All four hold up.</p>` },
          h('button', { type: 'button', class: 'btn primary', onClick: () => (state.ending ? LS.ending.show() : LS.ending.choose()) }, state.ending ? 'View case summary' : 'Make your decision')));
        return;
      }

      const feedback = h('p', { class: 'form-error', role: 'alert' });
      const select = (label, options, value, onChange) => {
        const el = h('select', { 'aria-label': label, onChange: (e) => onChange(e.target.value) },
          h('option', { value: '' }, `— ${label} —`),
          options.map(([v, text]) => h('option', { value: v }, text)));
        el.value = options.some(([v]) => v === value) ? value : '';
        return el;
      };
      const save = (qid, field, value) => {
        const entry = state.findings[qid] || (state.findings[qid] = {});
        entry[field] = value;
        LS.store.save();
      };

      panel.append(
        h('p', { class: 'muted' }, 'Answer all four, and back each answer with a pinned piece of evidence that actually proves it.'),
        ...questions.map((q, i) => {
          const entry = state.findings[q.id] || {};
          return h('fieldset', { dataset: { q: q.id } },
            h('legend', null, `${i + 1}. ${q.label}`),
            select('Your answer', q.options, entry.answer, (v) => save(q.id, 'answer', v)),
            select('Evidence', state.clues.filter((id) => clues[id]).map((id) => [id, clues[id].title]), entry.clue, (v) => save(q.id, 'clue', v)));
        }),
        feedback,
        h('button', { type: 'button', class: 'btn primary', onClick: () => submit(feedback) }, 'File findings'));
    }

    function submit(feedback) {
      const { questions } = LS.story;
      const given = LS.store.state.findings;
      if (questions.some((q) => !given[q.id] || !given[q.id].answer || !given[q.id].clue)) {
        feedback.textContent = 'Every question needs an answer and a piece of evidence.';
        LS.sfx.play('error');
        return;
      }
      const right = questions.filter((q) => given[q.id].answer === q.answer && q.proof.includes(given[q.id].clue)).length;
      if (right < questions.length) {
        feedback.textContent = `${right} of ${questions.length} findings hold up. Something is wrong, or your evidence doesn’t prove it.`;
        LS.sfx.play('error');
        return;
      }
      LS.sfx.play('unlock');
      LS.store.update((s) => { s.solved = true; s.solvedAt = s.elapsed; });
      LS.ending.choose();
    }

    // Re-render on new clues or progress, but not while the player is filling in the form.
    const signature = () => {
      const s = LS.store.state;
      return JSON.stringify([s.clues, s.unlocked, s.restored, s.decrypted, s.solved, s.ending, s.hints]);
    };
    let last = signature();
    win.cleanup.push(LS.store.subscribe(() => {
      const next = signature();
      if (next !== last) { last = next; render(); }
    }), () => { if (observer) observer.disconnect(); showTab = null; });
    showTab = show;
    render();
  }

  LS.shell.registerApp('board', { name: 'Case Board', glyph: 'board', open });
})(window.LS);
