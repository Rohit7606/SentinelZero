[![SentinelZero — Transfer practice. Pause. Check the details. Decide what happens next.](docs/assets/pause-banner.svg)](docs/assets/pause-banner.svg)

# SentinelZero

Practise what to do when a transfer looks unusual. This local fraud-awareness exercise gives you a safe place to change your mind. Choose a fictional recipient and review a made-up amount. The browser explains why it stopped a transfer, asked you to pause or left the decision to you. No money moves.

[![Manifest V3](docs/assets/mv3.svg)](manifest.json) [![scikit-learn](docs/assets/forest.svg)](docs/engineering.md#synthetic-evaluation) [![JavaScript](docs/assets/js.svg)](docs/engineering.md#transfer-practice) [![FastAPI](docs/assets/api.svg)](docs/engineering.md#model-inputs) [![Python](docs/assets/python.svg)](requirements.txt)

---

[Walkthrough](#walkthrough) · [Gallery](#gallery) · [Decision rules](#decision-rules) · [Architecture](#architecture) · [Run locally](#run-locally) · [Tests](#tests)

## A moment to reconsider

A review shows the exact rule that fired, who would receive the transfer and the balance that would remain. You can still go back.

[![Amber review dialog explains a three-digit pattern and offers a hold, a timed alternative and Go back.](docs/assets/review.webp)](docs/assets/review.webp)

## Why practise this decision?

A warning that simply says “high risk” leaves you guessing. Is the recipient on a list? Did you make several corrections? Would anything happen if you pressed the button again?

SentinelZero lets a learner and a facilitator explore those questions together. Each round starts with the same practice balance. Change one detail and compare the explanations.

| Action | What you can do |
| --- | --- |
| Stop | Check the reason for a list match. The dialog offers no way to finish that transfer. |
| Pause | Hold for three seconds or choose a timed review that works with a keyboard. |
| Check | Compare the projected balance with the final practice receipt. |
| Revisit | Read the warning in English, Hindi or Tamil. Listen when a local voice is available. |

## Walkthrough

Start with a pattern match, go back and choose a listed recipient. Follow **See why** to explore the explanation behind the stop.

[![Recorded browser session moving from a timed review to a blocked transfer and its explanation.](docs/assets/walkthrough.gif)](docs/assets/walkthrough.gif)

Prefer still images? Open the [step-by-step gallery](#gallery). Select any image to see it at full size.

## Gallery

<details>
<summary><strong>Choose a recipient and compare outcomes</strong></summary>

### Set up a practice round

Choose one of three fictional recipients and enter a whole amount within the practice balance. The exercise never asks for an account number.

[![Practice form with the courier selected, a sample amount and three suggested exercises.](docs/assets/practice.webp)](docs/assets/practice.webp)

### Understand a hard stop

The listed recipient leaves the starting balance intact. Go back to try a different selection or open the explanation to discuss the warning.

[![Red list-match dialog showing an unchanged balance and the Go back and See why actions.](docs/assets/blocked.webp)](docs/assets/blocked.webp)

### Check the receipt

After confirmation, the receipt subtracts the practice amount once. Starting again clears the form and restores the original balance for comparison.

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

The browser checks an eight-entry practice list first. It then looks for three consecutive ascending digits in the fictional ID, a paste combined with short typing intervals, or repeated corrections. A match explains why the exercise paused. Ordinary editing can trigger the same rules. A recipient who passes every check is still unverified.

**Try changing only the recipient.** Enter the same amount for the shop and the courier. With ordinary typing, the shop offers a final confirmation while the courier asks you to pause. Both show the same projected balance.

### What the model can tell you

The optional lab asks a different question. How unusual is a fixed example compared with a synthetic training set? An Isolation Forest assigns a signed score. A negative value marks an outlier under the fitted threshold. The score says nothing about the probability of fraud.

The [model notes](docs/engineering.md#synthetic-evaluation) describe the generator, second draw and observed counts. The exercise has no labelled real-world test set.

## Architecture

[![Separate paths for in-browser transfer decisions and optional preset scoring through loopback FastAPI.](docs/assets/architecture.svg)](docs/assets/architecture.svg)

The page and Manifest V3 extension share the same JavaScript rules. Only one takes control of the form. Keeping the decision in the browser means a missing Python service cannot interrupt practice.

The explanation page uses a fixed diagram to discuss a shared relay. The API also exposes a separate example graph. Neither graph tracks activity. The [engineering guide](docs/engineering.md) maps these boundaries to the source.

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

To try **Run sample**, follow the [optional lab setup](docs/verification.md#optional-lab). With the service stopped, the page reports that the lab is unavailable and the transfer exercise still works.

## Tests

Local checks on 24 December 2026 used fictional examples throughout.

| Check | Result |
| --- | --- |
| Rules | 7 Node tests passed |
| Model and API | 8 Python tests passed |
| Browser | Unpacked Chromium at desktop width and six standalone browser runs passed |

Run the rule tests with Node.js 24. After installing the lab dependencies, follow the [Python test steps](docs/verification.md#automated-checks) and repeat the synthetic evaluation.

```sh
node --test tests/rules.test.cjs
python evaluate.py
```

The [verification guide](docs/verification.md) covers installation, browser checks, isolation tests and capture steps. It also explains which results you can reproduce offline.

## Privacy and responsible use

Use fictional examples only. The form keeps its selection, amount and temporary editing counters in the tab. It stores no clipboard history or sequence of typed characters. Closing the review clears the counters. Going back keeps the amount available for correction.

Only **Run sample** sends a feature vector to the optional API on this computer. The lab uses fixed presets. No form values accompany that request. Keep both servers on loopback and use this exercise only in the supplied simulator.

## Sustainability & Social Impact

<table>
<tr>
<td width="80"><img src="docs/assets/education.svg" width="64" alt="Open book and pencil for education"></td>
<td><a href="https://sdgs.un.org/goals/goal4"><strong>SDG 4 — Quality Education</strong></a><br>Repeatable practice and multilingual captions support digital literacy. Learning outcomes and fraud prevention have not been measured.</td>
</tr>
</table>

## Further reading

[Rules, model and limitations](docs/engineering.md) · [Setup, tests and visual assets](docs/verification.md)

## Acknowledgements

SentinelZero builds on the Code Carnivores team project for Hack2TechSustain 2.0. Earlier materials use **Sahayak** as the extension’s internal name.
