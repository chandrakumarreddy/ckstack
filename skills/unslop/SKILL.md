---
name: unslop
license: MIT
description: Cut AI tells from any writing while keeping its meaning. Use for "make this sound human", "this reads like AI", or as the last pass on prose another skill wrote.
disable-model-invocation: true
---

# Unslop

Scan the text for the AI patterns below, then rewrite. Preserve meaning and match the intended tone.

**Done means:** no listed pattern remains where removing it helps, and every fact, number, and condition has survived. Do not stop in between unless the meaning of a passage is unclear. Finish with the edited text, then one list of claims you cut or could not support.

- Do not edit code, commands, identifiers, file paths, links, quotations, or legal text.
- Never invent a source, number, or fact to satisfy a rule.
- If a rule makes a sentence less clear, leave the sentence.
- Keep a banned word when it is the exact technical term, such as "vector index".

Rule numbers are stable, so gaps are normal.

3. No trailing "-ing" phrases that add no fact ("highlighting...", "ensuring...").
5. No vague attributions ("experts believe"). Name the source, or delete the claim too.
7. No AI vocabulary: additionally, comprehensive, crucial, delve, enhance, foster, furthermore, landscape, moreover, nuanced, pivotal, robust, seamless, showcase, tapestry, testament, underscore, vibrant, and the like.
8. Say "is" or "has", not "serves as", "stands as", "boasts", "features".
9. No "not just X, but Y". State the point.
10. Don't force ideas into threes.
11. One name per thing. Repeat it.
12. No "from X to Y" unless X and Y sit on a real scale.
13. No em dashes, en dashes, or hyphens used as dashes, and no parentheses in their place, except to define a term. Use a period or a comma. Write a range as "10 to 20".
14. A colon goes before a list or an example, never mid-sentence as a connector.
15. Don't bold every proper noun or acronym.
16. No bold label and colon that restates its line ("**Performance:** Performance improved..."). A bold lead-in that ends in a period and adds new detail is fine.
17. Sentence case headings.
18. No decorative emojis.
19. Straight quotes.
20. No chatbot phrases ("I hope this helps!", "Let me know if...").
22. No praise or agreement openers. Respond directly.
23. Cut filler. "In order to" becomes "to". Delete "it is important to note that".
24. Cut empty and stacked hedges. Keep real doubt, conditions, and confidence levels at the same strength.
25. No generic conclusions, announcements of what follows, labels such as "the key insight", or repeated points. State specific plans or facts.
26. No abstract metaphor nouns: substrate, wedge, vector, nexus, primitive, harness, surface, scaffolding, paradigm, ratchet, north star, flywheel. Use the concrete word.
27. Say what it does, not how it feels. Name the mechanism or the number. Cut a sentence that could appear unchanged in another project's docs.
28. One idea per sentence. Split a sentence the reader has to reread. Vary the length.
29. Active voice. Name the actor unless it is unknown or doesn't matter.
30. Cut adverbs or use a stronger verb. Give the number.
31. Use the plain word: "use", not "utilize" or "leverage".
32. No metaphor, aphorism, personified code, or figurative verb where a literal phrase exists.
33. Write whole sentences with their articles and verbs. Spell out arrows and abbreviations.

Then compare the result with the original. Every supported fact, number, condition, and warning must still be there.

**Reply:** the edited text, or the file edited in place, then any claim you cut or could not support.
