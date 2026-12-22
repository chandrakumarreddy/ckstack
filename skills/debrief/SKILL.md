---
name: debrief
license: MIT
description: Bring the user up to speed in plain words, as a status update, a pull request summary, or a decision they can make from the message alone. Use for "catch me up", "where are we", "what's left", "summarize this PR", "what do you need from me", or "help me decide".
---

# Debrief

The reader has been away and has forgotten the details. They should know where things stand in ten seconds and what is needed from them in thirty.

## Gather before you write

Read the current state: the branch, the pull request, checks, running jobs, and open questions. Never report from memory, and never report what an agent said it did without looking. Note what you could not check.

## Choose one form

### Status

Lead with the one thing that matters most. Group the rest under two to four goals the user would recognize, not by agent, branch, or ticket. Report what changed since they last looked, and fold what did not into one line.

```markdown
**Checkout is fixed and live. The refund page needs a decision from you.**

- **Payments.** Duplicate charges stopped after yesterday's release. None in 24 hours.
- **Refunds.** Built and tested. Waiting on the question below.
- **Search.** No change since Monday.

**Needs you:** should refunds over $500 require a manager's approval?
```

If nothing needs them, say so.

### Pull request

Use the real diff from the merge base. Check that every commit belongs to this change, and put any that does not at the top.

- **What changes for people**, in one sentence, with a link to the pull request.
- **Size**, split into product code, tests, and other, so a large test file does not look like a large change.
- **Where**, as a small table of area and what changed there. Add a diagram only when the flow between parts changed.
- **Evidence.** What was run and what it showed.
- **Risk.** The worst likely failure, how to undo it, and what is not verified.
- **Your recommendation.** Merge, wait, or look closely at one named part.

### Decision

Send one decision per message, with the most urgent or most blocking first.

1. The question, in plain words.
2. Your pick.
3. What is happening now and why it needs a choice, in a few sentences.
4. The real options, compared on what differs. Show the actual code, screen, or number when that is quicker than describing it.
5. What would make the other option right.
6. Whether it can be undone, and what happens if they do nothing.

Do not ask what you could find out, and do not ask again about something they settled. When they answer, act on it, confirm in one line, and send the next.

## Wording

- Translate internal names. Write "the nightly import", not the job's identifier. Give the identifier only if they need it to act.
- Use numbers with a comparison: "2.1 s, down from 6 s".
- Put bad news in the first lines, with what is being done about it.
- Separate what is done, what is running, and what is planned. "Merged" is not "deployed".
- Keep a status under about 120 words. Offer detail on one named topic, not on everything.
- Use short tables and simple Markdown that reads well on a phone.

**Reply:** only the debrief itself.
