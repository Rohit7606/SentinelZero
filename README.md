[![SentinelZero — Fraud awareness. A moment to check before you send. A transfer review slip prompts a pause.](docs/assets/review-banner.svg)](docs/assets/review-banner.svg)

# SentinelZero

SentinelZero helps you practise checking a transfer before you confirm it. Choose a fictional recipient and enter a practice amount. The browser explains when to stop, when to pause and what your balance would be. No money moves.

> **Runner-up — [Hack2TechSustain 2.0](https://unstop.com/o/1537998)**<br>
> Team Code Carnivores · Madras Institute of Technology (MIT), Chennai

[![Manifest V3](docs/assets/mv3.svg)](manifest.json) [![scikit-learn](docs/assets/forest.svg)](docs/engineering.md#synthetic-evaluation) [![JavaScript](docs/assets/js.svg)](docs/engineering.md#transfer-practice) [![FastAPI](docs/assets/api.svg)](docs/engineering.md#model-inputs) [![Python](docs/assets/python.svg)](requirements.txt)

---

[Walkthrough](#walkthrough) · [Gallery](#gallery) · [Decision rules](#decision-rules) · [Architecture](#architecture) · [Run locally](#run-locally) · [Tests](#tests)

## Review a transfer

The review shows the recipient, the reason for the pause and the projected balance. You can correct the details or continue after three seconds.

[![Amber review dialog explains a three-digit pattern and offers a hold, a timed alternative and Go back.](docs/assets/review.webp)](docs/assets/review.webp)

## What triggers a warning?

A listed recipient and a series of corrections call for different responses. Each round starts with the same balance, so you can change one detail and compare the outcomes.

| Action | What you can do |
| --- | --- |
| Stop | Check the reason for a list match. The dialog offers no way to finish that transfer. |
| Pause | Hold for three seconds or choose a timed review that works with a keyboard. |
| Check | Compare the projected balance with the final practice receipt. |
| Revisit | Read the warning in English, Hindi or Tamil. Listen when a local voice is available. |

## Walkthrough

Start with a pattern match, go back and choose a listed recipient. Choose **See why** to explore the warning in the language you prefer.

[![Recorded browser session moving from a timed review to a blocked transfer and its explanation.](docs/assets/walkthrough.gif)](docs/assets/walkthrough.gif)

Prefer still images? Open the [step-by-step gallery](#gallery). Select any image to see it at full size.

## Gallery

<details>
<summary><strong>Choose a recipient and compare outcomes</strong></summary>

### Set up a practice round

Choose one of three fictional recipients and enter a whole amount within the practice balance. The exercise never asks for an account number.

[![Practice form with the courier selected, a sample amount and three suggested exercises.](docs/assets/practice.webp)](docs/assets/practice.webp)

### Understand a hard stop

A list match blocks confirmation and leaves the balance unchanged. Go back to try a different selection or open the explanation to discuss the warning.

[![Red list-match dialog showing an unchanged balance and the Go back and See why actions.](docs/assets/blocked.webp)](docs/assets/blocked.webp)

### Check the receipt

The receipt shows the amount you confirm and the remaining balance. **Start again** clears the form and restores the starting balance.

[![Completed shop simulation showing ₹4,500 deducted from ₹25,000 and ₹20,500 remaining.](docs/assets/receipt.webp)](docs/assets/receipt.webp)

</details>

<details>
<summary><strong>Explore the explanation and optional model lab</strong></summary>

### Compare an unusual sample

Read the illustrated example, then choose a preset to see how the model scores it. The sample runs independently of the transfer.

[![Teaching diagram, language selector and an outlier score for the Rapid paste preset.](docs/assets/lab.webp)](docs/assets/lab.webp)

</details>

## Decision rules

[![Listed recipients stop. A digit pattern or editing signal triggers a pause. Otherwise the user reviews the details normally.](docs/assets/decisions.svg)](docs/assets/decisions.svg)

The browser applies the same rules on every review. An exact match on the eight-entry practice list always stops the transfer. Otherwise, three consecutive ascending digits in the fictional ID, a paste combined with rapid typing, or repeated corrections can trigger a pause.

Ordinary editing can trigger the same warning. Passing the checks does not verify a recipient.

**Try changing only the recipient.** Enter the same amount for the shop and the courier. With ordinary typing, the shop offers a final confirmation while the courier asks you to pause. Both show the same projected balance.

### What the model can tell you

The optional lab compares a preset example with synthetic training data. An Isolation Forest assigns a signed score. A negative value marks an outlier under the model’s threshold. **The score never changes the browser’s decision.** It cannot tell you the probability of fraud.

The [model notes](docs/engineering.md#synthetic-evaluation) show how often the forest flags each group in a separate synthetic sample. There is no labelled real-world test set.

## Architecture

[![Separate paths for in-browser transfer decisions and optional preset scoring through loopback FastAPI.](docs/assets/architecture.svg)](docs/assets/architecture.svg)

The page and Manifest V3 extension share the same JavaScript rules. Only one takes control of the form. Practice works even when the model service is offline.

The explanation page shows how two fictional senders can share a relay. The API also exposes a separate example graph. Neither graph tracks activity. The [engineering guide](docs/engineering.md) maps these boundaries to the source.

### Technology

| Component | Role |
| --- | --- |
| HTML, CSS and JavaScript | Render the form, native dialog and receipt without a build step. |
| Manifest V3 | Load the lesson scripts at one loopback address. |
| Python, FastAPI and Pydantic | Serve the optional lab and validate five inputs. |
| NumPy and scikit-learn | Prepare the training matrix and fit the forest. |
| Playwright | Exercise the unpacked extension and standalone page. |

## Run locally

From the repository root with Python 3.12, start the lesson.

```sh
python demo.py
```

Open [the local practice page](http://127.0.0.1:8741/sentinelzero/index.html). Use this exact address. The page works without an extension or model service.

To try the extension, open the extensions manager in a separate Chromium profile, enable Developer mode, choose **Load unpacked** and select the repository root. Reload the lesson and check for **Extension active**. Without the extension you should see **Page demo active**.

For the [optional model lab](docs/verification.md#optional-lab), start the local API, open **How it works**, select a preset and choose **Run sample**.

## Tests

The [test suite](docs/verification.md#automated-checks) uses fictional examples throughout.

| Check | Coverage |
| --- | --- |
| Rules | Recipient checks, timing thresholds and balance calculations |
| Model and API | Input validation, repeatable scores and fixed graph data |
| Browser | Extension scope, cancellation, duplicate submissions and API outages |

Run the rule tests with Node.js 24. After installing the lab dependencies, follow the [Python test steps](docs/verification.md#automated-checks) and repeat the synthetic evaluation.

```sh
node --test tests/rules.test.cjs
python evaluate.py
```

## Privacy and responsible use

Use fictional examples only. The form keeps its selection, amount and temporary editing counters in the tab. It stores no clipboard history or sequence of typed characters. Closing the review clears the counters. Going back keeps the amount available for correction.

**Run sample** sends five preset numbers to the API on this computer. Your form entries stay in the tab. Keep both servers on loopback and use only the supplied simulator.

## Sustainability & Social Impact

<table>
<tr>
<td width="80"><img src="docs/assets/education.svg" width="64" alt="Open book and pencil for education"></td>
<td><a href="https://sdgs.un.org/goals/goal4"><strong>SDG 4 — Quality Education</strong></a><br>Repeatable practice and multilingual captions support digital literacy. Learning outcomes and fraud prevention have not been measured.</td>
</tr>
</table>

## Further reading

[Rules, model and limitations](docs/engineering.md) · [Setup, tests and visual assets](docs/verification.md)
