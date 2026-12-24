---
name: parallel-swarm-execution
license: MIT
description: Break an existing implementation plan into independent workstreams and execute them concurrently using specialized subagents, isolated Git worktrees, and coordinated integration. Use when asked to parallelize implementation, execute plans concurrently, or accelerate multiple engineering tasks, and the work is large enough to benefit. For tickets that must first be found in Slack or Linear, use parallel-issue-execution instead.
---

# Parallel Swarm Execution

**Done means:** every work unit in the plan is integrated and meets its acceptance criteria, or is listed as blocked with the reason, and the full checks pass once on the integrated result. Do not stop in between unless you need a decision from the user, a missing login or access, or an approval that this skill or the project asks for. Finish with one PASS / FAIL / NOT VERIFIED list that covers every unit.

## Objective

Execute a large implementation plan as quickly as possible without sacrificing correctness, maintainability, or repository safety. Maximize useful parallelism, not the number of agents.

Start immediately. Do not stop after producing a plan or task breakdown. Proceed through implementation, integration, and final validation without waiting for approval, unless a step below says to stop and ask.

This does not cover pushing, deploying, changing shared or live data, messaging people, spending money, or anything else that cannot be undone. Ask before any of these, unless the user or the project's rules already approved it for this work. That approval covers only the coordinating agent. No other agent may do any of them. While you wait, continue the work that does not need the answer.

## 1. Break down the existing implementation plan

Read the plan, the design documents it relies on, the source and tests it touches, and the existing Git changes and branches. Do not ask the user to paste information that is already in the context, the repository, or referenced files.

If there is no usable plan, or its tasks contradict each other, settle that before you start any agent. Use `brief` when the goal is unclear and `blueprint` when the shape is. Decide small conflicts from the user's request and list those decisions in the final report.

Convert the plan into concrete, independently executable work units. Each work unit must have:
- A clear objective.
- Expected files or modules.
- Dependencies on other work units.
- Acceptance criteria.
- Required tests.

## 2. Build the execution graph

Create a dependency graph before spawning implementation agents. Represent dependencies explicitly.

| Kind | Examples | How it runs |
|---|---|---|
| Parallel | Independent modules, separate services, frontend and backend behind a settled contract | At the same time |
| Sequential | Needs another unit's API, schema, migration, or shared abstraction | Queued until that unit is merged |
| Coordinated | Shared types, cross-module contracts, common configuration, files that several units modify | Owned by the coordinating agent, settled first |

Do not allow an agent to begin implementation against an unconfirmed interface or dependency.

Do not create artificial workstreams simply to increase parallelism. If no two units can run at once, or your agent cannot start subagents, do the units one at a time yourself. Sections 5 and 7 to 10 still apply, with the integration worktree as the only one.

## 3. Size the swarm

- Scale the swarm based on the number of independent work units and available execution capacity. Dozens of agents are right only when there are dozens of independent units.
- Match each agent's specialty to its unit. Do not split one unit by role, such as code to one agent and its tests to another.
- Do not have several agents investigate or implement the same thing without a specific reason.
- Keep dependent tasks in a queue instead of spawning agents that will spend time waiting.

**Important distinction:** Agent count and workstream count are different. Do not create one Git worktree per subagent. Agents whose work fits together can share a workstream.

## 4. Establish a coordinating agent

The coordinating agent is the main agent running this skill. It starts every other agent as a subagent of this session, never as a separate session.

It owns the execution graph, the shared interfaces, the integration branch, and final validation. It assigns each workstream to one lead agent, monitors progress, and resolves blockers. It must not delegate away responsibility for the final result.

Maintain an execution tracker with:

| Field | Description |
|---|---|
| Workstream | Unique workstream identifier |
| Objective | Expected outcome |
| Owner | Assigned lead agent |
| Dependencies | Required preceding work |
| Worktree and branch | Isolated workspace |
| Files | Owned implementation scope |
| Status | Pending, running, blocked, verified, merged |
| Tests | Verification results |
| Commit | Commit SHA |
| Blockers | Outstanding issues |

Keep it in a file that will not be committed, and update it whenever a status changes. A long run can outlive your memory of it. After an interruption, compare the tracker with the branches and commits, trust Git where they differ, and do not start finished work again.

## 5. Create isolated implementation workspaces

Before creating worktrees:
1. Inspect the current branch, the working tree, and existing worktrees.
2. Identify uncommitted changes and preserve all of them.
3. Verify that the target branches and worktrees do not already contain unrelated work.

A new worktree starts from a commit and does not contain uncommitted changes. If the plan depends on them, stop and ask the user how to include them before creating worktrees. Do not commit or stash them without approval.

Create one integration branch in its own worktree, such as `parallel/<plan-name>-integration`. Then give each independent workstream its own worktree, a branch named `parallel/<workstream-name>`, and a clear file ownership boundary. Minimize the number of worktrees. Put them outside the repository or in a folder Git ignores. Start the integration branch from the commit the user is on, unpushed commits included, and every other worktree from the integration branch. Confirm the start commit in each worktree before work begins, because some tools start from the remote default branch.

