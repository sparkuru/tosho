# Denuvo 方案说明

本目录记录跨游戏的 Denuvo 绕过方案的共享约定与清单格式。每个游戏的具体实现放在各自游戏目录下的 `hack/denuvo/`：

- [ACE COMBAT 8](../../games/ace-combat-8/hack/denuvo/readme.md)
- [Phantom Blade Zero](../../games/phantom-blade-zero/hack/denuvo/readme.md)

新增方案时复制 [方案模板](../../templates/hack/readme.md)，填写 README 和 `artifacts.json`。

## 方案目录结构

每个方案使用相同的顶层结构：

```text
<solution>/
├── readme.md             目录、实现、使用方法和已知限制
├── artifacts.json        所需文件、本地哈希、来源与匹配状态
├── unique/               方案专属或较难获取的文件及获取链接
├── scripts/              可执行入口和研究脚本
├── lib/                  本方案内部可复用代码
├── docs/                 详细过程、版本和历史证据
└── workspace/            样本、日志、状态和本地归档；内容不提交
    └── readme.md         工作区说明，可提交
```

方案目录中的 `readme.md` 是入口。

`artifacts.json` 按文件记录目标路径、样本位置、大小和 SHA-256，并单独记录商店、源码或发行包的 URL。

`unique/` 用于保存该方案独有或难以公开获取的文件，也可在其中的 `links.md` 记录获取链接。二进制文件只保留在本地，不纳入 Git；需要时在文本中记录文件名、大小、哈希和公开来源。

未验证的来源关系保持 `unverified`，不得当作已验证的下载依赖。清单格式见 [方案模板说明](../../templates/hack/readme.md)，并可用 [JSON Schema](artifacts.schema.json) 校验。

`workspace/` 只保留 `readme.md`，其余内容由根目录 `.gitignore` 忽略。

## resources

1. fitgirl.site
2. gamer520.com
