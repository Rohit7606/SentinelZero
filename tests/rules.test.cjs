const test = require('node:test'),
  assert = require('node:assert/strict');
const { decide, empty, track } = require('../rules.js');
const standard = '407052806';
test('no match and exact balance', () => {
  assert.equal(decide(standard, '1', empty()).state, 'clear');
  assert.equal(decide(standard, '25000', empty()).remaining, 0);
  assert.equal(decide(standard, '250', empty()).remaining, 24750);
});
test('empty and unrecognised values fail', () => {
  for (const value of ['', '0', '-1', '1.2', '100000', '25001', '01', '1e2', ' abc', ' 25'])
    assert.throws(() => decide(standard, value, empty()));
  for (const id of ['', 'unknown', '111']) assert.throws(() => decide(id, '5', empty()));
});
test('eight practice entries take priority', () => {
  for (const id of [
    '888888888',
    '666666666',
    '987654321',
    '123123123',
    '111112222',
    '555556666',
    '100000001',
    '100000002',
  ])
    assert.equal(decide(id, '100', { ...empty(), edits: 9 }).state, 'blocked');
});
test('ascending digits trigger review', () =>
  assert.equal(decide('481234870', '42', empty()).state, 'review'));
test('review only above five backspaces', () => {
  let signals = empty();
  for (let i = 0; i < 5; i++) signals = track(signals, 'deleteContentBackward', i);
  assert.equal(decide(standard, '50', signals).state, 'clear');
  assert.equal(decide(standard, '50', track(signals, 'deleteContentBackward', 7)).state, 'review');
});
test('paste needs a measured mean below 50 ms', () => {
  const a = track(track(empty(), 'insertFromPaste', 1), 'insertText', 10);
  for (const [t, expected] of [
    [15, 'clear'],
    [59, 'review'],
    [60, 'clear'],
    [2010, 'clear'],
  ])
    assert.equal(decide(standard, '50', track(a, 'insertText', t)).state, expected);
  assert.equal(decide(standard, '50', track({ ...a, pastes: 0 }, 'insertText', 38)).state, 'clear');
});
test('manifest scopes automatic execution', () => {
  const m = require('../manifest.json');
  assert.equal(m.permissions, undefined);
  assert.equal(m.host_permissions, undefined);
  assert.equal(m.content_scripts.length, 1);
  assert.deepEqual(m.content_scripts[0].matches, ['http://127.0.0.1/sentinelzero/index.html']);
  assert.deepEqual(m.content_scripts[0].include_globs, [
    'http://127.0.0.1:8741/sentinelzero/index.html',
  ]);
});

test('recipient and editing warnings identify the rule without disclosing input history', () => {
  const corrected = { ...empty(), edits: 6 };
  assert.equal(decide(standard, '4500', corrected).signal, 'corrections');
  assert.equal(decide('481234870', '4500', corrected).signal, 'pattern');
  assert.equal(
    decide(standard, '4500', { ...empty(), pastes: 1, samples: 1, elapsed: 35 }).signal,
    'paste',
  );
  assert.equal(decide('888888888', '4500', corrected).state, 'blocked');
});
