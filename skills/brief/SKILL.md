---
name: brief
license: MIT
description: Turn a rough request into a brief an expert could act on, with the real goal, the standard to meet, and checks that can fail. Use for "sharpen this prompt", "write a brief", "help me scope this", or when a request is too vague to start. Returns the brief and does not do the task.
---

# Brief

Make the request deeper and more exact without making it bigger. A brief that adds features has failed.

## 1. Find the real goal

Read the request, the conversation, and the files it points to. Write one sentence for each:

- What the user asked for.
- What they will do with the result.
- What problem goes away if it works.

If the request names a solution, such as "add a cache", check that the problem behind it is real. When a simpler route reaches the same goal, say so in one line and let the user choose.

If the words could mean two different problems, name both and the sign that tells them apart. Look for that sign before you ask.

## 2. Raise the standard

Answer these from the user's own material first, then from outside sources:

1. What would a top practitioner in this field do here that the request leaves out?
2. What is the rawest material they would start from? Prefer source code, raw data, and original documents over summaries.
3. Which named methods or tools would they use? Give the expert term, and explain it in a few words if it is new to the user.
4. What is the best existing example to match?
5. What usually goes wrong with this kind of work?

Keep an answer only if it changes what gets done.

## 3. Make it checkable

Turn each requirement into a statement that can be shown false.

| Vague | Checkable |
|---|---|
| "Make it fast" | "The search page responds in under 300 ms at p95 on the production dataset" |
| "Handle errors well" | "A failed payment leaves the order unpaid and shows the user a retry button" |
| "Write a good summary" | "A reader who has not seen the report can name the three risks and their owners" |

Never invent a number. If a target is needed and none exists, write "measure the baseline, then agree a target".

At least one check must come from outside the agent doing the work: a test, a measurement, a primary source, or a person.

## 4. Settle what can be settled

- A question the files answer: answer it.
- A question an experiment answers: tell the agent to run the experiment and recommend from the result.
- A question of taste, priority, or money: leave it for the user, with your pick and the reason.

## 5. Write the brief

Use only the sections that carry information:

```markdown
**Goal.** The outcome and why it matters.
**Start from.** Exact files, data, links, and the example to match.
**Do.** The work, at the level of outcomes, with methods where they matter.
**Do not.** Scope limits and approaches already ruled out.
**Done when.** Checks that can fail.
**Decide by experiment.** Open choices and how to test them.
**Return.** The form of the result.
```

Read it as an agent with no memory of this conversation. Replace every "it", "the usual way", and "as discussed" with the actual thing.

**Reply:** the brief in a block ready to copy, then up to three lines on what you changed and why, then any question only the user can answer. Do not start the task unless the user also asked for it to be done, as when `solve` calls this skill.
