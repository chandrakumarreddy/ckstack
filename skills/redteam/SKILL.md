---
name: redteam
license: MIT
description: Try to break a change, plan, or design before it ships, both inside the diff and in everything that depends on it, and report only failures shown by a run or an exact trace. Use for "review this hard", "what could this break", "find holes in this", "is this safe to ship", or before a risky merge.
---

# Redteam

Find the failure before a user does. Report what you can show. Do not change the code under review.

This skill tests the user's own work. It is not for attacking systems they do not control.

## 1. Fix the target

Name exactly what is under review: the commit range plus uncommitted changes, the document, or the design. Write what it is meant to do, from the request and commit messages, before reading the code closely. Every finding is judged against that intent.

## 2. Find what its safety rests on

Most changes are safe because of one or two facts, such as "nothing else reads this column" or "this only runs once". Write them down. Spend most of your effort trying to prove them false.

## 3. Attack from separate angles

Use a separate reviewer for each angle when your agent supports it, and give each one the target and the intent but not your opinion. Otherwise take the angles one at a time.

| Angle | Try |
|---|---|
| Input | Empty, huge, duplicate, malformed, wrong encoding, boundary values |
| Order and time | Twice at once, retry after half a run, late arrival, clock and timezone changes |
| Failure | Dependency down, slow, or returning partial data. Full disk. Killed midway |
| Trust | Another user's identifier, missing permission, injected text, secrets in logs |
| Old meets new | Old data with new code, new data with old code, rollback after a write |
| Reach | Callers, stored formats, other services and languages, jobs, dashboards, feature flags |
| Intent | A requirement left out, a change nobody asked for, a test that cannot fail |

**Reach needs more than a symbol search.** Follow what the code produces: JSON fields, database columns, events, file formats, environment variables. Then find who reads them. Check the source of the library version in use when behavior depends on it.

For a plan or document, attack its assumptions, its numbers, and its order of steps. Ask what a well-informed opponent would say first.

## 4. Prove each finding

| Level | Evidence | Report as |
|---|---|---|
| 1 | It seems likely | Do not report |
| 2 | An exact trace through real lines from input to failure | Traced |
| 3 | A test, script, or command that shows the failure | Reproduced |

Aim for level 3. Run in an isolated copy, never against production. Before keeping a finding, try to refute it: look for the guard, the test, or the comment that makes it intended.

Drop style and naming remarks. "No findings" is a good result when the attempts were real, so list them.

## 5. Rank by harm

- **Blocker.** Loses or exposes data, breaks a main path, or cannot be undone.
- **Major.** Wrong behavior that a real user will meet.
- **Minor.** Real, rare, and recoverable.

Merge findings that share one cause.

**Reply:** a verdict of ship, fix first, or cannot tell. Then each finding with its harm, location, trigger, actual result, expected result, and evidence. Then the safety facts and whether each held. Then what you attacked without success, and what you could not test.
