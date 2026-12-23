import json
import math
import shutil
import subprocess
import sys
from pathlib import Path
from xml.sax.saxutils import escape

W = 800
PAD = 40
INK = "#222222"
MUTED = "#666666"
RULE = "#dddddd"
GRAY = "#b8b8b8"
ACCENT = "#1f5fa8"
FONT = "Helvetica Neue, Helvetica, Arial, sans-serif"


def fail(message):
    sys.exit(f"figure: {message}")


def text(x, y, value, size=24, fill=INK, anchor="start", weight="normal"):
    return (
        f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" '
        f'text-anchor="{anchor}" font-weight="{weight}">{escape(str(value))}</text>'
    )


def wrap(value, width, size):
    limit = max(1, int(width / (size * 0.54)))
    lines = []
    for word in str(value).split():
        if len(word) > limit:
            fail(f'"{word}" is too long for its space')
        if lines and len(lines[-1]) + 1 + len(word) <= limit:
            lines[-1] += " " + word
        else:
            lines.append(word)
    return lines


def number(value, unit):
    shown = f"{value:,.2f}".rstrip("0").rstrip(".") if value % 1 else f"{int(value):,}"
    if unit in ("$", "₹", "€", "£"):
        return unit + shown
    return shown + ("%" if unit == "%" else f" {unit}" if unit else "")


def box(x, y, w, h, lines, strong):
    stroke, width = (ACCENT, 3) if strong else (INK, 1.5)
    parts = [
        f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" '
        f'fill="#ffffff" stroke="{stroke}" stroke-width="{width}"/>'
    ]
    top = y + h / 2 - (len(lines) - 1) * 15 + 8
    parts += [text(x + w / 2, top + i * 30, line, anchor="middle") for i, line in enumerate(lines)]
    return parts


def arrow(x1, y1, x2, y2):
    if y1 == y2:
        head = f"{x2},{y2} {x2 - 12},{y2 - 7} {x2 - 12},{y2 + 7}"
        x2 -= 10
    else:
        head = f"{x2},{y2} {x2 - 7},{y2 - 12} {x2 + 7},{y2 - 12}"
        y2 -= 10
    return [
        f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="1.5"/>',
        f'<polygon points="{head}" fill="{INK}"/>',
    ]


def flow(spec, y):
    steps = spec.get("steps") or fail("flow needs steps")
    direction = spec.get("direction", "down")
    limit = {"right": 3, "down": 6}.get(direction) or fail("direction must be right or down")
    if not 2 <= len(steps) <= limit:
        fail(f"a {direction} flow takes 2 to {limit} steps")
    labels = spec.get("arrows", [])
    if labels and direction == "right":
        fail("arrow labels need direction down")
    strong = spec.get("highlight")
    if strong is not None and strong not in steps:
        fail("highlight must match a step")
    parts = []
    if direction == "right":
        gap = 48
        w = (W - 2 * PAD - gap * (len(steps) - 1)) / len(steps)
        wrapped = [wrap(s, w - 24, 24) for s in steps]
        h = max(len(lines) for lines in wrapped) * 30 + 44
        for i, lines in enumerate(wrapped):
            x = PAD + i * (w + gap)
            parts += box(x, y, w, h, lines, steps[i] == strong)
            if i:
                parts += arrow(x - gap + 4, y + h / 2, x - 4, y + h / 2)
        return parts, y + h
    w, gap = 440, 52
    x = (W - w) / 2
    for i, step in enumerate(steps):
        lines = wrap(step, w - 32, 24)
        h = len(lines) * 30 + 36
        if i:
            parts += arrow(W / 2, y - gap + 4, W / 2, y - 4)
            if i <= len(labels) and labels[i - 1]:
                parts.append(text(W / 2 + 18, y - gap / 2 + 7, labels[i - 1], 20, MUTED))
        parts += box(x, y, w, h, lines, step == strong)
        y += h + gap
    return parts, y - gap


