---
name: blog-pr
license: MIT
description: Write a detailed engineering blog post about a pull request, with original SVG illustrations and publish-ready frontmatter. Use for "blog this PR", "write a post about this pull request", or a PR number or URL with a request for a blog post. Use write-article instead when the user wants to write the prose themselves.
argument-hint: "[PR number or URL, defaults to the PR for the current branch]"
allowed-tools: Bash(gh pr view:*), Bash(gh pr diff:*), Bash(git log:*), Bash(git diff:*), Bash(git branch:*), Bash(date:*), Bash(mkdir:*), Write
model: sonnet
---

# Blog a pull request

**Done means:** the post and its illustrations are saved, every claim, name, and number in the post matches the pull request, and each illustration has been checked. Do not stop in between unless you need a decision from the user, a missing login or access, or an approval that this skill or the project asks for. Finish with one PASS / FAIL / NOT VERIFIED list.

## Context
Collect this first. `<pr>` is the PR number or URL the user gave. Leave it out to use the PR for the current branch.

- PR metadata: `gh pr view <pr> --json number,title,body,author,baseRefName,headRefName,additions,deletions,changedFiles,commits,mergedAt`
- PR diff: `gh pr diff <pr>`
- Branch: `git branch --show-current`
- Today's date: `date +%Y-%m-%d`

If there is no such PR, say so and ask which one to use.

## Where to save
Save to the directory the user names, and create it with `mkdir -p` if needed. If they
name none, use `blog/` when the project has one, and `drafts/` otherwise. Do not stop to
ask. Say which one you used.

Treat that directory as `<dir>` for the rest of this skill. Only posts under `blog/` are
picked up by the feed, and pushing them publishes them. Do not commit or push unless the
user asks. If you saved anywhere else, say that the post will not appear in the feed.

## Slug (clean, URL-facing)
Derive a short, descriptive, kebab-case `<slug>` from the post topic — NOT the
PR number, and not the raw PR title verbatim. Aim for 2–5 words that read well
as a URL: `rag-chunking-llm`, `parallel-news-monitoring`, `pii-masking`. Lower
case, hyphen-separated, no dates, no `pr-` prefix. The PR number is preserved in
frontmatter (`prNumber`) for traceability, so it stays out of the URL.

Keep slugs unique within `<dir>` — if a file with that slug already exists,
append a minimal disambiguator (e.g. `-v2`) rather than overwriting.

## Keywords & SEO metadata (generate before emitting frontmatter)
A publish-ready post needs discoverable metadata, not just a title. Derive the
following from the PR title, body, and diff — using the *real* technologies and
concepts in the change, never generic filler:

- **`keywords`** — 5–8 specific, lower-case terms a reader would actually
  search for. Pull from the concrete subject matter of the diff: languages,
  frameworks, services, databases, and the core technique
  (e.g. `postgresql`, `trigram index`, `rag chunking`, `exponential backoff`,
  `multi-tenant`). Avoid vague tags like `software`, `coding`, `tech`. These
  populate `<meta name="keywords">` and inform the post's `og`/`twitter` tags.
- **`description`** — one sentence, **150–160 characters**, that reads as a
  standalone summary. This is the single most important SEO/social string: it
  is the `<meta name="description">`, the OG/Twitter card text, and the feed
  excerpt. Front-load the value; don't start with "This post…".
- **`image`** — the social card: `/assets/<slug>/hero.png`. See *Illustrations*
  for the rasterization contract; the frontmatter value is the one place that
  must name `.png` directly rather than relying on the build's rewrite.
- **`author`** — the PR author from metadata above, or the site owner if that's
  the convention. Used for the byline and `article:author`.

> NOTE: These fields only take effect if `post.njk` (or the base layout) emits
> the matching `<meta>` / `og:` / `twitter:` tags and a `<meta name="keywords">`.
> If the layout doesn't read them yet, add that wiring — otherwise the
> frontmatter is populated but inert.

## Category (pick exactly one before emitting frontmatter)
The blog's front-end filters posts by category, so the category comes from a
small, fixed vocabulary — otherwise every post lands in its own singleton
"category" and the filter degrades into noise. Choose the **single** best-fit
category for the PR's *primary* subject. A PR often touches several areas; pick
the one bucket a reader browsing the blog would file it under, and let
`keywords` carry the secondary topics.

Controlled set — keep this in **lockstep with the front-end's filter options**.
If you add a category here, add the matching filter control, and vice versa:

- **Backend** — APIs, services, business logic, background jobs (Node/
  TypeScript, Python).
- **Frontend** — UI, components, layout, design, client-side behavior.
- **Database** — schema, queries, indexes, migrations, query performance
  (PostgreSQL/Knex).
- **Infrastructure** — AWS, deploys, CI/CD, networking, the build/CDN pipeline.
- **AI/ML** — LLM orchestration, RAG, agents/MCP, search & retrieval, prompting.
- **Architecture** — system design and cross-cutting decisions spanning layers.
- **Tooling** — developer experience, automation, scripts, internal tools.

If nothing fits cleanly, pick the closest single match rather than inventing a
new one — only extend the set deliberately (and update the front-end to match).

> NOTE: `category` only does anything if (a) the front-end's filter reads this
> field and offers a matching option, and (b) `post.njk`/the base layout renders
> it (e.g. a category pill on the post + index cards). Two valid wirings exist —
> pick one and keep the skill and front-end aligned:
>   1. **Dedicated field (default below):** a single `category:` key, read by the
>      front-end's post metadata.
>   2. **Tags-based (Eleventy-idiomatic):** if your filter derives categories
>      from the `tags` array instead, emit it there — `tags: [posts, backend]` —
>      and drop the standalone `category:` key. The post still lands in the
>      `posts` collection, so the feed is unaffected.

