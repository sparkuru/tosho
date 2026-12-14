# Social Stat Tracker

- 游戏及版本：Persona 5 Royal，Steam 版（AppID 1687950）；不兼容 Game Pass / Microsoft Store 版（exe 结构完全不同）
- mod 版本：1.0.1（2024-09-22 上传）
- 作者：AnimatedSwine37
- 来源：
  - GameBanana <https://gamebanana.com/mods/414790>（文件 dl 1285056）
  - GitHub <https://github.com/AnimatedSwine37/p5rpc.SocialStatTracker>
- 依赖：`Reloaded.Memory.SigScan.ReloadedII`、`reloaded.sharedlib.hooks`；运行环境见 [../reloaded-ii/](../reloaded-ii/README.md)。作者未声明需要 `p5rpc.modloader`，本环境一并装了，避免后续加 mod 再补链路
- 与其他 mod 的冲突：无。纯内存读取 + UI 绘制，不改写任何 CPK 内容，不与文件替换类 mod 抢文件

## 作用

在属性菜单与属性增长提示旁显示社交属性（知识 / 勇气 / 魅力 / 体贴 / 灵巧）的**精确点数进度**：距下一级还差多少、超过上限多少。

游戏本体的音符提示与实际点数不是 1:1：

| 音符数 | 实际点数 |
| --- | --- |
| 1 | 1–2 |
| 2 | 3–4 |
| 3 | 5+ |

补充机制：每项属性点数是 2 字节有符号整数，上限 32767；到 32767 后再加会翻成负数并回到 1 级，需要再 32768 点才能回正。游戏没有溢出检查，但正常周目刷不到。

## 安装

mod 本体是 Reloaded II 格式的整包（`ModConfig.json` + `p5rpc.SocialStatTracker.dll`），不含安装器。

1. 确认 Reloaded II 环境已就绪（见 [../reloaded-ii/](../reloaded-ii/README.md)）。
2. 解压 `p5rpc_socialstattracker1_0_1.7z`，得到平铺的 mod 目录（`ModConfig.json` 与 dll 同级）。
3. 整个目录放到 `E:\game\game-software\Reloaded-II\Mods\p5rpc.SocialStatTracker\`。目录名不需要等于 ModId，但保持一致便于排查。
4. 在 `Apps\p5r.exe\AppConfig.json` 的 `EnabledMods` 与 `SortedMods` 里加入 `p5rpc.SocialStatTracker`（放最后）；或直接开 `Reloaded-II-gui.cmd` 勾选。
5. 先开 Steam，再用桌面 `P5R (Modded)` 启动。

## 卸载

从 `EnabledMods` 里删掉该项（或 GUI 取消勾选）即可停止生效；彻底删除就删除 `Mods\p5rpc.SocialStatTracker\` 目录。不改游戏文件，无残留。

## 校验

`%APPDATA%\Reloaded-Mod-Loader-II\Logs\<时间> ~ P5R.txt` 里应出现：

```
[Reloaded] Loading: Social Stat Tracker
[Reloaded] - AppId   : p5rpc.SocialStatTracker
[Reloaded] - LoadTime: 11ms
```

游戏内验证：打开菜单 → 属性（Stats），每个社交属性条旁应显示剩余点数文本；日常活动获得属性时的提示也会有精确数字。

## 记录

- 包内文件：`ModConfig.json`、`p5rpc.SocialStatTracker.dll`、`p5rpc.SocialStatTracker.deps.json`、`Preview.png`、`Sewer56.Update.Metadata.json`，以及 `Reloaded.Hooks.*`、`Reloaded.Memory.*`、`SigScan` 等接口 dll（随包分发的引用副本，运行时以已装依赖为准）。
- 包信息：`p5rpc_socialstattracker1_0_1.7z`，101054 B，MD5 `dac92895d6c9fc3528f86e120605dc85`，SHA-256 `ce4e1578edc6afb392a1828743137af13f2fe6b1478ecf3af05b15d03396c630`。GameBanana 侧初检结论 `ok / clean`。
- `ModConfig.json` 关键字段：`ModDll=p5rpc.SocialStatTracker.dll`、`SupportedAppId=["p5r.exe"]`、`IsUniversalMod=false`、`PluginData.GameBanana.ItemId=414790`（可直接用 ID 走管理器更新）。
- 2026-12-10 装于目标机并随整个环境验证通过，日志见 `../reloaded-ii/README.md` 的校验段落。
