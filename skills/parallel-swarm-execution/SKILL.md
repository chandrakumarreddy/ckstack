---
name: parallel-swarm-execution
description: Execute existing implementation plans using multiple parallel sessions, Git worktrees, and swarms of dozens of subagents (10s of agents). Use when asked to parallelize implementation, execute plans concurrently, or accelerate multiple engineering tasks.
---

# Parallel Workstream & Swarm Execution

## Objective

Break down the existing implementation plan into independent, parallelizable workstreams. Execute each workstream in a separate session, and deploy swarms of dozens of subagents (10s of agents) across those sessions to execute independent tasks concurrently.

Each session should coordinate its own agent swarm, continuously delegate tasks, and maximize parallel execution. Do not rely on a small number of agents handling everything sequentially.

Use isolated Git worktrees and dedicated branches for each implementation session. Coordinate dependencies, prevent file conflicts, integrate completed changes incrementally, and verify every implementation.

Start immediately. Do not stop at planning or delegation. Execute all independently actionable workstreams concurrently until the implementation is complete and verified.

## 1. Analyze the Plan

- Review the entire implementation plan and identify all pending tasks, dependencies, and potential conflicts.
- Understand the existing project architecture, implementation, and coding conventions.
- Identify which tasks can run independently and which require sequential execution.
- Identify shared files, modules, APIs, database schemas, and integration points.
- Determine the optimal number of parallel sessions based on the workload.
- Identify opportunities to split larger tasks into smaller independently executable units.
- Preserve all existing uncommitted user changes.
- Verify plan assumptions against the actual codebase.

## 2. Split into Workstreams

- Divide the plan into smaller, logically independent workstreams.
- Assign each workstream a dedicated session with a clearly defined scope and implementation objective.
- Define expected deliverables, affected modules, dependencies, and acceptance criteria for each session.
- Assign a session lead to coordinate each workstream.
- Have session leads further decompose their assigned work into independent tasks.
- Deploy swarms of dozens of subagents (10s of agents) across the workstreams.
- Maximize concurrent execution instead of having a small number of agents complete tasks sequentially.
- Avoid duplicate assignments and unnecessary coordination.

### Agent organization

- **Orchestrator:** Owns the overall plan, session allocation, dependency management, progress tracking, and final integration.
- **Session Leads:** Coordinate individual workstreams and manage their agent swarms.
- **Implementation Agents:** Execute independent coding tasks.
- **Research Agents:** Investigate existing implementations and identify root causes.
- **Testing Agents:** Implement and execute regression tests.
- **Review Agents:** Independently inspect diffs and verify acceptance criteria.
- **Optimization Agents:** Identify performance and scalability improvements.

Use as many agents as the available execution capacity and independent workload justify. Target dozens of agents rather than arbitrarily limiting execution to a handful.

## 3. Isolate Sessions Using Git Worktrees

**Every implementation session must work in its own Git worktree.**

- Create a separate Git worktree and dedicated branch for each workstream.
- Use a consistent branch naming convention:

```bash
parallel/<workstream-name>
```

- Ensure each session operates exclusively within its assigned worktree.
- Never allow multiple sessions to modify the same working directory.
- Keep changes isolated so sessions cannot accidentally overwrite or revert each other's work.
- Share only the necessary context, interfaces, and contracts between sessions.
- Use additional worktrees for independently mergeable subagent tasks when necessary.
- Do not create unnecessary worktrees for planning, investigation, or review-only tasks.
- Preserve the existing Git state and uncommitted changes.

Example structure:

```text
project/
├── main/                       # Main integration workspace
└── .worktrees/
    ├── backend/
    ├── frontend/
    ├── database/
    ├── api-integration/
    ├── authentication/
    ├── performance/
    ├── testing/
    └── bug-fixes/
```

Each worktree must have its own branch based on the appropriate integration baseline.

## 4. Manage Dependencies

- Identify tasks that must be completed sequentially.
- Build and maintain a dependency graph.
- Start independent tasks concurrently.
- Do not start dependent tasks until prerequisites or required interfaces are available.
- Communicate interface changes between sessions before implementation diverges.
- Release blocked tasks immediately when dependencies are satisfied.
- Avoid waiting for unrelated workstreams to finish.

