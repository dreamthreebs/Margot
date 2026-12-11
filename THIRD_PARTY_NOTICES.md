# Third-party notices

## Duet-Translator

Margot is derived from [SuperFCR/Duet-Translator](https://github.com/SuperFCR/Duet-Translator), based on commit `72881ab`. The original source history and the full MIT copyright and permission notice remain in this repository. See [LICENSE](LICENSE).

Historical documentation, screenshots, and promotional materials remain attributed to their upstream authors. Wikipedia examples in upstream screenshots are described in the original documentation as CC BY-SA content; these screenshots are historical examples, not Margot UI screenshots.

## KaTeX

The offline math renderer in `extension/vendor/katex/` is KaTeX 0.19.1. Its MIT license, including the copyright notice for Khan Academy and other contributors, is retained in [extension/vendor/katex/LICENSE](extension/vendor/katex/LICENSE).

`tools/vendor-katex.cjs` rebuilds the bundled JavaScript and embedded font assets from the official npm package. No remote CDN is required at runtime.

## Development dependencies

Playwright and the upstream promotional-video tooling are development dependencies, declared in their respective package manifests and lockfiles. Their own licenses apply. They are not shipped as extension runtime dependencies.

## Margot artwork

The local cat icon and alternate mascot artwork were generated with OpenAI image generation and processed by `test/make-icons.mjs` and `test/make-appearance-assets.mjs`. Source artwork is retained with the project.
