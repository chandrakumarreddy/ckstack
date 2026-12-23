"""Tests for content-quality linting."""

from pathlib import Path

from course_builder.lint import lint_course, has_blocking_issues, MIN_PROSE_WORDS
from course_builder.loader import load_course
from course_builder.models import Course


def _course_with_body(sample_course_dir: Path, body: str) -> Course:
    c = load_course(sample_course_dir)
    # replace the first lesson's body
    lid = c.modules[0]["lessons"][0]["id"]
    bodies = dict(c.bodies)
    bodies[lid] = body
    return Course(manifest=c.manifest, bodies=bodies, source_dir=c.source_dir)


def test_thin_lesson_is_a_blocking_error(sample_course_dir: Path):
    c = _course_with_body(sample_course_dir, "## Tiny\n\nThis is far too short to teach anything.")
    issues = lint_course(c)
    assert has_blocking_issues(issues)
    assert any("hard minimum" in i.message and i.severity == "error" for i in issues)


def test_substantial_lesson_clears_the_floor(sample_course_dir: Path):
    body = (
        "## Real lesson\n\n"
        + ("Here is a substantial sentence that carries real information about the topic. " * 60)
        + "\n\nWatch out: a common mistake is to forget this detail.\n\n"
        + "```go\nfmt.Println(\"example\")\n```\n\n"
        + "Check yourself: can you explain why?"
    )
    c = _course_with_body(sample_course_dir, body)
    issues = lint_course(c)
    # no blocking (word) error on that lesson
    lid = c.modules[0]["lessons"][0]["id"]
    assert not any(i.lesson_id == lid and i.severity == "error" for i in issues)


def test_prose_floor_excludes_code(sample_course_dir: Path):
    # A short sentence + a huge code block must still fail (code doesn't count as prose).
    big_code = "```go\n" + ("x := 1\n" * 400) + "```"
    c = _course_with_body(sample_course_dir, "## Code dump\n\nOne short sentence.\n\n" + big_code)
    issues = lint_course(c)
    lid = c.modules[0]["lessons"][0]["id"]
    assert any(i.lesson_id == lid and i.severity == "error" for i in issues)


def test_non_code_worked_example_is_accepted(sample_course_dir: Path):
    # A prose lesson with a blockquote script (no code fence, no literal "example") should NOT
    # trigger the worked-example warning — regression for the eval-found false positive.
    body = (
        "## Negotiating\n\n"
        + ("A dense, informative sentence about the negotiation tactic at hand. " * 50)
        + "\n\n> \"Thank you — could you send that in writing?\"\n\n"
        + "Watch out: never name your number first.\n\nTry it: rehearse your reply out loud."
    )
    c = _course_with_body(sample_course_dir, body)
    issues = lint_course(c)
    lid = c.modules[0]["lessons"][0]["id"]
    assert not any(i.lesson_id == lid and "worked example" in i.message for i in issues)


def test_missing_pitfalls_is_a_warning(sample_course_dir: Path):
    body = "## A concept\n\n" + ("A dense informative sentence on the subject. " * 70)
    c = _course_with_body(sample_course_dir, body)
    issues = lint_course(c)
    lid = c.modules[0]["lessons"][0]["id"]
    assert any(i.lesson_id == lid and i.severity == "warn" and "pitfall" in i.message for i in issues)


_PROSE = "A dense informative sentence on the subject at hand. " * 70
_TAIL = "\n\nWatch out: a common mistake.\n\nCheck yourself: can you explain why?"


def _issues_for_first(sample_course_dir: Path, body: str, lesson_type: str | None = None):
    c = _course_with_body(sample_course_dir, body)
    lid = c.modules[0]["lessons"][0]["id"]
    if lesson_type:
        import copy
        manifest = copy.deepcopy(c.manifest)
        manifest["modules"][0]["lessons"][0]["type"] = lesson_type
        c = Course(manifest=manifest, bodies=c.bodies, source_dir=c.source_dir)
    return [i for i in lint_course(c) if i.lesson_id == lid]


def test_lesson_without_interactive_widget_is_flagged(sample_course_dir: Path):
    issues = _issues_for_first(sample_course_dir, "## Concept\n\n" + _PROSE + _TAIL)
    assert any("interactive" in i.message for i in issues)


