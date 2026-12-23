from __future__ import annotations

import json
import re
import shutil
import subprocess
from dataclasses import dataclass
from typing import Optional

from . import widgets
from .resources import read_text

LIVE_LANGS = {"js", "javascript"}
_BETWEEN = widgets.fences() - {"output"}
_NONDETERMINISTIC = re.compile(r"Math\.random|\bDate\b|performance\.now")


@dataclass(frozen=True)
class Finding:
    severity: str
    message: str


@dataclass(frozen=True)
class _Job:
    owner: str
    role: str
    src: str
    calls: tuple
    expect: object


def _norm(text: str) -> str:
    return "\n".join(line.rstrip() for line in text.strip().splitlines())


def _jobs(owner: str, blocks: list[tuple[str, str]]) -> list[_Job]:
    jobs: list[_Job] = []
    for i, (kind, raw) in enumerate(blocks):
        if kind.split(" ")[0] in LIVE_LANGS:
            nxt = next((b for b in blocks[i + 1:] if b[0] not in _BETWEEN), ("", ""))
            shown = _norm(nxt[1]) if nxt[0] == "output" else None
            role = "varying" if shown is not None and _NONDETERMINISTIC.search(raw) else "snippet"
            jobs.append(_Job(owner, role, raw, (), shown))
        elif kind == "live":
            if widgets.problem("live", raw) is None:
                jobs.append(_Job(owner, "live", widgets.live_source(json.loads(raw)), (), None))
        elif kind == "challenge":
            try:
                spec = json.loads(raw)
            except ValueError:
                continue
            if not isinstance(spec, dict) or str(spec.get("lang", "")).lower() not in LIVE_LANGS:
                continue
            tests = [t for t in spec.get("tests") or [] if isinstance(t, dict) and "call" in t and "expect" in t]
            if not isinstance(spec.get("solution"), str):
                continue
            if not tests:
                jobs.append(_Job(owner, "untested", spec["solution"], (), None))
                continue
            calls = tuple(str(t["call"]) for t in tests)
            expect = tuple(json.dumps(t["expect"], separators=(",", ":"), ensure_ascii=False) for t in tests)
            jobs.append(_Job(owner, "solution", spec["solution"], calls, expect))
            if isinstance(spec.get("starter"), str) and spec["starter"].strip():
                jobs.append(_Job(owner, "starter", spec["starter"], calls, expect))
    return jobs


def _execute(jobs: list[_Job]) -> Optional[list[dict]]:
    node = shutil.which("node")
    if not node:
        return None
    payload = json.dumps([{"src": j.src, "calls": list(j.calls)} for j in jobs])
    try:
        proc = subprocess.run([node, "-e", read_text("data/run_checks.js")], input=payload,
                              capture_output=True, text=True, timeout=30 + 8 * len(jobs))
        return json.loads(proc.stdout)
    except (subprocess.SubprocessError, ValueError, OSError):
        return None


def _passed(job: _Job, result: dict) -> list[bool]:
    res = result.get("res") or []
    return [k < len(res) and res[k].get("v") == want for k, want in enumerate(job.expect)]


def _judge(job: _Job, result: dict) -> list[Finding]:
    if job.role == "untested":
        return [Finding("error", "js challenge has no `tests`, so its solution was not checked; "
                        "add tests with a `call` and an `expect`.")]
    if job.role in ("snippet", "varying"):
        got = _norm(result.get("out", ""))
        if result.get("threw") and (job.expect is None or job.role == "varying"):
            if job.expect and got and got in job.expect:
                return []
            return [Finding("error", f"js block throws {got!r}; fix the code, or show the error in an "
                            "```output block if it is meant to fail.")]
        if job.expect is None:
            return []
        if job.role == "varying":
            return [Finding("warn", "js block uses the time or random numbers, so its ```output was not "
                            "compared; check it by hand.")]
        if got == job.expect or (result.get("threw") and got and got in job.expect):
            return []
        return [Finding("error", "```output block does not match what the code prints: "
                        f"output says {job.expect!r}, the code prints {got!r}.")]
    if job.role == "live":
        got = _norm(result.get("out", ""))
        if result.get("threw") or not got:
            return [Finding("error", "```live block fails with its default values: "
                            + (got or "it logs nothing") + ".")]
        return []
    passed = _passed(job, result)
    if job.role == "starter":
        if all(passed):
            return [Finding("warn", "challenge starter already passes every test; leave the work to the learner.")]
        return []
    res = result.get("res") or []
    findings = []
    for k, ok in enumerate(passed):
        if ok:
            continue
        got = res[k] if k < len(res) else {"e": result.get("out") or "did not run"}
        shown = got["e"] if "e" in got else got.get("v")
        findings.append(Finding("error", f"challenge solution fails its own test `{job.calls[k]}`: "
                                f"expected {job.expect[k]}, got {shown}."))
    return findings


def check_course(lessons: list[tuple[str, list[tuple[str, str]]]]) -> Optional[dict[str, list[Finding]]]:
    jobs = [j for owner, blocks in lessons for j in _jobs(owner, blocks)]
    if not jobs:
        return {}
    results = _execute(jobs)
    if results is None or len(results) != len(jobs):
        return None
    found: dict[str, list[Finding]] = {}
    for job, result in zip(jobs, results):
        found.setdefault(job.owner, []).extend(_judge(job, result))
    return found
