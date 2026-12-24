# Skills

For writing or improving a skill, an instruction file, or a prompt that an agent will follow.

## 1. See it fail first

Collect three or more real requests the text should help with. Include a hard one, and one near miss that it should stay out of. For each, write what a good result has, in a form that can fail. Set one or two more aside, and do not run them until the end.

Run them with a fresh agent that does not have the text, or has the old version. Keep the results and write down what went wrong, with the agent's own reasons. If you cannot start a fresh agent, ask the user to run the requests in a new session, or say that the text is not tested. If nothing goes wrong, or the need will come up only once, the text is not needed. Tell the user, and write it only if they still want it.

Check that no skill or rule covers this already. Improve that one instead of adding a rival. If a script, a test, or a setting could enforce the rule every time, use that, because text can be ignored.

If the text comes from someone else, read all of it and its scripts before you run any of it.

## 2. Write the least that fixes it

- **One job.** If it has two, make two.
- **The description decides whether it is used.** Say what it does and when to use it, in the words people really type, and when not to. It is often the only part an agent sees when it chooses. Do not summarize the steps there, because the agent may follow the summary and skip the text.
- **Write only what a capable agent would not do anyway.** Each line should change what it does. Remove a line, and if nothing gets worse, leave it out.
- **Say what to do.** Give the action and when it applies. End each step with something the agent can check. Give the reason for a rule when it is not plain, so that the agent can judge a case you did not foresee.
- **Match the freedom to the danger.** Give exact commands where one wrong step does harm. Give a goal and limits where many ways work.
- **Show one good example** when the shape of the output matters. Use a real one.
- **Put detail in a second file** when only some tasks need it, and say when to read it. Keep such files one step away from the main one.
- **Give repeated exact work to a script**, and run the script to test it.
- **Use one word for one thing**, and give each rule one home. Two copies will come to disagree.

Write down what needs the user's approval. Include no secrets, private data, or paths that work on only one computer. Name only tools the reader will have, or say what to do without them.

## 3. Test it on agents

Run the same requests again with fresh agents that have the text. Do not tell them what you are testing or what you expect. Compare with the first results.

- **Does it start when it should?** Try several wordings that should start it and several near misses that should not. Correct the description for either kind of mistake.
- **Is it followed?** Read what the agent did, not only its final answer. A step that everyone skips is unclear, in the wrong place, or not needed.
- **Does it hold under pressure?** For a rule that matters, add a hurry, a sunk cost, or a user who says to skip it.
- **Did it get better?** Use checks that can be run. For matters of judgment, have someone who does not know which version is which compare the two.

Results vary, so run a request again when its result is close or surprising, and run all of them more than once when a wrong result would do harm. If the results are the same with and without the text, it does not earn its place.

## 4. Correct the cause

For each failure, find the line that caused it or the line that is missing. Change one thing, then run again the requests that the change can affect. Run every request, except those set aside, once more when the text is final, because a repair for one can break another. Correct the general reason and not the single example, or the text will fit only your tests. Before you add a line, try to make an existing one clearer or to remove one. Never drop or weaken a safety rule, an approval step, or a promise to the user to make the text shorter or to pass a request.

When every request passes and a round changes nothing, run the ones you set aside. If one fails, correct the general reason, run all of them again, and set a new one aside for the next check. Then read the whole text once as a stranger. Check that its header is valid for the tools that load it, that every link and file it names exists, that every list or readme describing it still matches, and that it says nothing twice. Run every script and command as a reader would paste it: from another folder, and in both bash and zsh.

Keep the requests beside the text or in the project's tests, so that the next change can be checked.

**Reply:** what the text now makes agents do, results before and after for each request, results for the ones set aside, what it does not cover, and how many runs that rests on.