def test_interactive_widgets_satisfy_the_interactivity_check(sample_course_dir: Path):
    body = (
        "## Concept\n\n" + _PROSE
        + '\n\n```quiz\n{"q": "Pick", "options": ["a", "b"], "answer": 1, "explain": "because"}\n```\n\n'
        + '```python\nprint(1)\n```\n\n```output\n1\n```\n' + _TAIL
    )
    issues = _issues_for_first(sample_course_dir, body)
    assert not any("interactive" in i.message for i in issues)
    assert not any(i.severity == "error" for i in issues)


def test_malformed_widget_is_a_blocking_error(sample_course_dir: Path):
    body = "## Concept\n\n" + _PROSE + '\n\n```quiz\n{"q": "Pick", "options": ["a", "b"], "answer": 5}\n```\n' + _TAIL
    issues = _issues_for_first(sample_course_dir, body)
    assert any(i.severity == "error" and "quiz" in i.message for i in issues)

    body = "## Concept\n\n" + _PROSE + "\n\n```challenge\n{not json}\n```\n" + _TAIL
    issues = _issues_for_first(sample_course_dir, body)
    assert any(i.severity == "error" and "challenge" in i.message for i in issues)


def test_widget_fences_are_not_counted_as_code_examples(sample_course_dir: Path):
    body = (
        "## Concept\n\n" + _PROSE
        + "\n\n```go\nx := 1\n```\n\n```output\n1\n```\n\n"
        + '```fill\n{"q": "x is ___", "answers": ["1"]}\n```\n' + _TAIL
    )
    issues = _issues_for_first(sample_course_dir, body)
    assert any("only 1 code example" in i.message for i in issues)


def test_challenge_lesson_needs_a_challenge_not_a_word_count(sample_course_dir: Path):
    short = "## Your turn\n\nImplement it."
    issues = _issues_for_first(sample_course_dir, short, lesson_type="challenge")
    assert not any("hard minimum" in i.message for i in issues)
    assert any(i.severity == "error" and "challenge" in i.message for i in issues)

    ok = short + '\n\n```challenge\n{"prompt": "Sum a list", "starter": "", "solution": "sum(xs)", "hints": ["loop"]}\n```\n'
    issues = _issues_for_first(sample_course_dir, ok, lesson_type="challenge")
    assert not any(i.severity == "error" for i in issues)


def _course_with_sources(sample_course_dir: Path, declared, cited, lesson_type=None) -> Course:
    import copy
    c = load_course(sample_course_dir)
    manifest = copy.deepcopy(c.manifest)
    if declared is not None:
        manifest["sources"] = declared
    lesson = manifest["modules"][0]["lessons"][0]
    if cited is not None:
        lesson["sources"] = cited
    if lesson_type:
        lesson["type"] = lesson_type
    return Course(manifest=manifest, bodies=c.bodies, source_dir=c.source_dir)


_DECLARED = [{"id": "s1", "title": "Effective Go", "kind": "web", "url": "https://go.dev/doc/effective_go"}]


def test_citing_an_undeclared_source_is_a_blocking_error(sample_course_dir: Path):
    c = _course_with_sources(sample_course_dir, _DECLARED, [{"id": "s2", "loc": "p. 3"}])
    assert any(i.severity == "error" and "s2" in i.message for i in lint_course(c))

    c = _course_with_sources(sample_course_dir, _DECLARED, [{"id": "s1", "loc": "p. 3"}])
    assert not any("s1" in i.message for i in lint_course(c))


def test_ingested_sources_must_be_declared_in_the_manifest(courses_tree: Path):
    course_dir = courses_tree / "sample-basics"
    assert not any("sources" in i.message for i in lint_course(load_course(course_dir)))

    (course_dir / "sources").mkdir()
    (course_dir / "sources" / "index.json").write_text("[]", encoding="utf-8")
    assert any(i.severity == "error" and "sources" in i.message for i in lint_course(load_course(course_dir)))


