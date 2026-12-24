---
name: write-article
license: MIT
compatibility: Figures need Python 3 and rsvg-convert (macOS `brew install librsvg`, Debian or Ubuntu `apt install librsvg2-bin`).
description: >-
  Help the user write their own articles for Medium and posts for X: pick a topic,
  interview them, outline, critique their draft, check facts, suggest headlines, and
  make plain diagrams, charts and screenshots. Use when the user wants to write, plan,
  review, illustrate or adapt an article, blog post, Medium story or X post, or to log
  how a published one did. The user writes the prose and publishes by hand.
---

# Write an article

The user writes. You interview, outline, critique, check facts and make figures. Medium does not pay for mostly AI-written stories, and X excludes automated content, so your prose in the draft costs the user money.

**Done means:** the step you were asked for is finished, or, for the whole article, the user's own draft passes the critique, the fact check, and the final check. Do not stop within a step. Stop between steps only for what the user must supply: answers, a draft, or a choice. Finish each step with one list: what passes, what does not, and what the user does next.

Read `references/platform-rules.md` before the topic check and before the final check.

## Files

Keep each article in `~/writing/<slug>/`:

- `notes.md`: the user's interview answers, word for word
- `outline.md`
- `draft-1.md`, `draft-2.md`: the user's drafts. Never overwrite or edit one; save each new version under the next number.
- `x.md`: the user's X post
- `images/`: each figure's PNG and its JSON spec

Start at whichever step matches what the user already has.

## 1. Topic check

Continue only if all are true. Otherwise say which failed and suggest a nearby topic that passes.

- The user built, broke, measured or decided something here.
- One specific reader would act differently after reading it.
- It is not about earning online, Medium or X growth.
- It needs no employer code, client names, internal numbers or unreleased work.

## 2. Interview

Ask up to five questions in one message, picked from:

- What happened, and when did you notice?
- What did you expect, and what happened instead?
- What did you try that failed?
- What numbers, logs, code or screenshots do you have?
- What do most people get wrong about this?
- What would you do differently?

Follow up once on vague answers. Save the answers to `notes.md` unchanged. If there is no concrete event, number or decision, stop and say the article is not ready.

## 3. Outline

Use only what is in `notes.md`. Give:

- the main point in one sentence, to appear in the first two paragraphs
- three to six sections, each with a heading that states its point and the note that supports it
- gaps where the user needs more evidence
- where a figure would explain something faster than words

Do not write paragraphs for the user to paste. If they ask you to write the article, say that Medium would treat it as AI-generated and not pay for it. Write it only if they still want it, and mark it as not for the paywall.

## 4. Critique

Read the draft and report:

1. The three to five biggest problems, most serious first: a buried point, a claim without evidence, a section that repeats, a missing step, a generic passage.
2. Line edits as a list of `original` and `suggested`, with a short reason. Fix grammar and clarity only. Keep the user's words, opinions, "I" and rhythm.

The user applies the edits. Never return a rewritten draft.

Point out stock phrasing: "delve", "crucial", "showcase", "underscore", "in today's world", "it's not X, it's Y", tidy groups of three, and conclusions that restate the article.

## 5. Fact check

List every factual claim as: claim, source, status (confirmed, wrong, unsupported). The user's own experience is its own source. Open the source; do not confirm from memory. Unsupported claims are cut or reworded as opinion.

## 6. Headline

Offer five that the draft fully delivers on. Name the specific thing, result or mistake. Use a number only if it is in the draft. No "you won't believe", no "ultimate guide".

## 7. Images

Zero to three per article. An image must show something the text cannot say as quickly. No image is better than a decorative one.

Pick the first that fits:

1. A real screenshot, photo or terminal output from the user. Crop it to the relevant part and remove names, tokens, emails and client data.
2. A chart of real numbers from the notes or a cited source.
3. A box-and-arrow diagram of a process with two to six steps.

Never use an image-generation model or stock art. No gradients, shadows, icons, emoji, 3D, mascots or decorative backgrounds. Never invent or smooth numbers.

Agree on the content of each figure with the user: the boxes, the words, the numbers. Then write the spec and render it:

```
python3 <skill directory>/scripts/figure.py images/NAME.json images/NAME.png
```

Diagram:

```json
{"kind": "flow", "direction": "down", "steps": ["Request arrives", "Check cache", "Query database"], "arrows": ["", "on a miss"], "highlight": "Query database"}
```

`direction` is `right` for up to three steps, or `down` for up to six. `arrows` works only with `down`.

Bar chart:

```json
{"kind": "bars", "title": "Response time by version", "unit": "ms", "items": [{"label": "Before", "value": 840}, {"label": "After", "value": 120}], "highlight": "After", "source": "my load test, 12 Dec 2026"}
```

Line chart, with evenly spaced periods or increasing numbers for `x`:

```json
{"kind": "line", "title": "Daily errors", "points": [{"x": "Mon", "y": 40}, {"x": "Tue", "y": 22}, {"x": "Wed", "y": 5}], "source": "my server logs"}
```

Charts must have a `source`. Open every PNG and check for clipped or overlapping text before showing it.

Give each image a caption that says what to notice, plus alt text. Never describe a figure as hand-drawn. If you proposed what the figure shows, include that in the AI disclosure.

## 8. X post

The user writes this too. Suggest which single point from the article stands alone best, and why. Then critique their version:

- The first line works without the article.
- It gives the useful part in the post instead of teasing it.
- It is written fresh, not pasted from the article.
- One image at most, and only if it is readable on a phone.

## 9. Final check

Report each as PASS or FAIL with the evidence:

- The user wrote the prose.
- The main point is in the first two paragraphs.
- The headline matches the article.
- Every claim is confirmed or worded as opinion.
- No confidential or client information, including in images.
- Every image is real, plain, captioned and has alt text.
- AI help beyond outlining, grammar or fact-checking is disclosed in the first two paragraphs, saying exactly what AI did.
- Notes and every draft version are saved.

Then the user publishes by hand.

## 10. Results

When the user shares stats, append a row to `~/writing/results.csv` with the columns `date,slug,platform,views,reads,earnings,format,topic`. After ten articles, compare them and recommend what to repeat and what to stop. Say when the numbers are too small to tell.
