<p align="center"><img src="extension/icons/logo.svg" width="96" alt="Margot"></p>
<h1 align="center">Margot</h1>
<p align="center">并排阅读，随时提问。</p>
<p align="center"><a href="README.md">English</a> · <b>简体中文</b></p>

Margot 是 Chrome / Edge 双语阅读与上下文问答扩展。原网页和译文并排显示，按段落同步滚动；阅读时可以选中文字或使用当前屏正文向模型提问。

项目基于 [SuperFCR 的 Duet-Translator](https://github.com/SuperFCR/Duet-Translator) 开发，保留原 MIT 许可证和作者署名。

## 功能

- **双栏阅读**：真实网页、段落同步、悬停对照，支持浏览器前进、后退和刷新。
- **按需翻译**：优先翻译当前可见段落，流式显示，已读内容使用本地缓存。
- **上下文问答**：选中原文或译文，或读取当前屏正文；支持连续追问、浮窗和占栏模式，点击发送时才调用模型。
- **公式与格式**：翻译保留链接和行内格式，代码块保持原样；问答通过内置 KaTeX 离线排版公式。
- **灵活布局**：拖动“原文／译文／问答”决定左右两栏，也支持键盘操作。
- **外观选择**：五套主题、六种吉祥物，以及可选的纸感阅读样式。
- **自选引擎**：翻译支持 OpenAI 兼容 API、自部署模型和 DeepL；科研问答需要 OpenAI 兼容模型。
- **更新保护**：代码指纹拦截新旧组件混用；初始化失败会恢复原网页并显示具体错误。

## 安装

1. 下载本仓库，或运行 `git clone https://github.com/dreamthreebs/Margot.git`。
2. 打开 `chrome://extensions` 或 `edge://extensions`，开启**开发者模式**。
3. 点击**加载未打包的扩展程序**，选择仓库中的 **`extension/`** 文件夹。
4. 在浏览器工具栏固定 **Margot**。

扩展无需构建即可加载。本仓库提供源码安装方式，尚未以此说明承诺扩展商店上架。

更新文件后，在扩展管理页重新加载 Margot，再刷新阅读页。发现旧版阅读器时会先刷新该标签页，再恢复对读。刷新会结束当前页的临时问答，持久设置和翻译缓存保留。

**已有本地安装**：更新名称时保持安装文件夹原位。移动目录可能改变未打包扩展的 ID，导致使用另一份设置空间。

## 使用

点击工具栏图标，选择引擎，填写 API Key，并按需修改地址和模型名；测试连接后开启对读。默认快捷键为 `Alt+Shift+Y`，可在浏览器扩展快捷键设置中修改。

在“科研问答”中使用选中文本或当前屏正文提问。Margot 不自行检索网页，也不自动验证模型引用；问答只保存在页面内存，跨页或刷新后清空。

默认只翻译当前视口及少量周边内容；点击“全文”会先确认再翻译剩余部分。工具栏显示请求用量和本地缓存命中情况，费用估算取决于配置的单价。

## 隐私与权限

密钥与设置保存在浏览器本地扩展存储，不使用浏览器同步。网页文本及问答上下文会发往你配置的服务商；译文缓存留在本机。

扩展需要网页访问权限来创建双栏窗格。启用相应设置时，会临时移除当前阅读标签页子框架的 `X-Frame-Options` 和 CSP 响应头，以允许页面嵌入；关闭对读后移除该标签页规则。反机器人验证、复杂登录流程或特殊布局仍可能影响使用。浏览器内部页、扩展商店、内置 PDF 阅读器及 Shadow DOM 内文字暂不支持。

## 开发与验证

扩展使用原生 JavaScript 和 Manifest V3。仅测试需要 Node.js 和 npm。

```sh
cd test
npm ci
npx playwright install chromium
npm run test:unit
npm run test:options
npm run test:lifecycle
npm run test:invalidation
npm run test:navigation
npm run test:research
npm run test:e2e
npm run test:cache
npm run test:preview
```

集成测试使用临时浏览器配置与本地模拟服务，不读取日常浏览器中的密钥。单独的 `e2e/live.mjs` 需要显式配置环境变量，会产生真实 API 请求。

- [更新记录](CHANGELOG.md)
- [界面与初始化说明](docs/UI_REFRESH.md)
- [原始架构说明](docs/DESIGN.md)与[兼容性记录](docs/COMPAT.md)
- [第三方许可说明](THIRD_PARTY_NOTICES.md)

历史截图、基准报告和 `promo/` 素材来自上游项目，可能包含旧名称与旧界面，不作为 Margot 新版本的性能测量。

## 许可证与来源

采用 [MIT](LICENSE)，原始作品 © 2026 SuperFCR。Margot 由 [dreamthreebs](https://github.com/dreamthreebs) 维护，修改按相同许可证发布。内置 KaTeX 保留其独立的 [MIT 许可证](extension/vendor/katex/LICENSE)。
