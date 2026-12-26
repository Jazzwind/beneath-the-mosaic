# 马赛克下，还有字吗？ · Beneath the Mosaic

**一张打过马赛克的截图，能猜出里面的两行字吗？**

[B 站正片《我把两行字打了马赛克，AI 连数字都猜对了》](https://www.bilibili.com/video/BV1jwSjzSEDw/)

小红书分篇 · [猜字篇《我把两行字打了码，AI全猜对了》](https://xhslink.com/o/89inpIKMGL4) · [制作篇《这条AI视频，我为什么让它重剪？》](https://xhslink.com/o/3sZnIko7ldL)

[打开互动实验](https://jazzwind.github.io/beneath-the-mosaic/)　·　[观看 07:27 双篇影片](https://jazzwind.github.io/beneath-the-mosaic/media/film.mp4)　·　[阅读实验档案](实验档案.md)　·　[自己试一次](交付/复现实验提示词.md)

[![马赛克下，还有字吗？点击打开互动实验](assets/cover.jpg)](https://jazzwind.github.io/beneath-the-mosaic/)

实验发起人把自己写的两行字打上马赛克，交给 Codex 猜。他保留了原文，没有透露主题和备选答案。下面是当时提供的整张图片。

![作者提供的原图，1420 × 112 像素](evidence/input.png)

## 先别看答案

1. 在[原图](https://jazzwind.github.io/beneath-the-mosaic/#origin)的第二行找几处上浅下深的空隙。像不像标点？试着把字距从 30 像素改成 28 像素，看看最后一处落在哪儿。
2. 看[第四个字](https://jazzwind.github.io/beneath-the-mosaic/#glyph)上方露出的一丝笔画。在 28 个位置里，只有 3 个比背景深。换个候选，剩下的 25 个位置也能保持空白吗？
3. 在[局部对照](https://jazzwind.github.io/beneath-the-mosaic/#lens)里只换一个字。先猜哪一格会变，再读原图和候选对应的两个数。

<details>
<summary>展开查看交卷原文和核对结果</summary>

```text
高位下拉 95/43 14/14/14
第一组有点吃力，不过总体还好。第二组比较吃力了，其实有点勉强。第三组非常吃力，非常勉强，好吃力啊。
```

第一次提交时，最不确定的是 43 里的 3。原作者随后确认全部猜对。从发图到收到答案，作者记录的用时是 10 分 27 秒。这个时间只包括猜字。

去掉背景后，187 个取样点里有 170 个绿值与候选相同，另 17 个相差 1。颜色可以帮助排除一些候选，无法单独证明原文唯一。这张图的纯色背景、边缘留下的笔画和重复用词都帮了忙。

</details>

## 选一条观看路线

| 从哪里开始 | 能看到什么 |
| --- | --- |
| [B 站完整版](https://www.bilibili.com/video/BV1jwSjzSEDw/) | [04:13 揭晓两行字](https://www.bilibili.com/video/BV1jwSjzSEDw/?t=253) · [04:51 看制作经过](https://www.bilibili.com/video/BV1jwSjzSEDw/?t=291) · [06:24 一句追问，画面重做](https://www.bilibili.com/video/BV1jwSjzSEDw/?t=384) |
| [上篇 · 猜字实验](https://jazzwind.github.io/beneath-the-mosaic/media/part-1.mp4)　04:51 · [小红书](https://xhslink.com/o/89inpIKMGL4) | 从标点推测字距，比较 6,763 个汉字，最后核对数字 |
| [下篇 · 答案之后](https://jazzwind.github.io/beneath-the-mosaic/media/part-2.mp4)　02:36 · [小红书](https://xhslink.com/o/3sZnIko7ldL) | 作者的反馈怎样改变网页、配音和剪辑。片尾可以做一次换字小测 |
| [双篇版](https://jazzwind.github.io/beneath-the-mosaic/media/film.mp4)　07:27 | [04:13 看交卷](https://jazzwind.github.io/beneath-the-mosaic/media/film.mp4#t=253) · [04:51 简述制作经过](https://jazzwind.github.io/beneath-the-mosaic/media/film.mp4#t=291) · [下载 1080p](https://github.com/Jazzwind/beneath-the-mosaic/releases/download/v1.0.0/beneath-the-mosaic-1080p.mp4) |

小红书两篇各自从 00:00 开始。想看猜字过程，选「猜字篇」。想看“十五个什么、五十个什么”这句追问怎样改变剪辑，选「制作篇」。网页播放器会按当前章节显示对应的小红书入口。

[下载完整项目 ZIP](https://github.com/Jazzwind/beneath-the-mosaic/archive/refs/heads/main.zip)，解压后双击 `index.html`，保留同级的 `media` 目录即可离线观看。网页播放器有 23 个跳转点，点「转到 B 站」可以把当前播放位置带到视频链接里。B 站简介按 9 个主题分段。[查看时间对照，按镜头跳转](交付/双平台发布/章节对照.md)。

## 在自己电脑上复算

用 Python 3.10 或更新版本在仓库根目录运行。仅浏览网页和看片无需安装依赖。

```sh
python -m pip install Pillow
python -B analysis/check.py
python -B web/build.py --check
```

第一支脚本从原图取样，核对字形、数字和 58 格的对照结果。第二支从模板、脚本、档案和数据重建首页并核对每个字节。若要重新渲染整套字库，请按[Windows 复算说明](analysis/README.md)操作。

## 项目导航

| 想做什么 | 从这里开始 |
| --- | --- |
| 跟着最初的提问做一遍 | [原始截图](evidence/input.png) · [四段练习提示词](交付/复现实验提示词.md) |
| 查清哪一步是后来补做的 | [五条进度记录、首次提交和 11 条作者提示词节选](archive/prompts.json) · [实验档案](实验档案.md) |
| 核对计算过程 | [分析步骤](analysis/README.md) · [逐格测量](evidence/data.json) · [改变采样位置](evidence/replay.json) |
| 修改网页 | [构建指南](web/README.md) · [页面模板](web/page.html) · [交互脚本](web/js/) · [样式](web/css/) |
| 重绘一个镜头或整部影片 | [影片工程](production/README.md) · [渲染入口](production/film.cjs) · [23 章逐句时间轴](archive/timeline.json) · [剪辑字幕](archive/subtitles.srt) |
| 查阅不同版本的成片与文案 | [投稿文案、封面和分段](交付/双平台发布/发布文案.md) · [B 站章节](交付/双平台发布/B站章节.txt) |

公开档案沿用制作时的章号，保留第 1 至 10、16、22 章。片中按进度消息重绘实验过程，事后复查另行标注。影片使用 Qwen3-TTS 的 Serena 合成普通话解说，配乐由 Sound 为本项目生成。制作工程复用已发布影片的混合音轨。

仅用自有或获准的样本做实验。分享截图时，敏感文字请裁掉或用完全不透明的色块覆盖。

同系列 · [笔尖之外，能从笔杆的动作猜出字吗？](https://github.com/Jazzwind/beyond-the-pen)
