# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.10.0] - 2026-11-30

### Added

- **Starlight 0.43 support.** Starlight 0.43 removed the `StarlightThemeProvider` global that theme selects called to update themselves. The theme's sun and moon toggle called it, so on 0.43 it threw an error on every page, and clicking it threw before the theme changed. The toggle now keeps its own state, the way Starlight 0.43's `ThemeSelect` does. It stores the choice under `starlight-theme` in `localStorage`, follows the system color scheme until someone picks a theme, and keeps the header and mobile menu toggles in sync. It also sets its pressed state and label as soon as it renders, instead of waiting for its script to load. The toggle needs nothing from Starlight's theme provider beyond the `data-theme` attribute, so it works the same on Starlight 0.32 through 0.43 and the `@astrojs/starlight` peer range stays `>=0.32.0`.
- **The theme looks the same under every Astro `scopedStyleStrategy`.** Starlight 0.43 no longer forces Astro's `"where"` strategy, so sites now get Astro's default `"attribute"` strategy, which gives scoped selectors higher specificity. On the homepage, that let the hero's `50ch` width cap override the tagline's own width, so the tagline wrapped sooner. The toggle's own scoped defaults also started to outrank the mobile menu's sizing rules. The tagline rule now outranks the width cap under any strategy, and the toggle's styles are global, so neither depends on how Astro scopes them. The theme leaves `scopedStyleStrategy` to each site. Your own components follow Starlight's change; to keep the old scoping for them, set `scopedStyleStrategy: "where"` in your Astro config, or in the options you pass to `defineNorthwesternConfig()`.

## [1.9.0] - 2026-11-10

### Added

- **Mermaid 12 support.** Diagrams keep Mermaid's flat `classic` look, the `dagre` layout and Mermaid 11 flowchart sizing, so existing diagrams render with the same layout and size. Set `look`, `layout` or `flowchart` in `mermaidConfig` to use Mermaid 12's `neo` look and ELK layout instead. The `mermaid` peer range stays `>=11.0.0`.

### Changed

- **The diagram palette uses Northwestern tokens throughout.** Text on every filled shape now meets WCAG AA contrast in both modes, and dark-mode edges are brighter. Gantt, journey, kanban, timeline, mindmap, treemap, radar, packet, quadrant, architecture and C4 diagrams now use the brand palette instead of Mermaid's defaults.
- `satori` moves to `^0.63.2`, which fixes GHSA-wx4j-mvgx-mqwp.

### Fixed

- On Mermaid 12, diagrams that the theme re-rendered fell back to Mermaid's pastel `redux-color` theme, often with unreadable labels.
- In dark mode, astro-mermaid's first render could replace the theme's render and leave a diagram in light-mode colors.
- Unreadable text on Gantt task bars, journey sections, class diagram edge labels, and C4 and architecture labels, plus white backgrounds on xy, quadrant, packet and radar charts in dark mode.

## [1.8.0] - 2026-10-02

### Changed

