import json
import secrets
import shutil
import sys
from pathlib import Path


def main():
    if len(sys.argv) not in (4, 5) or sys.argv[4:] not in ([], ["A"], ["B"]):
        sys.exit("usage: blind.py BEST_DIR NEW_DIR ROUND_DIR [LETTER_FOR_NEW]")
    best, new, out = map(Path, sys.argv[1:4])
    names = [sorted(p.name for p in d.glob("*.png")) for d in (best, new)]
    if not names[0] or not names[1]:
        sys.exit("blind: both folders need screenshots")
    if out.exists():
        sys.exit(f"blind: {out} already exists")
    order = [("best", best), ("new", new)]
    if sys.argv[4:] == ["A"] or not sys.argv[4:] and secrets.randbelow(2):
        order.reverse()
    key = {}
    for letter, (role, source) in zip("AB", order):
        (out / letter).mkdir(parents=True)
        for image in source.glob("*.png"):
            shutil.copyfile(image, out / letter / image.name)
        key[letter] = role
    out.with_name(out.name + ".key").write_text(json.dumps(key))
    for image in sorted(out.resolve().glob("*/*.png")):
        print(image)


main()
