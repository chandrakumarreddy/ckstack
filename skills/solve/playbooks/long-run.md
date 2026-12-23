# Long run

For work that will outlast one session, run while the user is away, or be handed to someone else. Assume that you will be stopped without warning and that whoever continues knows nothing.

## Start

Write one state file. Use the project's own handoff file if it has one. Otherwise put it where it survives a restart and will not be committed by accident. If the file already holds unfinished work on another goal, leave it alone and use a new name.

```
GOAL      the outcome, and the check that shows it is met
LIMITS    what must not change, and what still needs the user's approval
DONE      each finished item with its evidence
NOW       the step in progress, and how to tell whether it finished
NEXT      ordered steps, first one ready to run
DECIDED   each choice and its reason
FAILED    what was tried, and why it did not work
WHERE     branch, folders, key files, running processes
```

Write state, not a story. Keep it under 60 lines. Never put passwords or tokens in it.

Before the user leaves, ask in one message for every approval you can foresee, with each action named on its own line. "Keep going" does not approve the actions that `solve` asks approval for.

## Run

1. Take the first item in NEXT. Make the smallest change that ends in a check.
2. Check it on the real thing. Keep it or undo it.
3. Update the state file before you start the next item, and before anything risky.
4. Every few items, reread GOAL and ask whether the last ones moved its check. If not, change the approach.

New request while you work? Add it to NEXT, tell the user where it went, and go on. It does not cancel what is in NOW unless the user says so.

Blocked on one item? Record it, and go on with the items that do not depend on it. Choose reversible options yourself and list them in DECIDED. When every remaining item is blocked, stop and say so.

To wait for something outside, use your agent's notifications or scheduled wake-ups. Without them, check at the pace the thing really changes. Set a limit for the wait, and decide now what you will do when it passes.

Never weaken the check so that the run can end.

## Pause

Pause when the user asks, or when your session is about to end.

1. Finish the current step or undo it. Start nothing new.
2. Stop the processes and subagents you started, or list the ones that must keep running in WHERE.
3. Save the work. Commit to the working branch only if the user or project allows commits. Otherwise leave the files in place and list them. Do not push, merge, or deploy in order to pause.
4. Update the state file. If something is broken, say so in NOW.

**Reply:** where the work stands, what is saved and where, what is broken, and the first action on return.

## Resume

If there is no state file, build one from the branch, recent commits, uncommitted changes, open pull requests, and the earlier session's record if you can read it. Mark what you inferred, and confirm the goal with the user before you act on it.

1. Read the project's instruction files, then the state file. Check that its GOAL and branch are the job the user means. If several files fit, ask which one.
2. Compare it with reality: branch, recent commits, uncommitted changes, running processes. Where they disagree, trust reality and correct the file.
3. Find out whether the step in NOW finished before you repeat it. Running it twice may do harm.
4. Run the check for the last item in DONE. If it passes, trust the rest and go on from NEXT. If it fails, go back through DONE until one passes.
5. Do not retry anything in FAILED unless its reason no longer holds. Do not reopen DECIDED without new facts.

At the end, run `prove` against GOAL. Notes from an earlier session are claims, not evidence.

**Reply:** the outcome, each check with its result, choices made while the user was away, and what is blocked or waiting for approval.
