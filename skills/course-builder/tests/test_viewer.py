from __future__ import annotations

import json
import shutil
import subprocess
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest

from course_builder.rendering import build_library

BROWSERS = [
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "google-chrome", "chromium", "chromium-browser", "brave-browser",
]
HOLD_SECONDS = 7
FIXTURE = Path(__file__).resolve().parent / "fixtures" / "sample-basics"
SOLUTION = "const sum = xs => xs.reduce((a, b) => a + b, 0);"

LESSON = """## Widgets

Intro paragraph.

Set `COURSE_BUILDER_EXTREMELY_LONG_ENVIRONMENT_VARIABLE_NAME_FOR_PHONES=enabled` first.

| Setting | Default value | Environment variable | What it changes |
| --- | --- | --- | --- |
| retries | `exponential_backoff` | `COURSE_BUILDER_MAX_RETRIES` | Attempts before giving up |
| timeout | `thirty_seconds_total` | `COURSE_BUILDER_TIMEOUT_SECONDS` | Longest wait for one call |

```quiz
{"q": "Pick the second", "options": ["first", "second"], "answer": 1, "explain": "It is the second."}
```

```fill
{"q": "Array method that transforms each item", "answers": ["map"], "explain": "map returns a new array."}
```

```js
console.log([1, 2].map(x => x * 2));
```

```output
[2,4]
```

```python
print("hi")
```

```output
hi
```

```challenge
{"title": "Sum", "prompt": "Implement sum.", "lang": "js", "starter": "const sum = xs => 0;",
 "hints": ["Use reduce."], "solution": "%s",
 "tests": [{"call": "sum([1,2])", "expect": 3}, {"call": "sum([])", "expect": 0}]}
```

```quizset
{"title": "Warm-up", "questions": [
 {"q": "One plus one", "options": ["2", "3"], "answer": 0, "explain": "Two."},
 {"q": "Two plus two", "options": ["5", "4"], "answer": 1, "explain": "Four."}]}
```

```live
{"controls": [{"name": "n", "type": "range", "label": "Times", "min": 1, "max": 5, "step": 1, "value": 2},
              {"name": "word", "type": "text", "label": "Word", "value": "ab"}],
 "code": "console.log(word.repeat(n));"}
```
""" % SOLUTION

PROBE = """
const quiz=document.querySelector('.lesson-quiz');
quiz.querySelectorAll('.opt')[1].click();
R.quiz=quiz.querySelector('.explain').textContent;
const fill=[...document.querySelectorAll('.lesson-quiz')].find(b=>b.querySelector('.fill-in'));
fill.querySelector('.fill-in').value='MAP';
fill.querySelector('.lc-toggle').click();
R.fill=fill.querySelector('.explain').textContent;
const cards=[...document.querySelectorAll('.codecard')].filter(c=>c.querySelector('.coderun'));
cards.forEach(c=>c.querySelector('.coderun').click());
const ch=document.querySelector('.lesson-challenge');
const press=t=>[...ch.querySelectorAll('button')].find(b=>b.textContent.indexOf(t)===0).click();
press('Run tests');
const set=document.querySelector('.lesson-quizset');
const asked=[...set.querySelectorAll('.lesson-quiz')];
asked[0].querySelectorAll('.opt')[0].click();
R.partial=set.querySelector('.qs-score').textContent;
asked[1].querySelectorAll('.opt')[0].click();
R.score=set.querySelector('.qs-score').textContent;
const live=document.querySelector('.lesson-live');
R.liveStart=live.querySelector('.codeout pre').textContent;
const type=(sel,v)=>{ const el=live.querySelector(sel); el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); };
type('.live-in[type=range]','4');
type('.live-in[type=text]','cat');
await W(1500);
R.live=live.querySelector('.codeout pre').textContent;
R.outputs=cards.map(c=>c.querySelector('.codeout pre').textContent);
R.starter=ch.querySelector('.ch-score').textContent;
ch.querySelector('.ch-code').value=SOLUTION;
press('Run tests');
await W(1500);
R.solved=ch.querySelector('.ch-score').textContent;
press('Show hint');
R.hint=ch.querySelector('.ch-hints').textContent;
R.raw=document.querySelectorAll('code.language-quiz,code.language-quizset,code.language-fill,code.language-challenge,code.language-live,code.language-output').length;
R.lesson=document.body.innerText;
R.lang=document.querySelector('main').lang;
R.dir=document.querySelector('main').dir;
const phone=document.createElement('iframe');
phone.style.cssText='width:390px;height:844px;border:0';
document.body.appendChild(phone);
const copy=document.documentElement.cloneNode(true);
copy.querySelectorAll('script,iframe,img').forEach(e=>e.remove());
copy.querySelector('main').dir='ltr';
phone.contentDocument.write('<!doctype html>'+copy.outerHTML);
phone.contentDocument.close();
await W(300);
R.phoneText=phone.contentDocument.querySelector('article.read').getBoundingClientRect().width;
R.phoneOverflow=phone.contentDocument.documentElement.scrollWidth-phone.clientWidth;
phone.remove();
location.hash='#/course/sample-basics';
await W(600);
R.outline=document.body.innerText;
R.anki=ankiText(cur());
location.hash='#/course/sample-basics/glossary';
await W(600);
R.glossary=document.querySelector('main').innerText;
"""