def test_teaching_lesson_without_a_citation_is_flagged_when_sources_exist(sample_course_dir: Path):
    def uncited(c: Course) -> bool:
        return any(i.severity == "warn" and "cites no source" in i.message for i in lint_course(c))

    assert uncited(_course_with_sources(sample_course_dir, _DECLARED, None))
    assert uncited(_course_with_sources(sample_course_dir, _DECLARED, [], lesson_type="case-study"))
    assert not uncited(_course_with_sources(sample_course_dir, _DECLARED, [{"id": "s1"}]))
    assert not uncited(_course_with_sources(sample_course_dir, _DECLARED, None, lesson_type="challenge"))
    assert not uncited(_course_with_sources(sample_course_dir, None, None))


def _fence(kind: str, text: str) -> str:
    return "\n\n```" + kind + "\n" + text + "\n```\n"


def _challenge(solution: str, starter: str = "const sum = xs => 0;") -> str:
    import json
    return _fence("challenge", json.dumps({
        "prompt": "Implement sum.", "lang": "js", "starter": starter, "solution": solution,
        "tests": [{"call": "sum([1,2])", "expect": 3}, {"call": "sum([])", "expect": 0}]}))


def _exec_messages(sample_course_dir: Path, extra: str) -> list[tuple[str, str]]:
    issues = _issues_for_first(sample_course_dir, _PROSE + extra + _TAIL)
    return [(i.severity, i.message) for i in issues]


def test_challenge_solution_that_fails_its_tests_is_a_blocking_error(sample_course_dir: Path):
    got = _exec_messages(sample_course_dir, _challenge("const sum = xs => xs.length;"))
    assert any(sev == "error" and "sum([1,2])" in msg and "expected 3" in msg for sev, msg in got)


def test_challenge_solution_that_passes_its_tests_is_clean(sample_course_dir: Path):
    got = _exec_messages(sample_course_dir, _challenge("const sum = xs => xs.reduce((a, b) => a + b, 0);"))
    assert not any("test" in msg and sev == "error" for sev, msg in got)


def test_starter_that_already_passes_is_flagged(sample_course_dir: Path):
    working = "const sum = xs => xs.reduce((a, b) => a + b, 0);"
    got = _exec_messages(sample_course_dir, _challenge(working, starter=working))
    assert any(sev == "warn" and "starter already passes" in msg for sev, msg in got)


def test_output_block_must_match_what_the_code_prints(sample_course_dir: Path):
    code = _fence("js", "console.log([1, 2].map(x => x * 2));")
    wrong = _exec_messages(sample_course_dir, code + _fence("output", "[2,5]"))
    right = _exec_messages(sample_course_dir, code + _fence("output", "[2,4]"))
    assert any(sev == "error" and "prints" in msg and "[2,4]" in msg for sev, msg in wrong)
    assert not any("prints" in msg for _, msg in right)


def test_snippet_that_throws_on_purpose_may_show_its_error(sample_course_dir: Path):
    code = _fence("js", "const a = 1;\na = 2;")
    shown = _exec_messages(sample_course_dir, code + _fence("output", "TypeError: Assignment to constant variable."))
    hidden = _exec_messages(sample_course_dir, code + _fence("output", "2"))
    assert not any("prints" in msg for _, msg in shown)
    assert any(sev == "error" and "prints" in msg for sev, msg in hidden)


def test_js_without_an_output_block_must_still_run(sample_course_dir: Path):
    broken = _exec_messages(sample_course_dir, _fence("js", "const a = 1;\na = 2;"))
    working = _exec_messages(sample_course_dir, _fence("js", "const a = 1;"))
    assert any(sev == "error" and "Assignment to constant" in msg for sev, msg in broken)
    assert not any("throws" in msg for _, msg in working)


def test_js_whose_output_varies_is_flagged_for_a_manual_check(sample_course_dir: Path):
    varying = _exec_messages(sample_course_dir, _fence("js", "console.log(Date.now());") + _fence("output", "5"))
    broken = _exec_messages(sample_course_dir, _fence("js", "Date.nope();") + _fence("output", "5"))
    assert any(sev == "warn" and "by hand" in msg for sev, msg in varying)
    assert any(sev == "error" and "throws" in msg for sev, msg in broken)


def test_output_after_a_prediction_quiz_is_still_compared(sample_course_dir: Path):
    quiz = _fence("quiz", '{"q": "What prints?", "options": ["1", "2"], "answer": 0, "explain": "It logs 1."}')
    got = _exec_messages(sample_course_dir, _fence("js", "console.log(1);") + quiz + _fence("output", "2"))
    assert any(sev == "error" and "prints" in msg for sev, msg in got)


