# A design graph trial on Student 1’s Sitting 11 screens

This case study applies design graph v2.1 to Student 1’s Sitting 11. The first review covered six number-line screens about destination and displacement. A second review covered the remaining 28 screens, including signed quantities, change, fractions, and angles.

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

## Review of the remaining 28 screens

In a separate fresh Claude Opus 5.5 session, Claude reviewed the authored item and variant data and a runtime excerpt. It classified **22 keep, 3 change, and 3 pending**. The graph’s router reproduced all eight work-node decisions in the [complete inventory and trace](Claude-remaining-trace.json). The [offline preview](Claude-remaining-preview.html) renders the changes and includes the original and proposed response checks.

All three changes went to **Revise (R05)** because Claude could change the question or visual while retaining the existing fractions, A/B, and Yes/No controls. The affected retry or fresh variants moved back to **Check (R07)**. The screenshots show the exact original variant rendered by the local app and its counterpart in Claude’s proposal.

### s11-24 · Fraction retry

The original retry shows two coloured parts out of six. Chrome confirmed that exact-match grading accepts `2/6` and rejects the equivalent answer `1/3`. Claude proposed two coloured parts out of five so counting the pictured parts gives the fraction in lowest terms. This is an item-level mitigation. Chrome also confirmed the proposal still rejects the equivalent response `4/10`, so it does not resolve equivalent-fraction scoring. [Original browser check](remaining-evidence/fraction-before.json)

| Before · original retry | After · Claude’s proposed retry |
| --- | --- |
| ![Original retry with two of six parts coloured](screenshots/remaining/s11-24-before-variant.png) | ![Proposed retry with two of five parts coloured](screenshots/remaining/s11-24-after.png) |

### s11-27 · Fresh angle comparisons

Across all six original variants, the larger angle has shorter arms. Choosing the shorter arms therefore always gets the right answer. Claude equalised the arm lengths in the first fresh comparison and proposed a later example where the larger angle has longer arms. The equal-arm comparison is the one rendered below. The [trace](Claude-remaining-trace.json) includes the later variant’s data and how the proposed sequence distinguishes the shortcut.

| Before · first fresh comparison | After · equal-length arms |
| --- | --- |
| ![Original fresh comparison makes the wider angle’s arms shorter](screenshots/remaining/s11-27-before-variant.png) | ![Proposed comparison shows different openings with equal arm lengths](screenshots/remaining/s11-27-after.png) |

### s11-28 · Retry on equal coloured amounts

Every original variant answers **Yes**, so repeating that answer works without comparing amounts. Claude proposed a retry with two coloured parts in each bar, but different total partitions. The bars show `2/3` and `2/6`, so the correct answer is **No**. The original first question still accepts Yes. Claude recorded a different first-attempt response as an Ideate alternative if evidence of the comparison itself becomes a requirement.

| Before · equal amounts | After · equal counts, different amounts |
| --- | --- |
| ![Original retry shows one half and three sixths with aligned ends](screenshots/remaining/s11-28-before-variant.png) | ![Proposed retry shows two thirds and two sixths with different ends](screenshots/remaining/s11-28-after.png) |

**Pending**: s11-14 needs a check on why a learner reports a gain-sized answer for a loss. s11-23 needs evidence of how the learner handles the reversed sign convention. s11-26 needs a check on whether counting all parts instead of coloured parts produces the proposed distractor. The record contains no learner observations for those cases.

Codex verified eight submissions in the standalone proposal. The before screenshots opened the saved variants directly for review, so they do not establish which variants the live engine serves. The live app and item bank received no changes. [Proposal browser check](remaining-evidence/variant-preview-check.json)

## Implemented and tested in a local Sitting 11 copy

Claude Opus 5.5 implemented the three revisions in a copy of the actual sitting page. The existing journey engine and fallback routes run in this copy. The screenshots below show the integrated learner screens. The live app and original item bank stayed untouched.

| Area | Before | Implemented change |
| --- | --- | --- |
| **s11-24 · Equivalent fractions** | ![The original feedback after submitting 6/16](screenshots/implemented/s11-24-equivalent-before.png) | ![The new feedback explains that 6/16 and 3/8 name the same amount](screenshots/implemented/s11-24-equivalent-accepted.png) |
| **s11-24 · Fraction retry** | ![Original retry shows two of six parts coloured](screenshots/remaining/s11-24-before-variant.png) | ![Local retry shows two of five parts and accepts 4/10](screenshots/implemented/s11-24-new-retry.png) |
| **s11-27 · First fresh angle comparison** | ![Original fresh comparison pairs the larger turn with shorter arms](screenshots/remaining/s11-27-before-variant.png) | ![Local fresh comparison shows equal arm lengths](screenshots/implemented/s11-27-equal-arms.png) |
| **s11-28 · First attempt** | ![Original screen asks one Yes/No comparison](screenshots/implemented/s11-28-first-before.png) | ![Local screen collects two judgments and explains why Yes for both is wrong](screenshots/implemented/s11-28-always-yes-rejected.png) |
| **s11-28 · Retry** | ![The original retry uses equal amounts](screenshots/remaining/s11-28-before-variant.png) | ![The local retry uses equal counts and unequal amounts](screenshots/implemented/s11-28-new-retry.png) |

- **Fraction scoring · Revise.** Exact rational comparison uses the existing numerator and denominator inputs. Both routes accept `6/16` for `3/8` and `4/10` for the revised `2/5` retry. The recorded answer keeps the form the learner entered. In the browser verification, Codex also made the reply explicitly connect equivalent values and explain why a zero denominator is rejected.
- **Angle comparisons · Revise.** The first fresh comparison uses equal arm lengths. In a later fresh comparison, the larger angle has longer arms, so choosing the shorter arms fails. [Later comparison](screenshots/implemented/s11-27-longer-arms.png)
- **First-attempt bar comparison · Ideate.** The old single Yes/No response could credit an always-Yes attempt. The local screen asks for judgments on a pair with equal coloured amounts and a pair with unequal coloured amounts. Both choices are collected before feedback. **Yes/Yes** and **No/No** fail, and **Yes/No** passes. A wrong first attempt still leads to the revised single-pair retry.

The [Chrome acceptance log](implementation-evidence/browser-results.json) records 28 synthetic submissions split across engine and fallback modes. It includes the normal route into the revised s11-28 retry and regression cases for an existing single-choice item and integer entry. The [browser harness](test-sitting11-implementation.cjs) isolates the exact angle and fraction variants for targeted checks. It takes the local implementation folder and an existing output folder as arguments and uses `PLAYWRIGHT_MODULE` as described below. The runnable sitting copy stays local. These results establish local app behavior. Learner use and transfer remain untested.

## Reproduce the route

The [machine-readable graph](graph.json) and [Python router](design_navigator.py) run locally with Python 3. Pass a saved eight-field state as the first argument. The router returns the first matching rule and the expected artifact. The designer or model assigns state from the project evidence.

```sh
python design_navigator.py state-1.json --graph graph.json
```

The original app lives in its own project. If you have the source, `capture-original.cjs` can replay the baseline with Node.js, Chrome, and Playwright. Set `PLAYWRIGHT_MODULE` to the installed Playwright module path and pass the original `app/site/sitting.html` and an existing screenshots directory. The harness blocks outside requests and records no learner activity.
