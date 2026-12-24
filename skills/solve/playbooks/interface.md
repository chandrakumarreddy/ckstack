# Interface

For building or changing something people see and use. If it also does something new, follow `build.md` for that behavior and write its test first.

When the look itself is the hard part, such as a redesign, use `design-rounds`.

## 1. Know the person and the task

Write who uses this screen, the one thing they came to do, and the device they hold. The most important action should be the easiest to see.

List every screen that shares the look or the component you will change. The person sees one product, so a new look on one screen makes the others look broken. Cover them all, or agree with the user which ones wait.

Read the project's design rules and two similar screens. Reuse its components, spacing, colors, type, icons, and words. Do not add a new library, color, or pattern when the project has one. If the user gave a design, match it, and ask about what it does not show.

If there is no existing design, choose one direction that suits the subject and the people, and state it in two or three lines before you build: the type, a small set of colors, the layout, and one thing to remember it by. Define them once as shared values. Avoid the look any template would give. Taste is the user's call, so show it early and go on unless a wrong choice would waste most of the work.

## 2. Plan every state

| State | What the person needs |
|---|---|
| Loading | A sign that it works, without the page jumping |
| Empty | Why it is empty and what to do first |
| Error | What went wrong in plain words, a way to try again, and their input kept |
| Partial or out of date | What is missing or how old it is |
| Success | Proof that it worked, and the next step |
| Too much | Long names, large numbers, hundreds of rows, another language |
| Not allowed | Why, and whom to ask |

Decide who owns each piece of state. Keep one source for each fact, and derive the rest. Put what the person would expect to share or return to, such as a filter or a tab, in the address.

## 3. Build it so that everyone can use it

- Use the platform's own elements: a button for an action, a link for a place, a label for each field, headings in order.
- Everything works with the keyboard alone, in a sensible order, with a focus mark you can see. A dialog takes the focus, closes with Escape, and gives the focus back.
- Text contrast is at least 4.5 to 1, or 3 to 1 for large text and for controls. Never show meaning by color alone.
- Images have a text alternative, and changes that appear without a click are announced to screen readers.
- Touch targets are large enough for a finger. Nothing depends on hovering.
- Respect the person's setting for reduced motion. Motion explains a change, and does not delay it.
- Prevent a double submit. Ask before an action that cannot be undone, or offer a way to undo it.
- Label a control with what it does, such as "Save changes", and use the same word in the result. No filler text, invented figures, or fake quotes in the final version.

Build one real path first, with real or realistic data, then the other states.

## 4. Look at it

Reading the code is not a check. Run it in a real browser or device.

1. Do the whole task as the person would, with the mouse and then with the keyboard alone.
2. Take a screenshot and look at it: alignment, spacing, cut or overlapping text, contrast, what the eye sees first.
3. Repeat at about 320, 768, and 1280 pixels wide, with text enlarged to 200%, and in dark mode if the project has one. The page must not scroll sideways. Test that with a script on every real page, not by eye on one, because long code, long links, wide tables, and long titles break it.
4. Force each state from section 2. Slow the network, return an error, empty the list, and use long content.
5. Read the browser's console and network log. There should be no new errors, failed requests, or repeated calls.
6. Run the project's accessibility check if it has one. It finds only some of the problems.
7. Compare with the design or the neighboring screens, side by side. Fix what you see and look again at what you changed. Then have someone who has not seen it, such as a fresh subagent, criticize the screenshots once. Stop after two rounds and say what is still weak.

Check a shared component everywhere it is used, because a change there reaches screens you did not open.

If you cannot open it, say that the look is not verified. Do not describe how it looks from the code.

Add a test for what the person can do, found by its label or role and not by its style or position.

**Reply:** what the person can do now, with screenshots if you can attach them. Then the sizes and states you looked at, what you did not check, and any choice of taste for the user.