- **The Northwestern palette and fonts now come from [`@nu-appdev/northwestern-tokens`](https://github.com/NIT-Administrative-Systems/northwestern-tokens).** The theme kept its own copy of the brand colors, semantic colors and font stacks in `variables.css`, and its own `@font-face` rules in `typography.css`. Both now import the tokens package, a new runtime dependency that installs with the theme. The `--nu-*` names and values are unchanged, and the tokens load into the same `northwestern` cascade layer, so styles that reference or override them keep working. The theme's interface tokens, such as surfaces, links, focus rings and dark mode, stay in `variables.css`. The tokens package also defines `--nu-border-radius` (`0`); the theme already squares every corner.
- **Fonts load from Department Templates 4.0 as `.woff2`.** Akkurat Pro and most Poppins weights still loaded the `.woff` files from the retired `common.northwestern.edu/v8` template. The dept 4.0 files are the same font builds (Akkurat Pro 1.003, Poppins 4.004) with identical metrics, in a smaller format, so text renders the same. Two edge cases differ:
  - Poppins at weight 100 or 200 now renders Poppins Thin. v8 served ExtraLight at weight 100. The theme uses neither weight.
  - dept 4.0's Poppins files cover Latin-1 and common punctuation only. Characters outside it, such as `ł` or `ő`, fall back to Akkurat Pro. H3 to H6 already used the dept 4.0 Poppins file and behaved this way; H2 and the site title now do too.

## [1.7.0] - 2026-09-29

### Added

- **Starlight 0.42 support.** Starlight 0.42 no longer wraps the mobile menu button in a `<starlight-menu-button>` element, so the theme's header styles stopped matching it and the button fell back to Starlight's default white square on the purple header. The theme now also targets the button's `.sl-menu-button` class, which restores the translucent button, its hover state, and its focus ring. The old selectors stay, so Starlight 0.32 through 0.41 are unaffected, and the `@astrojs/starlight` peer range is still `>=0.32.0`.

### Changed

- The `@astrojs/markdown-remark` dependency now requires `^7.3.1`, which satisfies Starlight 0.42's `^7.3.0` peer requirement.

## [1.6.3] - 2026-08-27

### Fixed

- **A CDN blip fetching an OG font no longer fails the whole build.** The fonts for OG images are fetched from the Northwestern CDN at build time, because their licenses do not allow shipping them inside the package. Each font was fetched once, with no timeout, and any failure threw: one refused connection took down a docs build, and with it the deploy behind it.

  Font requests now time out after 10 seconds and retry twice with exponential backoff. Network errors, timeouts, and 5xx responses are retried; a 4xx is a wrong URL rather than a blip, so it is reported immediately. A font that still will not load is logged as a warning and the image renders in whichever font did load, since an OG image in the wrong typeface beats a failed build. Only an empty font list still throws, because satori has nothing to draw text with. Results are cached per URL, failures included, so an outage costs one retry sequence for the build instead of one per page.

## [1.6.2] - 2026-08-20

### Fixed

- OG image text no longer unescapes twice. Entities were decoded in sequence with `&amp;` first, so a title containing the escaped text `&amp;lt;` came out as `<`. Decoding is now a single pass, and escaped text stays escaped.
- The meta-refresh patterns used to rewrite legacy `.html` redirect pages are bounded. The previous patterns scanned the rest of the page from every start position, so time grew with the square of the page size: a 200 KB page of near-matches took over half a second. A tag longer than the bound is left alone, which skips hash forwarding for that page but keeps the redirect.

## [1.6.1] - 2026-08-20

### Fixed

- **Starlight plugins that extend the Markdown processor no longer stop working.** Astro 7 renders Markdown with the Sätteri processor and hands every integration the same live processor object. Plugins extend the pipeline by changing that object. The theme replaced it with a `unified()` processor from two `astro:config:setup` hooks, which run after Starlight has already set up its plugins, so everything those plugins had registered was thrown away.

  The visible effect was `starlight-links-validator` 0.25 or newer: it validated zero links on every build and still printed "All internal links are valid", so broken internal links passed unnoticed. Any plugin that configures itself against the Sätteri processor was affected the same way.

  `defineNorthwesternConfig()` now sets `markdown.processor` to `unified()` while `astro.config.*` is evaluated, before `starlight()` is created. No plugin ever sees Sätteri, and the theme only extends the processor it is given instead of replacing it. A processor you configure yourself is left alone.

- Mermaid no longer swaps the Markdown processor either. `astro-mermaid` 2.1 supports Sätteri on its own.

## [1.6.0] - 2026-07-28

### Added

- Fullscreen Mermaid diagrams can be downloaded as high-resolution PNG files. PNG exports render at up to 4× the diagram's intrinsic size, use the active Mermaid theme's configured canvas color for reliable contrast, and share the same descriptive filenames as SVG downloads.

## [1.5.1] - 2026-04-22

### Added

- **Legacy `.html` redirects.** Sites migrated from VuePress had every page served at `<slug>.html`; external bookmarks and inbound links still point there. A new `legacyHtmlRedirects` option on `defineNorthwesternConfig` (default `true`) scans `src/content/docs` and emits a redirect from `<slug>.html` to the canonical `<slug>/` URL for every page, with the URL hash preserved on forward so deep links like `#schedule-management` still land on the right anchor.

## [1.5.0] - 2026-03-31

### Added

- **[`defineNorthwesternConfig`](http://starlight-theme.entapp.northwestern.edu/getting-started/#configuration) config helper.** Single function that returns a complete Astro config with integration ordering (mermaid → starlight), plugin registration, and Expressive Code. Replaces the manual `defineConfig` + `starlight()` + `northwesternMermaid()` wiring. New `./config` package export.
- **Automatic Expressive Code line numbers.** `defineNorthwesternConfig` injects `pluginLineNumbers()` and GitHub syntax themes (`github-dark` / `github-light`). No `ec.config.mjs` file needed. A Vite plugin separates serializable config from plugin instances so the `<Code>` Astro component continues to work.
- Type declarations (`.d.ts`) shipped for all public exports.
- OG images for changelog version pages with multi-line titles (e.g., "Changelog / 1.4.0").
- JSON-LD structured data on each page.
- Unit test suite (Vitest) covering `config.ts`, `expressive-code.ts`, `mermaid.ts`, and `rehype-table-scroll.ts`. E2E tests moved to `tests/e2e/`. CI runs unit tests in a dedicated job.

### Fixed

- Replaced `astro-og-canvas` + `canvaskit-wasm` with `satori` + `@resvg/resvg-wasm`. pnpm users no longer need `canvaskit-wasm` as a direct dependency.
- OG image generation logs a warning and disables when Starlight `title` is empty or `site` is not set, instead of crashing or producing broken URLs.
- OG font buffer uses correct `Uint8Array` offset slicing instead of casting the full backing `ArrayBuffer`.
- Larger OG text: title 48→56px, description 28→32px, logo 60→80px. Separate vertical (60px) and horizontal (220px) padding to avoid clipping.
- Runtime config validation now catches invalid theme, Mermaid, and config-helper options with friendly errors at the public API boundary instead of failing later with cryptic behavior.
- Rehype table scroll skips tables already inside `.nu-table-scroll`, preventing double-wrapping on incremental rebuilds.
- Aside borders use solid brand colors (`#5091cd`, `#008656`, `#ffc520`, `#ef553f`) and a 3px left accent stripe instead of a translucent 1px box border. Dark mode borders match the text accent for each variant.

### Changed

- `h1` keeps `Noto Serif`; `h2`–`h6` switched to `Poppins`.
- Package `exports` map includes `types` fields pointing to `dist/*.d.ts` for all entry points.

## [1.4.0] - 2026-03-31

### Added

- **Open Graph image generation**: builds a branded 1200x630 PNG per docs page. Favicon logo, page title, and description on Northwestern purple with a light purple accent border. Slack, Teams, and social media link previews use these images.
  - Enabled by default. Set `site` in your Astro config. pnpm users: run `pnpm add canvaskit-wasm` to enable (build skips OG gracefully without it).
  - Disable with `ogImage: false`.
  - Adds `og:image`, `og:image:type`, `og:image:width`, `og:image:height`, `og:image:alt`, `og:logo`, `twitter:image`, and `twitter:image:alt` meta tags to every page. Overrides `twitter:card` to `summary_large_image`.
  - New dependency: `astro-og-canvas`.

## [1.3.2] - 2026-03-30

### Fixed

- H1/H2 now use Noto Serif (`--nu-font-display`), H3–H6 use Poppins (`--nu-font-heading`). Sizes, weights, and colors match the [Department 4.0 stylesheet](https://common.northwestern.edu/dept/4.0/css/styles.css).
- Poppins 400 loaded the Light file instead of Regular. Poppins 500 (Medium) added from v4 CDN.
- Table headers now use `--nu-purple-100` with white text.
- Table striping moved to odd rows (`#f9f6ff`); dark mode uses `rgb(78 42 132 / 10%)`.
- `--nu-purple-surface` corrected to `#f9f6ff`, `--nu-purple-surface-subtle` to `#f3f0f7`.
- Blockquote background uses `#f9f6ff` instead of translucent purple.
- Horizontal rules use 3px `--nu-purple-10` instead of 1px gray.
- List markers use `--nu-purple-100` instead of `--nu-purple-40`.

## [1.3.1] - 2026-03-27

### Fixed

- Tooltips on mobile rendered outside the viewport near screen edges. Horizontal position now clamps with 8px padding; arrow shifts to track the trigger.
- Tooltips stayed visible while scrolling on touch devices. Dismisses when the trigger moves 50px from its open position or leaves the viewport.
- Tapping a tooltip after scroll-dismiss had no effect. Trigger now blurs on scroll-dismiss so the next tap re-focuses.
- Tooltips near the top of the page overlapped Starlight's fixed header and "On this page" dropdown. Flips to bottom when space above is insufficient (100px header safe zone).

## [1.3.0] - 2026-03-26

### Added

- **Property Table component suite**: `<PropertyTable>`, `<Property>`, `<PropertyGroup>`, `<Expandable>`.
  - See the [documentation](https://starlight-theme.entapp.northwestern.edu/components/property-table) for more information.
- **Tooltip component suite**: `<Tooltip>`, `<Glossary>`, `<Term>`.
  - See the [documentation](https://starlight-theme.entapp.northwestern.edu/components/tooltip) for more information.
- **Keyboard component**: `<Kbd>`.
  - See the [documentation](https://starlight-theme.entapp.northwestern.edu/components/kbd) for more information.
- Fullscreen Mermaid overlay: scale animation, dot grid background, pan momentum on drag release, toast notifications on copy.
- `@media (prefers-contrast: more)`: heavier borders, system colors for focus rings.
- `@media (prefers-reduced-transparency: reduce)`: solid surfaces replace translucent backgrounds.
- `CONTRIBUTING.md` with development setup, conventions, and PR process.
- JSDoc comments on public TypeScript interfaces.

### Fixed

- Code block line numbers in dark mode had 2.85:1 contrast. Bumped from `#6e6e6e` to `#999` (4.6:1).
- Code block copy button icon in dark mode used `--nu-purple-100` on hover. Switched to `--nu-purple-40`.
- Wide tables overflowed into the sidebar. A [rehype](https://github.com/rehypejs/rehype) plugin now wraps each `<table>` in a scrollable `<div>` at build time.
- Reopening the fullscreen viewer after Escape showed a blue focus ring around the entire viewport.
- Mermaid hover toolbar sat unevenly relative to the diagram container border.
- Fullscreen close button used `rgb(255 255 255 / 20%)` while the theme toggle used `15%`. Both use `15%` now.
- Mobile sidebar: theme toggle and GitHub icon were white-on-white in light mode.
- Mobile sidebar: theme toggle was taller than wide; GitHub icon sat below it.
- Copy buttons did nothing on HTTP (insecure contexts). Added `document.execCommand("copy")` fallback.
- Clicking copy twice during the success animation duplicated the check icon. Debounced per button.
- iOS Safari toggled the URL bar when copying in the fullscreen viewer. The fallback textarea now appends inside the overlay.
- Mouse-opening the fullscreen viewer put a focus ring on the first control. Keyboard opens focus the first button; mouse opens focus the overlay container (no visible ring, Tab still works).
- Zoom in/out/reset buttons hidden on mobile (pinch-to-zoom covers it).
- Mermaid user overrides dropped on client-side theme toggle. Runtime configs now include merged user config.
- Mermaid lazy-rendered diagrams used stale theme after toggle. Observer callback now reads live theme mode.
- Mermaid pinch-to-zoom anchored to viewport center instead of pinch midpoint.
- Mermaid `MutationObservers` accumulated on view transitions. Previous observer now disconnected before creating a new one.
- Mermaid render race on rapid theme toggles. Per-container version tracking discards stale async completions.
- Mermaid fullscreen close could fire twice during animation. Added guard against double-close.
- Mermaid `diagramSources` `Map` leaked detached DOM nodes across view transitions. Switched to `WeakMap`.
- Tooltip event listeners duplicated on Astro view transitions. Added `WeakSet` idempotency guard.
- Tooltip Popover API called without feature detection. Added fallback for unsupported browsers.
- Tooltip positioning drifted on scroll. Now repositions via scroll listener while visible.
- Sidebar active item border shifted text. All sidebar links now reserve space with a transparent left border.
- Search modal focus ring used browser default blue. Now uses `--nu-focus-ring`.
- Site title clipped on mobile. Added fluid font sizing with `clamp()` and ellipsis overflow.

### Changed

- Fullscreen controls bar uses Starlight's `--sl-nav-pad-x` and `--sl-menu-button-size` so the close button aligns with the hamburger menu on mobile.
- Removed right padding on active sidebar headings that broke nested heading alignment.

## [1.2.0] - 2026-03-25

### Added

- Fullscreen Mermaid viewer: wheel zoom and double-click zoom anchor to the pointer position.
- Zoom level badge (e.g. `84%`) in the fullscreen viewer.
- GFM footnote styles: superscript `[n]` reference markers, footnotes section with separator, styled `↩︎` back-references.

### Fixed

- Mermaid diagrams sometimes breaking on Firefox and Safari. The toolbar script read `textContent` after `astro-mermaid` had already rendered SVG into the element. Reads `data-diagram` first now.
- Horizontal rules in dark mode used `--nu-purple-140`, which was invisible against the background. Switched to `--nu-border-color`.

### Accessibility

- Fullscreen Mermaid overlay: `role="dialog"`, `aria-modal`, focus trap, focus restore on close.
- White focus rings on overlay controls, theme toggle, and menu button (all sit on dark backgrounds where the purple ring was invisible).
- Inline Mermaid toolbar buttons use a solid accent outline on focus instead of the near-invisible shadow ring.

## [1.1.1] - 2026-03-25

### Fixed

- Scrollbar gutter reserved space on splash pages, leaving a gap next to the topbar. Now only applied on pages with a scrollbar.
- Mermaid toolbar buttons use Northwestern purple focus rings instead of the browser default.
- Mermaid fullscreen close button dropped the red danger style and matches the other overlay buttons.

### Changed

- Mermaid overlay buttons sized and styled to match the header theme toggle.

### Added

- Fullscreen Mermaid viewer supports touch: one-finger pan, pinch-to-zoom, two-finger pan.
- Mermaid toolbar stays visible on touch devices (`hover: none`) since hover is unavailable.
- SVG downloads use descriptive filenames derived from the site title, page slug, and diagram type (e.g., `northwestern-starlight-theme_examples-mermaid-flowchart.svg`).

## [1.1.0] - 2026-03-25

### Added

- Automatic favicon shipped with the theme, applied without touching `public/`. Override with `favicon` in Starlight config.
- `homepage.imageWidth` option for hero image size. Defaults to `500px`; set higher for wide lockup images.

### Fixed

- `showTitle: false` now works in the centered hero layout (previously only worked in split layout).
- Search result titles and headings no longer appear white-on-white in light mode. The `.header a` selector was too broad and bled into Pagefind's search modal.
- Search input focus ring uses Northwestern purple instead of the browser default.

### Changed

- Release workflow uses npm trusted publishing (OIDC) instead of long-lived tokens.

## [1.0.0] - 2026-03-25

- Initial public release
- Northwestern Purple color palette mapped to Starlight's accent system
- Akkurat Pro (body) and Poppins (headings) loaded from Northwestern CDN
- Styled tables, badges, asides, cards, tabs, and code blocks
- Mermaid diagram support with Northwestern colors and fullscreen viewer
- OpenAPI plugin compatibility with method badge preservation
- Reduced motion support for transitions

[Unreleased]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.10.0...HEAD
[1.10.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.9.0...v1.10.0
[1.9.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.6.3...v1.7.0
[1.6.3]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.6.2...v1.6.3
[1.6.2]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.5.1...v1.6.0
[1.5.1]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.3.2...v1.4.0
[1.3.2]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/NIT-Administrative-Systems/northwestern-starlight-theme/releases/tag/v1.0.0
