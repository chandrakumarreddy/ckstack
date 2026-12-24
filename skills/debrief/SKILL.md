---
name: debrief
license: MIT
description: Bring the user up to speed in plain words, as a status update, a pull request summary, or a decision they can make from the message alone. Use for "catch me up", "where are we", "what's left", "summarize this PR", "what do you need from me", or "help me decide". It reports what is known and does not review code. To judge whether a pull request should be approved use peer-review.
---

# Debrief

The reader has been away and has forgotten the details. They should know where things stand in ten seconds and what is needed from them in thirty.

**Done means:** every status was read from its source just now, and every item that waits on the reader is listed with your pick. While you gather, do not stop unless a missing login or access blocks you. Finish with one list of what waits on the reader, or say that nothing does.

## Gather before you write

Read the current state: the branch, the pull request, checks, conflicts, review comments, running jobs, and open questions. Do not change code, post, merge, or start jobs while you gather.

Never report from memory, and never report what an agent said it did without looking. Tell the reader what you could not check, in every form of debrief.

## Choose one form

### Status

Lead with the one thing that matters most. Group the rest under two to four goals the user would recognize, not by agent, branch, or ticket. Say what changed for the people who use it, not how you did it. Report what changed since they last looked, and fold what did not into one line. If they asked about a period, state its real dates. If you do not know when they last looked, pick a start date and state it.

```markdown
**Checkout is fixed and live. Refunds and search each need a decision from you.**

- **Payments.** Duplicate charges stopped after yesterday's release. None in 24 hours.
- **Refunds.** Built and tested. Waiting on your first answer below.
- **Search.** No change since Monday. Waiting on your second answer.
- **Not checked:** the nightly import. I cannot open its logs.

**Needs you (2):**
1. Should refunds over $500 require a manager's approval? I suggest yes: it stops costly mistakes but slows large refunds. It blocks the release.
2. Can search results be up to an hour old? I suggest yes: pages load faster, but new items appear late. It can wait until Friday.
```

List every item that waits on the user, including ones raised earlier, most blocking first. Give each your pick, the main reason, and its risk or cost. Say if it cannot be undone, and what must happen first. If there are none, say so. List only what the user alone can decide or do. Never invent a question. Put work you can still do in one line of its own.

### Pull request

Use the real diff from the merge base. Check that every commit belongs to this change, and put any that does not at the top.

- **What changes for people**, in one sentence, with a link to the pull request.
- **Size**, split into product code, tests, and other, so a large test file does not look like a large change.
- **Where**, as a small table of area and what changed there. Mark where behavior changes and what is only generated, moved, or renamed. Add a diagram only when the flow between parts changed.
- **Evidence.** What was run and what it showed, with a real screenshot if the change is visible.
- **Risk.** The worst likely failure, how to undo it, any migration or release order, and what is not verified, including changed behavior with no test. A revert does not restore deleted data or recall a message, so say whether the effect can be undone too.
- **Your recommendation.** Merge, wait, or look closely at one named part. Do not say merge while a required check is failing or running, a conflict exists, a requested change is open, a required approval is missing, nobody has reviewed the code, or a review comment has no answer. Name what is open.

### Decision

Explain one decision per message, most blocking first, and name the others in one line. When several items need the same call, such as five merges, ask once and give each a line with its risk.

1. The question, in plain words.
2. Your pick and the main reason for it.
3. What is happening now and why it needs a choice, in a few sentences.
4. The real options, compared on what differs. Show the actual code, screen, or number when that is quicker than describing it.
5. What would make the other option right.
6. Whether its effect can be undone, what must happen first, and what happens if they do nothing.

Do not ask what you could find out, and do not ask again about something they settled. When they answer, check that the facts behind the choice still hold, act on it, confirm in one line, and send the next. If the facts changed, say so and ask again. If the choice cannot be undone, act only on an answer that names the option, and ask again after a vague one.

## Wording

- Translate internal names. Write "the nightly import", not the job's identifier. Give the identifier only if they need it to act. Link each item that waits on them, but never make them open the link to decide.
- Use numbers with a comparison: "2.1 s, down from 6 s". Check each at its source, and label what you inferred.
- Bad news counts as what matters most. Put it first, with what is being done about it. Name anything that failed, was skipped, or was changed outside the request. If an earlier report was wrong, say what was wrong and what is true.
- When you propose to rebuild, reset, replace, or clean something, say what is kept and what is lost. People hear "start from scratch".
- Separate what is done, what is running, and what is planned. "Written" is not "tested", and "merged" is not "deployed".
- Keep a status under about 120 words, but never drop an item that waits on the user. Offer detail on one named topic.
- Leave out secrets and personal data. Say so if a needed fact is private.
- Use short tables and simple Markdown that reads well on a phone.

**Reply:** only the debrief itself.
