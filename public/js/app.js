// Setup placeholder: shows the API key status banner and the language toggle.
// The screen router and real screens are added in the next steps.

(async function init() {
  const banner = document.getElementById('key-banner');
  try {
    const res = await fetch('/api/status');
    const status = await res.json();
    if (!status.llm.enabled) {
      banner.textContent = status.llm.message;
      banner.hidden = false;
    }
  } catch (err) {
    banner.textContent = 'Cannot reach the Lekhak server. Please check your connection.';
    banner.hidden = false;
  }

  document.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
    });
  });
})();
