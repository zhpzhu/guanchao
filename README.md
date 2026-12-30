# 观潮 · 经济与金融观察台

[打开公开学习版](https://zhpzhu.github.io/guanchao/) · [本地使用手册](使用说明.md) · [讨论区](https://github.com/zhpzhu/guanchao/discussions) · [问题反馈](https://github.com/zhpzhu/guanchao/issues)

从一个真实的问题开始。央行做了逆回购，自己的房贷就会降吗？原油降价，工厂采购成本就会降低吗？

0.5.5 为每条序列提供指标解释、变化方向、易错点、核对方法和行动示例。政策与新闻按标题匹配条件情景，列出传导路径、受影响的行业和可能推翻判断的证据。没有匹配到经济线索的标题不猜方向。

## 两种使用方式

**公开学习版** 直接访问网页。可以查看词典、教学案例和 中美宏观、外汇、商品等公开指标、真实新闻与条件推演。GitHub Actions 计划每天 UTC 02:27、08:27、14:27、20:27 抓取并重新部署，调度可能延迟。访客浏览器只需访问静态文件。抓取失败时逐项使用注明状态的公开备用数据，观测日期以来源为准。没有可用更新时也能学习政策概念。

**本地完整版** 下载代码并解压，使用 Node.js 22 或更高版本，无需安装运行依赖。在项目根目录运行：

```sh
node update.mjs
```

然后在浏览器打开生成的 index.html。Windows 可以直接双击“更新看板.cmd”。运行 node watch.mjs 每 30 分钟检查一次，关闭窗口即停。不同来源采用不同缓存期限。初次采集需要联网，部分渠道在不同网络环境下可能不可用。

本地版包含市场走势、央行与官方公告、事件分析、数据核验、行业比较、现金流压力测试和实验性历史回测。浏览器内财务示例不提交到服务器。请勿提交个人财务资料、行情缓存或原始新闻数据。

## 数据和边界

- 公开学习版从 [美国劳工统计局](https://www.bls.gov/opub/copyright-information.htm) 与 [美国财政部](https://home.treasury.gov/resource-center/data-chart-center/interest-rates) 取得官方数据。CPI 同比由未季调 CPI 指数计算。另有国家统计局、央行、ECB、Eurostat、世界银行商品月报等数据，新闻只提供标题与原文入口。每次重算研判并保留待验证记录，页面可导出复盘 JSON。
- 本地采集使用各发布方与行情服务的公开入口。数据版权、授权和使用条款归各来源所有。可访问不意味着允许批量转发或商用。请核对原始公告、时间、单位和数据修订。
- 方向解释是条件推演，不是实时 AI 对新闻全文的判断。压力模型存在误报和漏报。示例及历史检验仅供学习。
- 公开页面不包含个人缓存、操作记录和商业行情快照。

## 开发与复验

- explain.js、paths.js 与 classroom.js 为两个版本共用的指标、事件和学习界面。catalog.json 只存序列名称和元信息。
- public.mjs 只构建公开站点，输出 dist/index.html 和 dist/indicators.json。JSON 版本 1 提供 series 字典，每条序列有来源、链接、采集时间和日期数值对。后续客户端可复用这一结构。
- update.mjs、expand.mjs 管理本地采集。quality.mjs 处理同日期核对。report.mjs 在本地生成看板和简报。
- node lesson-test.mjs 检查指标与场景规则。node public.mjs --offline 使用已有 previous.json 与公开备用数据测试静态构建。本地完整采集成功后可运行 node test.mjs。浏览器测试需要额外安装 Playwright 和 Edge，并建立 checkpoints 目录。

欢迎在 Issues 提交难懂的指标、容易产生误导的推演和对应的公开原文。请不要附带账户、密钥或个人持仓。
