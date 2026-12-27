# er-lore 内部协作记录

编辑在 lore 内进行。故事版入口对应 content/standard/01.md。guides/交界地往事/原稿 保留原有 28 章，引用旧章号时带上篇名。

| 任务 | 分工 |
| --- | --- |
| er-lore | 两级入口、观星者图与专题、争议与纠错、独立检查 |
| er-lore-early | 01–10 各版、补篇、考据 |
| er-lore-war | 11–20 各版、补篇、考据 |
| er-lore-shadow | 21–30 各版、补篇、考据 |
| er-lore-atlas | 人物、年表、地图 |
| er-lore-art | 原作图与出处 |
| er-lore-reader | 阅读器前端 |
| er-lore-verify | 临时验收 |
| er-lore-edition | 编辑索引 |
| er-lore-links | 独立链接抽查 |
| er-lore-errata | 精校 |
| er-lore-classics | 玩家附录 |
| er-lore-copy0 | 第 1–10 章终审 |
| er-lore-copy1 | 第 11–20 章终审 |
| er-lore-copy2 | 第 21–30 章终审 |
| er-lore-delivery | [验收记录](../验收记录.md) |

## 观星者插图

本图为 AI 想象复原，在本项目编制时由 OpenAI imagegen 生成，与原作图分开标注。仅用 Pillow 以 WebP 有损质量 98、method 6 转码，保持 1672 × 941，未缩放、裁切或重绘。原 PNG 移至项目外临时目录，临时目录清理后可能丢失。public/plates/.gitignore 忽略两种格式的星图，独立检出时需另备 WebP。

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| `/tmp/er-lore-dw0c38py/stars.png` | 2660042 | `c005f982162de4587d240ebd7f696dd23705406bb91edad4b09f1bb000d75562` |
| `public/plates/stars.webp` | 587342 | `0c728ab859575fac49ace4079784526fa3c94beacec017a6c88325345af8ee4b` |

## 最终检查

在 lore 运行 `node scripts/check.mjs`。脚本只读，使用 Node 内置模块。可选的 Python 3 和 Pillow 用于实际解码及相似图比较，缺少时输出提醒。

- 五组各 30 份。每行按章列出字数和外链出现次数。去掉标题、图、网址与标点，保留链接文字，按 Unicode 字母与数字计数。专题计入外链总计，编号章节独立汇总。
- 按项目常用的 Markdown 行内链接和裸网址统计。检查地址格式与本地文件，不请求远端，不判断来源是否支持论点。引用式链接及复杂嵌套需人工复核。
- 比较去掉格式的正文。长度相近且至少有 50 个不同八字符片段时，片段集合的 Dice 相似度达到 70% 提醒复核。跨版共用文字可能合理。
- 按阅读器路径检查 public/art 下 cover.jpg、01.jpg 至 30.jpg，另查星图及文中引用图。SHA-256 识别相同文件。64 位水平差值哈希相差至多 5 位时提示近似，裁切或调色可能漏检。
- 缺章、空正文、无效地址、缺图、图像异常、星图超限和完全重复使退出码为 1。其余提示供人工复核。并行编辑时结果只反映运行当刻。
