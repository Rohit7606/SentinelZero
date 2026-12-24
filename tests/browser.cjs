// Run from the project root. Both child processes bind to loopback only.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path'),
  fs = require('node:fs');
const python = process.env.DEMO_PYTHON || 'python';
const home = 'http://127.0.0.1:8741/sentinelzero/',
  entry = home + 'index.html',
  lab = 'http://127.0.0.1:8000';
const dir = path.resolve('captures'),
  capture = process.argv.includes('--capture');
const children = [];
async function start(args, url) {
  const p = spawn(python, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  children.push(p);
  p.stderr.on('data', (s) => {
    if (/error/i.test(s)) console.error(String(s).slice(0, 300));
  });
  for (let i = 0; i < 300; i++) {
    if (p.exitCode !== null) throw Error('Cannot start ' + args[0]);
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw Error('Loopback server timed out');
}
async function run(engine, width, extension) {
  const main = width === 1280 && extension;
  const options = {
    viewport: { width, height: 960 },
    deviceScaleFactor: main ? 1.5 : 1,
    ...(capture && main ? { recordVideo: { dir, size: { width: 1280, height: 960 } } } : {}),
  };
  const browser = extension ? null : await engine.launch();
  const ctx = extension
    ? await chromium.launchPersistentContext('', {
        ...options,
        channel: 'chromium',
        headless: true,
        args: ['--disable-extensions-except=' + process.cwd(), '--load-extension=' + process.cwd()],
      })
    : await browser.newContext(options);
  try {
    const page = ctx.pages()[0] || (await ctx.newPage());
    const errors = [],
      requests = [];
    let unavailable = false;
    page.on('pageerror', (e) => errors.push(e.message));
    await ctx.route('**/*', (route) => {
      const req = route.request(),
        url = req.url();
      if (url === lab + '/analyze_risk') {
        if (req.method() === 'POST') requests.push(req.postDataJSON());
        return unavailable ? route.abort() : route.continue();
      }
      if (url.startsWith(home)) return route.continue();
      errors.push('Unexpected page request');
      return route.abort();
    });
    const $ = (id) => page.locator('#' + id);
    const wait = (ms) => (capture && main ? page.waitForTimeout(ms) : Promise.resolve());
    const shot = async (name) => {
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
        false,
        name,
      );
      if (capture && (main || width === 375))
        await page.screenshot({
          path: path.join(dir, name + (main ? '' : '-phone') + '.png'),
          fullPage: true,
        });
    };
    const select = async (id, amount) => {
      await $('account-input').selectOption(id);
      await $('amount-input').fill(amount);
    };
    const check = async (state) => {
      await $('bank-submit-btn').click();
      await page.locator('dialog[open][data-state=' + state + ']').waitFor({ timeout: 3000 });
    };
    const openBank = async () => {
      await page.goto(entry);
      if (!extension) {
        await $('preview').waitFor();
        assert.equal(await $('bank-submit-btn').isDisabled(), true);
        assert.equal(await $('receipt').count(), 0);
        assert.equal(await page.locator('main[data-active]').count(), 0);
        await $('preview').click();
      }
      await page.waitForSelector('main[data-active]', { timeout: 5000 });
      assert.equal(await $('preview').isVisible(), false);
      assert.equal(await $('receipt').count(), 1);
      assert.match(await $('status').innerText(), extension ? /^Extension active/ : /^Page preview/);
    };
    await openBank();
    await page.waitForSelector('main[data-active]', { timeout: 5000 });
    assert.equal(
      await page.locator('main').getAttribute('data-active'),
      extension ? 'extension' : 'page',
    );
    await select('481234870', '4500');
    await shot('bank');
    await wait(1100);
    await check('review');
    await shot('review');
    assert.equal(await $('source').innerText(), extension ? 'Browser extension' : 'Page preview');
    assert.equal(await $('flag').innerText(), 'RECIPIENT PATTERN');
    await wait(1200);
    if (main) {
      await $('alternative').click();
      assert.equal(await $('confirm').isDisabled(), true);
      assert.equal(await $('confirm').innerText(), 'Review in progress');
      assert.equal(await $('alternative').isVisible(), false);
      await wait(1600);
    }
    await $('cancel').click();
    await select('888888888', '4500');
    await wait(750);
    await check('blocked');
    await shot('blocked');
    assert.equal(await $('remaining').innerText(), '₹25,000');
    assert.equal(await $('confirm').isVisible(), false);
    await wait(1750);
    assert.equal(await $('decision').innerText(), 'Transfer blocked');
    await $('explain').click();
    await page.waitForURL('**/dashboard.html');
    await page.evaluate(() => window.scrollTo(0, 0));
    await shot('report');
    await wait(1350);
    assert.equal(requests.length, 0);
    await $('language').selectOption('ta');
    assert.equal(await $('translation').getAttribute('lang'), 'ta');
    await $('language').selectOption('hi');
    assert.match(await $('translation').innerText(), /रुकें/);
    await $('language').selectOption('en');
    if (main || width === 375) {
      await $('scenario').selectOption({ label: 'Rapid paste' });
      await $('analyse').click();
      await page.getByText(/outlier · score/).waitFor({ timeout: 6500 });
      assert.deepEqual(requests, [
        { typing_speed: 10, amount_ratio: 0.9, paste_count: 1, backspace_count: 0, time_to_click: 3 },
      ]);
      await shot('lab');
      unavailable = true;
      await $('analyse').click();
      await page.getByText(/Model unavailable/).waitFor();
    }
    await openBank();
    await $('bank-submit-btn').click();
    assert.match(await $('error').innerText(), /recipient/);
    await select('407052806', '25001');
    await $('bank-submit-btn').click();
    assert.match(await $('error').innerText(), /25,000/);
    await select('407052806', '4500');
    await check('clear');
    await shot('clear');
    await page.evaluate(() => document.getElementById('transfer-form').requestSubmit());
    assert.equal(await page.locator('dialog[open]').count(), 1);
    await $('confirm').click();
    assert.equal(await $('decision').innerText(), 'Simulation complete');
    assert.equal(await $('remaining').innerText(), '₹20,500');
    await shot('receipt');
    await $('cancel').click();
    assert.equal(await $('amount-input').inputValue(), '');
    await select('481234870', '4500');
    await check('review');
    if (main) {
      await $('confirm').click({ delay: 120 });
      await page.waitForTimeout(3050);
      assert.equal(await $('decision').innerText(), 'Pause and review');
      await $('confirm').click({ delay: 3150 });
      assert.equal(await $('decision').innerText(), 'Simulation complete');
      await $('cancel').click();
      await select('407052806', '4500');
      for (let i = 0; i < 6; i++) {
        await $('amount-input').press('Backspace');
        await $('amount-input').press('0');
      }
      await check('review');
      assert.match(await $('reason').innerText(), /corrections/);
      assert.equal(await $('flag').innerText(), 'BEHAVIOURAL SIGNAL');
      await shot('behaviour');
    }
    await $('alternative').press('Enter');
    if (main && capture) {
      await wait(1200);
      await shot('timer');
      assert.equal(await $('confirm').isDisabled(), true);
    }
    await page.getByText(/Review time complete/).waitFor({ timeout: 5500 });
    await $('confirm').press('Enter');
    assert.equal(await $('decision').innerText(), 'Simulation complete');
    await page.keyboard.press('Escape');
    assert.equal(await $('receipt').isVisible(), false);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
    if (extension) {
      // The extension still creates its warning when the page preview script is absent.
      await page.route(home + 'preview.js', (r) => r.abort());
      await openBank();
      await select('888888888', '4000');
      await check('blocked');
      assert.equal(await $('source').innerText(), 'Browser extension');
      // Load a different document. A fragment change alone keeps the same document.
      await page.goto(home + 'dashboard.html');
      await page.goto(entry + '#unrelated');
      await page.waitForTimeout(250);
      assert.equal(await page.locator('main[data-active]').count(), 0);
      await page.goto(home + 'dashboard.html');
      assert.equal(await page.locator('main[data-active]').count(), 0);
      for (const other of [entry.replace(':8741', ':8742'), home + 'other.html']) {
        await page.route(other, (r) =>
          r.fulfill({
            contentType: 'text/html',
            body: '<main data-bank-demo="sentinelzero"><button type="submit">Untouched</button></main>',
          }),
        );
        await page.goto(other);
        assert.equal(await page.locator('main[data-active]').count(), 0);
        assert.equal(await page.locator('button').innerText(), 'Untouched');
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), width, extension ? 'unpacked MV3' : 'page', 'passed');
    if (main && capture) console.log('recording', await page.video().path());
  } finally {
    await ctx.close();
    await browser?.close();
  }
}
(async () => {
  await start(['demo.py'], entry);
  assert.equal((await fetch(home + 'server.py')).status, 404);
  await start(
    ['-m', 'uvicorn', 'server:app', '--host', '127.0.0.1', '--port', '8000', '--no-access-log'],
    lab + '/network_topology',
  );
  await run(chromium, 1280, true);
  await run(chromium, 375, false);
  if (process.argv.includes('--full')) {
    for (const w of [320, 390, 430, 768]) await run(chromium, w, false);
    await run(webkit, 390, false);
  }
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => {
    for (const p of children) p.kill();
  });
