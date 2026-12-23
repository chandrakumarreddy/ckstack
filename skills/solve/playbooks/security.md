# Security

For a security pass over a change or an area. Use `redteam`'s proof levels, ranking, verdict, and report, with the additions below. Review only, unless the user also asked for repairs.

Test only on a local or test copy that the user controls, with made-up data. Never attack a live system, use a real person's data, or try a credential you find.

## 1. Draw the map

- **What is worth taking or breaking:** money, personal data, credentials, admin powers, the service staying up.
- **Who could try:** a stranger, a signed-in user, another customer, a member of staff, a supplier, text read by an AI model. For each, write what access they already have, such as an account, a role, a shared link, or a place on the network.
- **Every way in:** requests, forms, files, web addresses, headers, messages from other services, scheduled jobs, command arguments, packages, and build scripts.
- **Where trust changes:** the points where data or a caller passes from less trusted to more trusted.

For a change, read the diff and then the code around it: who calls it, what it calls, and which guards it removed or went around. Look at the history of a removed check before you accept that it was not needed.

State what you covered and what you did not.

## 2. Follow the data

For each way in, follow the value to where it is used. Record each place where it is checked. Read the code of the check. Do not trust its name, a comment, or a claim that the value is already validated, internal, or safe.

| Question | Look for |
|---|---|
| Who are you? | Missing sign-in, tokens that never expire or are not verified, weak password storage, no limit on attempts |
| May you do this, to this item? | A changed identifier that opens another user's or customer's record, a check only in the interface, a field the caller should not set |
| Can input become a command? | Database queries, shell commands, file paths, templates, page content, unsafe loading of objects |
| Can we be sent somewhere? | Server requests to an address the caller can influence, above all internal addresses and cloud metadata, whether given directly or reached through a redirect. Links that send a user to any site |
| Can someone else's page act for the user? | Requests that change state without proof of origin, loose cross-site rules and cookies |
| What leaks? | Secrets in code, history, logs, errors, or the browser. More fields in a reply than needed. Data unencrypted on the way or at rest |
| Can it be repeated, raced, or flooded? | Reused links, double spending, no limit on size, rate, or cost |
| Whom do we trust? | Packages with known holes that this code reaches, a new package nobody examined, install scripts, unsigned messages from other services, build jobs that run outside code with secrets |
| What can an AI model be told to do? | Outside text in a prompt, model output used as a command or shown as page content, tools with more power than the task needs, a limit that exists only in the prompt and not in code |
| What happens on failure? | An error that lets the caller through, default passwords, debug mode, settings that are open unless someone closes them |

Run the project's scanners and dependency check if it has them. A result is a lead, not a finding. A clean result is not proof.

If you find a real secret, do not print it. Say where it is and that it must be replaced, because removing it from the code leaves it in the history.

## 3. Prove it or drop it

For each suspect, write the attack: who the attacker is, what they send, each step it passes, and what they gain. Then try to disprove it. Look for a check earlier in the path, a framework that already escapes the value, or a condition an attacker cannot meet.

Reproduce it with the smallest harmless test. If you cannot run it, trace it line by line and label it as traced. If you can do neither, list it as untested and not as a finding. A serious one makes the verdict "cannot tell", unless a proven finding already makes it "fix first".

When you rank, count what the attacker gains and how easy it is to do. Do not report general advice as a hole.

When you confirm one, search the project for the same pattern.

## 4. Repair, if asked

- Fix it where the trust changes, so that every caller is covered. Do not fix it only in the interface or on the one path you tried.
- Prefer the framework's safe way over your own filter. Accept only input known to be good. A filter that blocks known bad input will miss some. Never write your own cryptography.
- Deny by default. Give each part the least access that works.
- Leave a test that runs the attack and fails without the repair, and one that shows normal use still works.
- Try the attack again, and one variation of it.

Ask the user before you replace credentials, sign users out, or change live settings. Do not describe an unfixed hole in a public place. Tell the user privately and let them decide.

**Reply:** the verdict, then the findings by rank, each with its attack, proof level, place, and repair. Then each safety fact with its label, what is untested, what was covered, and what was not. If you found nothing, say so without calling it secure.
