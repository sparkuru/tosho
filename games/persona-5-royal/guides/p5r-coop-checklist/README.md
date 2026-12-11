# P5R 无剧透 COOP 清单

静态网页清单，入口为 `dist/index.html`。

- `dist/`：可直接静态托管的页面、样式与数据。
- `prepare-data.py`：把已有的一周目规划文档转换成 `dist/data.js`，用法为 `python prepare-data.py <planning.md>`。
- `verify.mjs`：数据与页面一致性检查，运行 `npm test`（即 `node verify.mjs`）。
