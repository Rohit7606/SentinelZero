// The MV3 content script takes priority. The page loads this code only on explicit preview.
(() => {
  const rules = globalThis.SentinelRules;
  if (!rules || window !== top || location.href !== 'http://127.0.0.1:8741/sentinelzero/index.html')
    return;
  const extension = !!globalThis.chrome?.runtime?.id;
  const init = () => {
    const main = document.querySelector('main[data-bank-demo="sentinelzero"]');
    if (!main || main.dataset.active) return;
    const template = main.querySelector('#intervention');
    if (!template || !main.querySelector('#transfer-form')) return;
    main.dataset.active = extension ? 'extension' : 'page';
    main.append(template.content.cloneNode(true));
    const $ = (id) => document.getElementById(id);
    const form = $('transfer-form'),
      account = $('account-input'),
      amount = $('amount-input'),
      modal = $('receipt');
    const money = (n) => '₹' + n.toLocaleString('en-IN');
    const write = (id, value) => {
      $(id).textContent = value;
    };
    let signals = rules.empty(),
      result = null,
      timer = null,
      ready = false,
      resultId;
    $('bank-submit-btn').disabled = false;
    $('preview').hidden = true;
    $('report').hidden = false;
    write('source', extension ? 'Browser extension' : 'Page preview');
    write(
      'status',
      extension
        ? 'Extension active · Local checks before confirmation'
        : 'Page preview · Extension inactive',
    );
    function stop() {
      clearTimeout(timer);
      timer = null;
      $('confirm').classList.remove('holding');
    }
    function reset() {
      stop();
      ready = false;
      signals = rules.empty();
      result = null;
      $('confirm').disabled = false;
      $('alternative').disabled = false;
      if (modal.open) modal.close();
      write('error', '');
    }
    account.onchange = reset;
    amount.addEventListener('input', (event) => {
      if (modal.open) reset();
      write('error', '');
      signals = rules.track(signals, event.inputType, performance.now());
    });
    function show() {
      const { state, reason } = result,
        blocked = state === 'blocked',
        review = state === 'review',
        done = state === 'done';
      modal.dataset.state = state;
      write(
        'flag',
        blocked
          ? 'Recipient on blocklist'
          : review
            ? result.signal === 'pattern'
              ? 'Recipient pattern'
              : 'Behavioural signal'
            : done
              ? 'Simulated receipt'
              : 'Transfer review',
      );
      write(
        'decision',
        blocked
          ? 'Transfer blocked'
          : review
            ? 'Pause and review'
            : done
              ? 'Simulation complete'
              : 'Check the details',
      );
      write('reason', reason);
      write('recipient', account.selectedOptions[0].text.split(' · ')[0]);
      write('amount', money(result.amount));
      write(
        'balance-label',
        blocked ? 'Unchanged balance' : done ? 'Balance after simulation' : 'Balance if confirmed',
      );
      write('remaining', money(blocked ? rules.balance : result.remaining));
      write(
        'assist',
        review
          ? 'Hold to continue, or use the button below for a timed review.'
          : 'No real payment occurs.',
      );
      write('cancel', done ? 'Start again' : 'Go back');
      write('confirm', review ? 'Hold for 3 seconds' : 'Finish simulation');
      $('confirm').hidden = blocked || done;
      $('alternative').hidden = !review;
      $('explain').hidden = !blocked;
      if (!modal.open) modal.showModal();
      $('cancel').focus();
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      if (modal.open) return;
      try {
        result = rules.decide(account.value, amount.value, signals);
        resultId = account.value;
        write('error', '');
        show();
      } catch (err) {
        write('error', err.message);
        (account.value ? amount : account).focus();
      }
    };
    function finish() {
      if (!modal.open || !result || !['clear', 'review'].includes(result.state)) return;
      if (result.state === 'review' && !ready) return;
      if (account.value !== resultId || amount.value !== String(result.amount)) {
        reset();
        return;
      }
      stop();
      result = {
        ...result,
        state: 'done',
        reason: 'The simulated transfer is complete. No money was sent.',
      };
      signals = rules.empty();
      ready = false;
      show();
    }

    function leave() {
      const done = result?.state === 'done';
      reset();
      if (done) form.reset();
      (done ? account : amount).focus();
    }
    $('cancel').onclick = leave;
    modal.oncancel = (e) => {
      e.preventDefault();
      leave();
    };
    const btn = $('confirm');
    function begin(free) {
      if (timer || !modal.open || result?.state !== 'review' || ready) return;
      btn.classList.add('holding');
      if (free) {
        btn.disabled = true;
        $('alternative').hidden = true;
        write('confirm', 'Review in progress');
        $('cancel').focus();
        write('assist', 'Review the details for three seconds. You can still go back.');
      }
      timer = setTimeout(() => {
        stop();
        ready = true;
        if (!free) return finish();
        btn.disabled = false;
        $('alternative').hidden = true;
        write('confirm', 'Finish simulation');
        write('assist', 'Review time complete. Choose whether to finish.');
        btn.focus();
      }, 3000);
    }
    btn.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0 || result?.state !== 'review' || ready) return;
      btn.setPointerCapture(e.pointerId);
      begin(false);
    };
    const release = () => {
      if (!btn.disabled) stop();
    };
    btn.onpointerup = btn.onpointercancel = btn.onlostpointercapture = release;
    btn.onpointermove = (e) => {
      const r = btn.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        release();
    };
    btn.onclick = (e) => {
      if (result?.state === 'review' && !ready) {
        if (e.detail === 0) begin(true);
        return;
      }
      finish();
    };
    $('alternative').onclick = () => begin(true);
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) release();
    });
    window.addEventListener('pagehide', () => {
      reset();
      form.reset();
    });
  };
  init();
})();
