# Reproduce the lesson

[README](../README.md) · [Engineering notes](engineering.md)

Use a separate local browser profile with no personal information. Run commands from the repository root. The transfer exercise needs only Python 3.12 and a modern browser. Use Node.js 24 for the JavaScript tests. Dependency and browser downloads need network access for initial setup.

## Page and extension

1. Start `python demo.py` and open [the practice form](http://127.0.0.1:8741/sentinelzero/index.html). Keep the port, path and host exactly as shown. The page should report **Page demo active**.
2. In Chromium, open `chrome://extensions`, enable Developer mode and load this folder unpacked. Reload the practice page and verify **Extension active**. The page also includes the scripts, so a visible form alone does not establish extension activation.
3. Leave the recipient blank or enter zero. The lesson should prevent review. Choose the shop and use a valid whole amount. Check the projected balance, finish once and start again.
4. Choose the courier. Release the hold early to stay in review. Try **Confirm without holding**, wait three seconds and use **Finish simulation**. In another round use Escape to return.
5. Choose the desk. Check that the balance stays unchanged and **See why** opens the lesson. Switch caption languages. Speech depends on available local voices. Text should work even when speech is unavailable.

No service or account outside the machine is needed for practice. Remove the unpacked extension after use. Stop the server with Ctrl+C.

## Optional lab

In another terminal create an isolated environment.

```sh
python -m venv .venv
```

Activate it with `.venv\Scripts\Activate.ps1` in PowerShell or `. .venv/bin/activate` in a POSIX shell. Install dependencies and start the loopback service.

```sh
python -m pip install -r requirements.txt
python -m pip check
python -m uvicorn server:app --host 127.0.0.1 --port 8000 --no-access-log
```

In **How it works**, select **Rapid paste** and choose **Run sample**. Expect a negative score. Stop the API with Ctrl+C, retry and check the unavailable message. Practice should still work. If a port is busy, stop your earlier lesson instance before retrying. Do not expose either service to the network.

## Automated checks

Stop both manual servers first. Keep the virtual environment active so the browser runner can find Python. Set `DEMO_PYTHON` to the interpreter path if needed.

```sh
python -m compileall -q server.py evaluate.py demo.py tests
python -m unittest discover -s tests -v
python evaluate.py
node --check rules.js
node --check content.js
node --check dashboard.js
node --test tests/rules.test.cjs
```

On 24 December 2026 the full local matrix passed with Python 3.12.2, Node 24.22.3 and Playwright 1.63.0. The eight Python tests and seven Node tests cover input contracts, model repeatability, fixtures, rules, counters and arithmetic. Compare the second draw with the [synthetic counts](engineering.md#synthetic-evaluation).

```sh
npm install --no-save --package-lock=false playwright@1.63.0
npx playwright install chromium webkit
node tests/browser.cjs --full
```

On a fresh Linux runner use the Playwright install option `--with-deps` if system libraries are missing. [The runner](../tests/browser.cjs) starts both servers on ports 8741 and 8000 and shuts them down on exit. It uses a temporary Chromium profile for the extension at 1280 px and a standalone page at 375 px. The full run adds standalone Chromium at 320, 390, 430 and 768 px and WebKit at 390 px. Only Chromium runs the extension.

Checks include duplicate submissions, balance consistency, cancellation, keyboard review, blocked confirmation, a fixed request body, simulated API failure and unrelated local routes. They do not establish assistive technology compatibility or the accuracy of any real-world detection system.

[Demo checks](../.github/workflows/checks.yml) configures the Python and Node checks and the default Chromium run on pushes and pull requests. Run the full matrix locally for layout changes.

## Rebuild the illustrations and gallery

The checked-in images render without design tools. Edit the labels and geometry in [artwork.cjs](artwork.cjs) to regenerate the outlined SVGs. Inter and Rajdhani use the [Inter licence](../fonts/inter-LICENSE.txt) and [Rajdhani licence](../fonts/rajdhani-LICENSE.txt). The [transfer review banner](assets/review-banner.svg) uses the same local type at 1800 × 675.

```sh
npm install --prefix docs --no-save --package-lock=false fontkit@2.0.4 wawoff2@2.0.1 sharp@0.34.5
node docs/artwork.cjs
node tests/browser.cjs --full --capture
node docs/frame.cjs
```

[The frame script](frame.cjs) surrounds actual browser captures with a browser strip and a soft background sampled from the interface palette. Review, stop and receipt frames use muted tints from the amber, red and teal accents. Review the ignored `captures/` folder before selecting any recording. The walkthrough uses a silent excerpt of the extension session, slowed for readability. With FFmpeg, substitute the captured WebM path for `session.webm` and adjust the cut to the actual review, stop and explanation transitions.

```sh
ffmpeg -ss 0.15 -t 6.45 -i session.webm -filter_complex "fps=6,scale=880:-2:flags=lanczos,setpts=2*PTS,split[x][y];[x]palettegen=max_colors=200[p];[y][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" docs/assets/walkthrough.gif
```
