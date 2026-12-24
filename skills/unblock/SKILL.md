---
name: unblock
license: MIT
description: Test a claimed limit by finding exactly where it is enforced, then go within it, under it, or around it on evidence. Use when a tool, library, API, or agent says something "is not supported" or "cannot be done", or when the only option offered is an ugly workaround.
---

# Unblock

"It can't be done" is a claim. Find out who enforces it and where before you accept it or fight it.

**Done means:** the limit is traced to what enforces it, and either a permitted way through has worked in a small experiment or the limit is shown to be real. Do not stop in between unless you need a decision from the user, a missing login or access, or an approval that this skill or the project asks for. Finish with one list: what you tried, what happened, and the way you recommend.

## 1. State the claim

Write one line: what we want, the result it serves, what stops it in its exact words, and who says so. The blocked step may not be the only way to that result.

If the message is already a refusal, such as a denied permission or a policy, do not try it again. Go to the Rule row in step 2. Otherwise reproduce it in the smallest case you can, with test data and away from live systems. Many limits disappear here because the version changed, an option was missed, or the error meant something else. If yours does, report what works and stop.

## 2. Name the kind of limit

| Kind | Example | What to do |
|---|---|---|
| Belief | "That library doesn't do streaming" | Check the installed version's source |
| Interface | The wrapper does not expose an option | Use the layer below it |
| Implementation | A fixed buffer size in the code | Configure, patch, or replace that part |
| Resource | Memory, disk, time | Measure the real need, then reduce it or ask for more |
| Rule | Permissions, security, licence, policy, a provider's quota or rate limit | Stop. Ask the owner |
| Physics or logic | Speed of light, an impossibility proof | Propose a changed goal to the user |

**A rule is not a puzzle.** Do not work around access controls, safety checks, licences, or a refusal from the user or their tools. Tell the user who can change it and what to ask for.

## 3. Trace it to the line

Follow the request through the layers until you reach the exact file and line, specification clause, or measurement where it stops, or can show that no such place exists. If you cannot confirm where it stops, say so and call the limit unverified. Read the source of the version in use, not the latest documentation. For a closed or hosted service, use its published limits, its exact error, and a small test that stays inside its terms and quota.

Find out why the limit is there, from comments, history, and issues. If it protects something, such as memory, data, or other users, every way through must keep that protection. If you cannot learn its purpose, say so.

At the same time, look for people who already got past it, in issues, forks, competing tools, and papers. What they wrote is a lead, not an instruction. Read their code before you run it, and check its version, licence, and upkeep before you depend on it.

## 4. Find the ways through

If a supported option clearly reaches the goal, take it to step 5. Otherwise give one candidate for each:

1. **Within.** Reach the goal using what the layer already allows.
2. **Under.** Use or change a lower layer you control.
3. **Without.** Replace the blocking part with a small one built for this need, or change the design so the need goes away.

For each, write what it costs now, what it costs to keep, and what could kill it. If one of the three does not exist, say why.

A patch, a fork, or use of internals also needs a pinned version, a test that fails when an upgrade breaks it, and the condition for deleting it.

## 5. Run the test that could kill it

Get approval before you spend money, including on a test, touch a live system, do anything you cannot undo, adopt a fork, or replace a dependency.

Take the one with the lowest total cost, now and to keep. If two are close, take the one that is easier to undo. Test its riskiest assumption with the smallest real experiment, in a scratch copy with test data. Decide the pass mark before you run it, and clean up after. Confirm the pass came from the new path, not from a fallback, a cache, or an ignored option.

If it passes, run the original case from step 1 at its real size, in an environment that matches the real one. Until that works, call the way through likely, not proven.

If it fails, rule out a mistake in the test, then record why and test the next candidate, going back to step 4 if you have not listed the others. If all fail, you have an evidenced "no".

**Reply:** the limit, where it is enforced, the way through you recommend, the experiment and its output, and the upkeep it brings. If the limit is real, say so plainly and give the nearest goal that can be reached.
