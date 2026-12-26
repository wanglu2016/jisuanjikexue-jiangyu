# 怎样重算

所有脚本从仓库根目录运行。中间结果写到 `tools/out/`（不入库）。需要 Python 3、numpy、Node 18 以上、gcc、clang（带 wasm32）。

## 疆域

```
python3 tools/cities.py      # data/cities/*.txt → 检查连线、年份 → data/cities.csv
python3 tools/net.py         # 算每座城的大小，写网表
gcc -O3 -march=native -ffast-math -o tools/out/butu tools/butu.c -lm
cd tools && ./out/butu       # 退火布图、迷宫布线，两核机器约一分钟
python3 tools/pack_map.py    # → assets/d-map.js
```

改一个字的说明，只跑 `cities.py`、`net.py`、`pack_map.py`；加减城或改连线，要重跑 `butu`。

`butu.c` 做两件事：切分树上的模拟退火（让连线总长最短、块不太扁），两层金属的迷宫布线（A\* 加拥挤涨价，直到没有两条线相碰）。

## 塔

```
clang --target=wasm32 -O3 -nostdlib -fno-builtin -Wl,--no-entry -Wl,--export-memory -Wl,-z,stack-size=8192 -o tools/out/men.wasm tools/men.c
node tools/ce-cpu.js         # 测试：小程序、随机指令对拍、clang 编译的 SHA-256
node tools/chengfa.js        # 量一次乘法的代价
```

`assets/cpu.js` 里是网表（全部由与非门搭出）、汇编器和小编译器；`men.c` 按次序给每个门求值。编好的 wasm 转成 base64 放在 `assets/d-men.js`。

## 语言、地基

原始数据放在一个目录里：

- `pldb/`：`git clone --depth 1 https://github.com/breck7/pldb`
- `ig-languages.csv`：<https://github.com/github/innovationgraph/blob/main/data/languages.csv>
- `resolute-main.gz`、`resolute-universe.gz`、`trusty-main.gz`、`trusty-universe.gz`：`http://archive.ubuntu.com/ubuntu/dists/<版本>/<部分>/binary-amd64/Packages.gz`

```
python3 tools/yuyan.py 原始数据目录
python3 tools/diji.py 原始数据目录
```

## 学诗（tools/shi）

```
node yun.mjs                 # 《广韵》音韵地位 → 平水韵（npm i tshet-uinh）
python prep.py               # chinese-poetry 的全唐诗 → 整齐的绝句律诗，转简体
python train.py 4000         # JAX，两核 CPU 不到两小时
python eval.py 150           # 每个检查点写六百首，量断句、平仄、押韵、抄袭
ATT=1 ./out/shi 权重.bin 150 0.85 3 >/dev/null 2>att.txt   # 每个头在写韵脚前看上一个韵脚的多少
python abl.py 4000           # 逐个蒙住三十个注意力头
python eye.py                # 那只眼睛在训练中是何时睁开的
python pack.py 4000          # 压成 int8，连同词表、韵表、字的分布图
```

推理是 `tools/shi.c`，同一份代码编成网页用的 wasm 和统计用的本机程序。`hedui.js` 核对网页版和训练版的损失，`train.log` 是当时的训练记录。脚本里的路径按当时的工作目录写的，要照自己的改。

## 收尾

```
python3 tools/dutu.py        # 读图页的数
python3 tools/fonts.py 思源黑体目录 unifont.otf
python3 tools/zip.py
```