def _browser() -> str | None:
    for candidate in BROWSERS:
        if Path(candidate).exists():
            return candidate
        found = shutil.which(candidate)
        if found:
            return found
    return None


class _Slow(BaseHTTPRequestHandler):
    def do_GET(self):
        time.sleep(HOLD_SECONDS)
        self.send_response(200)
        self.send_header("Content-Type", "image/gif")
        self.end_headers()
        self.wfile.write(b"GIF89a\x01\x00\x01\x00\x00\x00\x00;")

    def log_message(self, *args):
        pass


@pytest.fixture(scope="module")
def probe_result(tmp_path_factory) -> dict:
    tmp_path = tmp_path_factory.mktemp("viewer")
    courses_tree = tmp_path / "courses"
    shutil.copytree(FIXTURE, courses_tree / "sample-basics")
    browser = _browser()
    if not browser:
        pytest.skip("no Chromium-family browser found")
    course = courses_tree / "sample-basics"
    manifest = json.loads((course / "course.json").read_text())
    lesson = manifest["modules"][0]["lessons"][0]
    manifest["language"] = "ar"
    manifest["glossary"] = [{"term": "Reducer", "definition": "A function that\tfolds a list\ninto one value."}]
    manifest["sources"] = [{"id": "s1", "title": "The Handbook", "kind": "pdf"}]
    lesson["sources"] = [{"id": "s1", "loc": "pp. 3-4"}]
    (course / "course.json").write_text(json.dumps(manifest))
    (course / lesson["file"]).write_text(LESSON)
    library, _ = build_library(courses_tree)

    server = ThreadingHTTPServer(("127.0.0.1", 0), _Slow)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    script = (
        "<img src='http://127.0.0.1:%d/hold.gif'><script>setTimeout(async()=>{"
        "const W=ms=>new Promise(r=>setTimeout(r,ms));const SOLUTION=%s;const R={};"
        "try{%s}catch(e){R.err=String(e)}"
        "const p=document.createElement('script');p.type='application/json';p.id='probe';"
        "p.textContent=JSON.stringify(R);document.body.appendChild(p);},500)</script>"
    ) % (server.server_address[1], json.dumps(SOLUTION), PROBE)
    html = library.read_text()
    cut = html.rindex("</body>")
    page = tmp_path / "probe.html"
    page.write_text(html[:cut] + script + html[cut:])
    url = "%s#/course/sample-basics/lesson/%s/%s" % (page.as_uri(), manifest["modules"][0]["id"], lesson["id"])
    try:
        dom = subprocess.run(
            [browser, "--headless=new", "--disable-gpu", "--no-first-run", "--dump-dom", url],
            capture_output=True, text=True, timeout=90).stdout
    except subprocess.TimeoutExpired:
        pytest.skip("headless browser did not return within 90s")
    finally:
        server.shutdown()
    marker = '<script type="application/json" id="probe">'
    assert marker in dom, "probe did not run; the viewer failed to load"
    result = json.loads(dom.split(marker, 1)[1].split("</script>", 1)[0])
    assert "err" not in result, result["err"]
    return result


def test_every_lesson_widget_renders_and_responds(probe_result: dict):
    r = probe_result
    assert r["raw"] == 0
    assert r["quiz"].startswith("Correct.")
    assert r["fill"].startswith("Correct.")
    assert r["outputs"][:2] == ["[2,4]", "hi"]
    assert r["starter"].startswith("1 / 2")
    assert r["solved"].startswith("2 / 2")
    assert "Use reduce." in r["hint"]
    assert r["partial"] == "1 / 2 correct"
    assert r["score"].startswith("1 / 2 correct.")
    assert r["liveStart"] == "abab"
    assert r["live"] == "catcatcatcat"
    assert "Based on" in r["lesson"] and "pp. 3-4" in r["lesson"]


def test_lesson_text_fills_a_phone_screen(probe_result: dict):
    assert probe_result["phoneText"] >= 300
    assert probe_result["phoneOverflow"] <= 0


def test_course_outline_shows_counts_and_sources(probe_result: dict):
    outline = probe_result["outline"]
    assert "The Handbook" in outline
    assert "challenges" in outline.lower() and "quizzes" in outline.lower()


def test_course_content_carries_its_language_and_direction(probe_result: dict):
    assert probe_result["lang"] == "ar"
    assert probe_result["dir"] == "rtl"


def test_glossary_page_lists_terms_and_definitions(probe_result: dict):
    assert "Reducer" in probe_result["glossary"]
    assert "folds a list" in probe_result["glossary"]


def test_anki_export_is_one_tab_separated_card_per_line(probe_result: dict):
    lines = probe_result["anki"].splitlines()
    assert lines[0] == "#separator:tab"
    cards = [l.split("\t") for l in lines if not l.startswith("#")]
    assert all(len(c) == 2 and c[0] and c[1] for c in cards)
    assert ["Reducer", "A function that folds a list into one value."] in cards
    assert len(cards) > 1
