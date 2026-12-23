---
name: architect
license: MIT
description: Settle the shape of a large, contested, or hard-to-undo change by having independent designers compete, choosing with evidence, and then holding the code to that shape while it is built. Use for "architect this", "how should we structure this system", "compare architectures", or when a change moves who owns state across several modules or services. For a design one person can settle in one sitting, use blueprint.
---

# Architect

A design is finished when the code that follows it needs no workarounds. Choose the shape with evidence, then stay until it is built.

## 1. Check it needs this

| Situation | Do |
|---|---|
| The project already has a pattern that fits | Follow the pattern. Stop here. |
| One module, or easy to change later | Use `blueprint` |
| Ownership of state moves, several modules or services change, or stored data and public interfaces change | Continue |
| People disagree about the shape | Continue |

If your agent cannot invoke a skill by name, read `../<skill>/SKILL.md` and follow it.

## 2. Write the ground sheet

One page that every designer gets. Facts only, with file references. Leave out your favorite answer.

- **Outcome.** What users or callers can do afterwards that they cannot do now.
- **Trace.** Every system the change touches, from the user's action to stored data and back.
- **Owners.** Each piece of state, who writes it, and who reads it.
- **Fixed points.** What cannot change: stored records, public interfaces, message formats, deadlines, and what the user ruled out.
- **Load.** Real sizes, rates, and time limits. Measure them or mark them as guesses.
- **Cases.** The common use, the most awkward use, failure, timeout, retry after half a run, two writers at once, old data with new code, and the next change that is already planned.

Then write three to six criteria for this task that a design can fail. Give the most weight to the choice that is hardest to undo. Fix the criteria before you see any design, and do not show them to the designers.

Question the premise as well. If deleting something, or changing nothing, reaches the outcome, say so before you design.

## 3. Get designs that really differ

Use two or three designers. Run them as separate read-only subagents when your agent supports it, at the same time, and on different models if you can. Otherwise write each design in full before you start the next.

Give each one the ground sheet and a different starting point:

- **Smallest change.** Keep the current owners and add as little as possible.
- **Day one.** The shape you would choose if this requirement had always existed.
- **Moved boundary.** Put the state or the decision in a different module, service, or moment in time.

Each design returns:

1. Calling code for the common case and the most awkward case, with real values.
2. Types, signatures, and module boundaries, with no bodies.
3. One owner for each piece of state, and what each module hides.
4. What it deletes.
5. The case it handles worst.
6. The fact that would prove it wrong.

If the designs come back with the same owners and boundaries, that is agreement. Take the simplest one and go to step 5. If they answer different questions, the ground sheet was unclear. Fix it and run again.

## 4. Choose with evidence

1. Read every design from start to finish. Check its claims about existing code against the code.
2. Run every case through every design, and write pass, fail, or special case for each. Use the question table in step 4 of `blueprint` to find weak points.
3. Score each design on the criteria one at a time. If you can, have a reviewer who wrote none of them score them too. Where you disagree, find the fact that decides it.
4. When a choice rests on speed, a library, or an outside service, build the smallest prototype that could fail. Throw it away afterwards.
5. Pick one as the base. When two are close, take the one whose callers need to know less.
6. Take at most one or two ideas from the others. Redraw the base as if they had always been there, then run the cases again. Never average two designs.

A design that loses data, or cannot be rolled back where the ground sheet requires it, is out whatever its score.

## 5. Write the decision

Keep it to one page, in the place where the project keeps design notes. If it has no such place, put the decision in your reply.

- The shape: call sites, types, and a small diagram of owners and boundaries.
- Three to five **rules** that keep the shape true, such as "only the ledger module writes balances". For each, name what enforces it: a type, a database constraint, a lint rule, or a test. Prefer them in that order. A rule that nothing enforces will be broken.
- Each rejected design, with the case that ruled it out.
- Decisions that are hard to undo, and the sign that would make you reopen each one.
- Ordered steps. Each one leaves the system working and has a check. Put the riskiest assumption first. For stored data and public interfaces, include how old and new run side by side and how to go back.

If the user asked only for a design, stop here and wait. If the task is to build it, ask first only when a decision cannot be undone and the request did not already settle it.

## 6. Hold the shape while it is built

Start with the types, the boundaries, and the checks that enforce the rules. Then build one thin path through every layer, and run it before you widen it.

After each step, compare the diff with the decision:

| What you see | Do |
|---|---|
| A detail the design did not cover | Decide it inside the owning module |
| One workaround | Write it down and go on |
| A second workaround with the same cause | Stop. The shape is wrong. Return to step 4 with the new case. |
| A rule broken for convenience | Fix the code, not the rule |
| A fact on the ground sheet was false | Correct it and run the cases again before going on |

When the shape changes, update the decision in the same piece of work. Finish by moving every caller and deleting the old path. Two live ways to do one task means the work is not done.

Use `parallel-swarm-execution` only after the shared types and boundaries are in place. Use `redteam` before anything that is hard to undo ships.

**Reply:** the chosen shape as call sites and types, the case that decided it, the rules and what enforces each, the case it handles worst, the decisions that are hard to undo, and the ordered steps. If you built it, add what changed from the design and why.
