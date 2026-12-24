/* Save state: a single JSON object mirrored to localStorage on every change. */
(function (LS) {
  'use strict';

  const KEY = 'last-saved-0214:v1';

  const fresh = () => ({
    muted: false,
    crt: true,        // old-monitor screen effect
    wall: 'meadow',   // desktop background
    saver: 'stars',   // screensaver style
    saverWait: 120,   // idle seconds before it starts
    iconPos: {},      // desktop icon id -> [column, row]
    started: false,
    unlocked: {},     // folderId -> true
    restored: {},     // fileId -> true
    clues: [],        // clue ids, in the order they were pinned
    inbox: [],        // ids of scripted messages that have arrived
    unread: { priya: 0, theo: 0, daniel: 0, unknown: 0, mum: 0 },
    scratch: '',
    decrypted: false,
    hints: {},        // stage -> number of hints revealed
    findings: {},     // question id -> {answer, clue}
    solved: false,
    solvedAt: 0,      // elapsed seconds when the findings held up
    ending: null,
    elapsed: 0        // seconds spent on the case
  });

  function load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return fresh();
      const saved = JSON.parse(raw);
      const base = fresh();
      // Accept only values whose shape matches, so a damaged save cannot break the game.
      for (const key of Object.keys(base)) {
        const value = saved ? saved[key] : undefined;
        if (value === undefined) continue;
        const sameShape = base[key] === null ||
          (Array.isArray(base[key]) ? Array.isArray(value) : typeof value === typeof base[key] && value !== null);
        if (sameShape) base[key] = value;
      }
      return base;
    } catch (err) {
      return fresh();
    }
  }

  let state = load();
  let frozen = false;
  const listeners = new Set();

  function save() {
    if (frozen) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      /* Storage can be unavailable (private mode). The game still plays, just without saving. */
    }
  }

  LS.store = {
    get state() { return state; },
    save,
    /** Mutate the state, persist it and notify subscribers. */
    update(mutate) {
      mutate(state);
      save();
      listeners.forEach((fn) => fn(state));
    },
    /** Returns an unsubscribe function. */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    /** Wipe the case and reload. Sound and screen preferences survive. */
    reset() {
      const { muted, crt, wall, saver, saverWait } = state;
      state = Object.assign(fresh(), { muted, crt, wall, saver, saverWait });
      save();
      frozen = true;
      window.location.reload();
    }
  };
})(window.LS);
