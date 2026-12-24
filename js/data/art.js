/* Every "photograph" and "scan" in the case is drawn here as SVG: no external images. */
(function (LS) {
  'use strict';

  const svg = (w, h, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
  const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
  const SERIF = "Georgia,'Times New Roman',serif";

  function text(x, y, str, o = {}) {
    return `<text x="${x}" y="${y}" font-family="${o.font || SANS}" font-size="${o.size || 14}" fill="${o.fill || '#1d1d1f'}"` +
      `${o.weight ? ` font-weight="${o.weight}"` : ''}${o.anchor ? ` text-anchor="${o.anchor}"` : ''}` +
      `${o.spacing ? ` letter-spacing="${o.spacing}"` : ''}${o.style ? ` font-style="${o.style}"` : ''} xml:space="preserve">${esc(str)}</text>`;
  }

  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const line = (x1, y1, x2, y2, stroke = '#999', width = 1, extra = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;

  /* Film grain: deterministic specks so the picture looks the same every time. */
  function grain(w, h, count, opacity, seed = 7) {
    let s = seed;
    const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let out = '';
    for (let i = 0; i < count; i++) {
      out += rect((next() * w).toFixed(1), (next() * h).toFixed(1), 1.4, 1.4, next() > 0.5 ? '#fff' : '#000', `opacity="${opacity}"`);
    }
    return out;
  }

  function clockFace(cx, cy, r, hour, minute) {
    const hourAngle = ((hour % 12) + minute / 60) * 30;
    const minuteAngle = minute * 6;
    const hand = (angle, length, width) => {
      const rad = (angle - 90) * Math.PI / 180;
      return line(cx, cy, cx + Math.cos(rad) * length, cy + Math.sin(rad) * length, '#111', width, 'stroke-linecap="round"');
    };
    let out = `<circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="#2a2724"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#e9e2cf"/>`;
    for (let i = 0; i < 60; i++) {
      const rad = (i * 6 - 90) * Math.PI / 180;
      const inner = i % 5 === 0 ? r - 9 : r - 4;
      out += line(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner, cx + Math.cos(rad) * (r - 1), cy + Math.sin(rad) * (r - 1), '#222', i % 5 === 0 ? 2.4 : 1);
    }
    for (let n = 1; n <= 12; n++) {
      const rad = (n * 30 - 90) * Math.PI / 180;
      out += text(cx + Math.cos(rad) * (r - 21), cy + Math.sin(rad) * (r - 21) + 5, String(n), { size: 14, anchor: 'middle', weight: 700 });
    }
    return out + hand(hourAngle, r * 0.48, 6) + hand(minuteAngle, r * 0.78, 3.5) + `<circle cx="${cx}" cy="${cy}" r="5" fill="#111"/>`;
  }

  const art = {
    gatehouse() {
      let bricks = '';
      for (let y = 0; y < 430; y += 26) {
        for (let x = (y / 26) % 2 ? -30 : 0; x < 800; x += 62) {
          bricks += rect(x, y, 58, 22, (x + y) % 5 === 0 ? '#5a3a31' : '#4c322c');
        }
      }
      return svg(800, 540, `
        <defs>
          <radialGradient id="soot" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#000" stop-opacity=".92"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
          <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8c9aa8"/><stop offset="1" stop-color="#c9b9a6"/></linearGradient>
        </defs>
        ${rect(0, 0, 800, 540, '#241a18')}${bricks}
        ${rect(52, 90, 250, 210, 'url(#dawn)')}
        <path d="M60 300V210l40-30 30 20 36-55 28 40 40-10 40 25 28-15v115z" fill="#1c1a19"/>
        <path d="M52 90h250v210H52zM177 90v210M52 195h250" fill="none" stroke="#191312" stroke-width="12"/>
        <path d="M70 100l50 70-20 20M230 230l50-60" stroke="#dfe6ea" stroke-width="2" fill="none" opacity=".7"/>
        <ellipse cx="190" cy="50" rx="260" ry="170" fill="url(#soot)"/>
        <ellipse cx="740" cy="380" rx="230" ry="240" fill="url(#soot)"/>
        ${clockFace(490, 185, 96, 23, 47)}
        <path d="M436 120c40 30 20 60 60 80" stroke="#6b6458" stroke-width="1.5" fill="none" opacity=".6"/>
        ${rect(618, 130, 130, 180, '#3a3f42', 'stroke="#15181a" stroke-width="5"')}
        ${text(683, 156, 'DIST. BOARD', { fill: '#d8d3c4', size: 13, anchor: 'middle', weight: 700 })}
        ${[0, 1, 2, 3].map((i) => rect(638, 172 + i * 30, 90, 18, '#1b1e20') + rect(648 + (i % 2) * 40, 175 + i * 30, 22, 12, '#b9b3a2')).join('')}
        ${rect(0, 430, 800, 110, '#141110')}
        <path d="M0 455l90-22 70 28 110-34 90 30 140-20 80 26 130-30 90 24v83H0z" fill="#0b0909"/>
        ${rect(330, 345, 310, 55, '#d9cfae', 'transform="rotate(-2 485 372)"')}
        ${text(485, 381, 'PIER 9 · GATEHOUSE', { size: 24, anchor: 'middle', weight: 800, fill: '#3b2a1e', spacing: 2 })}
        ${grain(800, 540, 1400, 0.09)}
        ${text(784, 526, '11.12.2026  07:40', { font: MONO, size: 17, fill: '#ffb347', anchor: 'end', weight: 700 })}
      `);
    },

    receipt() {
      const row = (y, a, b, bold) => text(44, y, a, { font: MONO, size: 15, weight: bold ? 700 : 400 }) + text(376, y, b || '', { font: MONO, size: 15, anchor: 'end', weight: bold ? 700 : 400 });
      let teeth = 'M20 30';
      for (let x = 20; x < 400; x += 20) teeth += `l10 -10l10 10`;
      teeth += 'V650';
      for (let x = 400; x > 20; x -= 20) teeth += `l-10 10l-10 -10`;
      const dash = (y) => line(44, y, 376, y, '#555', 1, 'stroke-dasharray="4 4"');
      return svg(420, 690, `
        ${rect(0, 0, 420, 690, '#3a2f28')}
        <path d="${teeth}z" fill="#f5f2e8"/>
        ${text(210, 70, 'HARBOUR ROAD SERVICES', { font: MONO, size: 19, anchor: 'middle', weight: 700 })}
        ${text(210, 92, '114 Harbour Road · Till 2', { font: MONO, size: 13, anchor: 'middle' })}
        ${text(210, 110, 'VAT 884 2210 17', { font: MONO, size: 13, anchor: 'middle' })}
        ${dash(130)}
        ${row(158, 'DATE 10/12/2026', 'TIME 22:58', true)}
        ${row(182, 'ATTENDANT', 'K. MARSH')}
        ${dash(200)}
        ${row(230, 'JERRY CAN 10L  x2', '29.98')}
        ${row(254, 'UNLEADED  PUMP 4', '28.38')}
        ${row(274, '  20.00 L @ 1.419', '')}
        ${row(298, 'LIGHTER, LONG REACH', '3.49')}
        ${dash(318)}
        ${row(348, 'TOTAL GBP', '61.85', true)}
        ${dash(370)}
        ${row(398, 'CARD  **** **** **** 4471', '', true)}
        ${row(422, 'CONTACTLESS NOT AVAILABLE', '')}
        ${row(446, 'CHIP & PIN  APPROVED', '')}
        ${row(470, 'AUTH CODE', '0X9F27')}
        ${dash(492)}
        ${text(210, 522, '*** COPY ***', { font: MONO, size: 17, anchor: 'middle', weight: 700 })}
        ${text(210, 556, 'Thank you. Drive safely.', { font: MONO, size: 13, anchor: 'middle' })}
        ${Array.from({ length: 62 }, (_, i) => rect(70 + i * 4.6, 576, (i * 7) % 3 + 1, 42, '#111')).join('')}
        ${text(210, 636, '2 210 4471 1012 2258', { font: MONO, size: 12, anchor: 'middle' })}
        ${grain(420, 690, 500, 0.05, 11)}
      `);
    },

    gatelog() {
      const rows = [
        ['17:55', 'IN', 'T. MARSH', 'on foot', 'Day/evening guard sign-on'],
        ['19:12', 'IN', 'ASH CATERING', 'PF68 ABC', 'Vending restock'],
        ['19:31', 'OUT', 'ASH CATERING', 'PF68 ABC', ''],
        ['22:00', 'OUT', 'T. MARSH', 'on foot', 'Sign-off. NO RELIEF ROSTERED'],
        ['22:00', '—', 'SYSTEM', '—', 'Night cover cancelled by client (MQD)'],
        ['23:31', 'IN', 'FOB MQ-CONTR-02', 'LD68 KTR', 'Barrier opened by fob'],
        ['23:47', '—', 'SYSTEM', '—', '*** POWER LOSS — LOGGER ON BATTERY ***'],
        ['23:58', 'OUT', 'FOB MQ-CONTR-02', 'LD68 KTR', 'Barrier raised manually'],
        ['00:05', '—', 'SYSTEM', '—', 'External: fire alarm call received']
      ];
      let body = '';
      rows.forEach((r, i) => {
        const y = 176 + i * 40;
        if (i % 2 === 0) body += rect(30, y - 25, 840, 40, '#eef1ee');
        [44, 116, 180, 352, 472].forEach((x, c) => {
          body += text(x, y, r[c], { font: MONO, size: c === 4 ? 13 : 14 });
        });
      });
      return svg(900, 600, `
        ${rect(0, 0, 900, 600, '#fbfbf7')}
        ${rect(0, 0, 900, 82, '#1f3a4d')}
        ${text(30, 38, 'PORTGUARD ACCESS SYSTEMS', { fill: '#fff', size: 22, weight: 800, spacing: 1 })}
        ${text(30, 64, 'Barrier & sign-in export · Site: PIER 9 · 10 Dec 2026 17:00 → 11 Dec 01:00', { fill: '#bcd3e3', size: 14 })}
        ${['TIME', 'DIR', 'ID', 'VEHICLE', 'NOTE'].map((t, c) => text([44, 116, 180, 352, 472][c], 122, t, { size: 12, weight: 800, fill: '#47606f', spacing: 1 })).join('')}
        ${line(30, 134, 870, 134, '#1f3a4d', 2)}
        ${body}
        ${line(30, 535, 870, 535, '#bbb')}
        ${text(30, 560, 'Export #PG-9-20261211 · Generated by operator TMARSH · Page 1 of 1', { size: 12, fill: '#666', font: MONO })}
        <g transform="rotate(-9 750 500)" opacity=".55">${rect(668, 470, 170, 52, 'none', 'stroke="#a33" stroke-width="3" rx="6"')}${text(753, 504, 'UNEDITED', { size: 24, weight: 800, fill: '#a33', anchor: 'middle', spacing: 3 })}</g>
        ${grain(900, 600, 500, 0.045, 23)}
      `);
    },

    report() {
      const p = (y, t, o = {}) => text(o.x || 56, y, t, Object.assign({ size: 14, font: SERIF }, o));
      return svg(620, 800, `
        ${rect(0, 0, 620, 800, '#fdfcf8')}
        ${rect(56, 46, 52, 52, '#9b1c1c', 'rx="8"')}${text(82, 81, 'CFS', { fill: '#fff', size: 17, weight: 800, anchor: 'middle' })}
        ${text(122, 68, 'CITY FIRE SERVICE', { size: 21, weight: 800, font: SERIF })}
        ${text(122, 90, 'Preliminary Incident Report · Ref FS-26-11873', { size: 13, fill: '#555', font: SERIF })}
        ${line(56, 118, 564, 118, '#9b1c1c', 3)}
        ${p(152, 'Location:', { weight: 700 })}${p(152, 'Pier 9 warehouse and gatehouse, Harbour Road', { x: 190 })}
        ${p(180, 'Alarm received:', { weight: 700 })}${p(180, '00:05, Friday 11 December 2026', { x: 190 })}
        ${p(208, 'Caller:', { weight: 700 })}${p(208, 'Passing taxi driver', { x: 190 })}
        ${p(236, 'Casualties:', { weight: 700 })}${p(236, 'None', { x: 190 })}
        ${p(284, 'PRELIMINARY CAUSE', { weight: 800 })}
        ${p(310, 'Electrical fault originating at the gatehouse distribution board.')}
        ${p(332, 'Fire is believed to have begun shortly before the 00:05 alarm.')}
        ${p(354, 'No indication of accelerants observed on initial walk-through.')}
        ${p(402, 'SITE NOTES', { weight: 800 })}
        ${p(428, 'Owner (Meridian Quay Developments) advises the structure was')}
        ${p(450, 'already under review for demolition. Night security cover had been')}
        ${p(472, 'discontinued with effect from 10 December.')}
        ${p(520, 'RECOMMENDATION', { weight: 800 })}
        ${p(546, 'No further investigation required unless new information arises.')}
        <path d="M60 640c20-40 30 10 45-12s14-28 26-2 30-30 44 4 30-6 52-14" stroke="#1b2f6e" stroke-width="2.4" fill="none"/>
        ${line(56, 660, 260, 660, '#444')}
        ${p(682, 'Station Officer R. Adeyemi', { size: 12 })}
        ${text(470, 640, 'PRELIMINARY', { size: 30, weight: 800, fill: '#9b1c1c', anchor: 'middle', spacing: 2, style: 'italic' })}
        <g transform="rotate(-6 325 750)">${rect(90, 718, 470, 46, '#ffef7a', 'opacity=".9"')}${text(325, 748, 'Power died 23:47. So who says it started "shortly before 00:05"?', { size: 14, anchor: 'middle', fill: '#333', font: "'Bradley Hand','Segoe Print',cursive", weight: 700 })}</g>
        ${grain(620, 800, 450, 0.04, 31)}
      `);
    },

    invoice() {
      const t = (x, y, s, o) => text(x, y, s, o);
      const item = (y, a, b) => t(56, y, a, { size: 14 }) + t(564, y, b, { size: 14, anchor: 'end', font: MONO }) + line(56, y + 14, 564, y + 14, '#e3e3e3');
      return svg(620, 800, `
        ${rect(0, 0, 620, 800, '#fff')}
        ${rect(0, 0, 620, 12, '#17202b')}
        ${t(56, 74, 'HALE PROTECTIVE SERVICES LTD', { size: 22, weight: 800 })}
        ${t(56, 96, 'Risk & site consultancy · Director: Victor Hale', { size: 13, fill: '#666' })}
        ${t(564, 74, 'INVOICE', { size: 26, weight: 300, anchor: 'end', spacing: 4 })}
        ${t(564, 98, 'INV-0419', { size: 14, anchor: 'end', font: MONO })}
        ${t(56, 150, 'BILL TO', { size: 11, weight: 800, fill: '#888', spacing: 1 })}
        ${t(56, 172, 'Meridian Quay Developments plc', { size: 15, weight: 700 })}
        ${t(56, 192, 'Attn: A. Cole, Chief Executive', { size: 14 })}
        ${t(564, 172, 'Issued 12 Dec 2026', { size: 14, anchor: 'end' })}
        ${t(564, 192, 'Due on receipt', { size: 14, anchor: 'end' })}
        ${rect(56, 228, 508, 34, '#17202b')}${t(68, 250, 'DESCRIPTION', { size: 12, fill: '#fff', weight: 700 })}${t(552, 250, 'GBP', { size: 12, fill: '#fff', weight: 700, anchor: 'end' })}
        ${item(296, 'Site clearance consultancy — Pier 9, phase zero', '46,500.00')}
        ${item(340, 'Fuel & materials, 10/12 (company card **** 4471)', '61.85')}
        ${item(384, 'Mileage, vehicle LD68 KTR, 10–11/12', '38.00')}
        ${t(340, 440, 'TOTAL', { size: 15, weight: 800 })}${t(564, 440, '£46,599.85', { size: 18, anchor: 'end', weight: 800, font: MONO })}
        ${rect(56, 486, 508, 116, '#f4f5f7', 'rx="8"')}
        ${t(72, 514, 'CARD REGISTER NOTE', { size: 11, weight: 800, fill: '#666', spacing: 1 })}
        ${t(72, 540, 'Corporate card **** 4471 — cardholder: V. HALE (contractor issue)', { size: 13 })}
        ${t(72, 564, 'Fob MQ-CONTR-02 and vehicle LD68 KTR registered to same holder.', { size: 13 })}
        ${t(72, 588, 'No receipts to be submitted for phase zero.', { size: 13, weight: 700 })}
        <g transform="rotate(-8 430 680)">${rect(318, 648, 226, 70, 'none', 'stroke="#1d7a46" stroke-width="3" rx="8"')}${t(431, 678, 'PAID 14 DEC', { size: 22, weight: 800, fill: '#1d7a46', anchor: 'middle' })}${t(431, 704, 'approved — A. Cole', { size: 16, fill: '#1d7a46', anchor: 'middle', style: 'italic', font: SERIF })}</g>
        ${t(56, 768, 'Forwarded anonymously: "You did not get this from accounts."', { size: 12, fill: '#999', style: 'italic' })}
      `);
    },

    gala() {
      const person = (x, y, s, suit, skin) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-48 160c0-70 18-96 48-96s48 26 48 96z" fill="${suit}"/><path d="M-10 66L0 100l10-34z" fill="#f4f1ea"/><circle cx="0" cy="34" r="30" fill="${skin}"/><path d="M-30 32c0-44 60-44 60 0-14-10-40-12-60 0z" fill="#241b16"/></g>`;
      return svg(800, 540, `
        <defs><radialGradient id="glow" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#6d4b7a"/><stop offset="1" stop-color="#120c1c"/></radialGradient></defs>
        ${rect(0, 0, 800, 540, 'url(#glow)')}
        ${Array.from({ length: 36 }, (_, i) => `<circle cx="${(i * 97) % 800}" cy="${20 + (i * 53) % 170}" r="${3 + i % 6}" fill="#ffd98a" opacity="${0.14 + (i % 4) * 0.08}"/>`).join('')}
        ${rect(150, 66, 500, 108, '#0f1a30', 'stroke="#d8b46a" stroke-width="3"')}
        ${text(400, 112, 'PRÉMIOS DO PORTO · LISBOA', { fill: '#f2dca4', size: 28, anchor: 'middle', font: SERIF, spacing: 2 })}
        ${text(400, 150, 'Waterfront Developers Gala · 10 DEZ 2026', { fill: '#cdbb8f', size: 18, anchor: 'middle', font: SERIF })}
        ${person(205, 250, 1.25, '#2b2f3a', '#c99b7a')}
        ${person(400, 222, 1.5, '#101318', '#e0b69a')}
        ${person(595, 252, 1.25, '#5b1f33', '#a97455')}
        <path d="M470 330l26-42 22 8-20 48z" fill="#d8b46a"/><circle cx="512" cy="276" r="13" fill="#f2dca4"/>
        ${rect(0, 462, 800, 78, '#000', 'opacity=".72"')}
        ${text(24, 494, 'Adrian Cole (centre), CEO of Meridian Quay, collects the Regeneration Prize.', { fill: '#fff', size: 17 })}
        ${text(24, 520, 'Lisbon, Thursday 10 December, 23:40 · Photo: Agência Ribeira', { fill: '#bbb', size: 14 })}
        ${grain(800, 540, 700, 0.07, 41)}
      `);
    },

    skerry() {
      return svg(800, 540, `
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c5a86"/><stop offset=".62" stop-color="#e8a36f"/><stop offset="1" stop-color="#f6d49a"/></linearGradient>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d39a75"/><stop offset="1" stop-color="#1e2f47"/></linearGradient>
        </defs>
        ${rect(0, 0, 800, 320, 'url(#sky)')}
        <circle cx="560" cy="248" r="44" fill="#ffe9b0"/>
        <path d="M0 300l110-92 80 62 90-104 130 126 90-44 110 56 90-70 100 70v16H0z" fill="#38405a"/>
        <path d="M0 320l60-30 90 12 110-22 100 40z" fill="#222c36"/>
        ${rect(0, 316, 800, 224, 'url(#water)')}
        ${Array.from({ length: 48 }, (_, i) => line(470 + ((i * 37) % 180), 330 + i * 4, 500 + ((i * 37) % 180) + (i % 5) * 8, 330 + i * 4, '#ffe9b0', 2, `opacity="${0.55 - i * 0.01}"`)).join('')}
        <path d="M90 372V262l92-66 92 66v110z" fill="#5a3326"/>
        <path d="M72 270l110-84 110 84-10 12-100-74-100 74z" fill="#2a1a17"/>
        ${rect(146, 300, 72, 72, '#1a100d')}${rect(168, 236, 28, 28, '#ffcf7a')}${line(182, 236, 182, 264, '#3a241c', 3)}
        ${[104, 122, 234, 252].map((x) => line(x, 276, x, 372, '#4a2a20', 3)).join('')}
        ${rect(60, 372, 330, 10, '#3b2b22')}${[76, 140, 210, 290, 376].map((x) => rect(x, 382, 8, 46, '#2a1f19')).join('')}
        <path d="M286 396q50 26 118 0l-12 18q-46 16-94 0z" fill="#8a2f2a"/>
        <g stroke="#1b2029" stroke-width="4" fill="none" stroke-linecap="round"><path d="M668 468v-58M688 468v-56"/></g>
        <path d="M646 402q22-36 62-18l30 24-44 6q-28 8-48-12z" fill="#59687c"/>
        <path d="M662 392q-28-22-6-46t-4-40" stroke="#6f7f93" stroke-width="9" fill="none" stroke-linecap="round"/>
        <circle cx="652" cy="304" r="10" fill="#8797aa"/><path d="M645 302l-42 8 42 3z" fill="#e3a33d"/>
        <path d="M0 540v-52q14-40 18 0 8-62 20 2 10-34 18 0l20 50zM700 540q10-90 20-10 14-84 24-4 16-70 24 0l32-40v54z" fill="#111a14"/>
        ${text(30, 40, 'Dad taught me to row here', { fill: '#fff', size: 24, font: "'Bradley Hand','Segoe Print',cursive", weight: 700 })}
        ${grain(800, 540, 1100, 0.08, 53)}
      `);
    },

    cat() {
      return svg(640, 480, `
        ${rect(0, 0, 640, 480, '#b7a58c')}${rect(0, 320, 640, 160, '#7a5c48')}
        ${rect(390, 40, 210, 190, '#22324f', 'stroke="#e9e1d1" stroke-width="10"')}<circle cx="545" cy="90" r="22" fill="#f4eccb"/>
        <ellipse cx="270" cy="340" rx="160" ry="92" fill="#d07b34"/>
        <path d="M420 350q110 8 92-90" stroke="#d07b34" stroke-width="30" fill="none" stroke-linecap="round"/>
        <circle cx="180" cy="250" r="82" fill="#dc8a40"/>
        <path d="M110 208l6-84 54 46zM250 208l-6-84-54 46z" fill="#dc8a40"/>
        <path d="M122 190l4-42 28 24zM238 190l-4-42-28 24z" fill="#f1b6a0"/>
        <path d="M132 252q18-16 36 0M192 252q18-16 36 0" stroke="#3b1f10" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M172 278l8 9 8-9z" fill="#8c3a34"/>
        <path d="M150 290l-70-6M152 302l-64 14M210 290l70-6M208 302l64 14" stroke="#fff3e6" stroke-width="2"/>
        <path d="M230 270l40 40M300 262q20 30 8 62M340 270q18 30 8 62" stroke="#a85a1f" stroke-width="12" fill="none" stroke-linecap="round"/>
        ${text(24, 458, 'Biscuit, refusing to help with the story', { fill: '#fff', size: 18 })}
        ${grain(640, 480, 800, 0.07, 61)}
      `);
    }
  };

  /* The user picture: a square crop of the cat. */
  art.avatar = () => art.cat().replace(/viewBox="0 0 640 480" width="640" height="480"/, 'viewBox="90 120 220 220" width="220" height="220"');

  /** Data URL so each picture is rasterised once and drags smoothly. */
  const cache = {};
  LS.artURL = function (name) {
    if (!cache[name]) cache[name] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art[name]());
    return cache[name];
  };
})(window.LS);
