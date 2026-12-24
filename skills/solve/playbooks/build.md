# Build

For adding a feature or changing what the code does on purpose. For a bug, use `fix`. For a screen, follow this for what it does and `interface.md` for how it looks and feels.

## 1. Say what it will do

Write the behaviors as examples: given this, when that happens, then this result. Include the edge and failure cases that matter, such as empty input, a repeated request, no permission, or a service that is down. Each one becomes a test.

Read the nearest feature that already works and its tests. Reuse its structure, helpers, and test style. Look for something in the project that already does part of the job before you write or install anything.

Run the tests around the change before you edit anything, and note what already fails.

Agree where the tests will stand: the public entry point a caller really uses, such as a function, command, request, or screen. If the change needs a new boundary, type, or API, use `blueprint` first.

## 2. Get one thin path working

Pick the smallest behavior that goes all the way through, from the real entry to the real result. Build it before you widen anything. Do not finish one layer and then the next, because nothing can be checked until the end.

## 3. Repeat for each behavior

1. **Write one test** for the next behavior. Take the expected value from the requirement, a worked example, or a known source. Never copy it from the code's own output or repeat the code's calculation.
2. **Watch it fail** for the reason you expect. A typing error or a missing import is not that reason. If it passes at once, the behavior exists or the test checks nothing. Find out which.
3. **Write the least code that passes it.** Add no option, layer, or case that no test or requirement needs.
4. **Run it, the tests around it, and the type check or build.** Fix the code, not the test. Change a test only when the requirement it states has changed, and say so.
5. **Tidy** the code while the tests are green. If you changed anything, run those tests again. Change behavior or structure, never both in one step.

Do not write all the tests first. Each one should use what the last one taught you. Commit at each green step if you are committing.

If you wrote code before its test, turn off only the lines you wrote, watch the test fail, then turn them back on. Do not use a command that discards changes, because it can take the user's work with it.

## 4. Keep the tests honest

- Test what a caller can see. A test that breaks when only the inside changes is a bad test.
- Use the real parts where they are fast and safe. Replace only what is slow, costly, random, or outside your control, such as another company's service, and keep the replacement true to the real answers.
- Give each test its own data. It must pass alone, in any order, and at any time of day.
- One behavior in each test, with a name that states it.
- Wait for a condition, not for a number of seconds.

Not worth a test: a change of text or styling, plain configuration, generated code, and an experiment you will throw away. Check those by looking, and say that you did.

## 5. Finish the feature

- Run the whole path as a user would, outside the tests.
- Run the full set of tests, types, lint, and the build once, or leave the full suite to CI where the project does. If something you did not note at the start fails, check whether it also fails without your change.
- If old data, old clients, or saved settings exist, check that they still work.
- If the work is only partly ready, keep it out of users' reach: behind a switch that is off by default, or not connected to any entry point yet. Make sure the system works without it.
- Remove debug output, unused code, and anything no behavior needed.

**Reply:** what the user can do now, each behavior with its test, what was checked by hand, and what is left out.
