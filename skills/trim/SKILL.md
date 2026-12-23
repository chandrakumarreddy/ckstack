---
name: trim
license: MIT
description: Make code or writing simpler by removing ideas, state, layers, and work it does not need, while behavior stays the same. Use for "simplify this", "clean this up", "this is over-engineered", or after a feature works and before review.
---

# Trim

Reduce what a reader must hold in their head. Fewer lines often follow, but line count is not the goal.

## 1. Set the edges

- **Scope.** What the user named, otherwise the current change only.
- **Must stay.** Every feature, public interface, error behavior, side effect and its order, stored format, and timing that others rely on. Removing a feature is the user's decision.
- **Safety net.** Find the tests that cover this code. They must pass before the first edit. If some already fail, report them and leave the code they cover alone. If any behavior you would touch has none, add a test that records what it does now, or leave that part alone and say so.
- **Way back.** Save a patch or copy before the first edit, because the work may be uncommitted.

## 2. Look for what can go

Read the whole of each file and its callers, not just the diff. Go in this order, because each step makes the next one smaller:

1. **Dead.** Unused code, unreachable branches, flags with one value, comments that repeat the code, checks you can show are already guaranteed on every path. Comments that say why stay.
2. **Duplicate.** Code the project, language, or framework already provides.
3. **Extra state.** State that can be computed from other state. Also state that lives longer or reaches further than it needs to.
4. **Pass-through.** Wrappers, layers, and parameters that only hand values along.
5. **Speculative.** Options and abstractions with a single use, unless the name explains an idea or a test needs it.
6. **Tangled.** Deep nesting, functions that do two jobs, booleans that select between behaviors.
7. **Wasted.** Repeated queries, copies, and calculations.

Then ask: if this were written today for exactly what it does now, what would it look like? If the answer is much smaller, propose that instead of small edits and wait for the answer.

Before you remove something odd, check history, tests, and comments for why it is there. It is often a fix for a real bug. Keep checks on outside input, permissions, and data loss unless you can name what else stops the same harm. Calls made through reflection, configuration, or another repository do not show up in a search. If you cannot show that a removal is safe, leave it and say so.

## 3. Change it in small steps

One kind of simplification at a time. Run the tests after each. If one fails or behavior changes, reverse that edit and nothing else. Do not change a test to keep an edit. Delete one only with the dead code it alone covered. When one edit repeats in many places, use a codemod or script and review its diff.

Reject an edit when:

- It only moves complexity somewhere else, such as to callers, configuration, or another function.
- It is shorter and harder to read, or loses a helper whose name explained something.
- It joins two things that look alike but change for different reasons.
- It is only a matter of taste, or departs from the project's own patterns and names.

If you find a bug, keep its behavior and report it. The fix is a separate change. If you commit, keep the trim apart from feature work.

At the end, read the whole diff. Remove what your edits left unused, undo any edit that did not make the code easier to follow, and run all checks for the area. Making no edits is a valid result.

## For writing

Cut the sentences the reader would not miss. Put the conclusion first. Use one name for each thing. Keep every fact, number, and condition. Finish with `unslop`, or read `../unslop/SKILL.md` and follow it if you cannot invoke it.

**Reply:** what a reader no longer has to know, the checks you ran and their results, any check you could not run, any bugs you found, and anything you left alone because you could not prove it was safe.
