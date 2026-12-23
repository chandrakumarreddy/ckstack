---
name: fix
license: MIT
description: Fix a bug at its cause by reproducing it, proving the cause, changing the least code, and checking for the same bug elsewhere. Use for "fix this", a failing test, an error or stack trace, a regression, or flaky behavior. Use interrogate instead when a whole production system underperforms and the cause is unknown, and security for a hole an attacker could use.
---

# Fix

A bug is fixed when a reproduction that failed now passes, and you can explain why it failed.

1. **Reproduce it** before you change code. On a live system only read. If you cannot reproduce it, say so and call the cause a theory.
2. **Fix the place where it first went wrong**, not the line that throws. Do not hide it with a retry, a longer timeout, a caught error, or a case for the reported input only. If a failing test is what is wrong, correct what it expects and say why.
3. **Keep the reproduction as a test**, and see it fail without the fix.
4. **Look for siblings.** Search for the same mistake elsewhere. When you can read the user's real inputs, run the fix over all of them, not only the reported one. Fix what is plainly the same bug and inside the request. Name the rest.
5. **Look for damage.** Check whether the bug already stored or sent wrong data. Report how much and how to repair it. Do not change stored data without approval.

Leave unrelated cleanup out. Leave the user's uncommitted work as it is.

After two failed fixes, stop. Name what both assumed and test that before a third.

**Reply:** the cause, the change, the check before and after, then siblings and damage. A few lines is enough for a small bug.
