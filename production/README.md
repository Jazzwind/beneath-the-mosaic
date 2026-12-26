# 重绘《马赛克下，还有字吗？》

先在 B 站看成片里的两个镜头。[05:45 换一个字](https://www.bilibili.com/video/BV1jwSjzSEDw/?t=345) · [06:43 核对 58 格](https://www.bilibili.com/video/BV1jwSjzSEDw/?t=403)

试着重绘第 345 秒。网页里的“组”换成了“次”，对照格里的绿值从 146 变成 171。再看第 403 秒，右边的 58 格里有哪些位置打上了勾？这两个镜头分别使用公开网页的截图和逐格测量数据。它们共用同一份[章节与字幕时间轴](../archive/timeline.json)。

小红书分篇 · [猜字篇](https://xhslink.com/o/89inpIKMGL4) · [制作篇](https://xhslink.com/o/3sZnIko7ldL)

两条短片分别有自己的时间轴。对照[猜字篇](../archive/part-1.json)或[制作篇](../archive/part-2.json)时从本篇 00:00 起算。下文的渲染时间取自双篇完整版。

## 从一个镜头开始

准备 Node.js 20 或更新版本、npm、带 libx264 和 AAC 的 FFmpeg，确保 `ffmpeg` 与 `ffprobe` 都可从终端运行。原片在 Windows 上使用微软雅黑和 Segoe UI。其他系统可以安装 Noto Sans CJK SC、思源黑体或使用苹方。字体替换会改变字间距，第 6 章的字体试排也可能与原片不同。

请下载[完整仓库](https://github.com/Jazzwind/beneath-the-mosaic/archive/refs/heads/main.zip)，解压后在仓库根目录运行。

```sh
cd production
npm install --no-audit --no-fund
node film.cjs list
node film.cjs still 104 161 345 403
node film.cjs frame 6 15
node film.cjs chapter 2
```

- `list` 显示章节编号、起止秒数和标题。编号从 1 开始，下篇从第 16 章的 291 秒开始。
- `still` 接受一个或多个全片秒数，范围为 0 到 447，右端不含。小数向下取到最近的帧。文件名如 `work/still-06-02496.jpg`，分别标明章节和从零开始的全片帧号。
- `frame 6 15` 导出第 6 章开始后第 15 秒的画面。这一章从第 89 秒开始，所以等同于 `still 104`。
- `chapter 2` 重绘第 2 章，输出无声画面 `work/scene-02.mp4`，再从[公开成片](../media/film.mp4)取出对应的 9 秒混合声音，输出有声版 `work/chapter-02.mp4`。可同时指定多个章节，如 `chapter 6 9 21`。
- `node film.cjs sample` 输出 23 章各自中点的画面，适合先检查字体、布局与数据。

## 导出或更新全片

在 `production` 目录内运行以下命令，建议预留至少 1 GB 磁盘空间。

```sh
node film.cjs film
```

程序依次重绘 23 个章节，输出 1920 × 1080、24 帧每秒、共 10,728 帧的 H.264 画面。合成时直接复用公开成片里的 AAC 混合音轨与 23 个章节标记，生成 `work/film.mp4`。字幕已画在画面里，第 14 章用揭晓的原文做字幕。[独立 SRT](../archive/subtitles.srt) 仅供剪辑参考。无需语音模型，也不包含分轨录音。

若已经生成全部 `scene-*.mp4`，只改了第 9 章，仍保持时长不变，可以仅重绘该章，再合成全片。

```sh
node film.cjs chapter 9
node film.cjs assemble
```

再次运行会更新 `work/` 内同名文件，公开成片保持原样。此工程按 447 秒的成片定时。若要改变时长，请同时调整镜头计时、字幕、声音和章节标记。不同的渲染库、字体和编码器可能使输出画面或字节与原片有差异。

## 对照源码

| 内容 | 从这里读 |
| --- | --- |
| 读取时间轴、采样画面、合成视频 | [film.cjs](film.cjs) |
| 图形、字幕、背景与章节调度 | [render.cjs](render.cjs) 中的 `scene` 和 `draw`。上篇部分镜头保留初版动画时长，用 `drawingSeconds` 换算到最终的配音时间 |
| 开场的马赛克和第一行数字 | [sequence.cjs](sequence.cjs) 和 [100 个数字候选](../film/cut/digits.json) |
| 方格如何取平均色 | [principle.cjs](principle.cjs) |
| 标点定位与字形筛选 | [grid.cjs](grid.cjs) 和 [25 个演示字形](../film/trace/grid.json) |
| 三组文字的位置、58 格的匹配、绿值之差与原文揭晓 | [focus.cjs](focus.cjs) 和 [局部测量](../film/lens/measure.json) |
| 下篇的八个镜头 | [making.cjs](making.cjs)、[网页截图](web/)、[波形柱高度数据](bars.json) 与 [片尾二维码矩阵](qr.json) |

网页截图只包含动画实际取用的区域。第 19 和 22 章的回顾小图直接从仓库成片提帧。波形图只保留两个画面使用的 475 个幅度值。原始截图、取样表和复核脚本见 [evidence](../evidence/)。片中的补测和剪辑示意用于解释已完成的实验。
