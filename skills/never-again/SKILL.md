---
name: never-again
license: MIT
description: Turn a repeated mistake into something the project itself prevents, through structure, types, a lint rule, or a test, and prove the guard catches the real mistake. Use when the user corrects the same thing twice, for "stop doing this", "make sure this never happens again", or after an incident.
---

# Never again

A written rule works only when somebody reads it. Change the project so that the mistake is hard to make, or fails loudly.

## 1. Collect the evidence

Look for real cases in this conversation, commits, reverts, review comments, incident notes, and comments that explain a workaround. For each, note what happened, what it cost, and why it looked right at the time. That last point tells you which fix will work.

Group cases by cause. Act on a group with two or more cases, or with one case that was serious. Leave the rest.

## 2. Fix it as high on this list as you can

| Level | Fix | Example |
|---|---|---|
| 1 | Remove the chance | One function owns the write, and the old path is deleted |
| 2 | Make it impossible to express | A type that only the parser can create |
| 3 | Fail while it is being written | A lint rule or build check |
| 4 | Fail before merge | A test or CI check |
| 5 | Fail safely when running | A check that stops the action before harm |
| 6 | Write it down | A line in the agent instruction file |

Use level 6 only for judgment that no program can check. Prefer the tools the project already has to a new one.

A good error message says what is wrong, where, and what to do instead. The next person will see only the message.

## 3. Prove the guard

1. Bring back a real past mistake in an isolated copy. The guard must catch it.
2. Run it on the current code. Fix what it finds, or, if there is too much, block only new cases.
3. Run it on correct code that looks similar. It must stay quiet. A guard with false alarms gets switched off.
4. Confirm that it runs where it matters, locally and in CI, with the same command.

## 4. Keep the rules few

- Delete any written rule that a guard now covers.
- Fix the example that people copy from. Agents and people both follow the nearest one.
- Allow an exception only on the line itself, with a reason.
- Before you add a written rule, check that it is not there already. If it is and it was ignored, it needs a higher level, not a second copy.

If the guard changes how the whole team works, such as a new required check, propose it and get approval first.

**Reply:** the mistake and its cases, the level you chose and why the one above it did not fit, and the output of the guard catching the real mistake.
