# Reloaded II 模组环境（P5R PC）

- 游戏及版本：Persona 5 Royal，Steam 版（AppID 1687950），版本 1.0（Steam 首发建构）
- 框架版本：Reloaded II 1.31.0（便携版）
- 运行时：.NET 9.0.23 便携版（Microsoft.NETCore.App + Microsoft.WindowsDesktop.App）
- 作者：Reloaded Project；核心 mod 由 Sewer56 维护
- 来源：
  - <https://github.com/Reloaded-Project/Reloaded-II/releases/tag/1.31.0>
  - <https://builds.dotnet.microsoft.com/dotnet/Runtime/9.0.23/dotnet-runtime-9.0.23-win-x64.zip>
  - <https://builds.dotnet.microsoft.com/dotnet/WindowsDesktop/9.0.23/windowsdesktop-runtime-9.0.23-win-x64.zip>
- 依赖：无（框架自身）；不兼容 Game Pass / Microsoft Store 版 P5R
- 与其他 mod 的冲突：无。所有 mod 通过 `Mods/<ModId>/` 并列安装，靠 `EnabledMods` 顺序决定装载顺序

## 为什么这样搭

1. 目标机（Windows，`ssh wkyuu@192.168.9.2`）已装 `Microsoft.NETCore.App` 8.0.34 / 9.0.23 / 10.0.0，但 `Microsoft.WindowsDesktop.App` 只有 8.0.34 与 10.0.0，缺 9.x。
2. Reloaded II 1.31.0 的 `Reloaded-II.runtimeconfig.json` 与注入用 loader 都声明 `Microsoft.WindowsDesktop.App 9.0.8`（`rollForward: Minor`），缺 9.x 时既开不了启动器，注入进游戏后也起不来运行时。
3. 方案：不装系统级运行时，改为下载官方 win-x64 运行时压缩包，合并成一个自包含目录 `dotnet9\`，用 `DOTNET_ROOT` 指过去。启动器与注入后的游戏进程都继承该变量，两处都能解析到 9.0.23。
4. Reloaded II 用便携模式：安装目录下放空的 `portable.txt`，`Apps/` `Mods/` `User/` `Plugins/` 全部落在安装目录内，卸载等于删目录。

## 安装位置（目标机）

| 路径 | 内容 | 大小 |
| --- | --- | --- |
| `E:\game\game-software\Reloaded-II\` | 启动器 + Loader + 15 个 mod | 68.8 MB |
| `E:\game\game-software\dotnet9\` | .NET 9.0.23 便携运行时（NETCore.App + WindowsDesktop.App + host/fxr） | 168.7 MB |
| `%APPDATA%\Reloaded-Mod-Loader-II\` | 首次启动自动生成：`ReloadedII.json`、`Logs\` | 运行时生成 |

游戏本体目录（`E:\game\steam\steamapps\common\P5R\`）未被改动，仅新增 1 个 7 字节的 `steam_appid.txt`（R-II SteamHook 自动写入，内容为 `1687950`）。

## 关键文件

| 文件 | 说明 |
| --- | --- |
| `Reloaded-II\portable.txt` | 空文件，触发便携模式 |
| `Reloaded-II\Apps\p5r.exe\AppConfig.json` | 应用配置，AppId 取 exe 文件名小写，即 `p5r.exe` |
| `Reloaded-II\Apps\p5r.exe\Icon.png` | 从 `P5R.exe` 提取的图标 |
| `Reloaded-II\Mods\<ModId>\ModConfig.json` | 每个 mod 一份，`ModId` 必须与 `EnabledMods` 条目一致 |
| `Reloaded-II\P5R-modded.cmd` | 带环境变量的启动脚本 |
| `Reloaded-II\Reloaded-II-gui.cmd` | 打开管理器 GUI |
| `%APPDATA%\Reloaded-Mod-Loader-II\Logs\<时间> ~ P5R.txt` | 注入日志，验证装载状态的唯一依据 |

`AppConfig.json` 关键字段：

| 字段 | 值 |
| --- | --- |
| `AppId` | `p5r.exe` |
| `AppLocation` | `E:\game\steam\steamapps\common\P5R\P5R.exe` |
| `WorkingDirectory` | `E:\game\steam\steamapps\common\P5R` |
| `EnabledMods` / `SortedMods` | 15 个 ModId，依赖在前 |
| `DontInject` | `false`（走注入，不走普通启动） |
| `IsMsStore` | `false` |
| `AutoInject` | `false`（不常驻后台监控进程） |

## mod 依赖链（同时也是装载顺序）

| # | ModId | 版本 | 作用 | 来源 |
| --- | --- | --- | --- | --- |
| 1 | `reloaded.sharedlib.hooks` | 1.16.3 | 函数 hook 基础库 | GitHub Sewer56/Reloaded.SharedLib.Hooks.ReloadedII |
| 2 | `Reloaded.Memory.SigScan.ReloadedII` | 1.2.14 | 特征码扫描 | GitHub Reloaded-Project/Reloaded.Memory.SigScan |
| 3 | `reloaded.universal.fileemulationframework` | 2.3.0 | 文件模拟框架基座 | GitHub Sewer56/FileEmulationFramework |
| 4 | `...fileemulationframework.pak` | 1.2.2 | CPK 内 PAK 替换 | 同上 |
| 5 | `...fileemulationframework.bmd` | 1.1.2 | BMD 替换/合并 | 同上 |
| 6 | `...fileemulationframework.bf` | 1.3.2 | BF 文本替换/合并 | 同上 |
| 7 | `...fileemulationframework.spd` | 1.0.3 | SPD 精灵替换 | 同上 |
| 8 | `...fileemulationframework.awb` | 2.1.4 | AWB 音频替换 | 同上 |
| 9 | `crifs.v2.hook` | 2.6.1 | CRI FileSystem V2 挂钩，CPK 读取劫持 | GitHub Sewer56/CriFs.V2.Hook.ReloadedII |
| 10 | `CriFs.V2.Hook.Awb` | 1.1.2 | 让 AWB 模拟器接上 CRI hook | 同上 |
| 11 | `Reloaded.Universal.Localisation.Framework` | 1.0.1 | 本地化框架 | GitHub AnimatedSwine37/Reloaded.Universal.Localisation.Framework |
| 12 | `...Provider.Steam` | 1.0.1 | 用 Steam 语言判定游戏语言 | 同上 |
| 13 | `...Provider.Windows` | 1.0.1 | 用系统区域判定 | 同上 |
| 14 | `p5rpc.modloader` | 2.9.5 | Persona Essentials，P5R 专用挂钩/文件合并 | GameBanana 408376 |
| 15 | `p5rpc.SocialStatTracker` | 1.0.1 | 目标 mod，详见 [../social-stat-tracker/](../social-stat-tracker/README.md) | GameBanana 414790 |

第 14 项的硬依赖被 3–13 全量满足；缺任一项 loader 会跳过该 mod 并只写日志，不报错弹窗，所以清单必须整组装。

## 启动

必须经过 Reloaded，直接点 Steam 的“开始游戏”不会注入。

1. 先启动 Steam（`p5rpc.modloader` 与 Localisation.Provider.Steam 需要 Steam API 判语言）。
2. 运行桌面快捷方式 `P5R (Modded)`，或 `E:\game\game-software\Reloaded-II\P5R-modded.cmd`。

脚本内容：

```bat
@echo off
set "DOTNET_ROOT=E:\game\game-software\dotnet9"
set "DOTNET_ROLL_FORWARD=LatestMinor"
start "" "E:\game\game-software\Reloaded-II\Reloaded-II.exe" --launch "E:\game\steam\steamapps\common\P5R\P5R.exe"
```

`Reloaded-II.exe` 只接受 `--flag value` 成对参数（`--launch` / `--arguments` / `--working-directory` / `--kill` / `--download` / `--r2pack`），按 exe 绝对路径匹配 `AppConfig.AppLocation`，字符串必须完全一致（区分大小写），否则空引用崩溃。

管理界面：`Reloaded-II-gui.cmd`（同样先设 `DOTNET_ROOT`），可增删 mod、调顺序、看每个 mod 的 user config。

## 校验

判断是否真的注入了，只看日志，不看窗口：

```powershell
$log = Get-ChildItem "$env:APPDATA\Reloaded-Mod-Loader-II\Logs" -Filter '*P5R.txt' |
       Sort-Object LastWriteTime -Descending | Select-Object -First 1
