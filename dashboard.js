'use strict';
const $ = (id) => document.getElementById(id);
const captions = {
  en: 'Stop. The recipient matches the sample blocklist. Check the request independently before taking any further action.',
  hi: 'रुकें। यह प्राप्तकर्ता डेमो की अवरुद्ध सूची में है। आगे बढ़ने से पहले अनुरोध की स्वतंत्र रूप से पुष्टि करें।',
  ta: 'நிறுத்துங்கள். இந்தப் பெறுநர் மாதிரித் தடைப் பட்டியலில் உள்ளார். தொடரும் முன் கோரிக்கையைத் தனியாகச் சரிபாருங்கள்.',
};
function update() {
  const lang = $('language').value;
  window.speechSynthesis?.cancel();
  $('translation').lang = lang;
  $('translation').textContent = captions[lang];
  $('audio-state').textContent = 'Uses an installed local voice if available.';
}
$('language').onchange = update;
update();
window.addEventListener('pagehide', () => window.speechSynthesis?.cancel());
$('listen').onclick = () => {
  const lang = $('language').value;
  const voice = window.speechSynthesis
    ?.getVoices()
    .find((v) => v.localService && v.lang.split('-')[0] === lang);
  const state = $('audio-state');
  if (!voice) {
    state.textContent = 'No local voice available. Read the caption above.';
    return;
  }
  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(captions[lang]);
  speech.voice = voice;
  speech.lang = voice.lang;
  speech.onerror = () => {
    state.textContent = 'Audio unavailable. Read the caption above.';
  };
  speech.onend = () => {
    state.textContent = 'Caption finished.';
  };
  state.textContent = 'Reading the caption…';
  speechSynthesis.speak(speech);
};
const examples = [
  [180, 0.2, 0, 1, 30],
  [10, 0.9, 1, 0, 3],
  [750, 0.8, 0, 8, 80],
];
$('analyse').onclick = async () => {
  const button = $('analyse'),
    menu = $('scenario'),
    output = $('analysis');
  if (button.disabled) return;
  const [typing_speed, amount_ratio, paste_count, backspace_count, time_to_click] =
    examples[menu.selectedIndex];
  button.disabled = menu.disabled = true;
  output.textContent = 'Checking the preset…';
  try {
    const response = await fetch('http://127.0.0.1:8000/analyze_risk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      redirect: 'error',
      body: JSON.stringify({ typing_speed, amount_ratio, paste_count, backspace_count, time_to_click }),
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw Error();
    const { score, classification, synthetic } = await response.json();
    if (
      !Number.isFinite(score) ||
      synthetic !== true ||
      classification !== (score < 0 ? 'outlier' : 'inlier')
    )
      throw Error();
    output.textContent =
      menu.selectedOptions[0].text +
      ' · ' +
      classification +
      ' · score ' +
      score.toFixed(4) +
      '. A negative score marks an unusual sample, not a fraud probability.';
  } catch {
    output.textContent =
      'Model unavailable. Start the local API and retry. Browser checks still work.';
  } finally {
    button.disabled = menu.disabled = false;
  }
};
$('scenario').onchange = () => {
  $('analysis').textContent = 'Run the sample to see its score.';
};