Before anyone edits, install what the worktree needs and run its affected tests once. Record failures that already exist, so that nobody mistakes them for new ones.

A worktree isolates files only. Give workstreams that run at the same time their own ports, databases or schemas, caches, and test data. When one of these cannot be split, run the steps that use it one at a time.

Let only one agent edit in a worktree at a time. Other agents there may read, review, or run checks between edits.

Never:
- Reset or discard the user's existing changes.
- Force-push.
- Overwrite another agent's work.
- Reuse a worktree that contains unrelated changes.

## 6. Assign explicit ownership to agents

Every agent must receive a focused task that it can act on without this conversation:

1. Objective and the relevant section of the plan.
2. Repository, worktree, and assigned files or modules.
3. Expected behavior and acceptance criteria.
4. Dependencies and interface contracts, with the real signatures.
5. Required tests, and failures that existed before.
6. Files or areas that must not be modified, and actions that need approval.
7. The report format from section 8.

### Ownership rules

- An agent does only its assigned part. It never pushes, deploys, or opens a pull request, even if the user's or the project's general instructions say to carry a ticket through to a pull request.
- Assign one owner to each file. When a shared file must change, decide who changes it and in what order.
- An agent that needs a change in another workstream's files must stop and report it to the coordinating agent, which decides who makes the change and when.
- Agents must not redesign shared architecture or API contracts. Decisions that affect several workstreams go to the coordinating agent.
- Agents follow existing project conventions. They do not expand scope or refactor what the task does not need.

## 7. Execute independent work concurrently

Start independent workstreams concurrently.

Keep dependent work queued until its prerequisites are merged into the integration branch and verified there. Release it as soon as they are, without waiting for unrelated workstreams. Start its worktree from the integration branch at that point, so that it builds on the real interface.

Agents inspect the existing implementation before they change it. For behavior changes they work test-first:
1. Add or identify a failing acceptance or regression test.
2. Run it and confirm that it fails for the expected reason.
3. Implement the smallest appropriate change.
4. Run the affected tests again.
5. Inspect the actual diff.

Do not require artificial failing tests for purely structural changes where they do not provide meaningful coverage.

## 8. Require structured agent reports

Every agent must return a concise, evidence-based report:

- **Workstream:** Name or identifier.
- **Status:** Completed / Blocked / Partial.
- **Implementation:** What changed.
- **Files modified:** Exact file paths.
- **Verification:** Tests added, commands executed, and actual results, including failures.
- **Commit:** SHA, if committed.
- **Blockers:** Outstanding issues.
- **Integration notes:** Dependencies or considerations for other workstreams.

Never mark a workstream completed based on its report alone. The coordinating agent must first inspect the actual diff and check the acceptance criteria against the evidence. Rerun the affected tests before the merge only if a result is missing, unclear, or older than the last commit, because they run again after the merge.

If an agent is blocked, the coordinating agent must decide whether to resolve the blocker, reassign the work, or keep the dependent work queued. Do not wait without a limit. Every few minutes, check which agents are still running. If an agent ends without a report or shows no progress, inspect its worktree before you restart it, because part of the work may be there.

Never retry unchanged. Narrow the task, supply the missing fact, or use a new agent. After two failed attempts, mark the workstream blocked, keep what depends on it queued, and continue the rest.

## 9. Integrate completed work incrementally

Do not wait for every workstream to finish. Integrate each one into the integration branch as soon as it is verified. Merge that branch into the user's branch or a shared branch only if the user asked for it. Otherwise leave it ready and say so.

- Merge in dependency order. Never merge incomplete work.
- Resolve conflicts so that the intent of both sides survives. If they contradict each other, decide from the plan and list the decision in the report.
- Run the affected regression tests once after each merge.
- If a merge breaks tests, fix it before merging anything else.
- Confirm that shared interfaces remain compatible, and tell running workstreams about any change that affects them.
- Remove only worktrees and branches this run created, and each one only after its commits are integrated and verified. Look for uncommitted and untracked files first. If there are any, keep the worktree and list them in the report. Never force the removal.

## 10. Validate the final implementation

After all workstreams are integrated:

1. Check every planned task and acceptance criterion against the integrated code.
2. Run the full test suite, linting, type checks, and build, once.
3. Exercise the behavior that crosses workstreams.
4. Review the complete diff for unrelated changes.
5. If the combined change is risky, wide, or hard to undo, run `redteam` on the complete diff and fix its blockers.
6. Confirm that the user's original uncommitted changes are intact.

Fix failures and rerun the checks they affect. Do not declare completion while a required check fails or has not been run.

Finish with one consolidated report:
- Completed work, with commits and the branch that holds it.
- Verification commands and actual results.
- Decisions you made where the plan was silent or contradictory.
- Outstanding or blocked tasks, and actions waiting for approval.
- Remaining risks.
