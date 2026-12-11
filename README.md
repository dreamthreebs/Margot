<p align="center"><img src="extension/icons/logo.svg" width="96" alt="Margot"></p>
<h1 align="center">Margot</h1>
<p align="center">Read side by side. Ask as you go.</p>
<p align="center"><b>English</b> · <a href="README.zh-CN.md">简体中文</a></p>

Margot is a Chrome / Edge extension for bilingual reading and contextual questions. It displays the original webpage beside its translation, aligns scrolling by paragraph, and lets you ask questions using selected text or the visible page as context.

Margot builds on [Duet-Translator by SuperFCR](https://github.com/SuperFCR/Duet-Translator). The original MIT license and attribution are preserved.

## Features

- **Side-by-side reading:** real webpages, paragraph-aligned scrolling, hover comparison, and normal browser navigation.
- **Translate as you read:** visible paragraphs are prioritized, translations stream in, and previously translated text is cached locally.
- **Contextual questions:** select original or translated text, or use the visible page. Ask follow-up questions in a floating window or either reading column. Questions are sent only when you submit them.
- **Math and formatting:** links and inline formatting survive translation; code blocks stay intact. Answers support offline KaTeX math rendering.
- **Flexible layout:** drag the original / translation / questions tabs to choose the two visible columns. Keyboard controls are also available.
- **Personal appearance:** five themes, six mascots, and an optional paper-like reading style.
- **Your engine:** OpenAI-compatible APIs, self-hosted models, or DeepL for translation. Contextual questions require an OpenAI-compatible model.
- **Safer updates:** source fingerprints prevent injecting changed components into an existing runtime. Failed initialization restores the original page and reports the error.

## Install

1. Download this repository or run `git clone https://github.com/dreamthreebs/Margot.git`.
2. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the **`extension/`** directory.
4. Pin **Margot** in the browser toolbar.

There is no build step. This repository is the installation source; no extension-store release is implied.

After updating the files, reload Margot on the extensions page, then refresh the reading page. When an old reader is detected, Margot refreshes that tab before restoring reading mode. Reloading ends the page's temporary question session; persistent settings and translation caches remain.

**Existing local installations:** keep the installed folder in place when renaming or updating the app. Moving it can change an unpacked extension's ID and separate it from its existing settings.

## Use

Open the toolbar popup, choose an engine, enter its API key and endpoint/model if needed, and click **Test connection**. Then start side-by-side reading. `Alt+Shift+Y` toggles the reader; shortcuts can be changed in the browser's extension settings.

Use **Research Q&A** to ask about selected text or the current viewport. Margot does not independently search the web or verify a model's citations. Questions and answers are held in page memory and disappear on navigation or reload.

The default translation behavior covers the viewport and a small surrounding area. **Whole page** requests confirmation before translating the remaining content. The toolbar reports usage and local cache hits; cost estimates depend on your configured prices.

## Privacy and permissions

API keys and settings stay in the browser's local extension storage, not browser sync. Page text and question context are sent to the provider you configure. Cached translations are stored locally.

The extension requests webpage access to create reading panes. When enabled in settings, it temporarily removes `X-Frame-Options` and CSP response headers for subframes in the active reading tab so that pages can be embedded. Close the reader to remove that tab's rule. Sites with bot protection, restrictive login flows, or complex layouts may still fail to load correctly. Internal browser pages, extension stores, built-in PDF viewers, and text inside Shadow DOM are not supported.

## Development and tests

The extension uses plain JavaScript and Manifest V3. Node.js and npm are needed for tests only.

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

Integration tests use temporary browser profiles and local mock providers. They do not read your browser's API keys. The separate `e2e/live.mjs` tool requires explicit environment configuration and makes real API requests.

- [Change log](CHANGELOG.md)
- [UI and initialization notes](docs/UI_REFRESH.md)
- [Original architecture](docs/DESIGN.md) and [compatibility notes](docs/COMPAT.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)

The historical screenshots, benchmark reports, and `promo/` assets come from the upstream project and may show the former name and interface. They are not new Margot performance measurements.

## License and attribution

[MIT](LICENSE). Original work © 2026 SuperFCR. Margot is maintained by [dreamthreebs](https://github.com/dreamthreebs), with its changes distributed under the same license. Bundled KaTeX retains its own [MIT license](extension/vendor/katex/LICENSE).
