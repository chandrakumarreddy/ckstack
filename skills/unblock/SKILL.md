---
name: unblock
license: MIT
description: Test a claimed limit by finding exactly where it is enforced, then go within it, under it, or around it on evidence. Use when a tool, library, API, or agent says something "is not supported" or "cannot be done", or when the only option offered is an ugly workaround.
---

# Unblock

"It can't be done" is a claim. Find out who enforces it and where before you accept it or fight it.

## 1. State the claim

Write one line: what we want, what stops it, and who says so. The source may be an error message, documentation, a person, or an assumption nobody checked.

Reproduce it in the smallest case you can. Many limits disappear here because the version changed, an option was missed, or the error meant something else.

## 2. Name the kind of limit

| Kind | Example | What to do |
|---|---|---|
| Belief | "That library doesn't do streaming" | Check the installed version's source |
| Interface | The wrapper does not expose an option | Use the layer below it |
| Implementation | A fixed buffer size in the code | Configure, patch, or replace that part |
| Resource | Memory, quota, time | Measure the real need, then reduce it or ask for more |
| Rule | Permissions, security, licence, policy, rate limits | Stop. Ask the owner |
| Physics or logic | Speed of light, an impossibility proof | Change the goal |

**A rule is not a puzzle.** Do not work around access controls, safety checks, licences, or a refusal from the user or their tools. Tell the user who can change it and what to ask for.

## 3. Trace it to the line

Follow the request through the layers until you reach the exact file and line, specification clause, or measurement where it stops. Read the source of the version in use, not the latest documentation.

At the same time, look for people who already got past it, in issues, forks, competing tools, and papers.

You are done when you can point at the place, or show that it does not exist.

## 4. Find three ways through

Give one candidate for each:

1. **Within.** Reach the goal using what the layer already allows.
2. **Under.** Use or change a lower layer you control.
3. **Without.** Replace the blocking part with a small one built for this need, or change the design so the need goes away.

For each, write what it costs now, what it costs to keep, and what could kill it. If one of the three does not exist, say why.

## 5. Run the test that could kill it

Take the best candidate and test its riskiest assumption with the smallest real experiment. Decide the pass mark before you run it.

If it fails, record why and test the next candidate. If all fail, you have an evidenced "no", which is a useful result.

**Reply:** the limit, where it is enforced, the way through you recommend, the experiment and its output, and the upkeep it brings. If the limit is real, say so plainly and give the nearest goal that can be reached.
