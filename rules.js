// The eight original teaching values are fixtures, not an intelligence feed.
(() => {
  const listed = new Set([
    '888888888',
    '666666666',
    '987654321',
    '123123123',
    '111112222',
    '555556666',
    '100000001',
    '100000002',
  ]);
  const balance = 25000;
  function decide(account, amount, signals) {
    if (!['407052806', '481234870', '888888888'].includes(account) && !listed.has(account))
      throw new Error('Choose a demo recipient.');
    if (!/^[1-9][0-9]{0,4}$/.test(amount) || Number(amount) > balance)
      throw new Error('Enter a whole amount from ₹1 to ₹25,000 without commas.');
    const result = { amount: Number(amount), remaining: balance - Number(amount) };
    const decision = (state, reason, signal) => ({ ...result, state, reason, signal });
    if (listed.has(account))
      return decision(
        'blocked',
        'This recipient matches an entry on the local blocklist. This simulated transfer cannot continue.',
      );
    for (let i = 2; i < account.length; i++) {
      if (+account[i] === +account[i - 1] + 1 && +account[i - 1] === +account[i - 2] + 1)
        return decision(
          'review',
          'The recipient ID contains three ascending digits. Check who requested this transfer before continuing.',
          'pattern',
        );
    }
    if (signals.pastes && signals.samples && signals.elapsed / signals.samples < 50)
      return decision(
        'review',
        'A paste and short typing intervals triggered a pause. Review the amount at your own pace.',
        'paste',
      );
    if (signals.edits > 5)
      return decision(
        'review',
        'Several corrections triggered this pause. If someone is pressuring you, go back and check the request independently.',
        'corrections',
      );
    return decision('clear', 'No rule matched. This does not verify a recipient.');
  }
  function track(previous, type, now) {
    const next = { ...previous };
    if (type === 'insertFromPaste') next.pastes++;
    else if (type === 'deleteContentBackward') next.edits++;
    else if (type === 'insertText' && previous.last !== null) {
      const dt = now - previous.last;
      if (dt > 10 && dt < 2000) {
        next.elapsed += dt;
        next.samples++;
      }
    }
    next.last = type === 'insertText' ? now : null;
    return next;
  }
  const rules = {
    decide,
    balance,
    track,
    empty: () => ({ pastes: 0, edits: 0, last: null, samples: 0, elapsed: 0 }),
  };
  if (typeof module !== 'undefined') module.exports = rules;
  else if (
    window === top &&
    location.href === 'http://127.0.0.1:8741/sentinelzero/index.html' &&
    document.querySelector('main[data-bank-demo="sentinelzero"]')
  )
    globalThis.SentinelRules = rules;
})();