def test_unchecked_javascript_blocks_the_gate(sample_course_dir: Path, monkeypatch):
    monkeypatch.setattr("course_builder.execcheck.shutil.which", lambda name: None)
    course = _course_with_body(sample_course_dir, _PROSE + _fence("js", "console.log(1);") + _TAIL)
    assert any(i.severity == "error" and "could not run" in i.message for i in lint_course(course))


def test_js_fence_with_a_label_is_still_checked(sample_course_dir: Path):
    got = _exec_messages(sample_course_dir, _fence("js title=demo", "console.log(1);") + _fence("output", "2"))
    assert any(sev == "error" and "prints" in msg for sev, msg in got)


def test_js_challenge_without_tests_is_a_blocking_error(sample_course_dir: Path):
    import json
    got = _exec_messages(sample_course_dir, _fence("challenge", json.dumps({
        "prompt": "Implement sum.", "lang": "js", "solution": "const sum = ("})))
    assert any(sev == "error" and "no `tests`" in msg for sev, msg in got)


def test_infinite_loop_in_a_solution_is_reported_not_hung(sample_course_dir: Path):
    got = _exec_messages(sample_course_dir, _challenge("const sum = xs => { while (true) {} };"))
    assert any(sev == "error" and "sum([1,2])" in msg for sev, msg in got)


def test_every_documented_widget_example_is_valid_and_in_the_reference():
    from course_builder import widgets
    doc = (Path(__file__).resolve().parent.parent / "references" / "output-format.md").read_text()
    assert widgets.reference() in doc
    for kind in widgets.fences():
        assert widgets.problem(kind, widgets.example(kind)) is None


def test_viewer_handles_every_registered_widget():
    from course_builder import widgets
    js = (Path(__file__).resolve().parent.parent / "src" / "course_builder" / "static" / "app.js").read_text()
    for kind in widgets.fences():
        assert "code.language-" + kind in js


def _in_language(course: Course, language: str) -> Course:
    return Course(manifest={**course.manifest, "language": language}, bodies=course.bodies, source_dir=course.source_dir)


def _first_lesson_issues(course: Course):
    lid = course.modules[0]["lessons"][0]["id"]
    return [i for i in lint_course(course) if i.lesson_id == lid]


def test_lesson_in_a_script_without_spaces_clears_the_prose_floor(sample_course_dir: Path):
    body = "## 并发\n\n" + ("协程是由运行时调度的轻量级执行单元，创建成本远低于操作系统线程。" * 40)
    issues = _first_lesson_issues(_in_language(_course_with_body(sample_course_dir, body), "zh-CN"))
    assert not any("words of prose" in i.message for i in issues)


def test_short_lesson_in_a_script_without_spaces_still_fails_the_floor(sample_course_dir: Path):
    body = "## 并发\n\n" + ("协程很轻。" * 20)
    issues = _first_lesson_issues(_in_language(_course_with_body(sample_course_dir, body), "zh-CN"))
    assert any("hard minimum" in i.message and i.severity == "error" for i in issues)


def test_non_english_lesson_is_not_judged_by_english_phrases(sample_course_dir: Path):
    body = (
        "## Concurrencia\n\n"
        + ("Una gorutina es una unidad de trabajo ligera que planifica el entorno de ejecución. " * 50)
        + "\n\n> [!WARNING]\n> Olvidar esperar a las gorutinas termina el programa antes de tiempo.\n\n"
        + "```check\n{\"q\": \"¿Qué pasa si main termina?\", \"a\": \"El programa sale.\"}\n```\n"
    )
    issues = _first_lesson_issues(_in_language(_course_with_body(sample_course_dir, body), "es"))
    assert not any("pitfalls" in i.message or "check-for-understanding" in i.message for i in issues)


def test_non_english_lesson_without_a_warning_callout_is_flagged(sample_course_dir: Path):
    body = "## Concurrencia\n\n" + ("Una gorutina es una unidad de trabajo ligera. " * 80)
    issues = _first_lesson_issues(_in_language(_course_with_body(sample_course_dir, body), "es"))
    assert any("[!WARNING]" in i.message for i in issues)


