[![SentinelZero browser extension prototype — Fraud prevention for online banking. A fishing hook catches a pixelated cursor.](docs/assets/sentinelzero-hero.png)](docs/assets/sentinelzero-hero.png)

# SentinelZero

**What if your browser could interrupt a transfer while a scammer is still on the phone?**

SentinelZero is a browser extension prototype for preventing financial fraud before a transfer goes through. It checks the recipient and how the amount is entered, then places a warning over the banking page when a rule matches. Depending on the signal, it asks the user to pause or blocks confirmation.

> **Runner-up — [Hack2TechSustain 2.0](https://unstop.com/o/1537998)**<br>
> Team Code Carnivores · Madras Institute of Technology (MIT), Chennai

[![Manifest V3](docs/assets/mv3.svg)](manifest.json) [![scikit-learn](docs/assets/forest.svg)](docs/engineering.md#synthetic-evaluation) [![JavaScript](docs/assets/js.svg)](docs/engineering.md#extension-intervention) [![FastAPI](docs/assets/api.svg)](docs/engineering.md#model-inputs) [![Python](docs/assets/python.svg)](requirements.txt)

---

[Walkthrough](#walkthrough) · [Gallery](#gallery) · [Decision rules](#decision-rules) · [Architecture](#architecture) · [Install](#install-the-extension) · [Tests](#tests)

## A warning before confirmation

SentinelZero flags a pattern in the recipient ID. The overlay keeps the recipient, amount and projected balance visible while the user decides whether to continue.

[![SentinelZero browser extension over Rill Demo Bank, explaining a recipient pattern and offering Go back or a three-second review.](docs/assets/review.webp)](docs/assets/review.webp)

## Why intervene here?

In voice phishing, or vishing, a caller can pressure someone into sending money. In a “digital arrest” scam, the caller may pose as an official and demand immediate action. The person at the keyboard can be the genuine account holder and still be acting under pressure.

SentinelZero explores a chance to interrupt that pressure at the point of confirmation. The warning explains what triggered it and gives the user a way to back out. **Rill Demo Bank** is the fictional banking interface that hosts the demonstration.

| Feature | What the user sees |
| --- | --- |
| Recipient checks | An exact blocklist match stops the transfer. A digit pattern prompts a review. |
| Behavioural checks | Repeated corrections or a paste combined with rapid typing can trigger a pause. |
| Deliberate confirmation | Hold for three seconds, or wait and confirm separately using the keyboard. |
| Risk report | Read a blocklist explanation in English, Hindi or Tamil. A matching local voice can read it aloud. |

## Walkthrough

Watch the unpacked extension pause a transfer, handle cancellation, block a different recipient and open the explanation behind that decision.

[![Recorded Chromium session showing the banking form, a timed intervention, a blocklist match and the risk report.](docs/assets/walkthrough.gif)](docs/assets/walkthrough.gif)

[View the still images](#gallery) or select any capture to open it at full resolution.

## Gallery

<details>
<summary><strong>Banking interface and behavioural intervention</strong></summary>

### Check extension activation

The bank displays a synthetic savings balance and a list of saved recipients. The SentinelZero status bar confirms that the extension is active.

[![Fictional Rill Demo Bank with a savings account, transfer form and separate SentinelZero Extension active indicator.](docs/assets/bank.webp)](docs/assets/bank.webp)

### Pause after repeated corrections

Multiple edits to the amount prompt a warning about pressure. The timed option gives the user three seconds to reconsider without holding a button.

[![Behavioural signal warning over the bank form with Review in progress and Go back available.](docs/assets/timer.webp)](docs/assets/timer.webp)

</details>

<details>
<summary><strong>Blocked transfers and confirmed outcomes</strong></summary>

### Stop a listed recipient

An exact match removes the confirmation action and leaves the balance unchanged. **See why** opens an explanation of the blocklist rule.

[![Red SentinelZero warning for Aster Desk with ₹25,000 unchanged and no confirmation button.](docs/assets/blocked.webp)](docs/assets/blocked.webp)

### Verify a simulated receipt

When the user confirms an eligible transfer, the receipt subtracts the amount once. Starting again restores the same balance for another comparison.

[![Simulated receipt showing ₹4,500 for Willow Paper and ₹20,500 remaining.](docs/assets/receipt.webp)](docs/assets/receipt.webp)

</details>

<details>
<summary><strong>Risk report and independent anomaly experiment</strong></summary>

### Examine a blocklist warning

The report pairs a multilingual warning with an illustrative relay diagram. A separate panel lets the user score a fixed synthetic example.

[![Risk report showing an illustrative relay, language selector and a separate Isolation Forest score for Rapid paste.](docs/assets/lab.webp)](docs/assets/lab.webp)

</details>

## Decision rules

[![A blocklist match stops confirmation. A recipient pattern or editing signal prompts a pause. Otherwise the user reviews and confirms.](docs/assets/decisions.svg)](docs/assets/decisions.svg)

The extension applies deterministic rules in order. An exact match on the eight-entry local list takes priority. Otherwise, three consecutive ascending digits in the recipient ID, a paste with a measured mean typing interval below 50 ms, or more than five backward deletions trigger a review.

Ordinary edits can trigger these heuristics. A warning cannot establish coercion, and passing the checks cannot verify a recipient.

### Independent machine learning experiment

The optional Python service uses an Isolation Forest to explore unusual combinations of five synthetic features. Choose a preset in the risk report to see its score. A negative score identifies an outlier relative to the fitted threshold.

**The model never decides whether to block a transfer.** The [synthetic evaluation](docs/engineering.md#synthetic-evaluation) explains the generated groups, separate evaluation sample and limits of those results.

## Architecture

[![Rill Demo Bank hosts the form. The extension intercepts submission, checks local signals and controls confirmation. A separate preset flows through FastAPI to Isolation Forest.](docs/assets/architecture.svg)](docs/assets/architecture.svg)

The content script intercepts the form’s submit event before any simulated outcome. The optional API receives only fixed examples selected on the report page. The extension works with that service offline.

### Technology

| Component | Role |
| --- | --- |
| Manifest V3 and JavaScript | Scope activation, evaluate rules and control the dialog |
| HTML and CSS | Present the fictional bank, extension overlay and report |
| Python, FastAPI and Pydantic | Serve the optional experiment and validate inputs |
| NumPy and scikit-learn | Generate reproducible data and fit the forest |
| Playwright | Test the installed extension and explicit page preview |

## Install the extension

1. Download or clone this repository. From its root, start the local bank with Python 3.12.

   ```sh
   python demo.py
   ```

2. In a separate Chromium profile, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select the repository root.
3. Open [Rill Demo Bank](http://127.0.0.1:8741/sentinelzero/index.html). Check for **Extension active**. Reload if the page was already open.
4. Select Linden Express, enter a fictional whole amount and choose **Review simulated transfer**. Go back and choose Aster Desk to see the block.

Without the extension, **Open preview** runs the same rules in the page and labels the dialog **Page preview**. See the [setup guide](docs/verification.md) for the optional API and more scenarios.

## Tests

With Node.js 24 and the [Python dependencies](docs/verification.md#optional-lab) installed, run the local checks.

```sh
node --test tests/rules.test.cjs
python evaluate.py
```

The [full verification sequence](docs/verification.md#automated-checks) covers the Python suite, browser isolation, cancellation, duplicate submissions, balances and API failure.

## Privacy and prototype scope

SentinelZero is an independent hackathon prototype. It runs only on the supplied loopback banking page, has no affiliation with any bank and processes no real payments. The form uses synthetic recipients and keeps editing counters in memory. No credentials, clipboard contents or transfer history are collected.

Real banking compatibility, fraud detection accuracy and financial outcomes remain unverified. Evaluating them would require separate research and institutional approval.

## Sustainability & Social Impact

<table>
<tr>
<td width="80"><img src="docs/assets/education.svg" width="64" alt="Open book and pencil for education"></td>
<td><a href="https://sdgs.un.org/goals/goal4"><strong>SDG 4 — Quality Education</strong></a><br>Multilingual explanations can support digital financial literacy by showing why a transfer stops. Learning outcomes have not been measured.</td>
</tr>
</table>

## Documentation

[Extension design and model details](docs/engineering.md) · [Setup, tests and visual assets](docs/verification.md)
