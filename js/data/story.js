/*
 * The case itself: files, messages, notes, logs, clues and solution.
 * SPOILERS: reading this file solves the mystery.
 */
(function (LS) {
  'use strict';

  /* ---------- Folders ---------- */
  const folders = {
    home: { name: 'Mara', parent: null },
    documents: { name: 'My Documents', parent: 'home' },
    pictures: { name: 'My Pictures', parent: 'home' },
    downloads: { name: 'Downloads', parent: 'home' },
    sources: {
      name: 'Pier9_Sources',
      parent: 'documents',
      lock: { hash: 'f649ac26', hint: 'Bird, then the minute the harbour went dark. You wrote it on a sticky, genius.' }
    },
    quiet: {
      name: 'IF_I_GO_QUIET',
      parent: 'home',
      lock: { hash: 'afa84cd9', hint: 'The place nobody knows about + the year of that photo. No spaces.' }
    },
    bin: { name: 'Recycle Bin', parent: null }
  };

  /* ---------- Files ---------- */
  const files = [
    {
      id: 'readme', name: 'read_me_first.txt', folder: 'home', type: 'txt', modified: '24 Dec 2026 23:05',
      body: `It's Priya.

If you're reading this, you opened the laptop. Thank you.

Mara has not answered since Friday the 18th. The police say she is an adult and there are "no signs of concern". Her flat is tidy. The laptop was under the sofa cushion, still plugged in. Her phone is off.

She was working on the Pier 9 fire. She told me it wasn't an accident.

I need to know four things:
   1. Who set the fire
   2. Who paid for it
   3. Who sold Mara out
   4. Where she is now

Pin anything that matters to the Case Board (look for the pin button). When you're sure, file your findings there.

Start with her sticky notes and her messages. She was careful, but she talks to herself.

P.`
    },
    {
      id: 'lede', name: 'pier9_lede_v3.txt', folder: 'documents', type: 'txt', modified: '17 Dec 2026 23:48',
      body: `PIER 9 — working draft. DO NOT SEND TO DESK YET.

The fire that gutted the Pier 9 warehouse on 10 December was not, as the
city's preliminary report suggests, a tired old fuse box giving up.

It started after the night guard's shift had been quietly cancelled.
It started after someone let themselves in with a contractor's fob.
It started [TIME — check T's clock photo against the official 00:05]

Meridian Quay Developments stood to save an estimated £2.1m in listed-
building obligations if the structure was "beyond repair".

[NEED: who held card 4471]
[NEED: Cole was abroad. Don't let them use that. He didn't have to hold the match.]`
    },
    {
      id: 'report', name: 'FS-26-11873_preliminary.pdf', folder: 'documents', type: 'doc', art: 'report',
      modified: '15 Dec 2026 10:12', clue: 'report',
      meta: [['Type', 'PDF document'], ['Producer', 'City Fire Service records'], ['Created', '14 Dec 2026 09:30'], ['Annotations', '1 highlight (M. Venn)']]
    },
    {
      id: 'styleguide', name: 'lantern_style_guide.txt', folder: 'documents', type: 'txt', modified: '02 Mar 2025 14:00',
      body: `THE LANTERN — house style (D. Okafor, Editor)

- Numbers one to nine as words.
- "Police said", not "cops revealed".
- Never name a source without sign-off from the Editor.
- File by 18:00 on Fridays. Yes, Mara, this means you.`
    },
    {
      id: 'gatephoto', name: 'IMG_0611_gatehouse.jpg', folder: 'downloads', type: 'img', art: 'gatehouse',
      modified: '11 Dec 2026 07:43', clue: 'clock',
      meta: [['Camera', 'Fairphone 5'], ['Taken', '11 Dec 2026 07:40'], ['Dimensions', '800 × 540'], ['Sender', 'Theo (night gate)'], ['Comment', 'Mains clock. Stops when the power does.']]
    },
    {
      id: 'gala', name: 'lisbon_gala_press.jpg', folder: 'downloads', type: 'img', art: 'gala',
      modified: '13 Dec 2026 19:22', clue: 'gala',
      meta: [['Camera', 'Canon EOS R6'], ['Taken', '10 Dec 2026 23:40 (WET, same as UK)'], ['Location', 'Lisbon, Portugal'], ['Credit', 'Agência Ribeira'], ['Comment', 'Saved from Meridian’s own press page']]
    },
    {
      id: 'cat', name: 'biscuit.jpg', folder: 'pictures', type: 'img', art: 'cat', modified: '06 Nov 2026 21:14',
      meta: [['Camera', 'Pixel 7'], ['Taken', '06 Nov 2026 21:14'], ['Subject', 'Biscuit (cat)']]
    },

    /* Locked: Pier9_Sources */
    {
      id: 'receipt', name: 'harbour_road_receipt.jpg', folder: 'sources', type: 'img', art: 'receipt',
      modified: '14 Dec 2026 20:02', clue: 'receipt',
      meta: [['Type', 'Scan'], ['Scanned', '14 Dec 2026 19:58'], ['Source', 'Till copy, via T.'], ['Till time', '10 Dec 2026 22:58']]
    },
    {
      id: 'gatelog', name: 'pier9_gate_log_10dec.pdf', folder: 'sources', type: 'doc', art: 'gatelog',
      modified: '14 Dec 2026 20:05', clue: 'gatelog',
      meta: [['Type', 'PDF export'], ['Generated', '11 Dec 2026 06:52'], ['System', 'Portguard Access v4.2'], ['Operator', 'TMARSH']]
    },
    {
      id: 'tostaff', name: 'note_to_self.txt', folder: 'sources', type: 'txt', modified: '18 Dec 2026 22:47',
      body: `What I have:
  - two jerry cans at 22:58, card **** 4471
  - LD68 KTR through the barrier at 23:31, out 23:58
  - clock dead at 23:47
  - alarm not until 00:05

What I don't have: a NAME for the card and the plate.

Meridian's invoice had it. The Hale one. It was in My Documents yesterday and
now I can't see it... did I drag it to the bin? Check the bin.

And if anyone but me is reading this: the second folder is for the person
who comes looking. You'll need the old photo from Dad's.`
    },

    /* Recycle Bin */
    {
      id: 'invoice', name: 'Meridian_Hale_INV-0419.pdf', folder: 'bin', from: 'documents', type: 'doc', art: 'invoice',
      modified: '15 Dec 2026 16:40', deleted: '19 Dec 2026 01:58', clue: 'invoice',
      meta: [['Type', 'PDF document'], ['Author', 'accounts@meridianquay (forwarded)'], ['Created', '12 Dec 2026 11:04'], ['Deleted', '19 Dec 2026 01:58:19']]
    },
    {
      id: 'skerry', name: 'skerry_summer.jpg', folder: 'bin', from: 'pictures', type: 'img', art: 'skerry',
      modified: '14 Aug 2019 20:51', deleted: '19 Dec 2026 01:59', clue: 'boathouse',
      meta: [['Camera', 'Canon PowerShot G7'], ['Taken', '14 Aug 2019 20:51'], ['GPS', '54.5731° N, 3.1609° W'], ['Place tag', 'Skerry'], ['Comment', "Dad's boathouse. No signal. Nobody knows it's still ours."], ['Deleted', '19 Dec 2026 01:59:03']]
    },
    {
      id: 'olddraft', name: 'pier9_draft_v1_bad.txt', folder: 'bin', from: 'documents', type: 'txt',
      modified: '12 Dec 2026 01:15', deleted: '13 Dec 2026 09:02',
      body: `FIRE!!! (working title, obviously)

ok this is terrible. rewrite after sleep.`
    },
    {
      id: 'menu', name: 'golden_wok_menu.txt', folder: 'bin', from: 'downloads', type: 'txt',
      modified: '30 Nov 2026 19:40', deleted: '01 Dec 2026 08:11',
      body: `GOLDEN WOK — usual order
  12. hot & sour soup
  31. salt & pepper tofu
  58. egg fried rice (x2, one for tomorrow)`
    },

    /* Locked: IF_I_GO_QUIET */
    {
      id: 'readthis', name: 'READ_THIS.txt', folder: 'quiet', type: 'txt', modified: '18 Dec 2026 22:56',
      body: `If you got in here, you know me, or you're very good.

Someone close to me has been inside this machine. I didn't want to believe
it, so I didn't write the name down anywhere.

final_message.enc is sealed with that person's SURNAME.
If you can't work out who it is, you shouldn't be reading it.

Open Command Prompt and run:

    decrypt final_message.enc <surname>

Check who was connected the night I left.`
    },
    { id: 'enc', name: 'final_message.enc', folder: 'quiet', type: 'enc', modified: '18 Dec 2026 22:58' },
    {
      id: 'story', name: 'PIER9_FINAL_unsealed.txt', folder: 'quiet', type: 'txt', modified: '18 Dec 2026 22:58',
      requires: 'decrypted',
      body: `WHO BURNED PIER 9
by Mara Venn

On the night of 10 December, security cover at Pier 9 was cancelled at the
owner's request. Ninety-one minutes later a contractor's fob opened the
barrier. Sixteen minutes after that, the power died.

The fire brigade were not called for another eighteen minutes.

What follows is the paper trail: a till receipt, an access log, and an
invoice that somebody has since tried very hard to make disappear.

[Names, documents and timeline attached. Source details removed —
 check this twice before it goes anywhere.]`
    }
  ];

  /* ---------- Sticky notes ---------- */
  const notes = [
    {
      id: 'n-sources', color: 'yellow', title: 'SOURCES folder', date: '14 Dec', clue: 'bird_secret',
      body: 'Password = the bird + the minute the harbour went dark.\n(24h, four digits, no spaces)\n\nNobody gets the bird. Not Priya. Not the desk. Not D.'
    },
    {
      id: 'n-quiet', color: 'pink', title: 'if I go quiet', date: '16 Dec',
      body: "Second folder.\n\nPassword: the place nobody knows about + the year of the photo.\n\nPri, if it's you: it's where Dad taught me to row."
    },
    {
      id: 'n-questions', color: 'blue', title: 'open questions', date: '15 Dec',
      body: '- Cole was in Lisbon. So who actually lit it?\n- Whose card is 4471??\n- Why did Meridian cancel night cover THAT day?\n- D. keeps asking who my night-shift guy is. Told him nothing.'
    },
    {
      id: 'n-shop', color: 'green', title: 'shopping', date: '17 Dec',
      body: 'cat food (the fancy one, he knows)\nstamps\nbatteries x4\nparaffin for the old stove\nmince pies for Pri'
    },
    {
      id: 'n-draft', color: 'white', title: 'draft email (never sent)', date: '18 Dec 22:31',
      body: "To: desk@thelantern\nSubject: Pier 9 — not yet\n\nDan, I know you want it Friday. I can't. Legal can have the documents but they're not getting the name, and I'd like to know why you're suddenly so"
    }
  ];

  /* ---------- Messages ---------- */
  const m = (from, at, text, extra) => Object.assign({ from, at, text }, extra || {});

  const threads = [
    {
      id: 'theo', name: 'Theo (night gate)', initials: 'TM', color: '#2f8f83',
      messages: [
        m('them', '2026-12-11 07:42', 'you need to see this', { image: 'gatephoto' }),
        m('them', '2026-12-11 07:43', "look at the clock. mains clock. power went before anything else did. report'll say midnight-ish, watch"),
        m('me', '2026-12-11 07:51', 'Are you safe? Were you there?'),
        m('them', '2026-12-11 07:52', 'off at 10. they cancelled nights. first time in 3 years'),
        m('them', '2026-12-11 07:55', "if you write about me i'm GANNET. my nan called me that, i eat everything", { clue: 'gannet' }),
        m('me', '2026-12-11 07:56', 'Gannet it is. Nobody else hears it.'),
        m('them', '2026-12-12 18:10', 'can you sub me £300? rent. not for the info, dont make it weird'),
        m('me', '2026-12-12 18:30', "Not for info. As a friend. Paying me back is your job.", { clue: 'theo_money' }),
        m('them', '2026-12-14 19:40', 'my cousin works the till at harbour road. bloke paid for two jerry cans that night. she kept the copy'),
        m('them', '2026-12-14 19:41', 'sending that and the barrier log. put them somewhere locked'),
        m('me', '2026-12-14 20:06', 'Done. Locked.'),
        m('them', '2026-12-18 22:50', 'black estate parked across from yours. SAME PLATE as the barrier. get out', { clue: 'warning' }),
        m('me', '2026-12-18 22:53', 'Going. Not taking the laptop. Do not message me.')
      ]
    },
    {
      id: 'daniel', name: 'Daniel Okafor — The Lantern', initials: 'DO', color: '#5a67c9',
      messages: [
        m('them', '2026-11-02 11:20', "Set up remote assist on your laptop from my loaner (sticker says LNT-07) so I can fix the CMS without borrowing it. Leave it switched on.", { clue: 'loaner' }),
        m('me', '2026-11-02 11:24', "Fine. Don't read my diary."),
        m('them', '2026-12-11 09:05', 'Saw the Pier 9 news. Tell me you are on it.'),
        m('me', '2026-12-11 09:31', 'On it.'),
        m('them', '2026-12-16 17:12', "Legal want your source's name before they'll clear anything."),
        m('me', '2026-12-16 17:40', 'Legal can want.'),
        m('them', '2026-12-17 22:02', 'Meridian are a big advertiser, Mara. Just be sure.'),
        m('them', '2026-12-18 22:41', "Are you home tonight? I'll drop round with legal's notes. And is Gannet all right? Still on nights?", { clue: 'daniel_slip' })
      ]
    },
    {
      id: 'priya', name: 'Priya', initials: 'PR', color: '#c2577a',
      messages: [
        m('them', '2026-12-18 17:02', 'xmas eve at mine. bring nothing'),
        m('me', '2026-12-18 17:20', "I'll bring Biscuit's food. You're feeding him if I'm late on deadline."),
        m('them', '2026-12-19 09:14', 'M? you said breakfast'),
        m('them', '2026-12-19 13:50', 'ring me. please'),
        m('them', '2026-12-22 20:31', "police say you're an adult and there's no sign of anything. i've still got your spare key")
      ]
    },
    {
      id: 'unknown', name: '+44 7700 900417', initials: '?', color: '#6b7280',
      messages: [
        m('them', '2026-12-12 03:17', "Some stories aren't worth the trouble, Mara."),
        m('them', '2026-12-16 02:48', 'Nice flat. Second floor, is it?', { clue: 'threat' })
      ]
    },
    {
      id: 'mum', name: 'Mum', initials: 'M', color: '#b4813a',
      messages: [
        m('them', '2026-12-13 10:02', "Did you find the key to Dad's boathouse? It was in the blue tin."),
        m('me', '2026-12-13 10:40', "Got it. Don't mention it to anyone, ok? Love you."),
        m('them', '2026-12-13 10:41', 'Mention what, darling x')
      ]
    }
  ];

  /* Messages that arrive while you play. */
  const incoming = {
    hello: { thread: 'priya', text: "you're in?? thank you. I left read_me_first on the desktop. pin anything that matters, I can't make sense of any of it" },
    probe: { thread: 'daniel', text: "Priya says you've got Mara's laptop. Thank God. What have you found? Send me anything about her source and I'll get legal on it." },
    warn: { thread: 'unknown', text: "It's late. Shut the lid and go to bed." },
    where: { thread: 'daniel', text: 'Did she write down where she was going? I only want to know she is safe. You can trust me.' },
    after: { thread: 'priya', text: "what does it SAY. is she ok??" }
  };

  /* ---------- System log ---------- */
  const l = (at, source, level, text, extra) => Object.assign({ at, source, level, text }, extra || {});
  const logs = [
    l('17 Dec 23:48:02', 'files', 'info', 'Saved My Documents\\pier9_lede_v3.txt'),
    l('18 Dec 08:11:40', 'power', 'info', 'Lid opened'),
    l('18 Dec 08:12:05', 'net', 'info', 'Joined Wi-Fi "Venn-2F"'),
    l('18 Dec 17:20:31', 'messages', 'info', 'Sent message to Priya'),
    l('18 Dec 22:31:17', 'notes', 'info', 'Draft "Pier 9 — not yet" autosaved'),
    l('18 Dec 22:41:09', 'messages', 'info', 'Received message from Daniel Okafor'),
    l('18 Dec 22:50:44', 'messages', 'info', 'Received message from Theo (night gate)'),
    l('18 Dec 22:56:03', 'files', 'info', 'Saved IF_I_GO_QUIET\\READ_THIS.txt'),
    l('18 Dec 22:58:47', 'vault', 'info', 'Sealed final_message.enc'),
    l('18 Dec 23:06:12', 'power', 'info', 'User idle. Screen locked. Lid closed (sleep disabled, on AC)'),
    l('19 Dec 01:52:11', 'remote', 'warn', 'remote-assist: incoming session from paired device LNT-07 (paired 02 Nov 2026)', { clue: 'remote' }),
    l('19 Dec 01:52:13', 'remote', 'warn', 'remote-assist: accepted automatically (unattended access = ON)'),
    l('19 Dec 01:54:40', 'files', 'warn', 'remote user opened My Documents\\pier9_lede_v3.txt'),
    l('19 Dec 01:55:02', 'vault', 'error', 'Pier9_Sources: wrong password (3 attempts)'),
    l('19 Dec 01:58:19', 'files', 'warn', 'Moved Meridian_Hale_INV-0419.pdf to Recycle Bin'),
    l('19 Dec 01:59:03', 'files', 'warn', 'Moved skerry_summer.jpg to Recycle Bin'),
    l('19 Dec 02:06:47', 'vault', 'error', 'IF_I_GO_QUIET: wrong password (5 attempts)'),
    l('19 Dec 02:14:09', 'remote', 'warn', 'remote-assist: session closed by peer. Last saved 02:14'),
    l('19 Dec 02:14:10', 'net', 'info', 'Wi-Fi disconnected (adapter disabled by remote user)'),
    l('21 Dec 04:00:00', 'system', 'info', 'Scheduled backup skipped: no network'),
    l('24 Dec 23:11:52', 'power', 'info', 'Lid opened')
  ];

  /* ---------- Clues ---------- */
  const clues = {
    clock: { title: 'Gatehouse clock stopped at 23:47', detail: 'The power died 18 minutes before the official 00:05 alarm.', source: 'IMG_0611_gatehouse.jpg', people: [] },
    report: { title: 'Official story: "electrical fault"', detail: 'Preliminary report assumes the fire began just before 00:05.', source: 'FS-26-11873', people: [] },
    gannet: { title: 'Theo’s code name is GANNET', detail: 'Theo chose it on 11 Dec. Mara promised nobody else would hear it.', source: 'Chat with Theo', people: ['theo'] },
    theo_money: { title: 'Theo asked Mara for £300', detail: 'Rent money. Mara lent it as a friend. Motive, or just a hard month?', source: 'Chat with Theo', people: ['theo'] },
    warning: { title: 'Theo warned her to get out', detail: '18 Dec 22:50: the barrier car was parked across from her flat.', source: 'Chat with Theo', people: ['theo'] },
    bird_secret: { title: 'Nobody was told the bird name', detail: '"Not Priya. Not the desk. Not D."', source: 'Sticky note', people: ['daniel'] },
    daniel_slip: { title: 'Daniel knew the name “Gannet”', detail: '18 Dec 22:41. He could only know it from inside her files or messages.', source: 'Chat with Daniel', people: ['daniel'] },
    loaner: { title: 'LNT-07 is Daniel’s loaner', detail: 'He paired it for remote assist on 2 November and asked her to leave it on.', source: 'Chat with Daniel', people: ['daniel'] },
    remote: { title: 'LNT-07 was inside the laptop, 01:52–02:14', detail: 'The night she left: failed passwords, then two files binned.', source: 'Event Viewer', people: ['daniel'] },
    threat: { title: 'Anonymous threat about her flat', detail: 'Sent from a number with no name.', source: 'Messages', people: [] },
    receipt: { title: 'Two jerry cans at 22:58, card ··4471', detail: 'Plus a long-reach lighter. 49 minutes before the power died.', source: 'harbour_road_receipt.jpg', people: ['hale'] },
    gatelog: { title: 'LD68 KTR on site 23:31–23:58', detail: 'Contractor fob MQ-CONTR-02. Night guard cancelled by the client.', source: 'pier9_gate_log_10dec.pdf', people: ['hale'] },
    invoice: { title: 'Meridian paid Hale £46,599.85', detail: '"Clearance" of Pier 9. Card ··4471 and LD68 KTR are both Victor Hale’s. Approved by A. Cole.', source: 'INV-0419 (was in the bin)', people: ['hale', 'cole'] },
    gala: { title: 'Cole was in Lisbon at 23:40', detail: 'He could not have been at Pier 9 himself.', source: 'lisbon_gala_press.jpg', people: ['cole'] },
    boathouse: { title: 'Dad’s boathouse at Skerry (2019)', detail: '"No signal. Nobody knows it’s still ours."', source: 'skerry_summer.jpg', people: ['mara'] },
    final: { title: '“I’m where the herons are”', detail: 'Mara’s sealed message.', source: 'final_message.enc', people: ['mara'] }
  };

  const people = {
    hale: { name: 'Victor Hale', role: 'Security contractor', initials: 'VH', color: '#8a3b32' },
    cole: { name: 'Adrian Cole', role: 'CEO, Meridian Quay', initials: 'AC', color: '#8a6d2f' },
    daniel: { name: 'Daniel Okafor', role: 'Her editor', initials: 'DO', color: '#5a67c9' },
    theo: { name: 'Theo Marsh', role: 'Gate guard, source', initials: 'TM', color: '#2f8f83' },
    mara: { name: 'Mara Venn', role: 'Missing', initials: 'MV', color: '#7b4fa0' }
  };

  /* ---------- Solution ---------- */
  const questions = [
    { id: 'fire', label: 'Who set the Pier 9 fire?', answer: 'hale', proof: ['receipt', 'gatelog', 'invoice'], options: [['theo', 'Theo Marsh'], ['cole', 'Adrian Cole'], ['hale', 'Victor Hale'], ['daniel', 'Daniel Okafor']] },
    { id: 'paid', label: 'Who paid for it?', answer: 'cole', proof: ['invoice'], options: [['cole', 'Adrian Cole'], ['daniel', 'Daniel Okafor'], ['theo', 'Theo Marsh'], ['hale', 'Victor Hale, on his own']] },
    { id: 'leak', label: 'Who sold Mara out?', answer: 'daniel', proof: ['daniel_slip', 'remote', 'loaner'], options: [['theo', 'Theo Marsh'], ['priya', 'Priya'], ['daniel', 'Daniel Okafor'], ['hale', 'Victor Hale']] },
    { id: 'where', label: 'Where is Mara now?', answer: 'skerry', proof: ['boathouse', 'final'], options: [['lisbon', 'Lisbon'], ['skerry', 'Her father’s boathouse at Skerry'], ['pier9', 'Held at Pier 9'], ['desk', 'At The Lantern’s offices']] }
  ];

  const finalMessage = `KEY ACCEPTED.

So it was Daniel. I'm sorry. I badly wanted to be wrong.

He had that loaner paired since November. If he knows the bird, he has
been in my things for a while, and he will be in them again.

I'm where the herons are. You've seen the photo.
No phone, no signal, Dad's old stove.

The full story is unsealed next to this file. You should already know who
lit it and who paid. If you don't, you haven't followed the money.

What happens next is up to you. But be SURE first. Put it all on your
board, answer every question with proof, and then choose.

And whatever you choose, think about Gannet.

— M.`;

  /* ---------- Lookups ---------- */
  const byId = Object.fromEntries(files.map((f) => [f.id, f]));

  function hash(value) {
    let x = 0x811c9dc5;
    for (const ch of value) {
      x ^= ch.charCodeAt(0);
      x = Math.imul(x, 0x01000193) >>> 0;
    }
    return x.toString(16);
  }

  const normalise = (value) => String(value).toLowerCase().replace(/[^a-z0-9]/g, '');

  const fs = {
    folders,
    get: (id) => byId[id],
    /** Which folder a file is in right now (restored files return home). */
    folderOf(file) {
      return file.folder === 'bin' && LS.store.state.restored[file.id] ? file.from : file.folder;
    },
    isFolderOpen: (id) => !folders[id].lock || Boolean(LS.store.state.unlocked[id]),
    exists: (file) => !file.requires || Boolean(LS.store.state[file.requires]),
    list(folderId) {
      return files.filter((f) => fs.exists(f) && fs.folderOf(f) === folderId);
    },
    subfolders: (id) => Object.keys(folders).filter((key) => folders[key].parent === id),
    /** Can the player currently open this file? */
    canOpen(file) {
      const folder = fs.folderOf(file);
      return fs.exists(file) && folder !== 'bin' && fs.isFolderOpen(folder);
    },
    all: () => files,
    path(folderId) {
      const parts = [];
      for (let id = folderId; id; id = folders[id].parent) parts.unshift(id);
      return parts;
    }
  };

  LS.story = { fs, notes, threads, incoming, logs, clues, people, questions, finalMessage, hash, normalise, keyHash: '97548bf9' };
})(window.LS);
