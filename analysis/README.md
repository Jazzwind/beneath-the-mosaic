# 从原图复核五组数据

脚本都以这张得到原作者确认的[打码截图](../evidence/input.png)为样本。先用保存下来的候选检查计算过程，再决定要不要重新渲染字体。想自己猜一次，可以先读[复现实验提示词](../交付/复现实验提示词.md)。

## 只核对数值

需要 Python 3.10 或以上版本。在仓库根目录运行下面两条命令。无须安装 Windows 字体。

```sh
python -m pip install Pillow
python -B analysis/check.py
```

程序直接从 PNG 读出绿色通道，将像素与归档中的坐标、候选颜色逐项比对。如果一项不符就退出并标明位置。它也会用已保存的 25 个字形重新计算上沿误差、对 100 组数字重新计分。

| 看什么 | 可以核对的结果 |
| --- | --- |
| 整图的五排取样点 | 222 个点去掉 35 个背景点后，170 个完全相同，17 个相差 1 |
| 第四个字的 28 列上沿 | 演示用的 25 个字中，“有”的累计绝对误差最小，为 1.32 |
| 第一行的六个取样点 | 对 00 至 99 各自计算平方差之和，95 最小 |
| 第二行右侧的两排 | 原位、右移两像素、按位置加权，分别有 13、15、50 个格子的绿值与原图相同 |

### 为什么两个分母不一样

全图统计排除原图绿值恰好等于背景值 210 的点。右侧窗口从第 50 列取到第 78 列，上下两排共 58 格，连空白也算。比较方法时固定原图的取样点，只改候选的计算方式。三个数字来自已知全文后的对照试验。

## 重新渲染本次字库

在装有微软雅黑和 DirectWrite 的 Windows 系统上运行。程序把原图与五个脚本复制到临时目录，依次重算并逐项比较 JSON，原文件保持不变。

```powershell
python -m pip install numpy Pillow
python -B analysis/check.py --render
```

| 步骤 | 源码 | 输出 |
| --- | --- | --- |
| 字体、字距、整行候选 | [verify.py](../evidence/verify.py) | [data.json](../evidence/data.json) |
| 取样偏移、替换词组 | [replay.py](../evidence/replay.py) | [replay.json](../evidence/replay.json) |
| 扫描 6,763 个汉字和 5 个标点，保留 25 个演示字形 | [grid.py](../film/trace/grid.py) | [grid.json](../film/trace/grid.json) |
| 数字、单位、首字候选 | [digits.py](../film/cut/digits.py) | [digits.json](../film/cut/digits.json) |
| 58 格对照、三种填法 | [measure.py](../film/lens/measure.py) | [measure.json](../film/lens/measure.json) |

显示脚本中的 28 像素字距、采样位置和候选句子都是这个案例的参数。字体版本、字号或缩放不同，结果可能有差别。直接运行末三支脚本会写入相应的 JSON，做复核时用上面的临时目录模式即可。