## Frontmatter (emit first, before any prose)
Every post begins with this YAML frontmatter block. The publishing
pipeline's RSS/Atom feed depends on `title`, `date`, and `tags: posts`; a post
missing any of these will not appear in the feed and won't syndicate. The SEO
fields (`description`, `keywords`, `image`, `author`) are required for the post
to render correct meta and social-card tags. The `category` field is required
too — it's what the front-end's category filter keys off.

```yaml
---
layout: post.njk
title: "<engaging, specific title — see structure item 1>"
description: "<one-sentence summary, 150–160 chars; meta description + feed + social card>"
date: <PR mergedAt date if present, else today's date, as YYYY-MM-DD>
prNumber: <PR number>            # traceability only; not part of the URL
author: "<PR author or site owner>"
category: "<exactly one of the controlled categories above>"  # drives front-end filtering
keywords: [<kw1>, <kw2>, <kw3>, <kw4>, <kw5>]   # 5–8 specific terms
image: "/assets/<slug>/hero.png"  # OG/Twitter card
tags: posts
---
```

> If you adopt the tags-based category wiring (NOTE above), drop the
> `category:` line and write `tags: [posts, <category>]` instead — keeping
> `posts` first so the feed still globs it.

The `post.njk` layout renders `title` as the page's `<h1>`, so don't repeat the
title as a top-level heading in the body — start the body with the
hero illustration, then the opening prose.

## Task
Write a detailed technical blog post about this pull request, aimed at
other engineers. Use the PR title, description, commits, and diff above as
source material. The post should explain the work, not just narrate the diff.

Structure:
1. **Title** — engaging, specific (not just the PR title). Goes in the
   frontmatter `title`, not as a body heading.
2. **The problem / motivation** — what was broken, missing, or slow, and
   why it mattered. Set the stakes before the solution.
3. **The approach** — the design decisions and trade-offs. Mention
   alternatives that were considered or rejected, if inferable.
4. **Implementation highlights** — walk through the most interesting parts
   with short, illustrative code snippets pulled from the diff (don't paste
   the whole diff). Explain the *why* behind non-obvious choices.
5. **Results / impact** — what changed for users or the system. Reference
   line counts, files touched, or perf implications where relevant.
6. **What's next** — follow-ups, known limitations, or future work.

## Illustrations
Generate **at least 2 original SVG illustrations** for the post (no external
image services — author the SVG markup directly):

1. **Hero / thumbnail** (required) — a 1200×630 (OG-card ratio) conceptual
   banner that captures the theme of the PR. Include the post title or a
   short evocative phrase as text. This goes at the very top of the body
   (immediately after the frontmatter, before the opening prose). Keep critical
   text well inside the safe area (avoid the outer ~5%) so social crops don't
   clip it.

   **The rasterization contract:** author SVG only — the build rasterizes every
   `hero.svg` → `hero.png` and rewrites `.svg`→`.png` and `assets/`→`/assets/`
   in the body. OG/Twitter crawlers can't render SVG, which is why the hero must
   rasterize cleanly and why `image:` names the `.png`.
2. **At least one technical diagram** (required) — pick whatever genuinely
   clarifies *this* PR from: architecture/component diagram, data/flow
   sequence, before→after comparison, state machine, or a perf/metrics chart
   (use real numbers from the diff when available). Add more if the post has
   several distinct ideas worth visualizing.

Illustration style:
- Cohesive palette: pick 2–3 accent colors + a neutral, and reuse them across
  all SVGs so the set looks like one family.
- Set `viewBox`, use a system font stack (`-apple-system, Segoe UI, Roboto,
  sans-serif`) — never web-font URLs. Keep everything self-contained in the
  file (inline styles, no external refs).
- Consistent stroke widths, generous padding, readable labels (≥14px).
  Favor clean geometric shapes, subtle gradients, and clear hierarchy over
  clutter. It should look like a thoughtful engineering diagram, not clip art.
- Diagrams must be accurate to the actual code — label real file names,
  functions, services, and tables from the diff, not placeholders.

## Style
- Conversational but technically precise. Write like a senior engineer
  explaining their work to peers, not marketing copy.
- Use concrete details from the diff — file names, function names, real
  numbers — rather than vague generalities.
- Code blocks should be minimal and load-bearing: show the key change, not
  boilerplate.
- Target 600–1200 words depending on PR size.

## Output
1. Create the asset dir: `<dir>/assets/<slug>/`.
2. Write each SVG there, e.g. `hero.svg`, `architecture.svg`, etc. Don't generate
   PNGs — the build does that (see the rasterization contract above).
3. Write the post to `<dir>/<slug>.md` (create `<dir>` if needed). Begin the
   file with the required frontmatter block above.
4. Embed illustrations inline with relative markdown image refs, using the SVG
   path as authored — hero at the top of the body, each diagram next to the
   section it supports:
   `![descriptive alt text](assets/<slug>/hero.svg)`
   Write genuine, descriptive `alt` text for every image (what the diagram
   shows, not "hero image") — it's both an accessibility and SEO requirement.
5. Treat this as a first draft. Check every claim, name, number, and snippet against
   the diff. If you can start a subagent, have a fresh one read the post and the
   diagrams as a demanding engineer would. Fix what it gets right, once.
6. Render each SVG and look at it for cut or overlapping text. If you cannot, say
   that its look is not verified and ask the user to look.
7. Print the post path and the list of generated SVG paths when done. Also print
   the chosen `category` so it's easy to confirm it matches a front-end filter
   option. If saved outside `blog/`, remind the user it won't appear in the feed
   until moved.
