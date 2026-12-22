---
title: "The skills plugin is now called ckstack, not teach, and holds general skills as well as the course builder"
author: Chandrakumarreddy
date: 2026-12-22
branch: main
cost: { minutes: 5, tokens: 21995 }
id: l-99165c99
scope: repo
status: active
replaces: l-3704d925
src: agent
touches:
  - ".claude-plugin/marketplace.json"
  - ".claude-plugin/plugin.json"
  - README.md
  - scripts/sync-course-builder.sh
---

## Decided
The user renamed the repo, plugin and marketplace from "teach" to "ckstack" on 2026-12-22, because the collection now holds general engineering skills too. The name follows the pstack pattern with the user's initials. The course builder is still a copy: the working skill in the user's skills folder stays the source.

## Tried and ruled out
- "teach": too narrow once general skills were added.
- "agent-skills": the user found it too generic and wanted a link to their name.
- "chandra-skills": the user disliked it and asked for something like pstack.
- Moving the course builder into the plugin and deleting the original: the user chose to keep the original.

## Watch out
- Edits made to the plugin's copy of the course builder are overwritten by the sync; edit the source and re-run it.
- Installs of the old "teach" plugin must be reinstalled under the new name; command prefixes changed.
- "learn" is a skill name here, not a plugin name; that is intended.

In the code:
- `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `README.md`
- `scripts/sync-course-builder.sh`
- Install: `/plugin marketplace add chandrakumarreddy/ckstack`, then `/plugin install ckstack@ckstack`
