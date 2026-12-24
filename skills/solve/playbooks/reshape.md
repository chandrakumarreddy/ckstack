# Reshape

For changing structure while behavior stays the same: moving, splitting, merging, renaming, or replacing internals. For removing excess inside one area, use `trim`.

## 1. Pin the behavior

List what others can observe: outputs, errors, order, stored data, events, logs that something reads, and timing that callers rely on.

Find the tests that would fail if each one changed. Where there is none, record what the code does now, including behavior that looks wrong. Types and lint do not pin behavior.

Prove the pin works. Break the code on purpose, see the pin fail, then restore the code.

If you cannot pin a behavior, leave that part alone or tell the user the risk before you move it.

## 2. Name the target

Write the modules, types, and callers as they would look if built today. Say what a reader will no longer need to know. If you cannot name anything, stop. The change is not worth making.

Use `blueprint` when the target changes a boundary, and `architect` when it moves state between modules or services.

## 3. Find everyone who depends on it

Search for the name, then for what a symbol search misses: strings, configuration, reflection, generated code, templates, documents, scripts, stored values, and other repositories.

## 4. Move in small steps

1. Delete dead code first, so that you do not move it.
2. Make one kind of move at a time. Run the pin after each.
3. Move every caller, then delete the old path in the same piece of work. Keep both only when callers outside your control need time, and write down when the old one goes.
4. Do not mix moving and editing in one step. A reviewer cannot see an edit inside a move.

If the pin fails, undo the step. Do not change the pin to match the new code.

**Found a bug?** Keep its behavior, tell the user, and fix it as a separate change. If it is losing or exposing data, stop and say so now.

## 5. Prove nothing changed

Where the tests from step 1 do not cover the behavior, or the change is hard to undo, run the old and new versions on the same real inputs and compare the outputs. Explain every difference. When that is not possible, run the main paths by hand and say which paths you did not run.

Search again for the old names. Then read the diff. If it did not remove what step 2 promised, say so and recommend whether to undo it. Let the user decide.

**Reply:** what a reader no longer needs to know, the pin and proof that it can fail, the old and new comparison, bugs found but not fixed, and anything not proven.
