---
name: fix
license: MIT
description: Fix a bug at its cause by reproducing it, proving the cause, changing the least code, and checking for the same bug elsewhere. Use for "fix this", a failing test, an error or stack trace, a regression, or flaky behavior. Use interrogate instead when a whole production system underperforms and the cause is unknown.
---

# Fix

A bug is fixed when the reproduction that failed now passes, and you can explain why it failed.

## 1. Reproduce it

Get the exact input, environment, and output. Then make it fail on demand in the smallest form, preferably as a test next to the project's existing ones.

Run it and read the failure. It must fail for the reason that was reported. A test that fails because of a typo or missing setup proves nothing.

- **It is intermittent.** Loop it and record the failure rate. Then control the likely source: time, order, concurrency, randomness, shared state, or network.
- **It fails only elsewhere.** Compare versions, configuration, data, and permissions between the two places.
- **No cheap test exists.** Use a script, a request, or a recorded manual run. Do not build a large harness for a small bug.
- **You cannot reproduce it.** Say so. Add logging that would catch it next time. Do not ship a guess as a fix.

## 2. Find the cause

Work backward from the symptom to the first place where something became wrong. The line that throws is often not that place.

- Read the whole error, and the code it names, before forming a theory.
- If it used to work, find the change that broke it with history or `git bisect` in a separate worktree, so uncommitted work is safe.
- Write one theory with a prediction: "if this is the cause, then changing X will show Y". Test it. Change one thing at a time.
- Keep a list of theories you ruled out and what ruled them out.

You have the cause when you can turn the bug on and off by changing that one thing, and it explains every symptom. If one symptom is left over, there is a second cause or your theory is wrong.

## 3. Change the least that corrects it

Fix the place where it first went wrong. These usually hide a bug:

- A null check for a value that should never be null.
- A retry, delay, or longer timeout around a race.
- Catching an error and carrying on.
- Special handling for the reported input only.
- Loosening the test.

They are right only when the state they handle is a normal one. If so, say why.

Leave nearby cleanup for a separate change.

## 4. Prove it

1. The reproduction passes. For an intermittent bug, run it enough times that the old failure rate would almost certainly have shown up.
2. Undo only the fix, using a patch or a copy so no other work is lost. The reproduction fails again. Restore the fix.
3. The tests around the changed code pass.

## 5. Look for its siblings

Search for the same mistake elsewhere: the same pattern, the same misused function, copies of the code. Fix those that are plainly the same bug and within the request. List the others.

If this is the second time this kind of bug has appeared, suggest `never-again`.

## Stop rule

After two failed fixes, stop changing code. Write what both attempts assumed, test that assumption directly, and start again from step 2.

**Reply:** the cause in one or two sentences, the change, the failing run before and the passing run after, and any siblings. If the cause is not proven, call it a theory.
