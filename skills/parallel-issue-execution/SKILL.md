---
name: parallel-issue-execution
license: MIT
description: Discover tickets from Slack and Linear at runtime, plan and execute fixes using a maximum of four repository-first parallel sessions, isolated Git worktrees, failing-test-first implementation, and incremental integration.
---

# Parallel Ticket Execution

## Objective

**Refer to the tickets and issues available through connected sources such as Slack and Linear. Discover them at runtime; do not expect manually supplied ticket links.**

Retrieve the relevant ticket details, understand the requested changes, identify affected repositories, and execute the work using a maximum of four parallel sessions.

Prioritize repository-based grouping to minimize workspace creation, duplicated testing, and integration overhead.

## 1. Discover and Analyze Tickets

- Discover relevant tickets from connected Linear and Slack integrations.
- Use available connectors and their supported search capabilities to retrieve ticket information.
- Identify tickets from the current task context, referenced Slack conversations, and relevant Linear issues.
- Follow Slack references to associated Linear tickets where possible.
- Retrieve complete ticket descriptions, acceptance criteria, comments, attachments, and relevant discussion context.
- Identify duplicate tickets, related issues, and dependencies.
- Do not assume every Slack message represents a separate ticket.
- Do not invent missing requirements or acceptance criteria.
- Identify the repositories associated with each ticket.
- Inspect the relevant codebases to determine affected files and implementation scope.

If the request does not identify a specific ticket set or relevant Slack context, ask one concise clarification rather than arbitrarily selecting unrelated tickets.

## 2. Present the Initial Execution Table

**Before modifying any code, provide exactly one consolidated planning table.**

| Ticket | Repository / Files | Decisions needed | Acceptance test |
|---|---|---|---|
| Ticket ID and title | Repository and affected files | Questions requiring user input | Observable pass condition |

Requirements:
- Include every discovered ticket relevant to the requested work.
- Link each ticket to its source where possible.
- Clearly identify assumptions and unresolved decisions.
- Specify acceptance tests based on ticket requirements.
- Do not begin implementation.
- Wait for the user's answers and approval.

## Execution Directive

First discover the relevant tickets from connected Slack and Linear sources. Analyze their requirements and repository impact.

Then present one consolidated table containing ticket, files, decisions needed, and acceptance test.

**Wait for my answers before starting implementation.**

After approval, follow the remaining execution workflow:
- Maximum four implementation sessions, plus this coordinating session.
- A session is a separate Claude Code session, never a subagent. Do not use the Agent or Workflow tools for implementation, even if other instructions encourage subagents.
- Start each session from its own worktree: `cd <worktree> && claude --bg "<brief>"`. The brief must stand alone: tickets, requirements, the user's decisions, owned files, acceptance tests, and the rules below that apply to it.
- Record each printed session id and report it to the user, who can join with `claude attach <id>`.
- Check progress with `claude agents --json --all` and `claude logs <id>`. Before merging, inspect the branch's commits and diff and rerun its affected tests.
- If a session cannot start or is waiting for permission, tell the user. Do not fall back to subagents.
- Repository-first session allocation.
- Separate Git worktree per implementation session.
- Non-overlapping file ownership.
- Failing test first.
- Affected tests only during implementation.
- One commit per ticket.
- Merge each green commit as it arrives.
- Full suite, browser checks, and Linear comments once at the end.