def test_course_without_a_glossary_is_nudged_to_add_one(sample_course_dir: Path):
    c = load_course(sample_course_dir)
    bare = Course(manifest={k: v for k, v in c.manifest.items() if k != "glossary"}, bodies=c.bodies, source_dir=c.source_dir)
    assert any(i.lesson_id == "glossary" and i.severity == "warn" for i in lint_course(bare))
    full = Course(manifest={**c.manifest, "glossary": [{"term": "T", "definition": "D"}]}, bodies=c.bodies, source_dir=c.source_dir)
    assert not any(i.lesson_id == "glossary" for i in lint_course(full))


_QUIZ = '\n\n```quiz\n{"q": "Pick", "options": ["a", "b"], "answer": 1, "explain": "because"}\n```\n\n'
_BRIEF = "A dense informative sentence on the subject at hand. " * 10
_MIDDLE = "A dense informative sentence on the subject at hand. " * 16


def _issues_for_second(sample_course_dir: Path, body: str, first: dict | None = None, second: dict | None = None):
    import copy
    c = load_course(sample_course_dir)
    manifest = copy.deepcopy(c.manifest)
    lessons = manifest["modules"][0]["lessons"]
    lessons[0].update(first or {})
    lessons.append({"id": "m1l2", "title": "Second lesson", "file": "lessons/m1l2.md", **(second or {})})
    course = Course(manifest=manifest, bodies={**c.bodies, "m1l2": body}, source_dir=c.source_dir)
    return [i for i in lint_course(course) if i.lesson_id == "m1l2"]


def test_first_question_must_come_early(sample_course_dir: Path):
    late = _issues_for_second(sample_course_dir, "## Concept\n\n" + _PROSE + _QUIZ + _TAIL)
    assert any(i.severity == "warn" and "before the first question" in i.message for i in late)

    early = _issues_for_second(sample_course_dir, "## Concept\n\n" + _MIDDLE + _QUIZ + _PROSE + _TAIL)
    assert not any("first question" in i.message for i in early)

    never = _issues_for_second(sample_course_dir, "## Concept\n\n" + _PROSE + _TAIL)
    assert any("no question widget" in i.message for i in never)


def test_the_lesson_that_opens_the_course_must_ask_sooner(sample_course_dir: Path):
    slow = _issues_for_first(sample_course_dir, "## Concept\n\n" + _MIDDLE + _QUIZ + _PROSE + _TAIL)
    assert any("opens the course" in i.message for i in slow)

    quick = _issues_for_first(sample_course_dir, "## Concept\n\n" + _BRIEF + _QUIZ + _PROSE + _TAIL)
    assert not any("first question" in i.message for i in quick)


def test_inline_figures_do_not_count_as_prose(sample_course_dir: Path):
    figure = "<figure class='diagram'><svg>" + "<text>label word</text> " * 400 + "</svg><figcaption>Cap</figcaption></figure>"
    issues = _issues_for_first(sample_course_dir, "## Concept\n\nOne short sentence.\n\n" + figure)
    assert any(i.severity == "error" and "hard minimum" in i.message for i in issues)


def test_runnable_code_needs_a_predict_question_before_it(sample_course_dir: Path):
    code = "```js\nconsole.log(1);\n```\n\n```output\n1\n```\n"
    after = _issues_for_first(sample_course_dir, "## Concept\n\n" + _PROSE + "\n\n" + code + _QUIZ + _TAIL)
    assert any(i.severity == "warn" and "predict-before-output" in i.message for i in after)

    before = _issues_for_first(sample_course_dir, "## Concept\n\n" + _PROSE + _QUIZ + code + _TAIL)
    assert not any("predict-before-output" in i.message for i in before)


def test_lesson_that_narrates_its_source_is_flagged(sample_course_dir: Path):
    def narrated(body: str, declared=_DECLARED) -> bool:
        c = _course_with_sources(sample_course_dir, declared, [{"id": "s1"}] if declared else None)
        lid = c.modules[0]["lessons"][0]["id"]
        c = Course(manifest=c.manifest, bodies={**c.bodies, lid: body}, source_dir=c.source_dir)
        return any(i.lesson_id == lid and i.severity == "warn" and "narrates its origin" in i.message for i in lint_course(c))

    assert narrated(_PROSE + " The lecture groups these into four steps. The source's table lists them." + _TAIL)
    assert not narrated(_PROSE + " Open the source code and read the source of the function." + _TAIL)
    assert not narrated(_PROSE + " The lecture groups these into four steps." + _TAIL, declared=None)


