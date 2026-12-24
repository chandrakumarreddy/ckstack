# ckstack

[![ci](https://github.com/chandrakumarreddy/ckstack/actions/workflows/ci.yml/badge.svg)](https://github.com/chandrakumarreddy/ckstack/actions/workflows/ci.yml)

Skills for your AI coding assistant.

Start with **solve**. Give it any task and it sets a finish line, picks the skills it needs, and checks the result.

| Skill | What it does |
| --- | --- |
| `solve` | Takes any task from a rough request to a checked result, using the other skills as needed. |
| `brief` | Turns a rough request into a brief an expert could act on. |
| `research` | Answers a question from primary sources, with each important claim checked. |
| `blueprint` | Compares two designs against real use cases before any code is written. |
| `architect` | Has independent designs compete for a large change, picks one with evidence, and keeps the code true to it. |
| `unblock` | Finds where a "can't be done" is really enforced, and a way through if there is one. |
| `fix` | Reproduces a bug, proves its cause, fixes it, and looks for the same bug elsewhere. |
| `self-review` | Reviews your changes for bugs, broken project rules and missing tests before you commit or open a pull request. |
| `peer-review` | Reviews a pull request, drafts the comments and a verdict, and posts them only when you approve. |
| `security` | Finds security holes, proves each one, and repairs them if you ask. |
| `redteam` | Tries to break a change before it ships, and reports only what it can show. |
| `critic` | Sends a blind critic through a whole feature or module for every edge case, fixes what it proves, and checks the fixes with a new critic. Two rounds by default. |
| `prove` | Checks every requirement against the real result: PASS, FAIL or NOT VERIFIED. |
| `land` | Takes finished work to a pull request that is ready to merge: commits, opens it, answers comments and gets the checks passing. |
| `trim` | Makes code or writing simpler without changing what it does. |
| `rules-or-model` | Audits one module for hand-written rules a language model would handle better, and model calls that plain code should replace. |
| `design-rounds` | Makes a page, component, slide or chart look better: three different directions, rounds scored by a blind judge, then the winner on every screen that shares the design. The original can win. |
| `write-article` | Helps you write your own Medium articles and X posts: interviews you, outlines, critiques your draft, checks facts and draws plain figures. |
| `blog-pr` | Writes an engineering blog post about a pull request, with its own illustrations and the details needed to publish it. |
| `never-again` | Turns a repeated mistake into something the project prevents. |
| `debrief` | Gives you a status, a pull request summary or a decision in plain words. |
| `interrogate` | Investigates why a system gives missing, wrong or slow results, then writes a plan to fix it. |
| `parallel-swarm-execution` | Carries out an existing plan with many agents working at once in separate Git worktrees. |
| `parallel-issue-execution` | Finds tickets in Slack and Linear, plans them in one table, then fixes them in up to four parallel sessions and shows their status in one table. |
| `learn` | Explains a project, feature or change in plain words: what it is, how it works and why it was built that way. |
| `course-builder` | Makes a full course on any subject, or from a PDF or web link, in one file that opens in your browser. |

## What a course looks like

These pictures are from the sample course that comes with this repo.

| The course page | A coding exercise |
| --- | --- |
| ![Course page listing its lessons](docs/screenshots/outline.png) | ![Coding exercise with starter code and hints](docs/screenshots/challenge.png) |

| A lesson | Your library of courses |
| --- | --- |
| ![Lesson with code you can run and a question to answer](docs/screenshots/lesson.png) | ![Library showing all your courses](docs/screenshots/library.png) |

## Install

You need an AI coding assistant that supports "skills", such as Claude Code, Cursor or Codex.

**Step 1. Add the skills.** Run this in a terminal. It asks which assistant you use.

```
npx skills add chandrakumarreddy/ckstack
```

If you use Claude Code, you can run these two lines inside it instead:

```
/plugin marketplace add chandrakumarreddy/ckstack
/plugin install ckstack@ckstack
```

Either way you get every skill above, and three small helpers that `learn` relies on.

**Step 2. Install two free tools that course-builder needs.**

- [uv](https://docs.astral.sh/uv/), which runs the course tool. Required.
- [Node.js](https://nodejs.org), which lets the tool test the code in your lessons. Optional.

`design-rounds` also needs uv, and a browser for its screenshots: `uvx playwright install --only-shell chromium`. The other skills need nothing extra.

<details>
<summary>Other ways to install</summary>

Only the course builder:

```
npx skills add chandrakumarreddy/ckstack --skill course-builder
```

Only `learn`, with its helpers:

```
npx skills add chandrakumarreddy/ckstack --skill learn --skill how --skill why --skill unslop
```

By hand: download this repo and copy the folders inside `skills/` into your assistant's skills folder.

In Claude Code the plugin route puts `ckstack:` before each name, such as `/ckstack:solve` and `/ckstack:learn`.

</details>

## Solve a task

```
solve: customers are charged twice when they refresh the checkout page
solve: move our image uploads to the new storage service
solve: the search page takes 6 seconds, get it under 1
solve: split the billing module without changing what it does
solve: pick up where yesterday's session stopped
self-review: the changes on this branch
peer-review: the link to a pull request
security: can one customer see another customer's invoices?
redteam: the plan for the database move
unblock: the docs say this library can't stream responses
```

`solve` has playbooks for six kinds of work: building features, interfaces, making things faster, restructuring code safely, writing skills and prompts, and long jobs that pause and resume.

`solve` goes ahead with work that can be undone. It asks before it deletes data, deploys, messages people or spends money.

## Make a course

Ask your assistant in your own words:

```
course-builder: a course on SQL window functions for backend engineers
course-builder: build a course from ./handbook.pdf and https://example.com/guide
course-builder: un curso de fotografía para principiantes, en español
```

The assistant plans the course, shows you the outline, writes the lessons, checks its own work, and builds the result. When it finishes, open `courses/library.html` in your browser. It works offline.

### What you get

- **Lessons** grouped into modules. Each one explains why the idea matters, walks through examples, and warns about common mistakes.
- **Questions inside the lessons**, so you test yourself as you read.
- **Code you can run** in the page, for JavaScript. Other languages show what the code prints.
- **Coding exercises** with starter code, hints and a solution.
- **A quiz** at the end of every module.
- **At least five projects** to build on your own, from easy to one large final project.
- **A glossary** of the course's key terms, each explained in one sentence.
- **Flashcards** made from the quizzes and the glossary. You can review them in the page, or export them to [Anki](https://apps.ankiweb.net), a free flashcard app, with one button.
- **Extras**: progress tracking, an optional weekly study plan, and a certificate when you finish.

### Courses from your own material

Give it PDFs, web pages or text files. The course is written from them, and each lesson shows which pages it came from. Scanned PDFs that are only pictures of text do not work until you convert them to text.

### Courses in any language

Ask for the course in any language. The lessons, quizzes and exercises are written in it, and right-to-left languages such as Arabic and Hebrew are laid out correctly. The buttons and menus of the viewer stay in English.

### Built-in checks

Before a course is finished, a program checks it. This is what sets this skill apart from asking an assistant to "write a course".

- Every lesson is long enough to teach something.
- Every quiz and exercise is well formed and will show up correctly.
- Every JavaScript exercise's solution passes its own tests.
- Every JavaScript example prints what the lesson says it prints.
- Every lesson that cites a source cites one that exists.

Code in languages other than JavaScript is not run by these checks.

## Understand code with learn

Open a project and ask:

```
learn: how the login flow works
learn: this pull request
```

You get a short, plain answer first, and more depth when you ask. It never changes your code. For "why was it built this way" it reads the project's history, so it works best in a project that uses git.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| `uv: command not found` | Install uv from the link above. |
| The check says a lesson is too thin | Ask the assistant to expand that lesson. The message names it. |
| "challenge solution fails its own test" | The exercise's answer is wrong. Ask the assistant to fix it. The message shows what was expected. |
| "code checks skipped" | Node.js is not installed. |
| A source shows `WARN` | Very little text could be read from it. This is usually a scanned PDF. |

## For developers

<details>
<summary>Commands, file layout and tests</summary>

The course tool is a command line program inside the skill. `$SKILL_DIR` is the installed `course-builder` folder. Run these from your own project folder.

```
uv run --project "$SKILL_DIR" course-builder new <slug>
uv run --project "$SKILL_DIR" course-builder ingest <pdf-or-url>... --course ./courses/<slug>
uv run --project "$SKILL_DIR" course-builder validate ./courses/<slug> --outline
uv run --project "$SKILL_DIR" course-builder validate ./courses/<slug> --lesson <id>
uv run --project "$SKILL_DIR" course-builder validate ./courses/ --strict
uv run --project "$SKILL_DIR" course-builder build ./courses/
uv run --project "$SKILL_DIR" course-builder widgets
```

| Command | What it does |
| --- | --- |
| `new` | Creates an empty starter course. |
| `ingest` | Turns PDFs, web pages and text files into text the course is written from. |
| `validate --outline` | Checks the course plan before any lesson is written. |
| `validate --lesson` | Checks one lesson. |
| `validate --strict` | Checks the whole course. |
| `build` | Produces `library.html`. Safe to run again after any edit. |
| `widgets` | Prints how to write each kind of quiz and exercise block. |

Files a course is made of:

```
courses/
  library.html            every course, in one file you open
  <slug>/
    course.json           the course plan: modules, lessons, quizzes, projects
    <slug>.course.json    the whole course in one file, for sharing
    lessons/m1l1.md       one file per lesson
    sources/              text taken from your PDFs and links
```

A course in another language sets `"language"` in `course.json` to a tag such as `es`, `pt-BR` or `zh-CN`.

Tests:

```
cd skills/course-builder
uv sync
uv run pytest -q
```

One test opens the viewer in headless Chrome or Brave and is skipped when neither is installed. CI runs the other tests, then checks and builds the sample course in `skills/course-builder/courses/go-routines-for-beginners`.

`skills/course-builder` is a copy of the author's working skill. `scripts/sync-course-builder.sh` refreshes it, so changes made directly in the copy are overwritten. Design decisions are logged in `skills/course-builder/DECISIONS.md`.

</details>

## License and credits

MIT. See `LICENSE`.

`learn` and its helpers `how`, `why` and `unslop` are adapted from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, under the MIT License. `architect` builds on ideas from pstack's `architect` and `arena` skills, and the playbooks in `solve` on ideas from its `poteto-mode` skill. `learn` is pstack's `teach` skill, renamed, with its Cursor and Claude Code specific instructions removed. See `NOTICE`.
