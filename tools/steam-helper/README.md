# steam-helper

来自 `10-za-shiido/seeds/source-dedicated-server/helper/` 的 Steam / Source 引擎辅助脚本。

| 文件 | 用途 |
| --- | --- |
| `vpk.py` | VPK 包读取与解包，可独立运行 |
| `l4d2.py` | L4D2 地图同步：从 VPK 或 zip 包中提取地图 |

```bash
python3 tools/steam-helper/vpk.py --help
python3 tools/steam-helper/l4d2.py --help
```

`l4d2.py` 从同目录的 `vpk.py` 导入，二者需要保持在同一目录。
