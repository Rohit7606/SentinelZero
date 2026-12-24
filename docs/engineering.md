# How SentinelZero intervenes

[Back to the walkthrough](../README.md#walkthrough)

## Extension intervention

[demo.py](../demo.py) serves a fixed list of public files under `/sentinelzero/`. It rejects other hosts, disables caching and referrers, prevents framing and form submission, and limits script connections to the optional loopback API. It does not serve the repository, recording files or API implementation.

Rill Demo Bank supplies the form, a disabled review button and an inert dialog template. No banking backend exists. The [Manifest V3 extension](../manifest.json) supplies the automatic intervention. It declares a single content script entry, no background worker and no extra API or host permissions. The URL match limits the host and path. An inclusion glob specifies the port.

[The rules](../rules.js) and [content script](../content.js) check the exact URL, top frame and demo marker. At document end the extension mounts the dialog, enables review and intercepts the form's submit event. It cancels the browser's default submission before validating the selection. Outcomes exist only in the dialog. The design depends on a known form and template. It makes no claim about arbitrary websites.

Without the extension, [preview.js](../preview.js) offers **Open preview**. Only that action loads the scripts in the page context. The preview displays its own label. A shared DOM marker prevents a second binding. The marker coordinates the demo and does not authenticate any site. The browser suite also suppresses the preview loader and verifies the extension still blocks a listed recipient.

```mermaid
flowchart TD
  A[Review simulated transfer] --> B{Known demo ID and valid amount?}
  B -->|No| C[Correct the form]
  B -->|Yes| D{Local list match?}
  D -->|Yes| E[Stop with unchanged balance]
  D -->|No| F{Pattern or editing rule?}
  F -->|Yes| G[Timed review]
  F -->|No| H[Ordinary review]
  G -->|Hold completes or timed review then finish| I[Simulated receipt]
  H -->|Finish| I
  E -->|Go back| C
  G -->|Go back| C
  H -->|Go back| C
```

The form offers three fictional choices. The rule module also recognises all eight list fixtures for testing. An amount must be a whole number from 1 through 25,000 without leading zeros, separators or decimals. An exact Set lookup takes priority over all other checks. The first matching reason wins.

1. **List.** A match stops the round. The list is bundled with the extension and has no external source or updates.
2. **Pattern.** Scan adjacent digits for two consecutive increases of one. This can flag an ordinary identifier.
3. **Paste and timing.** Require a paste plus at least one measured interval and a mean below 50 ms. Consecutive text insertions contribute only when the interval exceeds 10 ms and is below 2,000 ms. Other input types break the timing sequence.
4. **Corrections.** More than five backward deletions also trigger review. Device and input method affect these events. Corrections cannot establish intent or coercion.
5. **No match.** The learner still has to confirm.

The rule pass scans a short ID and keeps constant-size edit state. The amount field contributes a paste count, deletion count, last insertion time, interval total and sample count. The handler reads input types without recording keystroke values or clipboard contents. The form itself holds the current selection and amount. A recipient change, leaving the dialog or leaving the page clears the counters. Going back permits a correction. A finished round resets on **Start again**. The app uses no database, web storage or analytics.

The native dialog owns the current decision. A second submit cannot start another review over it. Releasing a hold early cancels the timer. **Confirm without holding** waits three seconds and enables an explicit finish. Cancel also clears any timer. Completion checks the decision and current inputs before marking the round done. The projected and final amounts both use `25000 - amount`. A stop always shows ₹25,000 unchanged.

## What the explanation page knows

[dashboard.js](../dashboard.js) has no access to the previous form state. The four-node relay drawing and multilingual captions are fixed examples. Read aloud uses a matching installed local voice when available. Caption text remains usable without audio.

[server.py](../server.py) exposes two independent examples.

- **GET /network_topology** returns six fixture nodes and five edges. The drawing does not fetch this graph. Neither represents an observed transfer.
- **POST /analyze_risk** accepts a single feature vector. Only a manual **Run sample** action sends one of three presets. Fetch omits credentials, rejects redirects and times out after four seconds. Missing or inconsistent responses show an unavailable message and allow retry.

The local service checks the host and permits browser reads from the local bank origin. CORS does not authenticate callers. Keep both servers on an isolated machine and stop them after use. The API keeps the fitted model in process memory and writes no samples. The documented command disables access logging.

## Model inputs

The forest consumes these five fields in order. The schema rejects additional fields, non-finite values, missing values and numeric strings. Validation failures return HTTP 422 with a generic message.

| Field | Meaning | Accepted |
| --- | --- | --- |
| `typing_speed` | Interval in ms | 0–5,000 |
| `amount_ratio` | Fraction of balance | Above 0 through 1 |
| `paste_count` | Paste events | Integer 0–100 |
| `backspace_count` | Deletions | Integer 0–100 |
| `time_to_click` | Elapsed seconds | 0–3,600 |

These are lab features. The transfer form never assembles this vector. The extension works without Python model dependencies.

## Synthetic evaluation

The generator draws 1,000 reference rows, 50 rapid-paste rows and 50 slow-correction rows. The groups differ by construction. For example, reference amount ratios range from 0.01 to 0.5 while rapid-paste ratios start at 0.8. The model sees all three groups during fitting without labels.

The training generator and the 100-tree forest each use seed 42. Isolation Forest repeatedly partitions the feature space. Points isolated in fewer splits tend to look more unusual. The contamination setting of 0.1 sets a threshold using the training scores. It does not estimate fraud prevalence. A negative [decision function](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html) value falls on the outlier side of the threshold. Zero and positive scores fall on the inlier side.

[The evaluation script](../evaluate.py) draws a second matrix with seed 2026 from the same generator. The observed counts below describe synthetic examples only.

| Group | Rows | Negative scores |
| --- | ---: | ---: |
| Reference | 1,000 | 14 |
| Rapid paste | 50 | 50 |
| Slow corrections | 50 | 50 |

The group names describe how rows were generated. They provide no ground truth about fraud. Even the reference group produced outliers. These counts test repeatability under deliberately separated conditions. Real-world accuracy, false alarms, fairness and the effect of an intervention remain unknown. Establishing those would require independent evidence and a separately governed study.


## What remains a proposal

The project asks whether interrupting a pressured transfer can help a person reconsider. The prototype does not listen to calls, infer intent, consult a live watchlist or interact with bank infrastructure. Evaluating those risks or any institution-specific integration lies outside this demonstration. Future work could test whether users understand each warning and can dismiss a false alarm without assistance.
