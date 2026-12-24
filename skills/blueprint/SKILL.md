---
name: blueprint
license: MIT
description: Design the types, boundaries, and call sites of a change before writing it, by comparing two different shapes against real use cases. Use for "design this", "what should the API look like", "review this design", or when a change crosses modules and the wrong shape would be costly to undo. For a large or contested design, use architect.
---

# Blueprint

Choose a shape that makes the code after it obvious. Skip this skill when the project already has a pattern that fits. Follow that pattern.

**Done means:** two different shapes have been run through every listed case, and one is chosen for a stated reason. For a review, the existing design has been judged on those cases. Do not stop in between unless you need a decision from the user, a missing login or access, or an approval that this skill or the project asks for. Finish with one pass/fail list of the cases, then the decisions for the user.

**Reviewing an existing design?** Do step 1, list the cases from step 2, check the design's claims against the code, and judge it with step 4. Draw another shape only if a repair cannot save this one.

## 1. Learn the ground

Trace every part of the system the change touches, from the user's action to stored data and back. Write down with file references:

- What callers can do afterwards that they cannot do now, and the limits: what must not change, deadlines, speed, and what the user ruled out.
- The main ways the data is read and written, and how much of it there is and how fast it grows. Measure the sizes or mark them as guesses.
- Who owns each piece of state now, and who else writes it.
- The project's existing way to do this kind of thing.
- What outside code or data depends on the current shape. Stored records, public APIs, and message formats are the hard ones to change. Include behavior nobody documented, such as order and error text.

## 2. Write the uses first

List the real cases, including failure, timeout, retry, empty input, and two callers at once. Write the calling code for the most common one and the most awkward one, with real values, before any type exists.

If a call needs a comment to be understood, the shape is probably wrong.

## 3. Draw two shapes that differ

Sketch two designs that differ in who owns the state or where the boundary sits. Different names for the same structure do not count. Give each one its types, function signatures, and module boundaries, with no bodies. When a schema already defines a shape, derive the type from it. Rewrite the two calls from step 2 for each design. State who may read or change each piece of data and where that is checked. State what a caller gets for each failure, in one consistent form, including when a timeout leaves the result unknown. State any call order, rule, or setting a caller must know.

Include the shape you would choose if the new requirement had been there from the first day. It often removes more than it adds.

## 4. Judge them with questions

| Question | Bad sign |
|---|---|
| Is each fact stored once, and written by one owner? | Two fields that can disagree, or two modules that write the same one |
| Can a wrong state be written down? | Flags and optional fields where only some combinations are legal, or two ids of the same type that can be swapped |
| Is outside data parsed once, at the edge? | The same check repeated deeper in |
| Can the rules run without a network, clock, or database? | A test needs mocks to check a decision, or must reach past the public interface |
| What does each module hide? | Changing the storage or format would touch its callers, or a request or framework type appears in the rules |
| Is a repeat safe after a crash halfway? | A retry adds a second record or leaves half a change, or the key that detects repeats changes on each attempt |
| Can two writers collide? | A read, then a write, with nothing guarding the gap |
| Who may do this or see this, and where is it checked? | Each caller must remember to check, or an outside identifier is trusted |
| Does a caller know what failed and what to do next? | Calls report errors in different ways, or a timeout looks like a failure |
| Does it hold at the real size? | An unbounded list, a query in a loop, or a guessed size not marked as one |
| Can one choice change without touching the others? | A copy of a function for each combination, or a row of booleans |
| What would you delete? | A layer with one caller that only passes values along, or an interface with one implementation and no test stand-in |

Then run every use case on the list through both designs. Reject a design that needs a special case for a case on the list. If both fail, return to step 3 with what you learned. If both pass, take the one whose callers need to know less.

If the choice depends on something you can test, such as speed or library behavior, build the smallest prototype that settles it. For other outside facts, read the documentation for the version in use, not your memory.

## 5. Plan the path there

- Order the work so that each step leaves the system working and can be checked.
- For stored data, public interfaces, or services that deploy separately, give the migration, how old and new run side by side, and how to go back. Remove the old form in a separate, later step, once usage shows that nothing depends on it.
- For internal code that deploys together, move every caller and delete the old path in the same piece of work.

## 6. Stop at enough

Design for the cases on the list. Leave out extension points, settings, and layers that no listed case uses.

If the user asked only for a design, stop here and wait. If the task is to build it, ask first only when a decision is hard to undo and the request did not already settle it. Before you stop or build, record each hard-to-undo decision and its reason. For a design-only request, put it in your reply and offer to save it. When you build, put it where the project keeps design notes, or in a comment or commit message beside the code.

While you build, return to step 3 if the code starts to need workarounds. One workaround is a detail. Two that look alike mean the shape is wrong.

**Reply:** the chosen shape as call sites and types, the reason it beat the other one, the case it handles worst, and the ordered steps. Say who has access to what, and mark which decisions are hard to undo. For a review, give a verdict, then each problem with the case that shows it and the smallest repair.
