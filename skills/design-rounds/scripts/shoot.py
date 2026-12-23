import asyncio
import re
import sys
from pathlib import Path

from playwright.async_api import async_playwright

SIZES = {"desktop": (1280, 900), "tablet": (820, 1100), "phone": (390, 844)}
MAX_HEIGHT = 4000
AT_ONCE = 4
STILL = "*,*::before,*::after{transition:none!important;animation:none!important}"

CHECKS = r"""() => {
  const found = [], short = s => s.trim().replace(/\s+/g, " ").slice(0, 40);
  const pen = Object.assign(document.createElement("canvas"), {width: 1, height: 1}).getContext("2d", {willReadFrequently: true});
  const rgba = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const light = c => { const v = c.slice(0, 3).map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const backs = e => {
    const layers = [], image = e => { const s = getComputedStyle(e); return s.backgroundImage !== "none"; };
    for (; e; e = e.parentElement) {
      if (image(e)) return null;
      const c = rgba(getComputedStyle(e).backgroundColor);
      layers.push(c);
      if (c[3] === 1) break;
    }
    return layers.reverse().reduce((under, c) => over(c, under), [255, 255, 255, 1]);
  };
  const texts = [];
  let unmeasured = 0;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode, e = node.parentElement;
    if (!node.data.trim() || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TITLE)$/i.test(e.tagName)) continue;
    if (!e.checkVisibility({opacityProperty: true, visibilityProperty: true})) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1);
    if (!rects.length) continue;
    const style = getComputedStyle(e), name = short(node.data);
    let hidden = false, cut = false, scrolls = false, shown = rects;
    for (let a = e; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a), box = a.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1 || s.clipPath !== "none" && box.width < 4) hidden = hidden || s.overflowX !== "visible" || s.clipPath !== "none";
      if (/auto|scroll/.test(s.overflowX)) scrolls = true;
      if (/hidden|clip/.test(s.overflowX) && !scrolls && rects.some(r => r.right > box.right + 2 || r.left < box.left - 2)) cut = true;
      if (/hidden|clip/.test(s.overflowY)) {
        const seen = shown.filter(r => (r.top + r.bottom) / 2 > box.top && (r.top + r.bottom) / 2 < box.bottom);
        if (seen.length < shown.length) cut = true;
        shown = seen;
      }
      if (s.position === "fixed") break;
    }
    if (hidden) continue;
    if (!scrolls && rects.some(r => r.right > innerWidth + 1 || r.left < -1)) cut = true;
    if (cut) found.push("cut off: " + name);
    const back = backs(e);
    if (!back) unmeasured++;
    else {
      const a = light(over(rgba(style.color), back)), b = light(back), size = parseFloat(style.fontSize);
      const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), need = size >= 24 || size >= 18.66 && style.fontWeight >= 700 ? 3 : 4.5;
      const off = e.closest(":disabled,[aria-disabled=true],[aria-hidden=true]");
      if (!off && ratio < need) found.push("faint text, " + ratio.toFixed(2) + " to 1, needs " + need + ": " + name);
    }
    const ink = parseFloat(style.fontSize) * .7;
    if (!cut) texts.push({e, name, rects: shown.map(r => { const mid = (r.top + r.bottom) / 2; return {left: r.left, right: r.right, width: r.width, top: mid - ink / 2, bottom: mid + ink / 2, height: ink}; })});
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (a.e === b.e) continue;
    const hit = a.rects.some(p => b.rects.some(q => {
      const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
      return w > 0 && h > 0 && w * h > .3 * Math.min(p.width * p.height, q.width * q.height);
    }));
    if (hit) found.push("overlap: " + a.name + " / " + b.name);
  }
  for (const i of document.images) if (i.complete && !i.naturalWidth && i.checkVisibility()) found.push("image missing: " + short(i.alt || i.src.split("/").pop()));
  if (document.documentElement.scrollWidth > innerWidth) found.push("scrolls sideways: " + document.documentElement.scrollWidth + "px wide in " + innerWidth + "px");
  return {found, unmeasured};
}"""

FOCUS = r"""() => {
  const e = document.activeElement;
  if (!e || e === document.body) return null;
  const look = () => [e, e.parentElement].map(n => { const s = getComputedStyle(n); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.border, s.backgroundColor, s.textDecoration, s.color].join(); }).join();
  const seen = !!e.dataset.shotSeen, on = look();
  e.dataset.shotSeen = 1;
  e.blur();
  const off = look();
  e.focus();
  return {seen, same: on === off, name: (e.getAttribute("aria-label") || e.textContent || e.placeholder || e.tagName).trim().replace(/\s+/g, " ").slice(0, 40)};
}"""


async def focus_problems(page):
    found = []
    for _ in range(80):
        await page.keyboard.press("Tab")
        spot = await page.evaluate(FOCUS)
        if not spot or spot["seen"]:
            break
        if spot["same"]:
            found.append(f"no visible keyboard focus: {spot['name']}")
    return found


def address(target):
    if "://" in target:
        return target
    page_path, mark, fragment = target.partition("#")
    path = Path(page_path).resolve()
    if not path.is_file():
        sys.exit(f"shoot: no such file: {path}")
    return path.as_uri() + mark + fragment


async def shoot(browser, gate, state, target, size, out):
    async with gate:
        return await visit(browser, state, target, size, out)


async def visit(browser, state, target, size, out):
    width, height = SIZES[size]
    context = await browser.new_context(
        viewport={"width": width, "height": height},
        device_scale_factor=2 if size == "phone" else 1,
        reduced_motion="reduce",
    )
    page = await context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(f"script error: {e}"))
    await page.goto(target, wait_until="load", timeout=20000)
    await page.evaluate("document.fonts.ready")
    await page.wait_for_timeout(400)
    await page.screenshot(path=out / f"{state}-{size}-first-screen.png")
    result = await page.evaluate(CHECKS)
    tall = await page.evaluate("document.documentElement.scrollHeight")
    if tall > height:
        await page.set_viewport_size({"width": width, "height": min(tall, MAX_HEIGHT)})
        await page.wait_for_timeout(100)
        await page.screenshot(path=out / f"{state}-{size}-whole-page.png")
        await page.set_viewport_size({"width": width, "height": height})
    problems = errors + result["found"]
    if size == "desktop":
        await page.add_style_tag(content=STILL)
        problems += await focus_problems(page)
    await context.close()
    return list(dict.fromkeys(problems)), result["unmeasured"]


async def run(targets, out):
    gate = asyncio.Semaphore(AT_ONCE)
    jobs = [(state, size) for state in targets for size in SIZES]
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        results = await asyncio.gather(
            *(shoot(browser, gate, state, targets[state], size, out) for state, size in jobs)
        )
        await browser.close()
    return zip(jobs, results)


def main():
    states = [re.fullmatch(r"([\w-]+)=(.+)", a) for a in sys.argv[2:]]
    if not states or not all(states):
        sys.exit("usage: shoot.py OUT_DIR STATE=URL_OR_FILE [STATE=URL_OR_FILE ...]")
    targets = {s[1]: address(s[2]) for s in states}
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    total = 0
    for (state, size), (problems, unmeasured) in asyncio.run(run(targets, out)):
        total += len(problems)
        print(f"{state} {size}: {len(problems) or 'no'} problem{'' if len(problems) == 1 else 's'}")
        for line in problems[:12]:
            print(f"  {line}")
        if len(problems) > 12:
            print(f"  and {len(problems) - 12} more")
        if unmeasured:
            print(f"  check by eye: {unmeasured} text{'' if unmeasured == 1 else 's'} on a gradient or picture")
    sys.exit(1 if total else 0)


main()
