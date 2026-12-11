# A design graph trial on Student 1’s number-line screens

This case study applies design graph v2.1 to six screens from Student 1’s Sitting 11. The learning task distinguishes a destination measured from zero from a displacement measured from the starting point.

## How the trial works

Claude Opus 5.5 received a brief, the graph rules, the item data and relevant runtime excerpts in a fresh Claude Desktop session. The packet omitted the Worth 36 walkthrough, earlier graph runs and learner records. Each graph visit identifies the active work node and principle, gives the evidence and produces an artifact or a testable next action.

The graph routes a repair to **Revise** when the current interaction already supplies the evidence needed for the criterion. It routes to **Ideate** when the design needs a different action or way of collecting evidence. When a check is pending, the trace names the missing observation.

## Original screens and browser check

| Worked example | Destination prompt | Displacement prompt |
| --- | --- | --- |
| ![Original worked pair compares two endpoints on a number line](screenshots/before-worked-pair.png) | ![Original prompt asks to place the dot four marks above zero](screenshots/before-destination.png) | ![Original prompt asks to move the dot up four marks](screenshots/before-displacement.png) |

Both prompts start the dot at −1. The original screen accepted +4 and rejected +3 for the destination prompt. It accepted +3 and rejected +4 for the displacement prompt. The [browser log](baseline-check.json) records all four submissions. These were synthetic submissions through the actual controls in the original page’s offline preview mode.

## What changed after using the graph

| Graph visit | Work produced | Condition for moving |
| --- | --- | --- |
| **Inspect · R06** | A source evidence note that traces the dot position from the control through judging, feedback and recorded fields. Claude reported checking the worked pair, the six selected items and their slip and fresh variants. | The source and item data support a paired probe. The graph can move to Check. |
| **Check · R07** | A [runnable replica](Claude-preview.html) with explicit submission, response rows and a replay table. The probe compares correct interpretation with always treating the number as a destination, always treating it as a move, matching the live movement label and submitting without moving. | The tested shortcuts can pass one screen. Each fails at least one half of the pair or produces no scored answer. The evidence supports keeping the paired interaction for this scope. |
| **Check · R07, paused** | A [decision trace](Claude-trace.json) with the exact pending conditions and all eight state fields for every visit. | The browser behavior and the interpretation of learner responses require different evidence. The trace pauses for observations of learner performance and flags the engine route as a separate check. |

![Claude’s standalone preview after the second submission, with the replay table alongside the number line](screenshots/after-claude-pair.png)

The original pages have separate questions and replies. The new reviewer instrument puts both simulated response records and the competing strategies in one place. The replay also shows an ambiguity worth preserving in the trace. Always reading the number as a move and matching the live movement label can lead to the same responses. Those responses alone cannot tell a reviewer which explanation applies. The learner-facing app was untouched.

Codex independently drove Claude’s preview in Chrome. It submitted +4 and +3 through the controls, verified both correct rows, and checked that only the qualifying strategy in the replay passed both halves. The [engine check](engine-check.json) also tested the first planned wrong answer on s11-13 and s11-16. Both engine modes selected the slip step, and s11-16 remained planned after that s11-13 submission. Other attempt histories and learner interpretation remain open. The preview uses the fallback response logic from the excerpt and omits later support screens.

## Reproduce the route

The [machine-readable graph](graph.json) and [Python router](design_navigator.py) run locally with Python 3. Pass a saved eight-field state as the first argument. The router returns the first matching rule and the expected artifact. The designer or model assigns state from the project evidence.

```sh
python design_navigator.py state-1.json --graph graph.json
```

The original app lives in its own project. If you have the source, `capture-original.cjs` can replay the baseline with Node.js, Chrome, and Playwright. Set `PLAYWRIGHT_MODULE` to the installed Playwright module path and pass the original `app/site/sitting.html` and an existing screenshots directory. The harness blocks outside requests and records no learner activity.
