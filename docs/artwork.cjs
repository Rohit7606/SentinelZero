// Node 24. Run from the repository root. All text is outlined for GitHub.
const fontkit = require('fontkit'),
  woff = require('wawoff2'),
  fs = require('node:fs');
const ink = '#102944',
  night = '#081e35',
  blue = '#004c8f',
  teal = '#83e3d8',
  red = '#b52540',
  white = '#ffffff',
  pale = '#f2f5fa',
  gray = '#435d76',
  amber = '#ffbb5b',
  sea = '#00675f';
const out = 'docs/assets/';
const box = (x, y, w, h, r, fill) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const path = (d, stroke, w = 3, more = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
const pause = (x, y, r, fg, bg) =>
  dot(x, y, r, bg) +
  box(x - r * 0.34, y - r * 0.41, r * 0.24, r * 0.82, r * 0.04, fg) +
  box(x + r * 0.1, y - r * 0.41, r * 0.24, r * 0.82, r * 0.04, fg);
const shield = (x, y, s, c, d) =>
  group(
    'translate(' + x + ' ' + y + ') scale(' + s + ')',
    `<path fill="${c}" d="M20 1 38 8v13q0 13-18 22Q2 34 2 21V8Z"/>` + path('M15 14v13m10-13v13', d, 5),
  );
const dashed = 'stroke-dasharray="10 14"';
function save(name, title, w, h, body) {
  fs.writeFileSync(
    out + name + '.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${title}</title>\n${body}</svg>\n`,
  );
}
(async () => {
  const face = async (n) =>
    fontkit.create(Buffer.from(await woff.decompress(fs.readFileSync('fonts/' + n + '.woff2'))));
  const inter = await face('inter'),
    raj = await face('rajdhani');
  function text(x, y, label, size, c = ink, weight = 550, center = false, spacing = 0) {
    const f = weight === 'title' ? raj : inter.getVariation({ wght: weight });
    const { glyphs, positions } = f.layout(label);
    const k = size / f.unitsPerEm;
    let pen = 0;
    const d = glyphs
      .map((g, i) => {
        if (!g.id) throw Error('Missing glyph ' + label);
        const p = positions[i],
          xx = pen + p.xOffset;
        pen += p.xAdvance + spacing / k;
        return g.path.commands.length
          ? '<path transform="translate(' + xx + ' ' + p.yOffset + ')" d="' + g.path.toSVG() + '"/>'
          : '';
      })
      .join('');
    if (center) x -= (pen * k) / 2;
    return (
      '<g aria-label="' +
      label +
      '" fill="' +
      c +
      '" transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      k +
      ' ' +
      -k +
      ')">' +
      d +
      '</g>\n'
    );
  }
  const gradient = (id, a, b) =>
    `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const brand = (x, y, size, a, b) =>
    text(x, y, 'Sentinel', size, a, 'title') +
    text(x + (raj.layout('Sentinel').advanceWidth * size) / raj.unitsPerEm, y, 'Zero', size, b, 'title');
  const bg = gradient('mist', '#f5faff', '#d2e6f8') + box(0, 0, 1800, 675, 0, 'url(#mist)');
  const arc = (x, y, r, c, w) =>
    path(
      'M' +
        (x - r) +
        ' ' +
        y +
        'a' +
        r +
        ' ' +
        r +
        ' 0 1 1 ' +
        r * 2 +
        ' 0a' +
        r +
        ' ' +
        r +
        ' 0 1 1 ' +
        -r * 2 +
        ' 0',
      c,
      w,
    );
  const receipt = group(
    'rotate(7 1395 337)',
    box(1165, 94, 492, 550, 32, '#08213b') +
      box(1147, 72, 492, 550, 32, white) +
      box(1147, 72, 492, 102, 32, ink) +
      box(1147, 120, 492, 55, 0, ink) +
      shield(1180, 96, 1.25, teal, ink) +
      text(1250, 138, 'Transfer review', 34, white, 680) +
      text(1187, 245, 'CHECK BEFORE SENDING', 20, gray, 740, false, 2) +
      box(1187, 282, 300, 20, 10, '#c3d5e6') +
      box(1187, 328, 398, 18, 9, '#e0ebf5') +
      path('M1155 400H1630', '#91a7bc', 3, dashed) +
      dot(1147, 400, 19, '#0b3559') +
      dot(1639, 400, 19, '#0b3559') +
      box(1187, 464, 410, 104, 17, '#fff0d9') +
      pause(1248, 516, 32, ink, amber) +
      text(1302, 528, 'Take a pause', 34, ink, 720),
  );
  save(
    'review-banner',
    'SentinelZero. Browser extension. A moment to check before you send.',
    1800,
    675,
    bg +
      dot(1450, 340, 565, '#0b3559') +
      arc(1450, 340, 470, '#1b4a71', 2) +
      arc(1450, 340, 402, '#286086', 2) +
      path('M897 455C1030 455 950 186 1180 186M1615 454Q1760 454 1810 300', teal, 5, dashed) +
      receipt +
      shield(95, 126, 1.45, blue, white) +
      text(178, 169, 'BROWSER EXTENSION', 27, blue, 760, false, 4) +
      brand(86, 375, 144, ink, blue) +
      text(98, 464, 'A moment to check before you send.', 40, ink, 550) +
      box(100, 527, 123, 9, 5, blue) +
      box(233, 527, 44, 9, 5, '#25a6a5'),
  );
  const dark = gradient('ocean', night, '#0b3d68') + box(0, 0, 1800, 675, 0, 'url(#ocean)');
  const tracks = Array.from({ length: 9 }, (_, i) =>
    path(
      'M865 ' +
        (730 - i * 28) +
        ' C1150 ' +
        (700 - i * 27) +
        ' 1050 ' +
        (398 - i * 24) +
        ' 1370 ' +
        (398 - i * 24) +
        ' S1640 ' +
        (95 - i * 24) +
        ' 1850 ' +
        (95 - i * 24),
      '#225479',
      2,
    ),
  ).join('');
  save(
    'pause-banner',
    'SentinelZero. A pause between intent and action.',
    1800,
    675,
    dark +
      tracks +
      arc(1345, 310, 250, '#3b7492', 2) +
      arc(1345, 310, 225, '#3b7492', 2) +
      arc(1345, 310, 194, teal, 5) +
      pause(1345, 310, 157, night, teal) +
      dot(1100, 362, 15, amber) +
      dot(1540, 153, 12, teal) +
      shield(99, 112, 1.5, teal, night) +
      text(188, 158, 'BROWSER EXTENSION', 26, teal, 680, false, 4) +
      brand(86, 364, 169, white, teal) +
      text(101, 466, 'Pause. Check the details.', 49, white, 560) +
      text(101, 531, 'Decide what happens next.', 49, white, 560),
  );
  const arrow = (x, y, dy = 28) =>
    path('M' + x + ' ' + y + 'v' + dy, teal, 4) +
    path('M' + (x - 9) + ' ' + (y + dy - 9) + 'l9 9 9 -9', teal, 4);
  function row(x, y, w, n, title, description, tint = teal, surface = '#163855') {
    return (
      box(x, y, w, 114, 15, surface) +
      text(x + 25, y + 67, n, 36, tint, 'title') +
      text(x + 90, y + 45, title, 31, white, 680) +
      text(x + 90, y + 85, description, 24, '#d2e5f4', 470)
    );
  }
  const stage = (x, label) => text(x, 148, label, 23, teal, 730, false, 2);
  save(
    'architecture',
    'The fictional bank hosts the form. SentinelZero checks and intervenes in the browser. Only independent presets reach the model.',
    1500,
    1050,
    box(0, 0, 1500, 1050, 0, night) +
      text(53, 77, 'Before a transfer is confirmed', 59, white, 'title') +
      path('M785 124V995', '#4b718d', 2, dashed) +
      stage(54, 'TRANSFER FLOW   /   BROWSER') +
      stage(825, 'INDEPENDENT MODEL EXPERIMENT') +
      row(
        50,
        183,
        694,
        '01',
        'Rill Demo Bank',
        'Select a fictional recipient and amount',
        '#e5dbff',
        '#423d81',
      ) +
      arrow(397, 300, 34) +
      box(36, 338, 722, 480, 24, '#0c3050') +
      shield(65, 356, 0.83, teal, night) +
      text(111, 386, 'SentinelZero', 36, white, 'title') +
      text(335, 383, 'MANIFEST V3 EXTENSION', 20, teal, 700, false, 2) +
      row(
        50,
        407,
        694,
        '02',
        'Intercept form submission',
        'Validate inputs and check the recipient list',
      ) +
      arrow(397, 524, 27) +
      row(50, 557, 694, '03', 'If unlisted, check signals', 'ID pattern, paste timing and corrections') +
      arrow(397, 674, 27) +
      row(
        50,
        707,
        694,
        '04',
        'Intervene before confirmation',
        'Block, pause for review or ask to confirm',
      ) +
      arrow(397, 825, 31) +
      row(
        50,
        862,
        694,
        '05',
        'Simulated outcome',
        'Unchanged balance or a local receipt',
        '#e5dbff',
        '#423d81',
      ) +
      row(822, 183, 628, 'A', 'Report page', 'Choose one fixed synthetic sample') +
      arrow(1136, 300, 34) +
      row(822, 340, 628, 'B', 'Loopback API', 'Validate five numeric features') +
      arrow(1136, 457, 34) +
      row(822, 497, 628, 'C', 'Isolation Forest', 'Score against generated data') +
      arrow(1136, 614, 34) +
      row(822, 654, 628, 'D', 'Display anomaly score', 'Negative values indicate outliers') +
      path('M824 824H1449', '#47738c', 2) +
      text(825, 882, 'No transfer data enters the model.', 27, teal, 680) +
      text(825, 931, 'The extension works without the API.', 25, '#d2e5f4') +
      text(825, 971, 'The score cannot change the decision.', 25, '#d2e5f4'),
  );
  let choices =
    box(0, 0, 1500, 560, 24, pale) + text(48, 84, 'How SentinelZero intervenes', 58, ink, 'title');
  const cards = [
    [
      'Blocklist match',
      'Block',
      'No confirmation offered.',
      'Balance stays unchanged.',
      red,
      '#ffe5e7',
      'M-18 0h36',
    ],
    [
      'ID or editing signal',
      'Pause',
      'Review for three seconds.',
      'Finish or go back.',
      '#874400',
      '#ffedce',
      'M-8 -15v30m16 -30v30',
    ],
    [
      'No rule matched',
      'Confirm',
      'Review the details.',
      'Finish or go back.',
      blue,
      '#dfedff',
      'M-13 -15h26m-26 15h26m-26 15h15',
    ],
  ];
  cards.forEach(([label, outcome, l1, l2, c, t, d], i) => {
    const x = 45 + i * 476;
    choices +=
      box(x, 133, 455, 378, 22, white) +
      box(x, 133, 455, 9, 4, c) +
      dot(x + 63, 213, 38, t) +
      group('translate(' + (x + 63) + ' 213)', path(d, c, 7)) +
      text(x + 32, 305, label, 29, gray, 570) +
      text(x + 32, 372, outcome, 60, c, 'title') +
      text(x + 32, 428, l1, 25, ink) +
      text(x + 32, 467, l2, 25, ink);
  });
  save('decisions', 'Extension decisions for a valid simulated transfer', 1500, 560, choices);
  const icons = [
    ['mv3', 'Manifest V3', shield(8, 6, 0.41, teal, ink)],
    ['js', 'JavaScript', box(8, 7, 16, 16, 3, amber) + text(10, 20, 'JS', 10, ink, 800)],
    ['api', 'FastAPI', dot(16, 15, 8.5, teal) + path('M18 9l-6 7h7l-6 6', ink, 1.6)],
    [
      'forest',
      'scikit-learn',
      path('M16 9v5m-6 5v-5h12v5', teal, 1.7) +
        dot(16, 8, 2.6, amber) +
        dot(10, 21, 2.6, teal) +
        dot(22, 21, 2.6, teal),
    ],
    ['python', 'Python', path('M10 16v-4h10V8h-6', teal, 3) + path('M22 14v4H12v4h6', amber, 3)],
  ];
  for (const [key, label, icon] of icons) {
    const f = inter.getVariation({ wght: 600 });
    const w = Math.ceil((f.layout(label).advanceWidth * 13) / f.unitsPerEm) + 36;
    save(key, label, w, 30, box(0, 0, w, 30, 7, ink) + icon + text(28, 20, label, 13, white, 600));
  }
  save(
    'education',
    'Open book and pencil for digital literacy',
    80,
    80,
    box(0, 0, 80, 80, 12, '#c5192d') +
      path(
        'M12 25Q30 24 40 33Q49 25 68 25V58Q48 57 40 65Q31 57 12 58ZM40 33V65M20 36l11 3m-11 6l11 3',
        white,
        3,
      ) +
      path('M48 46l19-30M47 49l-2 5', white, 5),
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
