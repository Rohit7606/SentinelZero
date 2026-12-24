// Run from the repository root after tests/browser.cjs --capture.
const sharp = require('sharp');
const fs = require('node:fs');
const dest = 'docs/assets/';
async function frame(name, accent) {
  const src = 'captures/' + name + '.png';
  const { width: w, height: h } = await sharp(src).metadata();
  const pad = 120,
    bar = 54,
    W = w + pad * 2,
    H = h + bar + pad * 2;
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
 <linearGradient id="g" x2="1" y2=".85"><stop stop-color="#102944"/><stop offset=".53" stop-color="${accent}"/><stop offset="1" stop-color="#dfe7ee"/></linearGradient>
 <radialGradient id="r" cx=".07" cy="1" r=".85"><stop stop-color="${accent}"/><stop offset="1" stop-color="#0b263f" stop-opacity="0"/></radialGradient></defs>
 <rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#r)"/>
 </svg>`);
  const shadow = await sharp({ create: { width: W, height: H, channels: 4, background: '#0000' } })
    .composite([
      {
        input: { create: { width: w + 22, height: h + bar, channels: 4, background: '#061529b0' } },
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
      { input: await sharp(shadow).blur(30).png().toBuffer() },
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
    practice: '#78b3d6',
    review: '#f5b26b',
    blocked: '#f68887',
    receipt: '#5cc5b8',
    lab: '#6e9abc',
  }))
    await frame(name, c);
})();
