"""复算这张图的已知候选与对照。Windows + 微软雅黑 + Python、Pillow、NumPy。

python verify.py            显示核对结果
python verify.py --json     将完整数据作为 UTF-8 JSON 输出
python verify.py --write    更新本目录的 data.json

这是给定两行文字后的数值复核。字形、字号和采样参数来自本次实验，
不含根据语境提出候选的步骤。其他字体版本可能给出不同的像素值。
"""

import argparse
import ctypes as ct
from ctypes import wintypes
import json
from pathlib import Path
import sys
import uuid

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent
LINES = [
    "高位下拉 95/43 14/14/14",
    "第一组有点吃力，不过总体还好。第二组比较吃力了，其实有点勉强。第三组非常吃力，非常勉强，好吃力啊。",
]
SIZE = 28
BG = 210
Y = [[13, 28, 39], [64, 76]]
N = [22, 78]
# 覆盖度分成 17 档。这里沿用原实验拟合的每档绿色通道衰减量。
LOSS = np.array([0, 10, 21, 30, 41, 50, 60, 70, 80, 91, 100, 110, 120, 133, 146, 159, 188])


# 通过 Windows 系统的 DirectWrite 获取灰度字形，避免更换渲染器带来的差异。
P, I, U, H, F = ct.c_void_p, ct.c_int32, ct.c_uint32, ct.c_uint16, ct.c_float


class GlyphRun(ct.Structure):
    _fields_ = [
        ("face", P), ("size", F), ("count", U), ("indices", P),
        ("advances", P), ("offsets", P), ("sideways", I), ("bidi", U),
    ]


def call(obj, slot, types=(), *args, result=I):
    """按 COM 接口方法序号调用。默认返回 HRESULT，失败时中断。"""
    address = ct.cast(obj, ct.POINTER(ct.POINTER(P)))[0][slot]
    value = ct.WINFUNCTYPE(result, P, *types)(address)(obj, *args)
    if result is I and value < 0:
        raise OSError(f"DirectWrite slot {slot}: 0x{value & 0xffffffff:08X}")
    return value


def output(obj, slot, types=(), *args):
    dest = P()
    call(obj, slot, types + (P,), *args, ct.byref(dest))
    return dest


class YaHei:
    def __init__(self):
        self.dll = ct.WinDLL("dwrite")
        # IDWriteFactory2，使用支持灰度抗锯齿的 CreateGlyphRunAnalysis。
        iid = uuid.UUID("0439fc60-ca44-4994-8dee-3a9af7b732ec").bytes_le
        self.factory = P()
        hr = self.dll.DWriteCreateFactory(0, ct.create_string_buffer(iid), ct.byref(self.factory))
        if hr < 0:
            raise OSError(f"DWriteCreateFactory: 0x{hr & 0xffffffff:08X}")
        collection = P()
        call(self.factory, 3, (P, I), ct.byref(collection), 0)
        idx, exists = U(), I()
        call(collection, 5, (ct.c_wchar_p, P, P), "Microsoft YaHei", ct.byref(idx), ct.byref(exists))
        if not exists.value:
            raise RuntimeError("系统未找到微软雅黑。请在安装该字体的 Windows 设备运行。")
        family = output(collection, 4, (U,), idx)
        font = output(family, 7, (I, I, I), 400, 5, 0)
        self.face = output(font, 13)
        for obj in (font, family, collection):
            call(obj, 2, result=U)
        metrics = (H * 10)()
        call(self.face, 8, (P,), ct.byref(metrics), result=None)
        self.units = metrics[0]

    def close(self):
        for obj in (self.face, self.factory):
            call(obj, 2, result=U)

    def draw(self, ch, x=0, measure=False):
        index = H()
        call(self.face, 11, (P, U, P), ct.byref(U(ord(ch))), 1, ct.byref(index))
        advance = F(SIZE)
        run = GlyphRun(self.face, SIZE, 1, ct.addressof(index), ct.addressof(advance), None, 0, 0)
        # NATURAL_SYMMETRIC，默认网格拟合，灰度抗锯齿，基线 y = 0。
        analysis = output(self.factory, 30, (P, P, I, I, I, I, F, F),
                          ct.byref(run), None, 5, 0, 0, 1, x, 0)
        try:
            rect = wintypes.RECT()
            call(analysis, 3, (I, P), 0, ct.byref(rect))
            ink = np.zeros((rect.bottom - rect.top, rect.right - rect.left), np.uint8)
            if ink.size:
                call(analysis, 4, (I, P, P, U), 0, ct.byref(rect), ink.ctypes.data, ink.size)
        finally:
            call(analysis, 2, result=U)
        width = SIZE
        if measure:
            metrics = (I * 7)()
            call(self.face, 10, (P, U, P, I), ct.byref(index), 1, ct.byref(metrics), 0)
            width = SIZE * metrics[1] / self.units
        return rect.left, rect.top, ink, width


def glyph_library(font):
    """每字保留相对基线 y = −24…+6 的 31 行、x = 0…27 的 28 列。"""
    characters = "".join(bytes((i, j)).decode("gb2312", errors="ignore")
                         for i in range(176, 248) for j in range(161, 255)) + "，。、？："
    library = {}
    for ch in characters:
        x, y, ink, _ = font.draw(ch)
        tile = np.zeros((32, 32), np.uint8)
        tile[25+y:25+y+ink.shape[0], 2+x:2+x+ink.shape[1]] = ink
        library[ch] = tile[1:, 2:30].copy()
    return library


