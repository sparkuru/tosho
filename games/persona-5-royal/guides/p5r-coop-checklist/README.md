# P5R 无剧透 COOP 清单

静态网页清单，入口为 `dist/index.html`。

## 启动

在本目录运行：

```sh
docker compose up -d
```

打开 <http://localhost:8080>。如果 8080 已被占用，可以用 `PORT=其他端口 docker compose up -d` 指定端口。进度保存在当前浏览器的本地存储中。

## 设计参考

界面参考 [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) 中的 [Todoist](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/todoist/DESIGN.md) 清单层级与 [The Verge](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/theverge/DESIGN.md) 编辑式时间线，并结合 P5R 的黑白红配色。

- `dist/`：可直接静态托管的页面、样式与数据。
- `prepare-data.py`：把已有的一周目规划文档转换成 `dist/data.js`，用法为 `python prepare-data.py <planning.md>`。
- `verify.mjs`：数据与页面一致性检查，运行 `npm test`（即 `node verify.mjs`）。
