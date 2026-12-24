// No automatic fallback. Only the unpacked extension binds the form on page load.
(() => {
  if (window !== top || location.href !== 'http://127.0.0.1:8741/sentinelzero/index.html') return;
  const host = document.querySelector('main[data-bank-demo="sentinelzero"]');
  const preview = document.getElementById('preview');
  if (!host || !preview || host.dataset.active) return;
  preview.disabled = false;
  preview.onclick = () => {
    if (host.dataset.active || preview.disabled) return;
    preview.disabled = true;
    for (const src of ['rules.js', 'content.js']) {
      const script = document.createElement('script');
      script.async = false;
      script.src = src;
      script.onerror = () => {
        document.getElementById('status').textContent = 'Preview unavailable. Reload to retry.';
      };
      document.head.append(script);
    }
  };
})();
