# Speed

For making something faster, smaller, or cheaper, or for moving any other number. Never claim a gain from reading code.

## 1. Reproduce the complaint

Find the real case the user means: the data size, history, load, device, and whether caches are warm. Measure what the user feels, such as time until the page can be used, not only what is easy to time.

If your case is not slow, you have not reproduced the complaint. Fix the case before you touch the code. If you cannot make it slow, report what you tried and stop.

## 2. Fix the target and the measurement

- **Number.** One measure, and which direction is better.
- **Target.** The user's number. If there is none, propose one and say it is your choice.
- **Guard.** The tests that must stay green, and the other numbers that must not get worse, such as memory, cost, or accuracy.
- **Command.** One repeatable command that prints the number, how much work was done, and how many errors occurred. A run that fails fast looks fast.

Measure the build, versions, and settings that production uses. A debug build or a setting nobody ships gives a number nobody will see.

Run the command several times on unchanged code. The spread is the noise. Report the median, and the slowest cases too when users feel them. Then run an easier case and a harder case. If the command cannot tell them apart, it measures the wrong thing.

Record the baseline, then leave the command alone. If it has to change, measure the baseline again.

## 3. Find what limits it

Profile or trace the slow case. Write where the time goes, with shares that add up to the total. Work on the largest share. Making a 5% part free saves at most 5%.

## 4. Try the cheapest kind of fix first

1. Do not do the work. Nothing uses the result.
2. Do it once. Reuse the result.
3. Do it less. Fewer items, calls, or bytes.
4. Do it later, or before anyone is waiting.
5. Do several at once.
6. Do the same work faster.

A cache is a second copy of a fact. Before you add one, say what makes it out of date, and put everything the result depends on in its key, such as user, tenant, language, and permissions. A key that leaves one out can show one user another's data.

If the fix moves a boundary, use `blueprint`. If it moves who owns state across modules or services, use `architect`.

## 5. One change, one measurement

For each attempt, log the idea, the mechanism you expect, before, after, guard result, and kept or undone. Compare before and after on the same machine under the same load, and alternate the runs so that drift favors neither. When you compare two options, tune both as production would.

Keep a change only when the gain is larger than the noise and the guard is green. Otherwise undo all of it. After each kept change, profile again, because the limit has moved.

After three rejected attempts in a row, return to step 3. Your picture of the limit is probably wrong.

Stop when the target is met, or when the largest remaining share cannot be reduced for a reason you can show. Do not lower the target to finish.

**Reply:** baseline, final number, change, and noise. Then the case measured, each kept change with its gain, what you tried and undid, the guard results, and what limits it now.
