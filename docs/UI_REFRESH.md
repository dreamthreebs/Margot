# Margot interface and lifecycle

Margot extends the original Duet-Translator reader with contextual research questions, offline math rendering, themes, mascot selection, and draggable reading tabs.

## Reader and questions

The first two of Original / Translation / Questions occupy the two reading columns; the third is hidden. Drag to reorder, or use Alt+Left / Alt+Right. A floating question window supports dragging, resizing, collapsing to a small launcher, and docking to either column. Reducing motion in the operating system disables the layout animations.

Question context is recovered from the original paragraph when text is selected in the translated pane. Each answer retains its own reference snapshot in page memory. Navigation or reload ends the session. Questions are only sent when the user submits them; translations use a separate request pipeline.

KaTeX is bundled with its license for offline math rendering. Code blocks remain plain text; unrenderable math falls back to source text. HTML, untrusted TeX links and remote resources are not enabled.

## Appearance

Five themes and six mascots can be selected independently. Appearance preferences are stored alongside existing settings. The optional paper-reading mode adjusts common article elements and uses Songti SC for Chinese where available. Complex website styles can still affect the result.

`node tools/ui-preview.cjs` generates an offline preview under ignored `output/ui-preview/`. It uses example content and does not read real provider settings or keys.

## Navigation and updates

Ordinary links in either reading frame navigate the outer tab once. The bootstrap restores a reading session after navigation, refresh, or browser history traversal. Closing the reader opts the tab out of automatic restoration.

The worker fingerprints the reader and worker source files with SHA-256. Source changes during a running worker block further injection and request an extension reload. A same-version shell reuses its existing component objects. A stale shell or DOM left by an invalidated extension context triggers one document reload before restoring the reader.

Per-tab operations are serialized. The worker waits for asynchronous initialization, and the popup reports initialization errors. Partial construction rolls back DOM, listeners, the body-hiding style, and the split-session flag. Repeated close calls share the pending close operation.

Since 0.1.1, panes also handle context loss while the old webpage stays open. Chrome can throw synchronously from `sendMessage`, before a chained `.catch()` is installed. Runtime checks and an async message wrapper stop timers, observers, pending previews and further request scheduling when that happens. The shell displays a refresh prompt and disables stale controls. Chrome clears extension session storage on reload: refresh the webpage, then explicitly reopen Margot from its toolbar button. Settings and translation caches remain intact.

Internal `PT`, `__pt`, `duet` cache and DOM identifiers are kept for compatibility. The user-facing name is Margot. Keeping the installation directory unchanged preserves the unpacked extension ID and associated local settings.

## Verification

- `node --test test/unit/*.test.cjs`: sync calculations and research/stream parsing.
- `node test/e2e/options.mjs`: onboarding, bilingual names, popup, themes, settings and cache-preserving changes.
- `node test/e2e/research.mjs`: context, question state, window controls, layout, drag/keyboard operations and math.
- `node test/e2e/navigation.mjs`: refresh, browser history, hashes, cross-site navigation and closing.
- `node test/e2e/lifecycle.mjs`: missing dependencies, partial failure, concurrent toggles, safe close/retry, source changes and real extension reload.
- `node test/e2e/invalidation.mjs`: leave the old reader open after extension reload, scroll and mutate its document, check for uncaught errors, then refresh and reopen. Also inject synchronous exceptions and rejected promises, verifying that invalidated requests stop after one call.

Tests use isolated browser profiles and mock endpoints. Lifecycle tests copy the extension to a temporary directory and remove the copy and profile on completion.

Chrome retains previously recorded extension errors until they are cleared. An old stack trace can be displayed alongside the current file contents, so mismatched line numbers alone do not establish a new failure. Save the diagnostic details, clear old records, reproduce the action and inspect newly recorded errors.
