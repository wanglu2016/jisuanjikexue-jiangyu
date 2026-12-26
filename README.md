# 计算机科学疆域图

一颗正在运行的芯片。512 个发现是 512 个单元，三十国是三十个分区，816 条线是谁靠着谁。拖动年份，看它从一片空白的硅长到今天；放大进去，有三十二个单元里的算法正在自己跑。

**在线看：<https://wanglu2016.github.io/jisuanjikexue-jiangyu/>**　　[从数据里算出来的十二件事](https://wanglu2016.github.io/jisuanjikexue-jiangyu/dutu.html)

![疆域：三十国，512 座城](assets/preview.jpg)

计算机科学研究的东西是能跑的，所以这套图也得能跑。疆域、塔、地基、难、学诗这五页都在你的浏览器里现场计算，不是录像。

## 七个页面

| 页面 | 看什么 |
|---|---|
| [疆域](https://wanglu2016.github.io/jisuanjikexue-jiangyu/) | 512 座城，从三段论到 2026 年冬天。分区和单元的位置由模拟退火排定，连线由迷宫布线走通，816 条互不相碰，用的都是图上自己的城。放到最大，每个亮点是那座城说明文字的二进制。九条路线可以一站站走。 |
| [塔](https://wanglu2016.github.io/jisuanjikexue-jiangyu/ta.html) | 用 7,748 个与非门搭的一台真的 RISC-V 处理器。写一句中文程序，看它同时在六层楼里发生：你的话、汇编、机器码、寄存器、门、晶体管。 |
| [语言](https://wanglu2016.github.io/jisuanjikexue-jiangyu/yuyan.html) | 八十年里造出来的 3,614 种编程语言，今天还有人写的 224 种。六年来的座次，各地偏爱什么。 |
| [地基](https://wanglu2016.github.io/jisuanjikexue-jiangyu/diji.html) | 一套 Ubuntu 的 73,219 个软件包，砌成一面墙。抽掉一块，看塌掉多少。 |
| [难](https://wanglu2016.github.io/jisuanjikexue-jiangyu/nan.html) | 哪些题换多快的机器也算不完。在你自己的机器上跑一遍推销员问题，再现场出几千道逻辑谜题，看最难的那些挤在哪里。 |
| [学诗](https://wanglu2016.github.io/jisuanjikexue-jiangyu/xueshi.html) | 一个三百万参数的小模型，从零读十六万首唐宋诗，只练猜下一个字。看它先学会什么、后学会什么，再打开盖子，找出专管押韵的那一处，把它蒙住。 |
| [读图](https://wanglu2016.github.io/jisuanjikexue-jiangyu/dutu.html) | 从前面几页的数据里算出来的十二件事，每件写明算法和靠不住的地方。 |

![放大：单元里的算法正在跑](assets/preview-zoom.jpg)

![塔：一句话，六层楼](assets/preview-ta.jpg)

![地基：抽掉 liblzma5，塌两万零九百个](assets/preview-diji.jpg)

![学诗：写之前那一刻，它心里在想什么](assets/preview-xueshi.jpg)

![难：最难的题挤在一条缝里](assets/preview-nan.jpg)

![语言：一种一块砖](assets/preview-yuyan.jpg)

## 读出了什么

- 图上最长的一条路有二十步，从亚里士多德的三段论，走到 2026 年会自己找漏洞的机器。
- 抽掉布尔 1854 年的那本书，512 座城塌 416 座。
- 1936 到 1955 年，三成的东西是为打仗和政府做的；2015 年以来，66% 出自公司，大学剩 19%。
- 从做出一件工作到拿图灵奖，头十几年中位数是 13 年，最近六年是 41 年。
- 一套 Ubuntu 里有 90 个软件包，每一个抽掉，都会塌一万个以上。
- 装一个计算器，2014 年要带 93 个包，2026 年要带 230 个；装 nginx，从 49 个减到 12 个。
- 写诗的小模型先学会断句和平仄，押韵一直和瞎蒙一样，到第 450 步还只有 5%，再练 250 步忽然涨到 64%，最后是 80%。古人自己是 92%。
- 它有三十个注意力头，其中一个专管押韵：把它蒙住，押韵从 79% 掉到 11%，断句和平仄一点不变。它第 450 步就已经盯住上一个韵脚，过了一百多步才学会怎么用。

## 离线使用

下载 [jisuanjikexue-jiangyu-site.zip](https://github.com/wanglu2016/jisuanjikexue-jiangyu/raw/main/download/jisuanjikexue-jiangyu-site.zip)，解压后双击 `index.html`，不用联网。

链接会记住你看到的地方，可以直接发给别人：`index.html#c=quicksort`（一座城）、`index.html#y=1936`（一年）、`index.html#w=8`（一条路线）、`index.html#m=z`（画这套图用到了哪些城）、`ta.html#e=5`（一个程序）、`diji.html#p=tzdata`（一个软件包）。

数据表：[512 座城（CSV）](https://github.com/wanglu2016/jisuanjikexue-jiangyu/raw/main/data/cities.csv)。

## 算得准吗

- **处理器**：和逐条解释的参照机对过十二万多条随机指令，没有一处不同；用 clang 编译一份 SHA-256 放在上面跑，5,717 步，结果和标准答案一致。小编译器的四则、比较和逻辑运算随机测过六十组。测试在 [`tools/ce-cpu.js`](tools/ce-cpu.js)。
- **依赖**：只算“必须有”的依赖，“甲或乙都行”只取前一个，所以“塌多少”偏悲观。
- **写诗的模型**：网页里跑的和训练用的是同一套权重，压成八位整数。在没见过的诗上，平均损失和训练程序报的一致，都是 3.831。

## 用的时候请当心

- **512 座城由 AI（Claude）选定、写说明、连线**，查证了一部分，没有请专家逐条核对，会有错，也一定有偏心：美国占了七成。古代的年份是约数，单元的大小只能看大势。
- **粉色虚线框着的五座还没有审完**：指数时间假说被推翻、代数版的 P 与 NP、矩阵乘法的四分之九、七百二十二篇机器写的论文、对现用密码的破译。都是 2026 年 10 月到 12 月的事，写入时查到 12 月 26 日，以后可能要改。
- **语言名录是志愿者编的**，美国的收得最全。GitHub 按上网地址认地方，中国大陆的数字偏低。
- **小模型不懂自己写的是什么。** 人名地名全是凑的。

发现错误请开 [issue](https://github.com/wanglu2016/jisuanjikexue-jiangyu/issues)，或直接改 `data/cities/` 里的文本，一国一个文件。

## 数据来源与许可

| 内容 | 来源 | 许可 |
|---|---|---|
| 512 座城、连线、说明、路线 | 本项目 | CC BY 4.0 |
| 编程语言名录、示例代码 | [PLDB](https://github.com/breck7/pldb) | 公有领域 |
| 各语言、各地的人数 | [GitHub Innovation Graph](https://github.com/github/innovationgraph)，到 2026 年第二季度 | CC0 |
| 软件包与依赖 | Ubuntu 软件源 26.04 与 14.04 的包目录，2026-12-26 取 | 只用名字、依赖和大小 |
| 唐诗宋诗 | [chinese-poetry](https://github.com/chinese-poetry/chinese-poetry) | MIT |
| 平水韵 | 由 [tshet-uinh](https://github.com/nk2028/tshet-uinh-js) 的《广韵》音韵地位合并 | MIT |
| 矩阵乘法、分解、推销员的纪录 | 维基百科、arXiv、滑铁卢大学 TSP 页，出处写在“难”页底 | 数字引用 |
| 字体 | [GNU Unifont](https://unifoundry.com/unifont/) 十六点阵、[思源黑体](https://github.com/notofonts/noto-cjk)，按用字裁剪 | SIL OFL 1.1 |

代码 MIT，文字与自己整理的数据 CC BY 4.0，见 [LICENSE](LICENSE)。

## 目录

```
index.html ta.html yuyan.html diji.html nan.html xueshi.html dutu.html
assets/       脚本、数据、字体、截图
  map.js      地图的着色器与交互    live.js   三十二座活的城
  cpu.js      处理器网表、汇编器、小编译器
data/cities/  512 座城的底本，一国一个文件，纯文本
tools/        从底本到网页的全部脚本，见 tools/README.md
download/     离线版
```

本地运行：双击 `index.html`，或 `python3 -m http.server` 后打开 <http://localhost:8000>。需要支持 WebGL2 和 WebAssembly 的浏览器，近几年的都行。

## 同一系列

[人类知识](https://github.com/wanglu2016/zhishi-jiangyu)、[数学](https://github.com/wanglu2016/shuxue-jiangyu)、[生物学](https://github.com/wanglu2016/shengwuxue-jiangyu)、[神经科学](https://github.com/wanglu2016/shenjingkexue-jiangyu)、[材料学](https://github.com/wanglu2016/cailiaoxue-jiangyu)、[经济学](https://github.com/wanglu2016/jingjixue-jiangyu)、[人口学](https://github.com/wanglu2016/renkouxue-jiangyu)，其余在 [github.com/wanglu2016](https://github.com/wanglu2016)。
