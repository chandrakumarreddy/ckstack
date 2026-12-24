---
name: prove
license: MIT
description: Verify that finished work meets the request by checking every requirement against the real result, and report PASS, FAIL, or NOT VERIFIED with evidence. Use before saying something is done, fixed, or working, or for "verify this", "are you sure", and "does it actually work". It checks what was asked. To look for bugs nobody listed use self-review for a change, or critic for a whole feature.
---

# Prove

Show that the work does what was asked. Believing it works, compiling it, and being told by a subagent that it works are not proof.

**Done means:** every requirement has a verdict with evidence from this session, and, unless the user asked only for a check, failures in scope are fixed and checked again. Do not stop in between unless you need a decision from the user, a missing login or access, or an approval that this skill or the project asks for. Finish with one PASS / FAIL / NOT VERIFIED list.

## 1. List what must be true

Go back to the user's own words, not your plan, including every later correction. Where they conflict, the latest wins. Write each requirement as a check with an expected result. Include:

- Everything asked for explicitly, including format, names, and places.
- Every place the request covers, such as each page, size, language, or file. List them before you check the first one.
- What must still work as before.
- What must not have happened, such as extra files, unrelated edits, or leaked secrets. Read the whole final diff, untracked files included, to check this.

If a requirement is vague, such as "cleaner", state the observable test you chose. If there is none, it is NOT VERIFIED.

## 2. Check the real thing

Match the depth to the risk. Run each check once, and count a result you already saw in this session if nothing it covers has changed since. Go deeper for a bug that is hard to reproduce or a change that is hard to undo.

Use the strongest evidence you can get at a fair cost:

1. Use the result the way its user will, and look at what happens.
2. Run an automated test that exercises the behavior.
3. Read the final artifact in full.
4. Run type checks, lint, and the build. These show that the code is well formed. They do not show that it is right.

A check must not do harm. Use a test account or a copy for anything that writes, sends, charges, or deletes, then remove the test data and stop the processes you started, and nothing else. On a live system only read, unless the user approved more.

Use the user's real data when you can read it, all of it if a script can. A sample is short and tidy. If you used only a sample, say so in the verdict.

For each behavior, also try one boundary case and one failure case that its requirement covers.

| Work | Real check |
|---|---|
| Interface | Open it, do the task, look at the screen, try a narrow window |
| API or service | Send the request, read the response, then read the stored record |
| Command line tool | Run it from a clean folder with good and bad input |
| Data | Compare counts and totals with the source, and trace several rows by hand |
| Speed | Same machine, repeated runs, and proof that the work really ran |
| Document | Open every link, recompute every figure, follow every instruction |
| Configuration or deployment | Read the live value back from the running system |

## 3. Doubt the check

A check that cannot fail proves nothing.

- When a check could pass for the wrong reason, such as a test you just wrote, run it on the old version, or break the thing on purpose in a copy. It must fail for the reason you expect, not from a setup or import error. If you must break the original, save it first, restore it, and see the check pass again.
- To claim a fix or a gain, run old and new with the same input and settings, and show both results. For a bug, that input is the steps the user reported, and a failure you already saw in this session is the old result. If nobody claims a gain, do not compare versions.
- Confirm that the test you think ran did run. "0 tests" and "skipped" are not passes. Read the exit status and failure count, not only the last lines.
- Confirm that you are looking at the new version, not a cache or an old process. Then confirm that the user will be too: files already built and copies already installed stay old until someone updates them.
- If a result is surprisingly good, or a check fails, confirm that the measurement is right before you act on it.
- When a comparison will be repeated, script it and rerun the script instead of looking again.

Look at the side effects as well as the screen: files written, rows changed, messages sent.

## 4. Handle what does not pass

If the user asked only for a check, report failures and do not edit. Otherwise fix those that are in scope, then rerun every check the fix could affect. Do not reword a requirement so that it passes. Do not hide a failure because it was there before you started. Say that it was. If a check shows that something you said earlier was wrong, correct it at the top of the reply.

## 5. Report

| Verdict | Means |
|---|---|
| PASS | You ran the check, or read the final artifact where reading is the check, in this session, after the last relevant change, and saw the expected result |
| FAIL | You ran or read it and saw something else |
| NOT VERIFIED | You did not or could not run it. Give the reason and how to check |

An unclear result is NOT VERIFIED. A PASS covers only the cases you ran. Mark the rest of a wider requirement NOT VERIFIED.

**Reply:** one line on whether the work is done, naming any FAIL or NOT VERIFIED, then each check with its verdict and evidence, such as the command and the line that shows the result. Remove secrets and personal data from the evidence. Put FAIL and NOT VERIFIED first.
