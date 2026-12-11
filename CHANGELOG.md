# Changes

## 0.1.1 — 2026-12-11

- Fix uncaught cache-probe and cancellation errors when Chrome reloads the extension while a reading page remains open. Handle both synchronous API exceptions and rejected promises.
- Stop the old pane's timers, observers and request scheduling after context loss. Show a refresh prompt and disable stale controls. After an extension reload, refresh the webpage and reopen Margot from the toolbar.
- Cover real extension reload followed by scrolling and page mutation, as well as synchronous/asynchronous invalidation failures and recovery.

## 2026-12-11 — Margot public repository

- Rename the extension, popup, welcome page, settings, reader and localized text to Margot.
- Preserve the original MIT license, author attribution and upstream Git history; retain the bundled KaTeX license.
- Include contextual research questions, offline math, configurable themes/mascots and draggable reading-column selection.
- Preserve ordinary browser navigation across the two reading frames.
- Prevent mixed source versions during injection, await initialization, and roll back incomplete readers safely.
- Add lifecycle, navigation, question-panel and appearance coverage using isolated profiles and local mock services.

The manifest version remains 0.1.0. This entry documents the public source snapshot, not an extension-store release. Existing upstream screenshots and benchmark reports are retained as historical material.