def block_values(mask, bands, count):
    """18 × 18 像素的窗口内每隔 2 像素采一次，求 9 × 9 个值的均值。"""
    samples = LOSS[np.rint(mask[::2, ::2].astype(float) / 255 * 16).astype(int)]
    samples = np.pad(samples, ((0, bands*9 - len(samples)), (1, 20)))
    columns = samples.reshape(bands, 9, -1).sum(axis=1).T / 81
    k = np.arange(count)
    pos = 1 + k[:, None]*9 + np.arange(9)
    # 用邻列窗口线性插值，补偿横向逐渐变化的采样偏移。
    z = (k - 18.5) / 73
    middle = columns[pos].sum(axis=1)
    adjacent = columns[pos + np.sign(z).astype(int)[:, None]].sum(axis=1)
    loss = middle + (adjacent - middle)*np.abs(z)[:, None]
    return np.floor(BG - loss).astype(int).T


def first(text, font):
    # 第一行混有比例宽度的数字和斜杠，保留每次排版时的小数横坐标。
    mask = np.zeros((54, 540))
    cursor = 18
    for ch in text:
        x, y, ink, width = font.draw(ch, x=cursor, measure=True)
        y += 39
        mask[y:y+ink.shape[0], x:x+ink.shape[1]] += ink
        cursor += width
    return block_values(mask, 3, N[0])


def second(text, library):
    # 第二行基线是 y = 77。顶行 y = 53 留作独立线索，块采样从 y = 54 开始。
    mask = np.pad(np.hstack([library[ch] for ch in text])[1:], ((0, 0), (18, 52)))
    return block_values(mask, 2, N[1])


def verify(font):
    with Image.open(ROOT / "input.png") as image:
        if image.size != (1420, 112) or image.mode != "RGB":
            raise ValueError("请使用本次实验随附的 1420 × 112 RGB PNG。")
        green = np.asarray(image, dtype=int)[:, :, 1]

    library = glyph_library(font)
    top = np.stack([v[0] for v in library.values()]) * 0.63
    top_hits, shortlists = [], []
    for j in range(7):
        x = 18 + j*SIZE
        error = np.abs(top - (BG - green[53, x:x+SIZE])).sum(axis=1)
        candidates = "".join(ch for ch, e in zip(library, error) if e < 4)
        top_hits.append(len(candidates))
        shortlists.append(candidates if len(candidates) <= 40 else None)

    def render(line, text):
        return first(text, font) if line == 0 else second(text, library)

    predicted = [render(i, s) for i, s in enumerate(LINES)]
    observed, rows, differences = [], [], []
    for i, ys in enumerate(Y):
        k = np.arange(N[i])
        xs = 9 + 18*k + 2*(k >= 49)
        actual = green[np.ix_(ys, xs)]
        observed.append(actual)
        for y, obs, pred in zip(ys, actual, predicted[i]):
            rows.append(dict(y=y, x=xs.tolist(), observed=obs.tolist(), predicted=pred.tolist()))
        differences.extend((predicted[i] - actual)[actual != BG].tolist())

    # 每次只替换一个字或数字。窗口为连续 6 列，先读上排再读下排。
    windows = []
    for label, i, k, word, alt in [
        ("开头", 1, 1, "第一组", "第一次"), ("数字", 0, 7, "95/43", "95/45"),
        ("中段", 1, 38, "其实", "确实"), ("句尾", 1, 71, "吃力啊", "吃力了"),
    ]:
        other = render(i, LINES[i].replace(word, alt, 1))
        roi = np.s_[-2:, k:k+6]
        windows.append(dict(label=label, word=word, alt=alt, startColumn=k, y=Y[i][-2:],
                            observed=observed[i][roi].flatten().tolist(),
                            predicted=predicted[i][roi].flatten().tolist(),
                            alternative=other[roi].flatten().tolist()))

    # 每个数字分别替换为 0…9，求第一行全部 66 格的绿色通道残差平方和。
    digit_tests = []
    for j, digit in enumerate(LINES[0]):
        if digit.isdigit():
            scores = []
            for d in "0123456789":
                variant = LINES[0][:j] + d + LINES[0][j+1:]
                scores.append(int(np.square(first(variant, font) - observed[0]).sum()))
            digit_tests.append(dict(position=j+1, digit=digit, scores=scores))

    summary = dict(sampled=sum(len(r["x"]) for r in rows), foreground=len(differences),
                   exact=differences.count(0), minusOne=differences.count(-1),
                   plusOne=differences.count(1), maxAbs=max(map(abs, differences)))
    glyphs = {ch: library[ch].tolist() for ch in LINES[1][:7] + "策笺算虎卣老"}
    return dict(lines=LINES, rows=rows, windows=windows, glyphs=glyphs, topHits=top_hits,
                topCandidates=shortlists, digitTests=digit_tests, summary=summary,
                font="Microsoft YaHei", size=SIZE, hanziCount=len(library)-5,
                punctuationCount=5, channel="G", background=BG)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    options = parser.add_mutually_exclusive_group()
    options.add_argument("--json", action="store_true", help="输出完整 JSON")
    options.add_argument("--write", action="store_true", help="更新相邻的 data.json")
    args = parser.parse_args()
    if sys.platform != "win32":
        parser.error("需要 Windows 系统的 DirectWrite 和微软雅黑。")
    face = YaHei()
    try:
        data = verify(face)
    finally:
        face.close()
    encoded = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    if args.write:
        (ROOT / "data.json").write_text(encoded, encoding="utf-8")
    if args.json:
        sys.stdout.buffer.write(encoded.encode("utf-8"))
    else:
        print(data["summary"])
        print("topHits", data["topHits"])
        for entry in data["digitTests"]:
            print("digit", entry["position"], entry["digit"], entry["scores"])
        for entry in data["windows"]:
            print(entry["label"], "max abs", *[max(abs(v-g) for v, g in zip(entry[key], entry["observed"]))
                                               for key in ("predicted", "alternative")])
