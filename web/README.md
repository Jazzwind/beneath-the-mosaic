# 修改和重建互动页

想直接体验实验，打开[在线页面](https://jazzwind.github.io/beneath-the-mosaic/)或双击仓库根目录的 `index.html`。网页不需要服务器。点开影片时播放器会读取相邻目录中的 `media/film.mp4`。

首页的「B 站看正片」打开[作者发布的视频](https://www.bilibili.com/video/BV1jwSjzSEDw/)。播放器内的「转到 B 站」会暂停本地影片，并在链接中附上当前秒数。页面不预加载站外播放器，离线时可照常看本地影片。

视频标题、BV 号和地址在 [archive/prompts.json](../archive/prompts.json) 的 `readingGuide.bilibili` 中。构建脚本会核对 BV 号和链接，再生成首页、播放器和加载失败提示里的入口。换片后还应检查 [实验档案](../实验档案.md)、[章节对照](../交付/双平台发布/章节对照.md)和解说稿里的时间点。

小红书分篇 · [猜字篇](https://xhslink.com/o/89inpIKMGL4) · [制作篇](https://xhslink.com/o/3sZnIko7ldL)

小红书的两条链接和标题保存在 `readingGuide.xiaohongshu` 中，`guess` 对应猜字篇，`making` 对应制作篇。播放器按第 16 章的起点切换笔记。分篇重新剪过，各自从零计时，因此只传笔记链接。点击链接会暂停本页影片。打开小红书时可能需要登录。

## 从零重建

在仓库根目录使用 Python 3.10 或更新版本。安装 Pillow 后就可以离线构建，不需要另装 JavaScript 工具。

```sh
python -m pip install Pillow
python web/build.py --check
```

`--check` 只在内存中构建，逐字节对比 [index.html](../index.html)。若有出入，会报告第一个不同字节的位置和行号。要试改动，先写到同目录的另一个文件，浏览器打开后仍能找到影片。

```sh
python web/build.py --output preview.html
```

确认改动后，重新生成正式入口并核对。提交时一起保留修改过的源文件与生成的首页，预览文件可留在本地。

```sh
python web/build.py
python web/build.py --check
```

## 从哪里改

| 想改的部分 | 对应源文件 |
| --- | --- |
| 页面文案、按钮、各节位置、分享卡片 | [page.html](page.html) |
| 封面的打码滑杆 | [scan.js](js/scan.js) · [scan.css](css/scan.css) |
| 取样框、字距、色块、逐字核对 | [samples.js](js/samples.js) · [trials.js](js/trials.js) · [sampling.css](css/sampling.css) |
| 筛选第四个字与首行数字试排 | [glyphs.js](js/glyphs.js) · [digits.js](js/digits.js) |
| 三组分句、右侧 58 格的取样对照 | [lens.js](js/lens.js) · [lens.css](css/lens.css) |
| 影片章节与返回实验的跳转 | [cinema.js](js/cinema.js) · [chapters.js](js/chapters.js) · [film.css](css/film.css) |
| 16 幕演示及键盘控制 | [presenter.js](js/presenter.js) · [presenter.css](css/presenter.css) |
| 阅读器、公开消息、判断依据 | [reader.js](js/reader.js) · [archive.js](js/archive.js) · [decisions.json](decisions.json) |
| 构建顺序、数据注入和文稿排版 | [build.py](build.py) |

例如想调整动画，先改 [scan.js](js/scan.js) 里的绘制逻辑，生成预览页后拖动滑杆到最左、中央和最右，分别检查打码图、分界线和完整字形。所有脚本按构建清单的次序拼接，除封面函数外共享一个函数作用域。增加脚本时把文件名添加到 `SCRIPTS` 清单，样式则添加到 `STYLES`。清单中的空字符串用于保留段落间的空行。

## 数据如何进入页面

- [输入截图](../evidence/input.png)只需维护一份。构建时重新取样第二行上沿和两排 RGB，核对[测量表](../evidence/data.json)每个观测点的绿色通道值，再将原图内嵌到相应区域。
- [档案正文](../实验档案.md)同时用于阅读器和 Markdown 导出。内置排版只处理现有文稿用到的标题、段落、引用、无序列表、文本代码块、HTTPS 链接和原图。扩展文稿格式时可在 `article()` 中加入对应规则。
- [公开提示词节选](../archive/prompts.json)、[解说时间轴](../archive/timeline.json)、[复测结果](../evidence/replay.json)与 [字形](../film/trace/grid.json)、[数字](../film/cut/digits.json)、[取样窗口](../film/lens/measure.json)三个实验的数据直接取自公开文件。修改提示词或时间轴时，同步检查档案正文引用的段落和片中时间。上篇共 15 章，下篇从第 16 章、04:51 开始。
- 构建过程统一使用 UTF-8 和 LF。检查命令保留对输出文件的严格字节比较。
