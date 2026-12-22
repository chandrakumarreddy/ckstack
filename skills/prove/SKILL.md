---
name: prove
license: MIT
description: Verify that finished work meets the request by checking every requirement against the real result, and report PASS, FAIL, or NOT VERIFIED with evidence. Use before saying something is done, fixed, or working, or for "verify this", "are you sure", and "does it actually work".
---

# Prove

Show that the work does what was asked. Believing it works, compiling it, and being told by a subagent that it works are not proof.

## 1. List what must be true

Go back to the user's own words, not your plan. Write each requirement as a check with an expected result. Include:

- Everything asked for explicitly, including format, names, and places.
- What must still work as before.
- What must not have happened, such as extra files, unrelated edits, or leaked secrets.

## 2. Check the real thing

Use the strongest evidence you can get at a fair cost:

1. Use the result the way its user will, and look at what happens.
2. Run an automated test that exercises the behavior.
3. Read the final artifact in full.
4. Run type checks, lint, and the build. These show that the code is well formed. They do not show that it is right.

| Work | Real check |
|---|---|
| Interface | Open it, do the task, look at the screen, try a narrow window |
| API or service | Send the request, read the response, then read the stored record |
| Command line tool | Run it from a clean folder with good and bad input |
| Data | Compare counts and totals with the source, and trace several rows by hand |
| Speed | Same machine and data, before and after, repeated runs, and proof that the work really ran |
| Document | Open every link, recompute every figure, follow every instruction |
| Configuration or deployment | Read the live value back from the running system |

## 3. Doubt the check

A check that cannot fail proves nothing.

- Break the thing on purpose, or run the check on the old version. It must fail.
- Confirm that the test you think ran did run. "0 tests" and "skipped" are not passes.
- Confirm that you are looking at the new version, not a cache or an old process.
- If a result is surprisingly good, suspect the measurement first.

Look at the side effects as well as the screen: files written, rows changed, messages sent.

## 4. Handle what does not pass

Fix failures that are in scope, then rerun every check the fix could affect. Do not reword a requirement so that it passes. Do not hide a failure because it was there before you started. Say that it was.

## 5. Report

| Verdict | Means |
|---|---|
| PASS | You ran it in this session, after the last relevant change, and saw the expected result |
| FAIL | You ran it and saw something else |
| NOT VERIFIED | You did not or could not run it. Give the reason and how to check |

An unclear result is NOT VERIFIED.

**Reply:** one line on whether the work is done, then each check with its verdict and evidence, such as the command and the line that shows the result. Put FAIL and NOT VERIFIED first.
