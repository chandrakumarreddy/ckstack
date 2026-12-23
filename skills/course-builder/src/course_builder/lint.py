"""Content-quality linting for courses.

Schema validation guarantees a course is *structurally* correct. Linting checks
whether lessons have enough *substance* to be worth a learner's time. The word
floor (counted on prose only, excluding fenced code) is a hard minimum; the rest
are depth warnings that point at what a strong lesson should contain.

Used by ``course-builder validate``: warnings always print; under ``--strict`` a
lesson below the hard floor fails the command.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any, Optional

from . import widgets
from .execcheck import LIVE_LANGS, check_course
from .models import Course

# A hard minimum of *prose* words (code blocks excluded). A three-sentence lesson
# fails this; a real lesson clears it comfortably. The target is higher.
MIN_PROSE_WORDS = 300
THIN_PROSE_WORDS = 500
# For programming/technical lessons (any lesson that contains code at all), show the
# concept in code rather than only describing it. A strong code lesson has several
# runnable snippets: a worked example, a second/contrasting or broken-then-fixed pair,
# and usually a small snippet in the exercise or pitfalls. We only nudge lessons that
# already contain code, so prose-only subjects are never penalised.
TARGET_CODE_EXAMPLES = 3

PITFALL_HINTS = ("watch out", "pitfall", "common mistake", "gotcha", "avoid", "be careful", "caution")
CHECK_HINTS = ("check yourself", "try it", "try this", "your turn", "exercise")
# A worked example need not be code — for non-code subjects it's a scenario, script, or
# walked-through case. Recognise those too, so the check doesn't false-positive on prose lessons.
EXAMPLE_HINTS = ("example", "for instance", "scenario", "script", "dialogue", "walk through",
                 "walk you through", "step through", "suppose", "here's how", "here is how",
                 "consider this", "sample")

_FENCE = re.compile(r"```.*?```", re.DOTALL)
_FIGURE = re.compile(r"<figure\b.*?</figure>", re.DOTALL | re.IGNORECASE)
# Capture each fenced block's info string (the language after the opening ```), so we can
# count real code examples while ignoring ```diagram and ```check authoring blocks.
_FENCE_INFO = re.compile(r"```([^\n`]*)\n.*?```", re.DOTALL)
_WORD = re.compile(r"\b\w+\b")
_UNSPACED = re.compile("[\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]")
UNSPACED_CHARS_PER_WORD = 2
WARNING_CALLOUT = "[!warning]"
QUESTION_MARKS = ("?", "？", "؟")
_WIDGET_FENCES = widgets.fences()
_NON_CODE_FENCES = _WIDGET_FENCES | {"output"}
_INTERACTIVE_FENCES = widgets.interactive_fences() | {"output"}
_FENCE_BLOCK = re.compile(r"```([^\n`]*)\n(.*?)```", re.DOTALL)
TARGET_INTERACTIVE = 2
_PRACTICE_TYPES = {"challenge", "project"}
_CITING_TYPES = {"lesson", "case-study"}
_QUESTION_FENCES = widgets.question_fences()
FIRST_CHECK_WORDS = 200
OPENING_CHECK_WORDS = 100
PREDICT_GAP_WORDS = 60
_NARRATION = re.compile(r"\bthe (?:lecture|source)(?:['’]s)?\b(?!\s+(?:code|files?|of)\b)", re.IGNORECASE)


def _blocks(md: str) -> list[tuple[str, str]]:
    return [(info.strip().lower(), body) for info, body in _FENCE_BLOCK.findall(md)]


def _interactive_count(blocks: list[tuple[str, str]]) -> int:
    n = sum(1 for kind, _ in blocks if kind in _INTERACTIVE_FENCES)
    for i, (kind, _) in enumerate(blocks):
        if kind in LIVE_LANGS and not (i + 1 < len(blocks) and blocks[i + 1][0] == "output"):
            n += 1
    return n


def _code_example_count(md: str) -> int:
    """Number of fenced code blocks that are real code examples (not diagram/check)."""
    return sum(1 for info in _FENCE_INFO.findall(md)
               if info.strip().lower() not in _NON_CODE_FENCES)


@dataclass
class LintIssue:
    lesson_id: str
    lesson_title: str
    severity: str  # "error" (hard floor) | "warn" (depth guidance)
    message: str


def _prose(md: str) -> str:
    return _FIGURE.sub(" ", _FENCE.sub(" ", md))


def _prose_words(md: str) -> int:
    """Word count with fenced code blocks and figures removed."""
    prose = _prose(md)
    unspaced = len(_UNSPACED.findall(prose))
    return len(_WORD.findall(_UNSPACED.sub(" ", prose))) + -(-unspaced // UNSPACED_CHARS_PER_WORD)


def _words_before_first_question(md: str) -> Optional[int]:
    for match in _FENCE_BLOCK.finditer(md):
        if match.group(1).strip().lower() in _QUESTION_FENCES:
            return _prose_words(md[:match.start()])
    return None


def _has_predict(md: str) -> bool:
    found = list(_FENCE_BLOCK.finditer(md))
    for ask, code in zip(found, found[1:]):
        asked, lang = ask.group(1).strip().lower(), code.group(1).strip().lower()
        if (asked in _QUESTION_FENCES and lang and lang not in _NON_CODE_FENCES
                and _prose_words(md[ask.end():code.start()]) <= PREDICT_GAP_WORDS):
            return True
    return False


def audit_prerequisites(manifest: dict[str, Any]) -> list[LintIssue]:
    lessons = [l for m in manifest.get("modules", []) for l in m.get("lessons", [])]
    if not any(l.get("teaches") or l.get("needs") for l in lessons):
        return [LintIssue("outline", manifest.get("title", ""), "warn",
            "no lesson declares `teaches` or `needs`, so the prerequisite audit did not run; list the "
            "terms each lesson introduces and the ones it relies on.")]
    stated = " ".join(manifest.get("prerequisites", [])).lower()
    taught: set[str] = set()
    issues: list[LintIssue] = []
    for lesson in lessons:
        for term in lesson.get("needs", []):
            if term.lower() not in taught and term.lower() not in stated:
                issues.append(LintIssue(lesson["id"], lesson.get("title", lesson["id"]), "error",
                    f"needs '{term}', which no earlier lesson teaches and `prerequisites` does not name; "
                    "teach it first or state it as a prerequisite."))
        taught.update(term.lower() for term in lesson.get("teaches", []))
    return issues


def lint_course(course: Course) -> list[LintIssue]:
    """Return content-quality issues for every lesson in the course."""
    issues: list[LintIssue] = audit_prerequisites(course.manifest)
    first_id = next((l["id"] for m in course.modules for l in m.get("lessons", [])), None)
    english = course.manifest.get("language", "en").lower().split("-")[0] == "en"
    declared = {s["id"] for s in course.manifest.get("sources", [])}
    if not declared and course.source_dir and (course.source_dir / "sources" / "index.json").exists():
        issues.append(LintIssue("sources", course.title, "error",
            "sources/index.json exists but course.json declares no `sources`; copy each ingested "
            "source's id, title, kind (and url for web origins) into it."))
    ran = check_course([(l["id"], _blocks(course.bodies.get(l["id"], "")))
                        for m in course.modules for l in m.get("lessons", [])])
    if ran is None:
        issues.append(LintIssue("code", course.title, "error",
            "could not run the course's JavaScript (is `node` installed?); challenge tests and "
            "```output blocks were not checked."))
        ran = {}
    for module in course.modules:
        for lesson in module.get("lessons", []):
            lid = lesson["id"]
            title = lesson.get("title", lid)
            body = course.bodies.get(lid, "")
            low = body.lower()
            words = _prose_words(body)
            blocks = _blocks(body)
            kind = lesson.get("type", "lesson")

            for fence, raw in blocks:
                if fence in _WIDGET_FENCES:
                    problem = widgets.problem(fence, raw)
                    if problem:
                        issues.append(LintIssue(lid, title, "error",
                            f"```{fence} block will not render: {problem}."))

            for finding in ran.get(lid, []):
                issues.append(LintIssue(lid, title, finding.severity, finding.message))

            cited = [c["id"] for c in lesson.get("sources", [])]
            for sid in cited:
                if sid not in declared:
                    issues.append(LintIssue(lid, title, "error",
                        f"cites source '{sid}', which course.json does not declare in `sources`."))
            if declared and not cited and kind in _CITING_TYPES:
                issues.append(LintIssue(lid, title, "warn",
                    "cites no source; add `sources` with a `loc`, or mark its claims unverified "
                    "and say so in the summary."))

            for term in lesson.get("teaches", []):
                if term.lower() not in low:
                    issues.append(LintIssue(lid, title, "warn",
                        f"declares that it teaches '{term}', but the text never names it."))

            told = len(_NARRATION.findall(_prose(body))) if english and declared else 0
            if told:
                issues.append(LintIssue(lid, title, "warn",
                    f"narrates its origin {told} time(s) (\"the lecture\", \"the source\"); state the fact "
                    "directly and let `sources` carry the citation."))

            if kind in _PRACTICE_TYPES:
                if kind == "challenge" and not any(f == "challenge" for f, _ in blocks):
                    issues.append(LintIssue(lid, title, "error",
                        "a challenge lesson needs a ```challenge block (prompt, starter, hints, solution)."))
                continue

            interactive = _interactive_count(blocks)
            if kind in ("lesson", "case-study") and "<figure" not in body and "```diagram" not in body:
                issues.append(LintIssue(lid, title, "warn",
                                        "no diagram; every lesson needs at least one (see references/diagrams/README.md)"))
            if interactive < TARGET_INTERACTIVE:
                issues.append(LintIssue(lid, title, "warn",
                    f"only {interactive} interactive widget(s); aim for {TARGET_INTERACTIVE}+ per lesson "
                    f"(```quiz, ```fill, ```check, ```challenge, or a code block with an ```output)."))

            limit = OPENING_CHECK_WORDS if lid == first_id else FIRST_CHECK_WORDS
            before = _words_before_first_question(body)
            if before is None or before > limit:
                lead = "no question widget" if before is None else f"~{before} words before the first question"
                issues.append(LintIssue(lid, title, "warn",
                    f"{lead}; ask one (```quiz, ```fill or ```check) within the first {limit} words"
                    + (", since this lesson opens the course." if lid == first_id else ".")))

            if words < MIN_PROSE_WORDS:
                issues.append(LintIssue(lid, title, "error",
                    f"only ~{words} words of prose (hard minimum {MIN_PROSE_WORDS}); expand the "
                    f"mental model, worked examples, and pitfalls."))
            elif words < THIN_PROSE_WORDS:
                issues.append(LintIssue(lid, title, "warn",
                    f"~{words} words of prose; aim for 1,300 to 2,300 for real depth."))

            if english and not any(h in low for h in PITFALL_HINTS):
                issues.append(LintIssue(lid, title, "warn",
                    "no pitfalls/gotchas section found (add a 'Watch out:' note)."))
            if not english and WARNING_CALLOUT not in low:
                issues.append(LintIssue(lid, title, "warn",
                    "no pitfalls section found (add a `> [!WARNING]` callout)."))

            has_example = ("```" in body) or ("\n>" in body) or any(h in low for h in EXAMPLE_HINTS)
            if not has_example:
                issues.append(LintIssue(lid, title, "warn",
                    "no worked example found (code, a walked-through scenario, or a sample)."))

            # Code-heavy topics should *show* the concept generously. Nudge any lesson that
            # already has code toward several runnable snippets (worked + contrast/broken-fixed
            # + a snippet in the exercise/pitfalls). Prose-only lessons (0 code) are skipped.
            code_n = _code_example_count(body)
            if 0 < code_n < TARGET_CODE_EXAMPLES:
                issues.append(LintIssue(lid, title, "warn",
                    f"only {code_n} code example(s); for a programming topic show more — aim for "
                    f"{TARGET_CODE_EXAMPLES}+ runnable snippets (worked example, a contrasting or "
                    f"broken-then-fixed pair, and a snippet in the exercise or pitfalls)."))

            if code_n and not _has_predict(body):
                issues.append(LintIssue(lid, title, "warn",
                    "no predict-before-output; put a ```quiz or ```check that asks for a snippet's output "
                    "directly above at least one code block."))

            asks = any(q in low[-240:] for q in QUESTION_MARKS) or (not english and any(f == "check" for f, _ in blocks))
            if not any(h in low for h in CHECK_HINTS) and not asks:
                issues.append(LintIssue(lid, title, "warn",
                    "no check-for-understanding near the end."))

        quiz = module.get("quiz") or {}
        qs = quiz.get("questions", [])
        if len(qs) < 3:
            issues.append(LintIssue(quiz.get("id", module.get("id", "") + "q"),
                module.get("title", module.get("id", "")) + " quiz", "warn",
                f"only {len(qs)} quiz question(s); aim for 3–5 per module."))
        for number, question in enumerate(qs, 1):
            answer, options = question["answerIndex"], question["options"]
            if answer >= len(options):
                issues.append(LintIssue(quiz.get("id", module.get("id", "") + "q"),
                    module.get("title", module.get("id", "")) + " quiz", "error",
                    f"question {number}: `answerIndex` is {answer}, but its {len(options)} options "
                    f"are numbered 0 to {len(options) - 1}."))
    if not course.manifest.get("glossary"):
        issues.append(LintIssue("glossary", course.title, "warn",
            "no `glossary` in course.json; define the course's key terms (term + one-sentence definition)."))
    return issues


def has_blocking_issues(issues: list[LintIssue]) -> bool:
    return any(i.severity == "error" for i in issues)