def bars(spec, y):
    items = spec.get("items") or fail("bars needs items")
    if not 2 <= len(items) <= 8:
        fail("bars takes 2 to 8 items")
    if any(item["value"] < 0 for item in items):
        fail("bars takes values of zero or more")
    top = max(item["value"] for item in items) or fail("bars needs a value above zero")
    unit = spec.get("unit", "")
    strong = spec.get("highlight")
    if strong is not None and strong not in [item["label"] for item in items]:
        fail("highlight must match a label")
    room = W - 2 * PAD - max(len(number(i["value"], unit)) for i in items) * 14 - 16
    parts = []
    start = y
    for item in items:
        lines = wrap(item["label"], W - 2 * PAD, 24)
        if len(lines) > 1:
            fail(f'"{item["label"]}" is too long for one line')
        parts.append(text(PAD + 10, y + 22, lines[0]))
        length = room * item["value"] / top
        r = min(4, length)
        fill = ACCENT if strong in (None, item["label"]) else GRAY
        parts.append(
            f'<path d="M{PAD},{y + 34} h{length - r:.1f} a{r:.1f},{r:.1f} 0 0 1 {r:.1f},{r:.1f} '
            f'v{24 - 2 * r:.1f} a{r:.1f},{r:.1f} 0 0 1 -{r:.1f},{r:.1f} h-{length - r:.1f} z" fill="{fill}"/>'
        )
        parts.append(text(PAD + length + 12, y + 54, number(item["value"], unit)))
        y += 80
    parts.append(f'<line x1="{PAD}" y1="{start}" x2="{PAD}" y2="{y - 14}" stroke="{INK}" stroke-width="1.5"/>')
    return parts, y - 14


def line(spec, y):
    points = spec.get("points") or fail("line needs points")
    if len(points) < 3:
        fail("line needs at least 3 points")
    values = [p["y"] for p in points]
    if min(values) < 0 or max(values) == 0:
        fail("line takes values of zero or more, with one above zero")
    unit = spec.get("unit", "")
    raw = max(values) / 3
    base = 10 ** math.floor(math.log10(raw))
    step = next(m * base for m in (1, 2, 2.5, 5, 10) if m * base >= raw)
    ticks = [round(step * i, 10) for i in range(math.ceil(max(values) / step) + 1)]
    left = PAD + max(len(number(t, unit)) for t in ticks) * 12 + 12
    right = W - PAD - 24
    height = 300
    y += 24
    floor = y + height
    xs = [p["x"] for p in points]
    if all(isinstance(x, (int, float)) for x in xs):
        if any(b <= a for a, b in zip(xs, xs[1:])):
            fail("numeric x values must increase")
        spots = [left + (right - left) * (x - xs[0]) / (xs[-1] - xs[0]) for x in xs]
    else:
        spots = [left + (right - left) * i / (len(xs) - 1) for i in range(len(xs))]
    parts = []
    for tick in ticks:
        ty = floor - height * tick / ticks[-1]
        parts.append(f'<line x1="{left}" y1="{ty:.1f}" x2="{right}" y2="{ty:.1f}" stroke="{INK if tick == 0 else RULE}" stroke-width="1"/>')
        parts.append(text(left - 12, ty + 7, number(tick, unit), 20, MUTED, "end"))
    path = [(sx, floor - height * v / ticks[-1]) for sx, v in zip(spots, values)]
    joined = " ".join(f"{a:.1f},{b:.1f}" for a, b in path)
    parts.append(f'<polyline points="{joined}" fill="none" stroke="{ACCENT}" stroke-width="3" stroke-linejoin="round"/>')
    ex, ey = path[-1]
    parts.append(f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="6" fill="{ACCENT}"/>')
    lift = 34 if values[-1] < values[-2] and ey + 34 < floor - 6 else -16
    parts.append(text(ex + 20, ey + lift, number(values[-1], unit), 24, anchor="end", weight="bold"))
    parts.append(text(spots[0], floor + 32, xs[0], 20, MUTED))
    parts.append(text(spots[-1], floor + 32, xs[-1], 20, MUTED, "end"))
    return parts, floor + 36


def main():
    if len(sys.argv) != 3:
        fail("usage: figure.py SPEC.json OUT.png")
    if not shutil.which("rsvg-convert"):
        fail("rsvg-convert is missing; install librsvg")
    spec = json.loads(Path(sys.argv[1]).read_text())
    kinds = {"flow": flow, "bars": bars, "line": line}
    kind = spec.get("kind")
    if kind not in kinds:
        fail("kind must be flow, bars or line")
    if kind != "flow" and not spec.get("source"):
        fail("charts need a source")
    y = PAD
    parts = []
    if spec.get("title"):
        for row in wrap(spec["title"], W - 2 * PAD, 28):
            parts.append(text(PAD, y + 24, row, 28, weight="bold"))
            y += 36
        y += 20
    body, y = kinds[kind](spec, y)
    parts += body
    if spec.get("source"):
        y += 24
        for row in wrap("Source: " + spec["source"], W - 2 * PAD, 20):
            y += 26
            parts.append(text(PAD, y, row, 20, MUTED))
    h = y + PAD
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{h:.0f}" viewBox="0 0 {W} {h:.0f}" '
        f'font-family="{FONT}"><rect width="100%" height="100%" fill="#ffffff"/>{"".join(parts)}</svg>'
    )
    out = Path(sys.argv[2])
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["rsvg-convert", "--zoom", "2", "-o", str(out)], input=svg.encode(), check=True)
    print(out)


main()
