---
name: parallel-swarm-execution
description: Break an existing implementation plan into independent workstreams and execute them concurrently using specialized subagents, isolated Git worktrees, and coordinated integration. Use when asked to parallelize implementation, execute plans concurrently, or accelerate multiple engineering tasks, and the work is large enough to benefit. For tickets that must first be found in Slack or Linear, use parallel-issue-execution instead.
---

# Parallel Swarm Execution

## Objective

Execute a large implementation plan as quickly as possible without sacrificing correctness, maintainability, or repository safety.

The skill must:
- Decompose the existing implementation plan into independent workstreams.
- Use dozens of specialized subagents when the workload justifies it.
- Execute independent work concurrently.
- Keep dependent work in a sequential execution queue.
- Use isolated Git worktrees and dedicated branches for independent implementation workstreams.
- Maintain one coordinating agent responsible for planning, allocation, orchestration, and integration.
- Integrate completed work incrementally.
- Validate the final integrated implementation before declaring completion.

The goal is to maximize useful parallelism, not maximize the number of agents.

Start immediately. Do not stop after producing a plan or task breakdown. Proceed through implementation, integration, and final validation without waiting for approval, unless a step below says to stop and ask.

## 1. Break down the existing implementation plan

Start by reading the existing implementation plan and all relevant project documentation.

Do not ask the user to paste information that already exists in the current context, repository, or referenced files.

Inspect:
- The implementation plan.
- Relevant architecture and design documents.
- Existing repository structure.
- Relevant source files and tests.
- Existing Git changes and branches.
- Dependencies between planned changes.
- Existing conventions and implementation patterns.

Convert the plan into concrete, independently executable work units.

Each work unit must have:
- A clear objective.
- Specific implementation responsibilities.
- Expected files or modules.
- Dependencies on other work units.
- Acceptance criteria.
- Required tests.
- Expected deliverables.

Identify:
- Independent work that can run concurrently.
- Work that must execute sequentially.
- Shared files that could create conflicts.
- Architectural decisions that need coordination.
- Work that should remain with the coordinating agent.

Do not create artificial workstreams simply to increase parallelism.

## 2. Build the execution graph

Create a dependency graph before spawning implementation agents.

Classify work into:

**Parallel work**
- Independent modules.
- Separate APIs or services.
- Independent frontend and backend changes.
- Independent test coverage.
- Documentation and implementation tasks that do not depend on unfinished behavior.

**Sequential work**
- Changes that depend on another workstream's API or schema.
- Database migrations required before dependent implementation.
- Shared abstractions that must be established first.
- Changes that require another workstream's output.

**Coordinated work**
- Shared types and interfaces.
- Cross-module contracts.
- Common configuration.
- Files that multiple workstreams need to modify.

Represent dependencies explicitly.

Do not allow an agent to begin implementation against an unconfirmed interface or dependency.

## 3. Create the swarm strategy

Use specialized agents according to the complexity and size of the task.

Possible agent responsibilities include:
- Architecture investigation.
- Backend implementation.
- Frontend implementation.
- Database and migration work.
- API contracts and integrations.
- Test development.
- Performance analysis.
- Security analysis.
- Regression investigation.
- Documentation.

Use the available agent types and capabilities rather than assigning every agent the same generic task.

### Swarm sizing

- Use dozens of specialized subagents when the task genuinely benefits from that level of parallelism.
- Scale the swarm based on the number of independent work units and available execution capacity.
- Do not spawn multiple agents to investigate or implement the same thing without a specific reason.
- Avoid unnecessary agents and worktrees.
- Prefer multiple agents collaborating within an appropriately scoped workstream when their work can safely share the same workspace.
- Keep dependent tasks in a queue instead of spawning agents that will spend time waiting.

**Important distinction:** Agent count and workstream count are different. Do not create one Git worktree per subagent.

## 4. Establish a coordinating agent

The coordinating agent is the main agent running this skill. It starts every other agent as a subagent with the Agent tool, never as a separate Claude Code session.

It must:
- Own the execution graph.
- Assign each workstream to one lead agent.
- Spawn and coordinate specialized subagents.
- Track dependencies and execution status.
- Maintain ownership of shared interfaces and integration decisions.
- Prevent overlapping implementation.
- Monitor agent progress.
- Resolve blockers.
- Integrate completed work.
- Run final validation.
- Produce the consolidated report.

The coordinating agent must not delegate away responsibility for the final result.

Maintain an execution tracker with:

| Field | Description |
|---|---|
| Workstream | Unique workstream identifier |
| Objective | Expected outcome |
| Owner | Assigned lead agent |
| Dependencies | Required preceding work |
| Worktree | Isolated workspace |
| Branch | Dedicated Git branch |
| Files | Owned implementation scope |
| Status | Pending, running, blocked, completed |
| Tests | Verification results |
| Commit | Commit SHA |
| Blockers | Outstanding issues |

Update the tracker as work progresses.

## 5. Create isolated implementation workspaces

