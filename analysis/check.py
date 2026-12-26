"""Read-only checks of the published example. Add --render for a Windows rerun."""
import argparse
from collections import Counter
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
TESTS = [
    ("evidence/verify", "evidence/data", ["--write"]),
    ("evidence/replay", "evidence/replay", ["--write"]),
    ("film/trace/grid", "film/trace/grid", []),
    ("film/cut/digits", "film/cut/digits", []),
    ("film/lens/measure", "film/lens/measure", []),
]


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def expect(actual, reference, note):
    if actual != reference:
        raise ValueError(f"{note} differs from reference")


def check():
    data, replay, grid, digits, lens = [read(ROOT / (name + ".json")) for _, name, _ in TESTS]
    with Image.open(ROOT / "evidence/input.png") as image:
        expect(image.size, (1420, 112), "image dimensions")
        green = image.convert("RGB").getchannel("G")

    def sample(xs, ys):
        return [[green.getpixel((x, y)) for x in xs] for y in ys]

    background = green.getpixel((0, 0))
    expect(background, data["background"], "background")
    diffs = []
    for row in data["rows"]:
        values = sample(row["x"], [row["y"]])[0]
        expect(values, row["observed"], f"row {row['y']}")
        expect(len(row["predicted"]), len(values), "row length")
        diffs.extend(p - v for p, v in zip(row["predicted"], values) if v != background)
    counts = Counter(diffs)
    results = dict(sampled=sum(len(r["x"]) for r in data["rows"]), foreground=len(diffs),
                   exact=counts[0], minusOne=counts[-1], plusOne=counts[1], maxAbs=max(map(abs, diffs)))
    expect(results, data["summary"], "foreground totals")
    print("Foreground samples:", results)

    edge = replay["edge"][3]
    x0 = edge["x0"]
    target = [background - green.getpixel((x, 53)) for x in range(x0, x0 + 28)]
    expect(target, grid["target"], "upper edge of fourth character")
    errors = {}
    for ch in grid["order"]:
        pred = [round(v * .63, 2) for v in grid["glyphs"][ch][0]]
        expect(pred, grid["predicted"][ch], "edge prediction")
        errors[ch] = round(sum(abs(v - u) for v, u in zip(pred, target)), 2)
    expect(errors, grid["errors"], "edge comparisons")
    expect(edge["allHits"], data["topHits"][3], "recorded hit count for full alphabet")
    print("Best of the", len(errors), "displayed glyphs:", min(errors, key=errors.get),
          "error", min(errors.values()))

    observed = sample(digits["positions"]["x"], digits["positions"]["y"])
    expect(observed, digits["observed"], "number samples")
    expect(sorted(t["pair"] for t in digits["trials"]), [f"{i:02}" for i in range(100)], "digit pairs")
    for t in digits["trials"]:
        loss = [[(v - p) ** 2 for v, p in zip(row, pred)]
                for row, pred in zip(observed, t["green"])]
        expect(sum(map(sum, loss)), t["sse"], t["pair"])
    print("Best pair on six samples:", min(digits["trials"], key=lambda t: t["sse"])["pair"])

    matrix = sample(lens["xs"], lens["ys"])
    expect(matrix, lens["original"], "right window")
    for label, saved in zip(["unshifted", "shifted", "weighted"], replay["shifts"][1:]):
        exact = sum(v == p for row, pred in zip(matrix, lens[label]) for v, p in zip(row, pred))
        expect(exact, saved["right"]["exact"], label)
        print(f"{label}: {exact} / {sum(map(len, matrix))}")


def render():
    if sys.platform != "win32":
        raise SystemExit("--render requires Windows, DirectWrite and Microsoft YaHei.")
    with TemporaryDirectory() as folder:
        copy = Path(folder)
        (copy / "evidence").mkdir()
        shutil.copyfile(ROOT / "evidence/input.png", copy / "evidence/input.png")
        for script, output, args in TESTS:
            src = script + ".py"
            dest = output + ".json"
            (copy / src).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / src, copy / src)
            subprocess.run([sys.executable, "-B", src, *args], cwd=copy,
                           stdout=subprocess.DEVNULL, check=True)
            expect(read(copy / dest), read(ROOT / dest), dest)
            print("Recomputed", dest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render", action="store_true", help="Recompute five JSON files in a temporary directory")
    args = parser.parse_args()
    check()
    if args.render:
        render()
