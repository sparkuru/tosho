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
