"""Build the self-contained experiment from public files only. No network access."""
import argparse
import base64
import html
import json
import re
from pathlib import Path

from PIL import Image

WEB = Path(__file__).resolve().parent
ROOT = WEB.parent
HOME = ROOT / "index.html"
SOURCE = ROOT / "evidence/input.png"

# Keep the original cascade and the shared script scope. Empty strings preserve
# the paragraph breaks between sections in the distributed HTML.
STYLES = ["base", "", "presenter", "", "archive", "", "lens", "",
          "scan", "", "sampling", "film", ""]
SCRIPTS = ["ui", "samples", "reader", "trials", "", "archive", "", "cinema",
           "", "reveal", "presenter", "", "lens", "", "digits", "", "glyphs",
           "", "chapters", "", ""]
JSON_FILES = {
    "searchData": "film/trace/grid.json",
    "pairData": "film/cut/digits.json",
    "lensData": "film/lens/measure.json",
    "watchData": "archive/timeline.json",
    "retests": "evidence/replay.json",
    "session": "archive/prompts.json",
    "decisions": "web/decisions.json",
    "data": "evidence/data.json",
}


def read(path):
    return path.read_text(encoding="utf-8-sig")


def bundle(kind, parts):
    return "".join(read(WEB / kind / (name + "." + kind)).rstrip("\n") + "\n"
                   if name else "\n" for name in parts)


def number(s):
    # The browser's JSON.stringify writes 1 for 1.0 in the archived measurements.
    value = float(s)
    return int(value) if value.is_integer() else value


def inline_json(value):
    raw = json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    return raw.replace("<", r"\u003c")


def image_samples(data):
    with Image.open(SOURCE) as original:
        im = original.convert("RGB")
    if im.size != (1420, 112):
        raise ValueError("The sample coordinates require the original 1420 × 112 image")
    data["edge"] = [210 - im.getpixel((x, 53))[1] for x in range(216)]
    data["sampleRGB"] = [
        [im.getpixel((x, row["y"])) for x in row["x"]] for row in data["rows"][3:]
    ]
    for row in data["rows"]:
        measured = [im.getpixel((x, row["y"]))[1] for x in row["x"]]
        if measured != row["observed"]:
            raise ValueError(f"Image and measurement disagree at y={row['y']}")


def article(markdown, image):
    """Render only the Markdown forms used by this public experiment."""
    def inline(s):
        return re.sub(r"\[([^\]]+)\]\((https://[^\s)]+)\)",
                      r'<a href="\2">\1</a>', html.escape(s))

    output = []
    for block in re.split(r"\n\s*\n", markdown.strip()):
        lines = block.splitlines()
        heading = re.fullmatch(r"(#{1,4}) (.+)", block)
        picture = re.fullmatch(r"!\[([^\]]*)\]\(evidence/input\.png\)", block)
        if heading:
            tag = "h" + str(len(heading[1]))
            output.append(f"<{tag}>{inline(heading[2])}</{tag}>")
        elif picture:
            output.append(f'<p><img src="{image}" alt="{html.escape(picture[1])}"></p>')
        elif lines[0] == "```text" and lines[-1] == "```":
            body = html.escape("\n".join(lines[1:-1]))
            output.append(f'<pre><code class="language-text">{body}\n</code></pre>')
        elif all(s.startswith("- ") for s in lines):
            output.append("<ul>")
            output.extend(f"<li>{inline(s[2:])}</li>" for s in lines)
            output.append("</ul>")
        elif block.startswith("> "):
            output.append(f"<blockquote>\n<p>{inline(block[2:])}</p>\n</blockquote>")
        else:
            output.append(f"<p>{inline(block)}</p>")
    return "\n".join(output) + "\n"


def build():
    records = {name: json.loads(read(ROOT / path), parse_float=number)
               for name, path in JSON_FILES.items()}
    records["md"] = read(ROOT / "实验档案.md")
    image_samples(records["data"])
    image = "data:image/png;base64," + base64.b64encode(SOURCE.read_bytes()).decode("ascii")
    values = {key: inline_json(value) for key, value in records.items()}
    bili = records["session"]["readingGuide"]["bilibili"]
    if not re.fullmatch(r"BV[A-Za-z0-9]{10}", bili["bvid"]) or bili["url"] != f'https://www.bilibili.com/video/{bili["bvid"]}/':
        raise ValueError("Bilibili URL and BV ID must refer to the same video")
    xhs = records["session"]["readingGuide"]["xiaohongshu"]
    if xhs["guess"]["url"] == xhs["making"]["url"]:
        raise ValueError("The two short films need different links")
    for key in ("guess", "making"):
        note = xhs[key]
        if not re.fullmatch(r"https://xhslink\.com/o/[a-zA-Z0-9_-]+", note["url"]):
            raise ValueError(f"Check the RedNote link for {key}")
        values[key + "Url"] = html.escape(note["url"], quote=True)
        values[key + "Title"] = html.escape(note["title"], quote=True)
    values.update(
        biliUrl=html.escape(bili["url"], quote=True),
        biliTitle=html.escape(bili["title"], quote=True),
        input=image,
        article=article(records["md"], image),
        styles=bundle("css", STYLES).replace("{{input}}", image),
        scan=bundle("js", ["scan", ""]),
        scripts=bundle("js", SCRIPTS),
    )
    template = read(WEB / "page.html")
    slots = re.compile(r"\{\{(\w+)\}\}")
    mismatch = set(slots.findall(template)) ^ set(values)
    if mismatch:
        raise ValueError(f"Check template fields: {sorted(mismatch)}")
    return slots.sub(lambda m: values[m[1]], template).encode("utf8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    option = parser.add_mutually_exclusive_group()
    option.add_argument("--check", action="store_true", help="compare with index.html without writing")
    option.add_argument("--output", type=Path, help="write to a different file instead of index.html")
    args = parser.parse_args()
    result = build()
    if args.check:
        actual = HOME.read_bytes()
        if result != actual:
            pos = next((i for i, (a, b) in enumerate(zip(result, actual)) if a != b),
                       min(len(result), len(actual)))
            line = result.count(b"\n", 0, pos) + 1
            raise SystemExit(f"index.html differs at byte {pos} (line {line})")
        print(f"OK: index.html matches all {len(result)} bytes")
    else:
        destination = args.output or HOME
        destination.write_bytes(result)
        print(f"Wrote {destination.name} ({len(result)} bytes)")


if __name__ == "__main__":
    main()
