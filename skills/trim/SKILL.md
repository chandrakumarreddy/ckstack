---
name: trim
license: MIT
description: Make code or writing simpler by removing ideas, state, layers, and work it does not need, while behavior stays the same. Use for "simplify this", "clean this up", "this is over-engineered", or after a feature works and before review.
---

# Trim

Reduce what a reader must hold in their head. Fewer lines often follow, but line count is not the goal.

## 1. Set the edges

- **Scope.** What the user named, otherwise the current change only.
- **Must stay.** Every feature, public interface, error behavior, stored format, and timing that others rely on. Removing a feature is the user's decision.
- **Safety net.** Find the tests that cover this code and run them first. If important behavior has none, add a test that records what it does now, or leave that part alone and say so.

## 2. Look for what can go

Read the whole of each file and its callers, not just the diff. Go in this order, because each step makes the next one smaller:

1. **Dead.** Unused code, unreachable branches, flags with one value, checks for things already guaranteed.
2. **Duplicate.** Code the project, language, or framework already provides.
3. **Stored but derivable.** State that can be computed from other state.
4. **Pass-through.** Wrappers, layers, and parameters that only hand values along.
5. **Speculative.** Options and abstractions with a single use.
6. **Tangled.** Deep nesting, functions that do two jobs, booleans that select between behaviors.
7. **Wasted.** Repeated queries, copies, and calculations.

Then ask: if this were written today for exactly what it does now, what would it look like? If the answer is much smaller, propose that instead of small edits.

Before you remove something odd, find out why it is there. Check history, tests, and comments. An odd line is often a fix for a real bug. Calls made through reflection, configuration, or another repository do not show up in a search.

## 3. Change it in small steps

One kind of simplification at a time. Run the tests after each. Undo any step that changes behavior.

Reject an edit when:

- It moves complexity into a neighboring file.
- It is shorter and harder to read.
- It joins two things that look alike but change for different reasons.
- It is only a matter of taste.

Making no edits is a valid result.

## For writing

Cut the sentences the reader would not miss. Put the conclusion first. Use one name for each thing. Keep every fact, number, and condition. Finish with `unslop`.

**Reply:** what a reader no longer has to know, the checks that show behavior is unchanged, and anything you left alone because you could not prove it was safe.
