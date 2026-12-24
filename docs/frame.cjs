// Run from the repository root after tests/browser.cjs --capture.
const sharp = require('sharp');
const fs = require('node:fs');
const dest = 'docs/assets/';
async function frame(name, [base, tint, cx, cy]) {
  const src = 'captures/' + name + '.png';
  const { width: w, height: h } = await sharp(src).metadata();
  const pad = 120,
    bar = 54,
    W = w + pad * 2,
    H = h + bar + pad * 2;
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
 <radialGradient id="light" cx="${cx}%" cy="${cy}%" r="104%">
   <stop stop-color="${tint}"/><stop offset="1" stop-color="${base}"/>
 </radialGradient></defs>
 <rect width="100%" height="100%" fill="url(#light)"/>
 </svg>`);
  const shadow = await sharp({ create: { width: W, height: H, channels: 4, background: '#0000' } })
    .composite([
      {
        input: { create: { width: w + 22, height: h + bar, channels: 4, background: '#06152972' } },
        left: pad - 11,
        top: pad + 31,
      },
    ])
    .png()
    .toBuffer();
  const rail = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${bar}"><rect width="100%" height="100%" fill="#142135"/><g><circle cx="32" cy="27" r="8" fill="#ff786e"/><circle cx="61" cy="27" r="8" fill="#ffd07b"/><circle cx="90" cy="27" r="8" fill="#59d5aa"/></g><rect x="630" y="9" width="660" height="36" rx="11" fill="#243650"/><path stroke="#83e3d8" stroke-width="6" d="M954 18v18m12-18v18"/></svg>`,
  );
  const raw = await sharp({ create: { width: w, height: h + bar, channels: 4, background: '#0000' } })
    .composite([
      { input: rail, left: 0, top: 0 },
      { input: src, left: 0, top: bar },
    ])
    .png()
    .toBuffer();
  const mask = Buffer.from(
    `<svg width="${w}" height="${h + bar}"><rect width="100%" height="100%" rx="18"/></svg>`,
  );
  const cut = await sharp(raw)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
  const output = dest + name + '.webp';
  await sharp(svg)
    .composite([
      { input: await sharp(shadow).blur(35).png().toBuffer() },
      { input: cut, left: pad, top: pad },
    ])
    .webp({ lossless: true })
    .toFile(output);
  const interior = (file, left, top) =>
    sharp(file)
      .extract({ left, top, width: w, height: h - 18 })
      .removeAlpha()
      .raw()
      .toBuffer();
  if (!(await interior(src, 0, 0)).equals(await interior(output, pad, pad + bar))) throw Error(name);
  console.log(name, w, h);
}
(async () => {
  fs.mkdirSync(dest, { recursive: true });
  for (const [name, c] of Object.entries({
    // The simulated bank uses a pale workspace and an indigo balance card.
    bank: ['#878fbb', '#e4e6fb', 10, 12],
    // Keep the shaded bank visible, echoing only the current intervention accent.
    review: ['#8995ae', '#fae5c6', 72, 0],
    timer: ['#8395b5', '#c3e9e4', 63, 86],
    blocked: ['#8995ae', '#f1ccd5', 30, 0],
    receipt: ['#7e92ab', '#c9efe8', 65, 5],
    // The report has mint paths on navy above a full-width white experiment.
    lab: ['#688da9', '#d5efef', 12, 24],
  }))
    await frame(name, c);
})();
