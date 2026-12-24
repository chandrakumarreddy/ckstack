---
name: design-rounds
license: MIT
compatibility: Screenshots need uv and Playwright's headless Chromium (`uvx playwright install --only-shell chromium`). Needs git, and subagents for blind judging.
description: >-
  Make a page, screen, component, slide, poster or chart look much better by trying
  really different directions, then improving the winner in rounds that a blind judge
  scores from screenshots, then carrying it to every screen that shares the design.
  Keeps the best version until one beats it; the original can win. Use for "make this
  look better", "this looks like AI made it", "generic UI", "redesign this", or
  "create a great-looking page". Not for a single small style fix.
---

# Design rounds

Make the visuals better, for up to ten rounds, or the number of rounds or the time the user gives. Commit each. Keep the best version until one beats it. Stop when you go in circles. The original can win.

**Done means:** the winner beats the original in the final blind vote, or the original is kept, and every screen that shares the design has the winning look and passes `shoot.py`. Do not stop in between unless you need a decision from the user, a missing login or access, or an approval that this skill or the project asks for. Finish with one list: each screen as pass, fail, or not checked, then what is still weak.

You are a poor judge of your own work, and small steps from a generic start end in a polished generic page. So go wide before you refine, and let someone who does not know which version is new decide.

Find problems at the earliest step that can show them. A round should be spent on design, never on a fault that a script, a word list or a question could have caught before round 1.

## 1. Set up

1. Write one line each: who uses this, what they came to do, and what they should notice first.
2. List every screen that shares this design. Pick the one or two that people see most for the rounds. The winner goes to all the others in step 5, so tell the user now if that is more than they want.
3. Ask once, in one message: two or three things whose look they love (a site, an app, a poster, a shop, an object), what they dislike or are tired of, and what must not change. If they have none or are away, take references from the subject's own world, not from other websites.
4. Use real content, the longest the user has as well as the usual. Never invent numbers, quotes, logos or customers.
5. List every fact on the page, rank them, and give each one place. Cut the repeats. Fix wrong words now: "1 lessons", a label that is the same on every item, two numbers that disagree.
6. Work on a new branch. If there are uncommitted changes, use a separate worktree.
7. If nothing exists yet, build the plain version first. That is the original.
8. Make the test pages once, and never change them between versions: empty, new, in use, one item, many items, and very long names. One tidy state hides broken ones.
9. Write a short script that uses every feature once, by mouse and by keyboard. Run it on the original.
10. Take the original's screenshots, and check it:

```
uv run --no-project --with playwright python <skill directory>/scripts/shoot.py OUT_DIR empty=URL_OR_FILE many=URL_OR_FILE long=URL_OR_FILE
```

It shoots each state on desktop, tablet and phone, and reports cut-off or overlapping text, sideways scroll, faint text, missing images, script errors and controls with no visible keyboard focus. It cannot measure text on a gradient or picture, so look at that yourself.

Fix the faults it finds in the original, and commit that as `round 0`. Now the original is a fair opponent, and a new version has to win on design. Show the user this version too, because it may be all they need.

Keep screenshots and `log.md` outside the repository. If you cannot see the result, stop and say so. Never judge a design from its code.

## 2. Go wide

First write down the design you would give any similar brief: its layout, type, colors. That one is not allowed.

Then build three directions. A direction is a point of view, not a costume. Each starts from one sentence about the subject, and they differ from each other in all of these: what dominates the first screen, the layout, the typefaces, the colors. If two could swap their colors and look alike, replace one. Same content and features in all three. Use only typefaces whose license lets you ship them, and add the credit when you add the font. Build them in parallel if you can, each on its own branch.

### Before anyone sees a direction

Each one must pass all of these. Fix it or replace it:

- `shoot.py` finds nothing in any state, and the feature script passes.
- It opens properly in a second browser engine, if the page is for the public.
- A new agent, who has not seen the others, gives the right answers to this:

> Open only these screenshots: [paths]. This is [what it is], for [who]. Answer from your first look, desktop and phone separately: the first three things you notice, in order, and what you would press. Then: what theme or style do you see, and did you see it before the content? Which facts appear more than once? Which words are wrong or contradict each other? What feels odd, and why?