def test_declared_term_must_appear_in_the_lesson(sample_course_dir: Path):
    body = "## Concept\n\n" + _PROSE + " A closure keeps its scope." + _TAIL
    missing = _issues_for_second(sample_course_dir, body, second={"teaches": ["closure", "hoisting"]})
    assert any("hoisting" in i.message for i in missing)
    assert not any("'closure'" in i.message for i in missing)


def test_prerequisite_audit_orders_needs_after_teaches(sample_course_dir: Path):
    def gaps(first: dict, second: dict, prerequisites=None) -> list[str]:
        import copy
        c = load_course(sample_course_dir)
        manifest = copy.deepcopy(c.manifest)
        lessons = manifest["modules"][0]["lessons"]
        lessons[0].update(first)
        lessons.append({"id": "m1l2", "title": "Second lesson", "file": "lessons/m1l2.md", **second})
        if prerequisites:
            manifest["prerequisites"] = prerequisites
        from course_builder.lint import audit_prerequisites
        return [i.message for i in audit_prerequisites(manifest) if i.severity == "error"]

    assert gaps({"teaches": ["Closure"]}, {"needs": ["closure"]}) == []
    assert any("closure" in m for m in gaps({"needs": ["closure"]}, {"teaches": ["closure"]}))
    assert any("closure" in m for m in gaps({"teaches": ["closure"], "needs": ["closure"]}, {}))
    assert gaps({"needs": ["algebra"]}, {}, prerequisites=["School-level algebra"]) == []


def test_live_widget_is_run_with_its_default_values(sample_course_dir: Path):
    import json
    spec = {"controls": [{"name": "n", "type": "range", "min": 1, "max": 5, "value": 2},
                         {"name": "word", "type": "text", "value": "ab"}],
            "code": "console.log(missing.repeat(n));"}
    broken = _exec_messages(sample_course_dir, _fence("live", json.dumps(spec)))
    assert any(sev == "error" and "```live block fails" in msg for sev, msg in broken)

    spec["code"] = "const quiet = word.repeat(n);"
    silent = _exec_messages(sample_course_dir, _fence("live", json.dumps(spec)))
    assert any(sev == "error" and "```live block fails" in msg for sev, msg in silent)

    spec["code"] = "console.log(word.repeat(n));"
    fine = _exec_messages(sample_course_dir, _fence("live", json.dumps(spec)))
    assert not any("```live" in msg for _, msg in fine)


def test_live_and_quizset_specs_are_checked_field_by_field():
    from course_builder import widgets
    import json
    control = {"name": "n", "type": "range", "min": 1, "max": 5, "value": 2}
    assert widgets.problem("live", json.dumps({"controls": [control], "code": "console.log(n)"})) is None
    for bad in ({**control, "name": "2n"}, {**control, "value": 9}, {**control, "type": "dial"},
                {"name": "t", "type": "text", "value": 3}):
        assert widgets.problem("live", json.dumps({"controls": [bad], "code": "console.log(1)"}))

    good = {"q": "Pick", "options": ["a", "b"], "answer": 1, "explain": "because"}
    assert widgets.problem("quizset", json.dumps({"questions": [good, good]})) is None
    assert "question 2" in widgets.problem("quizset", json.dumps({"questions": [good, {**good, "answer": 7}]}))
    assert widgets.problem("quizset", json.dumps({"questions": [good]}))


def test_module_quiz_answer_must_point_at_an_option(sample_course_dir: Path):
    c = load_course(sample_course_dir)
    quiz = c.modules[0]["quiz"]
    question = quiz["questions"][0]

    question["answerIndex"] = len(question["options"]) - 1
    assert not any(i.lesson_id == quiz["id"] and i.severity == "error" for i in lint_course(c))

    question["answerIndex"] = len(question["options"])
    assert any(i.lesson_id == quiz["id"] and i.severity == "error" and "answerIndex" in i.message for i in lint_course(c))
