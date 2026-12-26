"""第二版补做的对照。用已知全文测量改一处条件的影响。

Windows + 微软雅黑 + Python 3 + NumPy + Pillow
python -B evidence/replay.py         与存档核对
python -B evidence/replay.py --write 更新本目录的 replay.json
"""

import argparse
import json
import sys

import numpy as np

sys.dont_write_bytecode = True
import verify as v


def score(predicted, observed):
    diff = predicted - observed
    return {
        "count": int(diff.size),
        "exact": int(np.sum(diff == 0)),
        "maxAbs": int(np.max(np.abs(diff))),
        "sumSquared": int(np.sum(diff**2)),
    }


def edges(green, library):
    values = np.stack([glyph[0] for glyph in library.values()]) * 0.63
    edge = []
    for j, letter in enumerate(v.LINES[1][:7]):
        x = 18 + 28 * j
        measured = v.BG - green[53, x:x+28]
        active = measured != 0
        errors = np.abs(measured - values)
        pred = library[letter][0] * 0.63
        edge.append({
            "slot": j+1, "x0": x, "letter": letter,
            "darkX": (np.flatnonzero(active)+x).tolist(),
            "observedLoss": measured[active].tolist(),
            "predictedLossAtDarkX": pred[active].round(2).tolist(),
            "totalAbs": round(float(np.abs(measured - pred).sum()), 2),
            "onlyDarkHits": int(np.count_nonzero(errors[:, active].sum(axis=1) < 4)),
            "allHits": int(np.count_nonzero(errors.sum(axis=1) < 4)),
        })
    return edge


def shift_tests(text, library, observed, final):
    # 固定已知全文、灰度量化表和原图观测坐标。只改候选的采样规则。
    # 顶行 y=53 留作边缘测试。y=54…89 含两排 18 像素色块。
    masks = np.hstack([library[ch] for ch in text])[1:]
    mask = np.pad(masks, ((0, 6), (18, 52)))
    loss = v.LOSS[np.rint(mask.astype(float)/255*16).astype(int)]
    results = []

    def record(label, predicted):
        results.append({
            "method": label,
            "left": score(predicted[:, :49], observed[:, :49]),
            "right": score(predicted[:, 49:], observed[:, 49:]),
        })

    for step, dx in [(1, 0), (2, 0), (2, 2)]:
        # x 上始终取 78 格，每格宽 18。dx=2 时向右挪 2 像素。
        sampled = loss[::step, dx:dx+18*78:step]
        n = 18 // step
        means = sampled.reshape(2, n, 78, n).mean(axis=(1, 3))
        forecast = np.floor(v.BG - means).astype(int)
        forecast[:, 0] = v.BG
        record(f"step_{step}_dx_{dx}", forecast)

    record("weighted_neighbors", final)
    return results


def rebuild():
    saved = json.loads((v.ROOT / "data.json").read_text("utf-8"))
    with v.Image.open(v.ROOT / "input.png") as im:
        green = np.array(im, dtype=int)[:, :, 1]
    k = np.arange(78)
    xs = 9 + 18*k + 2*(k >= 49)
    observed = green[np.ix_([64, 76], xs)]
    face = v.YaHei()
    try:
        library = v.glyph_library(face)
    finally:
        face.close()
    text = v.LINES[1]
    pred = v.second(text, library)
    edge = edges(green, library)
    if (saved["lines"] != v.LINES or
            observed.tolist() != [row["observed"] for row in saved["rows"][3:]] or
            pred.tolist() != [row["predicted"] for row in saved["rows"][3:]] or
            [r["allHits"] for r in edge] != saved["topHits"]):
        raise RuntimeError("本机复算与首版数据有差异，请核对字体、样本和软件版本。")

    comparisons = []
    for original, replacements in [
        ("第一组", ["第一天", "第一周", "第一局", "第一段", "第一场", "第一眼", "第一次"]),
        ("不过总体还好", ["不过还是可以", "不过还算轻松"]),
        ("比较吃力了", ["已经吃力了", "有点吃力了"]),
        ("其实有点勉强", ["确实有点勉强", "其实帅点勉强"]),
        ("非常勉强", ["非常困难", "非常费劲", "非常辛苦"]),
    ]:
        assert text.count(original) == 1
        for variant in replacements:
            assert len(original) == len(variant)
            changed = v.second(text.replace(original, variant), library)
            comparisons.append({"original": original, "variant": variant,
                                **score(changed, observed)})
    other = v.second(text.replace("其实有", "其实帅"), library)
    ambiguous = [{"x": int(xs[col]), "y": [64, 76][row],
                  "observed": int(observed[row, col]), "有": int(pred[row, col]),
                  "帅": int(other[row, col])} for row, col in np.argwhere(pred != other)]
    return {
        "schemaVersion": 1,
        "scope": "第二版已知全文后的对照复算。初次猜测时没有这些补测统计。",
        "units": {
            "edge": "y=53，先只查有墨迹的位置，再查字框全部 28 列。共 6768 项，绝对差总和小于 4。",
            "shifts": "第二行 156 个绿值样本含背景。左侧 k=0…48 共 98 个，右侧 k=49…77 共 58 个。",
            "baseline": "原候选在第二行全部 156 个绿值样本上的误差。",
            "phrases": "只替换指定词组后，按原候选相同口径计分。",
            "ambiguous": "中段「其实有」换成「其实帅」后，列出预测发生变化的全部坐标。",
        },
        "edge": edge, "shifts": shift_tests(text, library, observed, pred),
        "baseline": score(pred, observed), "phrases": comparisons, "ambiguous": ambiguous,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if sys.platform != "win32":
        parser.error("复算依赖 Windows DirectWrite，其他平台可直接读取 replay.json")
    output = rebuild()
    destination = v.ROOT / "replay.json"
    if args.write:
        destination.write_text(json.dumps(output, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")
    if output != json.loads(destination.read_text("utf-8")):
        raise RuntimeError("本次复算有差异，请检查参数或字体版本。")
    print("OK", len(output["edge"]), "slots,", len(output["shifts"]), "samplers,",
          len(output["phrases"]), "phrase variants")
