/* Messages: conversation history plus the messages that arrive during play. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;
  let selectThread = null; // set while the window is open
  let activeId = null;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function dayLabel(stamp) {
    const [y, mo, d] = stamp.slice(0, 10).split('-').map(Number);
    const date = new Date(Date.UTC(y, mo - 1, d));
    return `${weekdays[date.getUTCDay()]} ${d} ${months[mo - 1]}`;
  }

  /** Stored history plus anything delivered during this case. */
  function messagesFor(thread) {
    const live = LS.store.state.inbox
      .map((entry) => ({ entry, def: LS.story.incoming[String(entry).split('@')[0]] }))
      .filter(({ def }) => def && def.thread === thread.id)
      .map(({ entry, def }) => ({ from: 'them', at: `2026-12-24 ${String(entry).split('@')[1] || '23:12'}`, text: def.text }));
    return thread.messages.concat(live);
  }

  /** A framed display picture, with an online or offline dot. */
  function picture(id, status, big) {
    return h('span', { class: `dp ${status}${big ? ' big' : ''}` }, h('img', { src: LS.artURL(`pic_${id}`), alt: '' }), h('i'));
  }

  const presence = {
    theo: ['away', 'night shift. ask me about birds'],
    priya: ['online', '♥ find her'],
    daniel: ['online', 'on deadline — back at 9'],
    unknown: ['busy', ''],
    mum: ['away', 'gone to bed x']
  };

  const unreadTotal = () => Object.values(LS.store.state.unread).reduce((a, b) => a + b, 0);

  function markRead(id) {
    if (LS.store.state.unread[id]) LS.store.update((s) => { s.unread[id] = 0; });
  }

  function open(threadId) {
    const existing = LS.wm.get('messages');
    LS.wm.open({ id: 'messages', app: 'messages', glyph: 'chat', title: 'Vesper Messenger', width: 700, height: 520, build });
    if (threadId) selectThread(threadId);
    else if (existing && activeId) markRead(activeId);
  }

  function build(body, win) {
    body.classList.add('messenger');
    const list = h('aside', { class: 'threads' });
    const pane = h('section', { class: 'conversation' });
    body.append(list, pane);
    activeId = null;

    function renderList() {
      const ordered = LS.story.threads.slice().sort((a, b) => {
        const last = (t) => messagesFor(t).slice(-1)[0].at;
        return last(b).localeCompare(last(a));
      });
      clear(list).append(h('div', { class: 'me-card' }, picture('mara', 'away'), h('span', null, h('b', null, 'Mara Venn'), h('small', null, 'Appear Offline'))));
      ordered.forEach((thread) => {
        const last = messagesFor(thread).slice(-1)[0];
        const unread = LS.store.state.unread[thread.id];
        list.append(h('button', { type: 'button', class: `thread${thread.id === activeId ? ' active' : ''}${unread ? ' unread' : ''}`, dataset: { thread: thread.id }, onClick: () => select(thread.id) },
          picture(thread.id, presence[thread.id][0]),
          h('span', { class: 'thread-copy' }, h('strong', null, thread.name), h('small', null, `${last.from === 'me' ? 'Mara: ' : ''}${last.text}`)),
          unread ? h('span', { class: 'badge' }, unread) : null));
      });
    }

    function renderPane(keepScroll) {
      const thread = LS.story.threads.find((t) => t.id === activeId);
      const previous = pane.querySelector('.bubbles');
      const scrollTop = previous ? previous.scrollTop : 0;
      clear(pane);
      if (!thread) {
        pane.append(h('p', { class: 'empty' }, 'Choose a conversation.'));
        return;
      }
      const bubbles = h('div', { class: 'bubbles' });
      let day = '';
      messagesFor(thread).forEach((msg) => {
        const label = dayLabel(msg.at);
        if (label !== day) {
          day = label;
          bubbles.append(h('div', { class: 'day' }, label));
        }
        const file = msg.image ? LS.story.fs.get(msg.image) : null;
        const who = msg.from === 'me' ? 'Mara' : thread.name.split(' — ')[0];
        bubbles.append(h('div', { class: `msg ${msg.from}` },
          h('div', { class: 'bubble' },
            h('time', null, `${who} says (${msg.at.slice(11)}):`),
            h('p', null, msg.text),
            file ? h('button', { type: 'button', class: 'attachment', onClick: () => LS.shell.openFile(file.id), 'aria-label': `Open ${file.name}` },
              h('img', { src: LS.artURL(file.art), alt: file.name })) : null),
          msg.clue ? LS.shell.pinButton(msg.clue, true) : null));
      });
      pane.append(
        h('header', null,
          h('button', { type: 'button', class: 'btn small mobile-back', 'aria-label': 'Back to contacts', html: LS.icon('back', 14), onClick: () => { activeId = null; body.classList.remove('in-thread'); renderList(); renderPane(); } }),
          picture(thread.id, presence[thread.id][0], true),
          h('span', { class: 'who' }, h('strong', null, thread.name), h('small', null, presence[thread.id][1] || 'No personal message'))),
        bubbles,
        h('footer', { class: 'composer' },
          h('input', { type: 'text', disabled: true, placeholder: 'You are offline. Messages cannot be sent.', 'aria-label': 'Reply disabled' }),
          h('button', { type: 'button', class: 'btn', disabled: true }, 'Send')));
      bubbles.scrollTop = keepScroll ? scrollTop : bubbles.scrollHeight;
    }

    function select(id) {
      activeId = id;
      body.classList.add('in-thread');
      markRead(id);
      renderList();
      renderPane();
    }

    let count = LS.store.state.inbox.length;
    const unsubscribe = LS.store.subscribe((state) => {
      if (state.inbox.length !== count) {
        count = state.inbox.length;
        const visible = !win.minimized && LS.wm.focused === 'messages';
        renderList();
        renderPane();
        if (visible && activeId) setTimeout(() => markRead(activeId), 0);
      } else {
        renderList();
      }
    });
    win.cleanup.push(unsubscribe, () => { selectThread = null; activeId = null; });
    selectThread = select;

    renderList();
    renderPane();
    // On wide screens, land in the conversation that matters most.
    if (!LS.wm.isCompact()) {
      const fresh = Object.keys(LS.store.state.unread).find((k) => LS.store.state.unread[k]);
      select(fresh || 'theo');
    }
  }

  LS.shell.registerApp('messages', { name: 'Messenger', glyph: 'chat', open, badge: unreadTotal });
})(window.LS);
