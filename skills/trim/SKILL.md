---
name: trim
license: MIT
description: Make code or writing simpler by removing ideas, state, layers, and work it does not need, while behavior stays the same. Use for "simplify this", "clean this up", "this is over-engineered", or after a feature works and before review.
---

# Trim

Reduce what a reader must hold in their head. Fewer lines often follow, but line count is not the goal.

- **Stay in scope.** Trim what the user named, otherwise only the current change.
- **Keep behavior.** That includes errors, side effects and their order, and names that configuration, reflection, or another project may call. Removing a feature is the user's decision.
- **Compare old with new.** Where tests are thin, run both versions on the same inputs in a throwaway script. Do not edit the project's tests unless the user asks.
- **Check before you remove something odd.** Look in history and comments, because it is often a fix for a real bug. If you cannot show that a removal is safe, leave it and say so.
- **Do not just move complexity** to callers, configuration, or another function, or join things that change for different reasons.
- **Report bugs, do not fix them.** The fix is a separate change.

If a rewrite would be far smaller but changes the shape other code relies on, propose it and wait. Making no edits is a valid result.

For writing, cut what the reader would not miss, put the conclusion first, and keep every fact, number, and condition.

**Reply:** what is simpler, how you checked that behavior is the same, bugs you found, and anything left alone because you could not prove it was safe. Keep it short.
