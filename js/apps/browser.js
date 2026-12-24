/* Vesper Explorer: the network is disabled, so only pages Mara had saved will open. */
(function (LS) {
  'use strict';

  const { h, clear } = LS;
  const HOME = 'start.vesper';

  const link = (go, address, text) => h('button', { type: 'button', class: 'link', onClick: () => go(address) }, text);

  const pages = {
    [HOME]: {
      title: 'Vesper Start',
      body: (go) => [
        h('div', { class: 'web-hero' }, h('b', null, 'Vesper'), h('span', null, 'start page')),
        h('p', null, 'You are working offline. These pages were saved on this computer:'),
        h('ul', null,
          h('li', null, link(go, 'thelantern.example/pier9', 'The Lantern — Fire guts Pier 9 warehouse')),
          h('li', null, link(go, 'meridianquay.example', 'Meridian Quay Developments')),
          h('li', null, link(go, 'harbourweather.example', 'Harbour weather')),
          h('li', null, link(go, 'whiskerpost.example/basket', 'Whisker Post — your basket')))
      ]
    },
    'thelantern.example/pier9': {
      title: 'Fire guts Pier 9 warehouse — The Lantern',
      body: () => [
        h('p', { class: 'web-mast' }, 'The Lantern'),
        h('h2', null, 'Fire guts Pier 9 warehouse'),
        h('p', { class: 'muted' }, 'Friday 11 December 2026 · News desk'),
        h('p', null, 'A listed warehouse on Pier 9 was badly damaged by fire overnight. The fire service said it was called at five past midnight.'),
        h('p', null, 'Nobody is reported hurt. The building’s owner, Meridian Quay Developments, said it was “saddened”. The cause is not yet known.'),
        h('p', null, 'The warehouse had stood since 1887. A planning application for the site has been waiting since spring.')
      ]
    },
    'meridianquay.example': {
      title: 'Meridian Quay Developments',
      body: () => [
        h('div', { class: 'web-hero corporate' }, h('b', null, 'MERIDIAN QUAY'), h('span', null, 'Heritage, reimagined.')),
        h('h2', null, 'The Pier 9 Quarter'),
        h('p', null, '214 waterside apartments, arriving 2028. We are proud to honour the spirit of the old harbour.'),
        h('p', null, h('em', null, '“We build where history lives.” — Adrian Cole, Chief Executive'))
      ]
    },
    'harbourweather.example': {
      title: 'Harbour weather',
      body: () => [
        h('h2', null, 'Harbour forecast'),
        h('table', { class: 'web-table' }, [['Thu 24 Dec', 'Clear, hard frost', '-3°C'], ['Fri 25 Dec', 'Freezing fog, slow to lift', '1°C'], ['Sat 26 Dec', 'Sleet from the west', '3°C']]
          .map((row) => h('tr', null, row.map((cell) => h('td', null, cell))))),
        h('p', { class: 'muted' }, 'Saved copy. Last updated 18 December.')
      ]
    },
    'whiskerpost.example/basket': {
      title: 'Whisker Post — your basket',
      body: () => [
        h('h2', null, 'Your basket'),
        h('p', null, '1 × Fancy Fish Supper for Fussy Cats (24 pouches) — £18.50'),
        h('p', { class: 'muted' }, 'Delivery address: c/o Priya. Order not completed.')
      ]
    }
  };

  function open(address) {
    LS.wm.open({
      id: 'browser', app: 'browser', glyph: 'globe', title: 'Internet', width: 720, height: 480,
      build: (body, win) => {
        const trail = [];
        let at = -1;
        const view = h('article', { class: 'web-page', tabindex: '0' });
        const status = h('footer', { class: 'statusbar' });
        const input = h('input', { type: 'text', 'aria-label': 'Address', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off' });
        const nav = (cls, icon, label, onClick) => h('button', { type: 'button', class: `nav ${cls}`, title: label, 'aria-label': label, onClick },
          h('i', { html: LS.icon(icon, 14) }), h('span', null, label));
        const back = nav('back', 'back', 'Back', () => { at--; show(); });
        const forward = nav('forward', 'back', 'Forward', () => { at++; show(); });

        const go = (where) => {
          trail.splice(at + 1, trail.length, where);
          at++;
          show();
        };

        function show() {
          const where = trail[at];
          const page = pages[where];
          input.value = `http://${where}/`;
          back.disabled = at <= 0;
          forward.disabled = at >= trail.length - 1;
          clear(view).append(...(page ? page.body(go) : [
            h('h2', null, 'The page cannot be displayed'),
            h('p', null, 'The page you are looking for is currently unavailable. The network adapter has been disabled.'),
            h('p', null, link(go, HOME, 'Go to your start page'))
          ]));
          view.scrollTop = 0;
          LS.wm.setTitle(win.id, `${page ? page.title : 'Cannot find server'} — Internet`);
          status.textContent = page ? 'Done (saved copy)' : 'Cannot find server';
        }

        body.classList.add('browser');
        body.append(
          h('div', { class: 'toolbar' }, back, forward, nav('home', 'up', 'Home', () => go(HOME))),
          h('form', { class: 'addressbar', onSubmit: (event) => {
            event.preventDefault();
            const where = input.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');
            if (where) go(where);
          } }, h('span', null, 'Address'), input, h('button', { type: 'submit', class: 'btn small' }, 'Go')),
          view, status);
        go(address || HOME);
      }
    });
  }

  LS.shell.registerApp('browser', { name: 'Internet', glyph: 'globe', open });
})(window.LS);
