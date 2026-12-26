# 马赛克下，还有字吗？ · Beneath the Mosaic

一张宽 1420 像素的打码截图，两行字，没有原文提示。先看下方的图，试着找出第二行里像标点的地方。

[打开互动实验](https://jazzwind.github.io/beneath-the-mosaic/)　·　[播放 07:27 双篇影片](https://jazzwind.github.io/beneath-the-mosaic/media/film.mp4)　·　[直接看制作篇](https://jazzwind.github.io/beneath-the-mosaic/media/film.mp4#t=291)　·　[下载 1080p](https://github.com/Jazzwind/beneath-the-mosaic/releases/download/v1.0.0/beneath-the-mosaic-1080p.mp4)

[![马赛克下，还有字吗？点击打开互动实验](assets/cover.jpg)](https://jazzwind.github.io/beneath-the-mosaic/)

![作者提供的原图](evidence/input.png)

## 两种看法

**上篇 · 猜字　00:00**　先把标点找回来。切换 30 和 28 像素的字距，再把不同的候选放进第四个位置，比较漏在马赛克上方的一排像素。网页里的每个例子都可以暂停或重试。

**下篇 · 答案之后　04:51**　由 AI 第一人称讲述成片经历。作者问的“十五个什么，五十个什么”，让一组数字变回原图上能数的方格。另一次看片发现，后做的试验被剪到了前面。回看最初的消息，才把镜头排回原位。

[阅读实验档案与 11 条提示词节选](实验档案.md) · [查看公开对话记录](archive/prompts.json) · [逐句时间轴](archive/timeline.json) · [剪辑字幕](archive/subtitles.srt)

## 离线查看

下载仓库的 [ZIP](https://github.com/Jazzwind/beneath-the-mosaic/archive/refs/heads/main.zip) 并解压，双击 `index.html`。请保留同目录的 `media/film.mp4`。视频已有画内字幕，单独存放的剪辑字幕无需再导入。网页交互无需登录、联网服务或 API 密钥。

## 查证一步

| 想验证的事 | 已保存的数据 | 复核脚本 |
| --- | --- | --- |
| 颜色、字距、字库与整行拟合 | [取样表](evidence/data.json) | [verify.py](evidence/verify.py) |
| 改变取样位置有什么影响 | [取样对照](evidence/replay.json) | [replay.py](evidence/replay.py) |
| 第四个字怎样筛选 | [25 个演示字形](film/trace/grid.json) | [grid.py](film/trace/grid.py) |
| 数字与单位怎样比较 | [100 个数字候选](film/cut/digits.json) | [digits.py](film/cut/digits.py) |
| 右侧 58 格怎么算 | [局部对照](film/lens/measure.json) | [measure.py](film/lens/measure.py) |

网页已经内嵌结果。重新测量时，使用有微软雅黑和 DirectWrite 的 Windows 环境，在项目副本根目录运行以下命令。字体和渲染环境的差别可能影响数值。

```powershell
python -m pip install numpy pillow
python -B evidence/verify.py
python -B evidence/replay.py
python -B film/trace/grid.py
python -B film/cut/digits.py
python -B film/lens/measure.py
```

## 来源与边界

作者提供并核对了这张图片中的文字。上篇按五条进度记录和保留的对照重绘，补做试验在相应场景单独标注。本次结果只适用于这个样本。请只对自有或获授权的素材做实验，公开截图前将确需保密的文字彻底覆盖。

页面与动画由代码生成，普通话女声使用 Qwen3-TTS 的 Serena 合成，器乐配乐由 Sound 为本项目生成。公开版只收录必要的提示词节选和可复核材料，完整对话、账户信息、独立录音与模型未打包。