It passes when the first thing noticed is the one you wrote down in setup, on both sizes, and the content comes before the theme. Do not tell the agent what you hope for.

### Let the user pick

Show the original and the three side by side and let them pick, because taste is theirs. In the same message ask what still feels off about the one they pick, and start round 1 there. If they are away, the blind judge picks. The winner is now the best. Keep the others for step 4.

## 3. Rounds

1. **Look** at the best version's screenshots, full size, desktop and phone. Name the one weakest thing exactly: "the price is the same size as its label", not "spacing could improve".
2. **Check the log**, so you do not repeat an idea that lost.
3. **Change** that one thing, boldly enough to see from across a room. Removing something counts, and is often the better move. Decoration should carry real information.
4. **Check** with the same `shoot.py` states and the same feature script, before any judge. A broken version cannot win. Fix it or drop it.
5. **Commit** as `round N: what changed`.
6. **Judge** it blind, as below.
7. **Won:** it is the new best. **Lost or tied:** `git revert` it. A tie keeps the best.
8. **Log** the round, the change, the result and the judge's reason. If the judge found a fault that an earlier step should have caught, add it to that step's check, so it is never found by a judge again.

### Blind judge

Give the judge two states only, the one people see most and the one that changed, in a folder for each version. Shuffle them, so that neither you nor the judge can guess by position:

```
python3 <skill directory>/scripts/blind.py BEST_DIR NEW_DIR ROUND_DIR
```

It prints the full path of every shuffled screenshot. Paste those paths into the prompt for a new agent each round, because a judge that may open nothing else cannot list a folder. Do not say which is new, what changed, or what you hope for. Do not open `ROUND_DIR.key` until it has answered.

> Look at every one of these screenshots, and open nothing else: [paths]. Folder A is one version and folder B the other. They are two versions of [what it is], for [who], who come to [task]. They should notice [thing] first. References: [list]. You are a demanding design director. Which one would you ship? Judge the first impression, whether the eye lands on the right thing, type, color, spacing, and whether it could only belong to this subject or looks like a template. Point to what you see. Answer A, B or NO CLEAR DIFFERENCE, then up to three reasons, then the weakest thing in the one you chose, and anything in it that feels odd.

## 4. When to stop

- **Three losses in a row:** small changes are used up. Make one bold challenger, using the strongest idea from an unused direction. If it loses too, stop.
- **Going in circles:** a change undoes an earlier one, or the judge's reasons repeat. Stop.
- **The limit:** ten rounds, or what the user set. Say what is still weak, and offer more rounds only if the last ones were still winning.

At the end, and after every ten rounds of a longer run, judge the best against the original with three new judges. Position can sway them, so set the best version's letter: `blind.py ORIGINAL_DIR BEST_DIR VOTE_DIR A` for one judge, `B` for the next, `A` or `B` for the third. The majority decides. If two judges call the same thing odd, spend one more round on it. If the user calls something odd, it is odd, whatever the judges say. If the original wins, restore it and say so.

## 5. Carry it through

A new front page on old inner pages looks broken, so the work is not done when the rounds are.

1. Move the winner's typefaces, colors, corners and spacing into shared values, and point the old styles at them. That changes most screens at once.
2. Go through the list from setup, one screen at a time. Restyle what the shared values did not reach, and delete the old rules you replaced.
3. Run `shoot.py` on every screen with the user's real content, then look at them side by side. They must look like one product.
4. If the design is built into files or installed copies the user already has, say which ones still show the old look, and offer to rebuild them.

## The usual AI look

These are defaults, not choices. Use one only if the subject asks for it:

- indigo or purple, gradient washes, glowing dark cards
- cream with a serif and rust, or near-black with one neon color
- everything in rounded cards with the same soft shadow, often in threes
- small capitals or a pill above each heading, one colored word in a headline
- Inter for everything, emoji or a sparkle as icons, an arrow on every button
- a centered headline over two buttons, and sections that fade in on scroll

## Reply

Show the original and the winner side by side. Then the idea in one sentence, rounds run, won and lost, the final vote against the original, every screen that has the new look and any that does not, what you did not check, and the branch. Do not merge it.
