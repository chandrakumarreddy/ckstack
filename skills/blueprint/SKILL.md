---
name: blueprint
license: MIT
description: Design the types, boundaries, and call sites of a change before writing it, by comparing two different shapes against real use cases. Use for "design this", "what should the API look like", "review this design", or when a change crosses modules and the wrong shape would be costly to undo. For a large or contested design, use architect.
---

# Blueprint

Choose a shape that makes the code after it obvious. Skip this skill when the project already has a pattern that fits. Follow that pattern.

## 1. Learn the ground

Trace every part of the system the change touches, from the user's action to stored data and back. Write down with file references:

- Who owns each piece of state now, and who else writes it.
- The project's existing way to do this kind of thing.
- What outside code or data depends on the current shape. Stored records, public APIs, and message formats are the hard ones to change.

## 2. Write the uses first

List the real cases, including failure, timeout, retry, empty input, and two callers at once. Write the calling code for the most common one and the most awkward one, with real values, before any type exists.

If a call needs a comment to be understood, the shape is wrong.

## 3. Draw two shapes that differ

Sketch two designs that differ in who owns the state or where the boundary sits. Different names for the same structure do not count. Give each one its types, function signatures, and module boundaries, with no bodies.

Include the shape you would choose if the new requirement had been there from the first day. It often removes more than it adds.

## 4. Judge them with questions

| Question | Bad sign |
|---|---|
| Is each fact stored once? | Two fields that can disagree |
| Can a wrong state be written down? | Flags and optional fields where only some combinations are legal |
| Is outside data parsed once, at the edge? | The same check repeated deeper in |
| Can the rules run without a network, clock, or database? | A test needs mocks to check a decision |
| What does each module hide? | Changing the storage or format would touch its callers |
| Is a repeat safe after a crash halfway? | A retry adds a second record or leaves half a change |
| Can two writers collide? | A read, then a write, with nothing guarding the gap |
| Does each option vary on its own? | A copy of a function for each combination, or a row of booleans |
| What would you delete? | A layer with one caller that only passes values along |

Then run each written use case through both designs. Reject a design that needs a special case for a case on the list.

If the choice depends on something you can test, such as speed or library behavior, build the smallest prototype that settles it.

## 5. Plan the path there

- Order the work so that each step leaves the system working and can be checked.
- For stored data or public interfaces, give the migration, how old and new run side by side, and how to go back.
- For internal code, move every caller and delete the old path in the same piece of work.

## 6. Stop at enough

Design for the cases on the list. Leave out extension points, settings, and layers that no listed case uses.

If the user asked only for a design, stop here and wait. If the task is to build it, go on, and return to step 3 if the code starts to need workarounds. One workaround is a detail. Two that look alike mean the shape is wrong.

**Reply:** the chosen shape as call sites and types, the reason it beat the other one, the case it handles worst, and the ordered steps. Mark which decisions are hard to undo.