Select-String -Path $log.FullName -Pattern 'Loading:|Total Loader Initialization|Signature Found: criFs_InitializeLibrary'
```

实测通过的关键行：

```
[Reloaded] Loading: Social Stat Tracker
[Reloaded] - AppId   : p5rpc.SocialStatTracker
[Reloaded] Loading Mods (Total) | Time: 1551ms
[Reloaded] Total Loader Initialization Time: 1619ms
[21:07:16] Matched best signature set 'Persona 5 Royal' by version string: 'CRI File System/PCx64 Ver.2.81.6 Build:Dec 28 2021 11:03:45'
[21:07:16] Patched BindFile mov ecx, 1 -> mov ecx,-1
[21:07:16] Merging Completed in 23ms
```

15 个 mod 全部出现 `Loading:` 行且无 `Failed to load`；`CRIFsV2Hook Analysis` 里 15 条签名全部命中（`criFs_InitializeLibrary at 140468438` 等），说明游戏版本被正确识别。

无 Steam 运行时日志会出现 `Failed to initialise steam api, not providing languages` 与 `Unable to get the language of the game, using English as default.`，此时 bf 编码回退 `P5R_EFIGS`。本身不致命，但涉及文本替换的 mod 语言会不对。

## 卸载

```powershell
Remove-Item 'E:\game\game-software\Reloaded-II' -Recurse -Force
Remove-Item 'E:\game\game-software\dotnet9' -Recurse -Force
Remove-Item "$env:APPDATA\Reloaded-Mod-Loader-II" -Recurse -Force
Remove-Item "$env:USERPROFILE\Desktop\P5R (Modded).lnk" -Force
Remove-Item 'E:\game\steam\steamapps\common\P5R\steam_appid.txt' -Force
```

Steam 校验文件不会被触发，游戏本体零改动。

## 文件清单与哈希（不入库）

下载 2026-12-10，全部为官方 release 直链。

| 文件 | 大小 (B) | SHA-256 | 用途 |
| --- | --- | --- | --- |
| `Release.zip`（Reloaded II 1.31.0） | 25039658 | `c893da3ba8596d9266826bd5ca8aacd25fe3b53d09314324ab65c7b618a05f8c` | 启动器 + Loader |
| `dotnet-runtime-9.0.23-win-x64.zip` | 35994557 | `076e0b8f320fc3c19e83dbd8999fee6b2f9fdc070ebe933884377e168ed23fa1` | NETCore.App 9 |
| `windowsdesktop-runtime-9.0.23-win-x64.zip` | 39127835 | `0ad59fb42709a2df7e0569ed9853f3df0604e9176257610936a0fc815065e94e` | WindowsDesktop.App 9 |
| `Reloaded.Hooks.ReloadedII1.16.3.7z` | 741775 | `2b7c2e6118a3f1eb00a2e1e9105397b0d17a118a84596308c3a6a9ff3cb14b1b` | sharedlib.hooks |
| `Reloaded.Memory.SigScan.ReloadedII1.2.14.7z` | 173264 | `52d48abcef5c3aa8c8cdc19666936e7cced19c92c6e71e1896bf0dfc75c23a2a` | 特征码扫描 |
| `FileEmulationFramework2.3.0.7z` | 118553 | `547b9987741b4f75afd39cfba6e60c67db7461a10edd475d095e2f46e5f28345` | FEF 基座 |
| `PAK.Stream.Emulator1.2.2.7z` | 111417 | `2b4633e81703d2ce5acbbb94c34f268225a1af57e5a0e40f23897268d5819c0b` | PAK 模拟 |
| `BMD.File.Emulator1.1.2.7z` | 946814 | `4b545934754f5d5d057a6e21030315a17096efb38121cadc223563ee6aff33a1` | BMD 模拟 |
| `BF.File.Emulator1.3.2.7z` | 948647 | `97944690a8325b9b0c568ba22c937a0658a170107682580c0fe95ebb2f43d9db` | BF 模拟 |
| `SPD.File.Emulator1.0.3.7z` | 116967 | `ec4e59ce1f49dbc7ea32a5bc888426fd3e5a009d508195dcd6efff2796d74153` | SPD 模拟 |
| `AWB.Stream.Emulator2.1.4.7z` | 124624 | `28dfb31c295550015452f6453f478a343bf8264c3bd2fec36e39f6866e4ef7ee` | AWB 模拟 |
| `CriFs.V2.Hook2.6.1.7z` | 229884 | `6f6c75b8476f03407f520466f993d4e3bc9c8741ff5bf5f5451c076813d0f9e9` | CRI hook |
| `CriFs.V2.Hook.Awb1.1.2.7z` | 106212 | `7329a2672cd2f32b987df7f0c4acede9f84d1642eb1930d88dc6ed2ddae909b4` | AWB ↔ CRI 桥 |
| `Reloaded.Universal.Localisation.Framework1.0.1.7z` | 123770 | `daff27200c50a32300b7950d116fbfc4c85b32c0973347cdf79627b046b63a25` | 本地化框架 |
| `Reloaded.Universal.Localisation.Provider.Steam1.0.1.7z` | 106304 | `878cc564c04008eefadec75ca29599b68a71d55caffecdeb615b9bc20569adc8` | Steam 语言源 |
| `Reloaded.Universal.Localisation.Provider.Windows1.0.1.7z` | 105855 | `7e013e4e829c1ee0be67df2d61efef531ec901528c03e2e0a0bb33aef3335e2d` | 系统区域语言源 |
| `p5rpc_modloader2_9_5.7z` | 225583 | 见 GameBanana 414790 附件页（MD5 `da312d17b9f3801c26223ee4e7c446cd`） | Persona Essentials |

## 记录

- 2026-12-10 首次搭建并验证注入；验证时另开的一个实例因 Steam API 未初始化退出，未影响当时正在运行的存档进程。
- `Reloaded-II.runtimeconfig.json` 若日后升级到要求更高 major 的版本，`dotnet9\` 需同步替换；`DOTNET_ROLL_FORWARD=LatestMinor` 只允许小版本浮动，不会跨 major。
- 新增 mod 的做法：解压出的整包目录直接丢进 `Mods\<ModId>\`，把 `ModConfig.json` 的 `ModId` 加进 `AppConfig.json` 的 `EnabledMods`（依赖项要排在前面），或用 GUI 勾选自动写回。
