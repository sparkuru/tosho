# P5R 一周目 COOP 与 Steam 成就清单

静态网页清单，入口为 `dist/index.html`。

## 启动

在本目录运行：

```sh
docker compose up -d
```

打开 <http://localhost:8080>。如果 8080 已被占用，可以用 `PORT=其他端口 docker compose up -d` 指定端口。进度保存在当前浏览器的本地存储中。

## 使用方式

- 按游戏内日期依次完成日程，并在行动前读完该时段所有条目。后续日期默认折叠；勾选前面的日程后会显示下一项，也可以主动展开或跳转。
- 默认全 COOP 友情线。关系分支与需要更早留意的选项会在当天提示；行动手册中可以查看已经开展的对象。计划日期是这条路线的安排，不是所有存档通用的硬期限。
- Steam 成就需要在游戏和 Steam 中实际解锁，再在网页单独勾选。日程、成就和可选收集使用不同的本地记录，网页不会读取游戏存档或 Steam 状态。
- 部分活动有随机结果，关键选择前请保留独立存档；日程中有具体的补救与读档说明。

## 设计参考

界面参考 [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) 中的 [Todoist](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/todoist/DESIGN.md) 清单层级与 [The Verge](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/theverge/DESIGN.md) 编辑式时间线，并结合 P5R 的黑白红配色。

- `dist/`：可直接静态托管的页面、样式与数据。成就、恋爱提示和日程整合分别在 `achievements.js`、`romance.js` 和 `schedule.js`。
- `prepare-data.py`：把已有的一周目规划文档转换成 `dist/data.js`，用法为 `python prepare-data.py <planning.md>`。重新运行会覆盖当前日程中的人工校对，请先备份并合并修正。
- `verify.mjs`：数据与页面一致性检查，运行 `npm test`（即 `node verify.mjs`）。

## 5 月进度补救

在游戏主菜单的 COOP 中确认等级。逐日清单上方的「5 月进度补救」可以按存档选择路线。

**从 5/31 晚接续** 适用于勇气 2 级 26/27、恋爱 5、战车 4、死神 4、太阳 2，且已拿到川上号码的存档。先补勇气，再确认节制是否已建立。该选项优先于下方两项，关闭后恢复之前的选择。6/12 白天补武见，6/24 白天优先补龙司或武见，龙司 6 升 7 等夜间短信，11 月保留收尾时段。

**其他存档** 可使用下方两个独立选项。5/31 时节制为 1，选第一项。5/29 喝完青汁后进了印象空间，恋爱仍为 4、太阳为 2，选第二项。两项可以同时启用。选项在浏览器本地保存，切换后按日期和时段保留勾选，请重新核对已经勾选的变动时段。

补救日程由 `dist/recovery.js` 调整。两项同时启用时，6/22 发信、6/23 决战，6/24 白天补杏、晚上补川上。吉田改在 8/14 完成。升阶以游戏实际提示为准，未达好感时请优先补好感。

日程导入会运行 `calendar_edits.py`、`book_names.py` 和 `media_names.py`。简中名称和日程参考 [Steam 简中指南](https://steamcommunity.com/sharedfiles/filedetails/?id=2910887548)、[书籍及影音](https://wiki.biligame.com/persona/P5R/书籍游戏DVD)、[课堂问答与考试](https://wiki.biligame.com/persona/P5R/课堂问答与考试)、[汉堡挑战](https://wiki.biligame.com/persona/P5R/汉堡店)、[皇家版日历](https://megatenwiki.com/wiki/Calendar_in_Persona_5_Royal)。未从 Steam 客户端逐字提取文本。


## 事件与好感

日程卡片按目标等级显示开场线索和友情线推荐选项。若游戏内是 Rank 4，展开「对比面具加成」选择「4 → 5」，即可核对这次见面。切换仅影响这张卡片的显示，不改变日程或勾选。

音符按「选项」顺序逐项估算，☎ 对应电话。数据参考[简中 COOP 对话表（以龙司为例）](https://wiki.biligame.com/persona/P5R/COOP对话/坂本龙司)，每张卡片附对应来源。原表的 5、10、15 分别显示为 ♪1、♪2、♪3。每次回答的显示上限为三个音符，不能把音符总和当成隐藏好感值。考试成绩、分支与版本差异可能影响结果。没有 UP 时先核对日期、天气、委托和五维要求，再决定是否补好感。

维护时，`dist/affinity.js` 每组数字依次对应未带和已带同牌面具，顺序与 `reference.choices` 一致。角色开场提示见 `dist/party-scenes.js` 和 `dist/city-scenes.js`，界面及普通出游见 `dist/encounters.js`。

## 从 6/2 存档接续

在「存档接续与 5 月进度补救」勾选「从 6/2 存档接续」，或打开 [6/2 日程](http://localhost:8081/?fromJune2=1#day-6-2) 临时查看。勾选会保存到当前浏览器，取消后可恢复旧路线。继续按钮从 6/2 起查漏，历史勾选和总进度保留。

此路线按 DATA01 的静态快照编排。只保留规划用数值，网页不连接 Steam，也不会读写存档。存档容器参考 [fiber-saveutil](https://github.com/zarroboogs/fiber-saveutil)，面具编号参考 [Kingdom Save Editor 的 Royal 数据](https://github.com/Xeeynamo/KingdomSaveEditor/tree/HEAD/KHSave.LibPersona5/Resources/Persona5)。好感字段按 COOP 记录和对话资料推算，门槛可查[武见](https://wiki.biligame.com/persona/P5R/COOP对话/武见妙)、[惣治郎](https://wiki.biligame.com/persona/P5R/COOP对话/佐仓惣治郎)、[杏](https://wiki.biligame.com/persona/P5R/COOP对话/高卷杏)和[龙司](https://wiki.biligame.com/persona/P5R/COOP对话/坂本龙司)。请按存档之后实际发生的事件核对 UP。