## 5. Prevent Conflicts

- Assign non-overlapping files or modules wherever possible.
- Establish clear ownership of shared files.
- Avoid multiple agents modifying the same files.
- If shared-file modifications are unavoidable, coordinate ownership and integration explicitly.
- Define API contracts, shared types, and database interfaces before parallel implementation when necessary.
- Never force-push, reset, or discard another session's work.
- Never blindly overwrite another session's implementation.
- Escalate architectural disagreements to the orchestrator.

## 6. Execute Concurrently Using Agent Swarms

- Launch all independent sessions without waiting for sequential completion.
- Each session lead must continuously delegate independent tasks to its swarm.
- Deploy dozens of subagents (10s of agents) across sessions whenever sufficient independent work exists.
- Give each agent a clearly defined task, implementation context, ownership boundaries, dependencies, and acceptance criteria.
- Run implementation, investigation, testing, and review activities concurrently wherever practical.
- Allow agents to report completion immediately so session leads can assign new tasks.
- Replenish available agent capacity as tasks finish.
- Do not duplicate work across agents.
- Do not stop after producing a proposal or task breakdown. Proceed with actual implementation.

## 7. Track Progress Centrally

Maintain a central execution plan that records:

- Workstream and assigned session.
- Session lead and assigned subagents.
- Worktree path and branch name.
- Scope and affected files.
- Dependencies.
- Implementation status.
- Commit references.
- Verification results.
- Blockers and integration requirements.

Use the following statuses:

```text
PENDING → RUNNING → REVIEW → COMPLETE
                    ↘ BLOCKED
```

- Update the central plan as work progresses.
- Session leads must report progress and blockers.
- The orchestrator must identify idle capacity and redistribute independent pending tasks.
- Never mark tasks complete based solely on an agent's completion report.

## 8. Integrate Changes Continuously

- Use the main integration workspace to review completed worktrees.
- Verify each branch before merging.
- Merge completed workstreams incrementally rather than waiting for all sessions to finish.
- Resolve conflicts deliberately; never blindly accept one session's changes over another's.
- Run regression tests after meaningful integrations.
- Ensure shared interfaces remain compatible.
- Coordinate integration order based on dependencies.
- Keep the main integration workspace owned by the orchestrator.
- Remove worktrees and branches only after successful integration and verification.

## 9. Final Verification

- Verify that all planned tasks are implemented.
- Review actual Git diffs and commits.
- Run relevant tests, linting, type checks, and build validation.
- Check for regressions across integrated modules.
- Verify acceptance criteria for every workstream.
- Ensure no unrelated changes were introduced.
- Report completed work, outstanding tasks, test results, and remaining risks.

## 10. Important Constraints

- Do not duplicate work across sessions or subagents.
- Do not modify unrelated functionality.
- Every implementation session must have an isolated Git worktree.
- Do not mark tasks complete without verifying the actual implementation.
- Do not prematurely merge incomplete work.
- Preserve all existing uncommitted user changes.
- Do not artificially limit the number of subagents when sufficient independent work exists.
- Do not spawn agents without meaningful, independently executable tasks.
- If a task cannot safely run in parallel, keep it in the sequential execution queue.
- Optimize for useful parallelism, not merely the raw number of agents.
- Respect runtime concurrency limits and available agent capacity.

## Expected Outcome

Maximize parallel execution while maintaining code quality, consistency, and correctness.

Use multiple isolated sessions as independent contributors working toward the same overall plan. Each session coordinates its own swarm of dozens of subagents, while one orchestrator remains responsible for task allocation, dependency management, progress tracking, and final integration.

## Execution Directive

**Start by analyzing the existing plan, proposing the optimal session and subagent breakdown, creating the required Git worktrees and branches, and launching all independent workstreams concurrently.**

Do not wait for one workstream to finish before starting another unless there is an explicit dependency.

Do not stop after producing a proposal. Proceed with execution, continuously delegate available work, replenish agent capacity, integrate completed changes incrementally, and verify the final implementation.

Do not operate as a single agent completing tasks sequentially.

**Primary objective: Complete the entire implementation plan in the shortest practical time through coordinated parallel execution using swarms of dozens of agents (10s of agents), without sacrificing correctness, maintainability, or code quality.**
