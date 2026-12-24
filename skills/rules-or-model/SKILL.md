---
name: rules-or-model
license: MIT
description: Audit one module for decisions made by the wrong tool, either hand-written rules that a language model would handle better with less code, or model calls that plain code should replace. Use for "is this over-engineered, should an LLM do it", "audit this module for brittle rules", "are we using AI where code would do", or "should this be deterministic". Reports only, unless you ask for changes.
---

# Rules or model

Find where a module uses rules for judgment, or a model for exact work. Do not edit unless the user asks.

**Done means:** every decision in the module is judged, with evidence for each change you suggest. Do not stop in between unless you need a decision from the user, a missing login or access, or an approval that this skill or the project asks for. Finish with one table: change or keep, with the reason.

**Take one module.** Use the one the user named. If they named none, rank the modules by likely gain and audit the top one. Give the others one line each. Learn who calls it, how often, how fast it must be, and what a wrong answer costs.

**Judge each decision, not each file.** Include the code before and after every model call. Rules that repair or overrule a model's answer, and several calls where one would do, are findings too.

**Correct for your bias.** You will lean toward code.

- "Not deterministic", "harder to test", and "might be wrong" are not reasons alone. The rules are wrong too. Compare how often, and what each error costs.
- For every rule you keep over free text, try to write an ordinary input that it gets wrong.
- A model call that does real judgment stays. Replace it only when the complete rule fits in a few lines, or when volume, speed, money, safety, or law needs exact code.
- Do not propose retries, validators, or fallbacks for failures nobody has seen.

Then check the other way. A long table over a fixed, known set is not a brittle rule. Leave it.

**Prove it.** Run the current rules on realistic inputs and show the failures. Do not send private data to a model or spend money on calls without approval. If you did not run the replacement, call its gain expected.

**Reply:** the module and a one-line verdict. Then a table, biggest gain first: the decision with `file:line`, what it should use, the evidence, and what gets deleted. Sketch the top replacement. Then list what is right as it is, with a reason each. If nothing should change, say so.