Use Git worktrees for independent implementation workstreams.

Each independent workstream must have:
- Its own worktree.
- Its own dedicated branch.
- A clearly defined file and module ownership boundary.

Use the branch convention:

`parallel/<workstream-name>`

Minimize the number of worktrees. Multiple specialized agents may collaborate within a workstream when their responsibilities are compatible.

When agents share a worktree, only the lead agent stages and commits. The other agents edit their assigned files and report back.

Before creating worktrees:
1. Inspect the current Git branch.
2. Inspect the working tree.
3. Identify existing uncommitted changes.
4. Preserve all user changes.
5. Verify that the target branch and worktree do not already contain unrelated work.

A new worktree starts from a commit and does not contain uncommitted changes. If the plan depends on them, stop and ask the user how to include them before creating worktrees. Do not commit or stash them without approval.

Never:
- Reset or discard the user's existing changes.
- Force-push.
- Overwrite another agent's work.
- Modify files outside the assigned scope without coordination.
- Reuse a worktree that contains unrelated changes.
- Delete a worktree before its commits are safely integrated.

## 6. Assign explicit ownership to agents

Every agent must receive a focused task with sufficient context.

Include:

1. Objective.
2. Relevant implementation-plan section.
3. Repository and worktree.
4. Assigned files or modules.
5. Expected behavior.
6. Dependencies and interface contracts.
7. Acceptance criteria.
8. Required tests.
9. Files or areas that must not be modified.
10. Expected reporting format.

Agents must inspect the existing implementation before making changes.

They must follow existing project conventions and avoid unnecessary refactoring.

### Ownership rules

- Assign one clear owner to each implementation area.
- Avoid assigning multiple agents to modify the same files.
- When shared-file changes are unavoidable, coordinate the ownership and sequence explicitly.
- An agent that needs a change in another workstream's files must stop and report it to the coordinating agent, which decides who makes the change and when.
- Agents must not independently redesign shared architecture or API contracts.
- Escalate decisions that affect multiple workstreams to the coordinating agent.

## 7. Execute independent work concurrently

Start independent workstreams concurrently.

Keep dependent work queued until its prerequisites are complete and verified. Release it as soon as they are, without waiting for unrelated workstreams.

Within each workstream, agents should:
- Investigate the existing implementation.
- Identify the smallest appropriate change.
- Implement the assigned behavior.
- Add or update relevant tests.
- Run affected tests.
- Inspect their actual diff.
- Report results to the coordinating agent.

Use test-first development for behavior changes:
1. Add or identify a failing acceptance or regression test.
2. Run it and confirm that it fails for the expected reason.
3. Implement the smallest appropriate fix.
4. Run the affected tests again.
5. Inspect the final diff.

Do not require artificial failing tests for purely structural changes where they do not provide meaningful coverage.

Agents must not:
- Expand scope without approval.
- Make speculative changes.
- Duplicate another agent's implementation.
- Hide failing tests.
- Report success without actual verification.
- Change unrelated files to make their implementation easier.

## 8. Require structured agent reports

Every agent must return a concise, evidence-based report.

Use this format:

### Workstream report

- **Workstream:** Name or identifier.
- **Status:** Completed / Blocked / Partial.
- **Implementation:** What changed.
- **Files modified:** Exact file paths.
- **Tests added:** Relevant tests.
- **Verification:** Commands executed and actual results.
- **Commit:** SHA, if committed.
- **Blockers:** Outstanding issues.
- **Integration notes:** Dependencies or considerations for other workstreams.

A completed report must include actual verification results.

Never mark a workstream completed based on its report alone. The coordinating agent must inspect the actual diff, rerun the affected tests, and check the acceptance criteria first.

If an agent is blocked, the coordinating agent must decide whether to resolve the blocker, reassign the work, or keep the dependent work queued.

## 9. Integrate completed work incrementally

Do not wait for every workstream to finish. Integrate each one as soon as it is verified.

- Merge in dependency order.
- Verify each branch before merging. Never merge incomplete work.
- Keep the integration workspace owned by the coordinating agent.
- Resolve conflicts deliberately. Never blindly accept one side.
- Run the affected regression tests after each merge.
- If a merge breaks tests, fix it before merging anything else.
- Confirm that shared interfaces remain compatible, and tell running workstreams about any change that affects them.
- Remove a worktree and its branch only after its commits are integrated and verified.

## 10. Validate the final implementation

After all workstreams are integrated:

1. Check every planned task and acceptance criterion against the integrated code.
2. Run the full test suite, linting, type checks, and build.
3. Exercise the behavior that crosses workstreams.
4. Review the complete diff for unrelated changes.
5. Confirm that the user's original uncommitted changes are intact.

Fix failures and rerun the checks they affect. Do not declare completion while a required check fails or has not been run.

Finish with one consolidated report:
- Completed work, with commits.
- Verification commands and actual results.
- Outstanding or blocked tasks.
- Remaining risks.
