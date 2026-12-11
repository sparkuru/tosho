# Minecraft

- 平台：Linux 专用服务器
- 来源：`10-za-shiido/seeds/minecraft-dedicated-server/`

## 内容索引

| 目录 | 内容 | 说明 |
| --- | --- | --- |
| `server/` | 各整合包的服务端启动/安装脚本 | 每个子目录一个整合包 |
| `tools/` | rcon、UUID 修改、服务端初始化模板 | `init.sh` 默认以同级的 `server/` 为服务端目录 |

整合包：atm10、dawncraft、deceased-craft、desiderium、dila、earth3、endtrip、eternal-mc、fish-no-adventure、master-blacksmith、no-flesh-within-chest、terra-firma-rebirth、the-legend-of-2900、touhou-tinker-fantasy、vanilla-v1.21。

## 备注

脚本中的运行路径（如 `/home/game/minecraft/server/...`）是部署机上的位置，与本仓库路径无关；可用 `MINECRAFT_SERVER_DIR` 覆盖。
