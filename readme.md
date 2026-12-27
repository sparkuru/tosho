# patchouli go

- 玩过的游戏
- 以及围绕它们保存的攻略
- 补丁
- mod
- 技术方案
- 工具

## main

- 根目录只放基础能力: 说明, 约定, 模板和工具
- `games/` 下每个游戏一个目录，文件夹里的内容随游戏而异，但都与该游戏有关
- 每个游戏目录至少有一个 `README.md`，作为该游戏的入口和内容索引
- 新增内容时从 `templates/` 复制对应的骨架

## route

| 路径 | 内容 |
| --- | --- |
| `games/` | 按游戏组织的内容 |
| `templates/` | 新游戏, 攻略, 补丁, mod, hack 的骨架 |
| `docs/` | 跨游戏的通用文档与约定 |
| `tools/` | 跨游戏的小工具 |
| `archive/` | 原始压缩包和迁移备份；不入库 |

## index

| 游戏 | 目录 | 内容 |
| --- | --- | --- |
| 艾尔登法环 / ELDEN RING | [elden-ring](games/elden-ring/README.md) | **[阅读器说明](games/elden-ring/README.md#阅读器说明)** · 《交界地往事》[速览版](games/elden-ring/lore/content/brief/) · **[故事版](games/elden-ring/lore/content/standard/01.md)** · [完整版](games/elden-ring/lore/content/complete/) · [考据](games/elden-ring/lore/research/) · 含《黄金树幽影》剧透 |
| 皇牌空战 8 / ACE COMBAT 8 | [ace-combat-8](games/ace-combat-8/README.md) | Denuvo 环境方案 |
| 影之刃: 零 / Phantom Blade Zero | [phantom-blade-zero](games/phantom-blade-zero/README.md) | Denuvo 环境方案 |
| 女神异闻录 5 皇家版 / Persona 5 Royal | [persona-5-royal](games/persona-5-royal/README.md) | 无剧透 COOP 清单, Reloaded II mod 环境 |
| 荒野大镖客: 救赎 2 / Red Dead Redemption 2 | [red-dead-redemption-2](games/red-dead-redemption-2/README.md) | 无剧透章节清单 |
| Minecraft | [minecraft](games/minecraft/README.md) | 整合包服务端脚本, rcon 工具 |
| 求生之路 2 / Left 4 Dead 2 | [left-4-dead-2](games/left-4-dead-2/README.md) | 专用服务器脚本 |
| 叛乱 / Insurgency | [insurgency](games/insurgency/README.md) | 专用服务器配置与启动脚本 |

## append

```bash
cp -a templates/game games/<slug>
# 填写 games/<slug>/README.md，然后按需放入 guides/, patches/, mods/, hack/, notes/
```

约定见 [docs/conventions.md](docs/conventions.md)

## refer

1. awesome design, https://github.com/VoltAgent/awesome-design-md.git
2. 
