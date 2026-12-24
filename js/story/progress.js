/* Story progression: objectives, tiered hints and messages that arrive mid-case. */
(function (LS) {
  'use strict';

  const objectives = [
    'Get into Mara’s source folder (Pier9_Sources).',
    'Follow the money: find the paperwork that names the card and the car.',
    'Open the folder she left for whoever came looking (IF_I_GO_QUIET).',
    'Unseal final_message.enc.',
    'File your findings on the Case Board.',
    'Decide what happens next.'
  ];

  const hints = [
    ['Mara wrote down how she built that password. Check Sticky Notes.',
      'The bird is Theo’s code name (Messenger). The minute is on a clock in the photo Theo sent.',
      'Password: gannet2347'],
    ['Her note inside the folder mentions an invoice that went missing.',
      'Open the Recycle Bin, restore the Meridian invoice and open it from My Documents.',
      'Pin the receipt, the gate log and the invoice.'],
    ['A place and a year. Which photo did someone try to get rid of?',
      'Restore skerry_summer.jpg from the Recycle Bin, open it and press Info.',
      'Password: skerry2019'],
    ['Who was connected to this laptop the night she left? Check the Event Viewer for 19 December.',
      'The log names a device. Someone mentions that device in Messenger.',
      'In Command Prompt: decrypt final_message.enc okafor'],
    ['Pin evidence first. Each answer needs a clue that proves it.',
      'Card, car and invoice tell you who lit it and who paid. The log and a slip of the tongue tell you who sold her out.',
      'Hale (invoice) · Cole (invoice) · Daniel (the “Gannet” slip) · the boathouse (photo)'],
    ['There is no wrong choice left. Only consequences.']
  ];

  function stage() {
    const s = LS.store.state;
    if (s.solved) return 5;
    if (s.decrypted) return 4;
    if (s.unlocked.quiet) return 3;
    if (!s.unlocked.sources) return 0;
    return s.restored.invoice ? 2 : 1;
  }

  const revealedHints = () => hints[stage()].slice(0, LS.store.state.hints[stage()] || 0);
  const hasMoreHints = () => (LS.store.state.hints[stage()] || 0) < hints[stage()].length;

  /** Reveal (and return) the next hint for the current stage. */
  function nextHint() {
    const current = stage();
    const shown = LS.store.state.hints[current] || 0;
    if (shown >= hints[current].length) return hints[current][hints[current].length - 1];
    LS.store.update((s) => { s.hints[current] = shown + 1; });
    return hints[current][shown];
  }

  const hintsUsed = () => Object.values(LS.store.state.hints).reduce((a, b) => a + b, 0);

  /* ---------- Incoming messages ---------- */
  const triggers = [
    ['hello', () => true, 3500],
    ['probe', (s) => s.unlocked.sources, 6000],
    ['warn', (s) => s.restored.invoice, 5000],
    ['where', (s) => s.unlocked.quiet, 6000],
    ['after', (s) => s.decrypted, 9000]
  ];
  const pending = new Map();
  let active = false;

  const arrived = (id) => LS.store.state.inbox.some((entry) => String(entry).split('@')[0] === id);

  function deliver(id) {
    pending.delete(id);
    if (arrived(id) || document.getElementById('desktop').hidden) return;
    const def = LS.story.incoming[id];
    const thread = LS.story.threads.find((t) => t.id === def.thread);
    LS.store.update((s) => {
      s.inbox.push(`${id}@${LS.shell.timeText()}`);
      s.unread[def.thread] = (s.unread[def.thread] || 0) + 1;
    });
    LS.sfx.play('ping');
    LS.shell.toast({ title: thread.name, text: def.text, app: 'messages', onClick: () => LS.shell.openApp('messages', def.thread) });
  }

  function check() {
    if (!active) return;
    triggers.forEach(([id, ready, delay]) => {
      if (!pending.has(id) && !arrived(id) && ready(LS.store.state)) pending.set(id, setTimeout(() => deliver(id), delay));
    });
  }

  function start() {
    if (!active) {
      active = true;
      LS.store.subscribe(check);
    }
    pending.forEach(clearTimeout);
    pending.clear();
    check();
  }

  LS.progress = { objectives, stage, nextHint, revealedHints, hasMoreHints, hintsUsed, start };
})(window.LS);
