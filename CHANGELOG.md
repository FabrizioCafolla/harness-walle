# Changelog

All notable changes to Walle are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/); this project adheres to
[Semantic Versioning](wiki/develop/versioning.md).

## [0.13.0] - 2026-12-07

### Added

- **`ImageViewer`** component: a full screen carousel with zoom for a group of images placed
  anywhere in a page. Side buttons, arrow keys and swipe move through the group; wheel, pinch,
  double tap or click, buttons and keys zoom; drag and arrows move a zoomed image. The current
  image stays until the next is decoded, Escape closes and focus returns to the opening image. The
  image opens whole and never enlarged and the controls keep their size and ground, whatever the
  site's `img` and `button` rules, and
  `data-viewer-srcset` offers a file per screen and zoom level. No
  dependency. See `wiki/architecture/components.md`.
- **Social image size and alternative text**: `headerOgImageWidth`, `headerOgImageHeight` and
  `headerOgImageAlt` on the layouts (`ogImageWidth`, `ogImageHeight`, `ogImageAlt` on
  `DetailLayout` and `Head`) emit `og:image:width`, `og:image:height`, `og:image:alt` and
  `twitter:image:alt`. All optional. Generated OG images now declare their 1200 by 630 size.
- **`labels.viewer`** (`label`, `previous`, `next`, `close`, `zoomIn`, `zoomOut`, `position`).
- **Labels** for the strings that were fixed in English: `labels.blog.title`, `category`,
  `searchPlaceholder` and `status` (`BlogPostsLayout`), `labels.products.outOfStock` and `preorder`
  (`ProductCard`). The defaults are unchanged.

### Changed

- Dependencies updated to the latest versions published at least two weeks before this release,
  among them `astro` 7.4.13, `satori` 0.63.2, `@playwright/test` 1.65.1, and Yarn 4.19.0. Run
  `walle deps --apply` to align an existing site. `typescript` stays on 6, which `astro check` and
  `typescript-eslint` require; `@vite-pwa/astro` stays on 1, since 2 is a rewrite with different
  options.
- `@types/leaflet` is a dependency, no longer a dev dependency, so `walle deps --apply` adds it.

### Deprecated

- `labels.card.read`: no component uses it any more. A configuration that sets it stays valid and
  the value is ignored.

### Fixed

- The hidden skip link no longer leaves a thin line in the top left corner of every page.
- The Astrobook stories load the configured fonts, as the site's pages do, instead of rendering in
  the system fallback.
- The default OG image keeps its padding inside the canvas with the updated `satori`, which sizes
  boxes as `content-box`. A custom OG template with `width: "100%"` and a padding needs
  `boxSizing: "border-box"`.
- `BasicCard`, `ProductCard` and the cart button have an accessible name that contains their visible
  text (WCAG 2.5.3): the card links are named by their content.
- The favicon `type` follows the file extension (`svg`, `png`, `ico`, none otherwise) instead of
  always being `image/svg+xml`.
- `astro check` reports no error in walle files in a site without a `posts`, `wiki` or `products`
  collection. `BlogPostsLayout` types its entries with the new `PostEntry` interface, and commerce
  pages read products through `@walle/commerce/products`.
- The consumer `tsconfig.json` has no deprecated `baseUrl`, and `ProductData` and `PriceData` live
  in `.ts` files, so plain `tsc` can check them.
- A fresh site with commerce off passes `astro check`. `tsconfig.json`, `src/content.config.ts` and
  `src/pages/llms.txt.ts` are seed files: an existing site applies the same changes by hand.

## [0.12.0] - 2026-10-26

### Added

- **Multilingual sites.** An optional `i18n` block in `app.json` (`defaultLocale`,
  `prefixDefaultLocale`, `locales` with `lang`, `label` and per-language `labels`) turns on
  Astro's native i18n routing and the `@astrojs/sitemap` `hreflang` alternates. Pages and
  content stay the site's: one folder per language, the same path in each is a translation.
  A site without the block builds exactly as before. See `wiki/architecture/i18n.md`.
- **`LanguageSwitcher`** component: links to the same page in the other languages, only those
  the page exists in (the `translations` prop); renders nothing with fewer than two.
- **`headerTranslations`** and `headerLanguage` on every layout (`BaseLayout`, blog and detail layouts): two or more codes emit
  `<link rel="alternate" hreflang>` and `x-default`. `<html lang>` and `og:locale` follow the
  page's language.
- **Per-language interface strings.** `label(path, override, locale?)` and `labeler(locale)`
  resolve prop, then the language's `labels`, then the root `labels`, then the English default;
  every component passes `Astro.currentLocale`. `locale(code?)`, `calculateReadingTime(text,
  code?)` and the date and price formatting use the page's language.
- **`localizedUrl()`, `stripLocale()`, `localeCodes()`** (`@walle/utils`) and
  **`getTranslations()`** (`@walle/utils/translations`).
- **`labels.language.nav`**, the accessible name of the switcher.

## [0.11.1] - 2026-10-19

### Fixed

- **The build failed with `[PARSE_ERROR] Unterminated string` at `serverIslandPlaceholderMap`
  on rolldown 1.2.13 and later**, which `astro` 7.4.0 requires (`rolldown ^1.2.13`). Pages
  import `@walle/config`, whose `defineWalleConfig` re-export pulled `define-config.ts` and
  `astro/config` into the prerender bundle; Astro bundles itself there, and `astro/config` brings
  in Astro's server-islands plugin, whose `renderChunk` rewrites its own placeholder string into
  an unterminated literal. A new `walle-runtime-config` Vite plugin loads `config/index.ts`
  without the re-export inside the site's Vite graph, so the runtime config no longer reaches
  `astro/config`. `astro.config.mjs` loads through Astro's own config loader and keeps
  `import { defineWalleConfig } from "./src/@walle/config"`: no consumer change is needed. This
  is the failure 0.9.0 attributed to rolldown 1.2.13.

### Changed

- **The `rolldown` 1.2.12 pin is gone from the seeded `package.json`.** It held rolldown below the
  `^1.2.13` range `astro` 7.4.0 declares. A consumer that copied `resolutions.rolldown` can drop it
  after updating to 0.11.1.

## [0.11.0] - 2026-10-19

### Added

- **`--navbar-backdrop` on `.site-header`.** The `backdrop-filter` of the menu (default
  `blur(20px)`, as before), for example `blur(28px) saturate(180%)` for a glass look.

### Fixed

- **Navbar links keep a visible keyboard focus ring.** `.brand-link`, `.nav-link` and
  `.dropdown-link` removed their outline with no replacement, so keyboard users could not see
  which link had focus. Each now draws `outline: 3px solid var(--focus-ring)` on `:focus-visible`.
- **The `Organization` JSON-LD `logo` is the site image (`website.image`), not the page's own
  image.** On a page that sets its own `headerImage` (a blog post) the logo used to become that
  image. A site can still override it through `website.structuredData.organization.logo`.
- **Twitter card tags use `name`, not `property`.** `twitter:card`, `twitter:url`, `twitter:title`,
  `twitter:description` and `twitter:image` were emitted as `<meta property=...>`, so tools that
  read `name="twitter:card"` reported the card as missing.
- **The sticky navbar stopped following the page after about one screen.** `body` had `height: 100%`
  on top of `min-height: 100vh`, so the box the sticky header lives in was exactly one viewport tall
  and the header scrolled away with it. `body` now grows with its content.
- **The navbar and table-of-contents blur never reached Chromium.** With `backdrop-filter` written
  before `-webkit-backdrop-filter`, the build output kept only the prefixed property, which
  Chromium reported as `none` (no blur). The prefixed one now comes first.
- **`calculateReadingTime` counts the text of a markdown link.** The link pattern had no capture
  group, so every link counted as the literal `$1` instead of its words.

### Changed

- **Dependencies:** `astro` 7.3.5, `nanostores` 1.5.4, `@typescript-eslint/*` 8.71.0 and
  `prettier-plugin-astro` 1.1.0 (it formats `.astro` files differently: the sources are reformatted,
  nothing else changes). `typescript` stays on 6: `typescript-eslint` does not support TypeScript 7 yet.
- **`wiki/architecture/style.md` places `prose.css` in `walle.components`**, the layer the file
  declares, and lists what `utilities.css` really holds.
- **Source comments state facts only.** Several hundred lines of history, narration and reasoning
  were removed from the component, config, CLI and test sources; no code changed.

## [0.10.0] - 2026-10-17

### Added

- **`navbar.json` items can render as a button.** `"type": "button"` draws the item with `Button`
  (desktop and mobile panel) and `"variant"` picks its color and `"outline": true` draws it as an outline. Without `type`, items stay text
  links, so existing sites do not change.
- **Navbar properties for the current link and the mobile panel.** `--navbar-link-active-color`
  and `--navbar-link-active-bg` style the link of the current page (defaults: same look as any
  other link); `--navbar-link-radius` sets the corner radius of the links (a pill for the
  current one); `--navbar-mobile-bg` sets the fill of the mobile panel.
- **`eyebrow` slot on `SectionHeaderStandard`.** Content (a badge, a label) rendered above the
  title. Without the slot nothing is rendered, so existing headers do not change.
- **`--section-title-size` and `--section-title-gap` on `Section`.** The title size and the space
  below it, without a selector on `.section-title`. Markdown `h2`-`h4` inside the text now take
  `--wrapper-title-color` like the section title.

- **Transparent menu over a dark top.** A page opts in by rendering an element with
  `data-navbar-overlay` (its hero or header band). At the top of that page the menu has no
  background and uses `--navbar-overlay-fg`, `--navbar-overlay-link-active-bg`,
  `--navbar-overlay-button-bg`, `--navbar-overlay-button-fg`, `--navbar-overlay-button-border` and `--navbar-overlay-button-bg-hover`, and shows `logo.srcInverse` (new
  optional key of `navbar.json`) instead of `logo.src`. After the page scrolls (`.scrolled`) and
  while the mobile panel is open it is the solid menu again. The header slides over the next
  element by its own height, so that element must pad its top by `--navbar-height`. Pages
  without the marker, and sites that never add it, do not change.
- **Footer properties for a dark footer.** `--footer-underline`, `--footer-icon-bg`,
  `--footer-icon-fg`, `--footer-icon-bg-hover`, `--footer-icon-fg-hover` restyle the link
  underline and the social icons, and `--footer-nav-grow` widens the link column (fewer rows of links), and `--footer-wave-height` draws a wave edge on top of the
  footer in `--footer-bg` (default 0: straight edge, no change). The logo link now hovers in
  `--footer-link-color-hover`.
- **Breadcrumbs hover properties.** `--breadcrumbs-color-hover` and `--breadcrumbs-bg-hover`, for
  breadcrumbs on a dark band.

- **`CollectionFilters` public properties.** `--filters-bg`, `--filters-radius`, `--filters-shadow`,
  `--filters-padding`, `--filters-border`, `--filters-row-border` (the panel); `--filters-control-radius`,
  `--filters-control-border`, `--filters-control-bg` (dropdown buttons) and `--filters-menu-radius` (their menus);
  `--filters-search-border`, `--filters-search-radius`, `--filters-search-bg`,
  `--filters-search-padding`, `--filters-search-icon-left` (the search field);
  `--filters-clear-border`, `--filters-clear-radius`, `--filters-clear-padding`,
  `--filters-clear-color`, `--filters-clear-color-hover`, `--filters-clear-decoration` (reset, e.g. as
  a text link). The defaults are today's look: nothing changes unless a site sets them.
- **`top` slot on the standard `Footer`.** Content placed there sits at the top of the footer, inside
  its background and under its wave edge (for example calls to action). Empty by default.

- **Mobile menu properties.** `--navbar-mobile-divider` (the line between entries, `none` removes it),
  `--navbar-mobile-link-padding` and `--navbar-mobile-link-padding-narrow` (up to 480 px),
  `--navbar-mobile-link-radius` (a pill for the active entry) and `--navbar-hamburger-bg-hover`
  (the square behind the menu button on hover). Defaults are today's look.
- **`CollectionFilters` `hideStatus` prop.** Hides the visible result count but keeps the
  `role="status"` live region for screen readers (it gets the `sr-only` class).

### Fixed

- **A mouse click on a link drew a focus ring.** The global `a:focus` rule is now `a:focus-visible`:
  the ring shows for keyboard focus only.
- **The mobile menu panel let the page show through.** The panel is `position: fixed` inside the
  header, which has its own `backdrop-filter`: that isolates the panel, so its blur no longer
  samples the page and the 98% fill did not cover the text behind. The panel is now opaque
  (`--navbar-mobile-bg`, default `--surface`) and its useless `backdrop-filter` is gone.

## [0.9.1] - 2026-10-13

### Added

- **`Organization` JSON-LD carries `sameAs` from the footer.** The footer items that have an
  `icon` are the site's social profiles; `AbstractLayout` now lists the ones with an absolute
  `http(s)` URL as `sameAs` on the `Organization` node, so they are written down once.
- **`website.structuredData` in `app.json` lays entries over the generated `WebSite` and
  `Organization` nodes.** `{ "organization": { "description": "...", "contactPoint": {...} } }`
  adds or replaces keys (an own `sameAs` replaces the automatic one), and a key set to `null`
  removes it. The merge is shallow. `mergeJsonLd()` in `@walle/utils/structured-data` is the
  helper behind it. No change is needed in existing sites: without the key, the only difference
  is the new `sameAs` on sites whose footer already has icon links.

## [0.9.0] - 2026-10-12

### Added

- **`renderOgElement(element, fonts, size?)` is exported from `@walle/og`.** The satori + resvg
  pipeline `renderOgImage` already used, for a site endpoint that composes its own element tree
  (a roundup, a banner, computed data) and no longer needs a renderer of its own.

### Changed

- **OG images are rasterized with resvg's async API.** `Resvg#render()` is synchronous and held
  the event loop for the whole image, so `build.concurrency` above 1 never rendered two images at
  once. `renderAsync` runs on the libuv threadpool. Output is unchanged.

### Fixed

- **A fresh install resolved `rolldown` 1.2.13, whose build fails on every consumer.** The bundle
  breaks with `[PARSE_ERROR] Unterminated string` at `serverIslandPlaceholderMap`; 1.2.12 and
  earlier build fine. The seeded `package.json` now pins `resolutions.rolldown` to `1.2.12`
  (vite 8.3.4 accepts `~1.2.12`). Existing consumers keep their own lockfile; drop the pin once
  a rolldown release fixes it.

## [0.8.0] - 2026-10-06

### Added

- **`Breadcrumbs` emits a schema.org `BreadcrumbList`.** Built from the same `items` as the
  visible trail by the new `breadcrumbJsonLd()` in `@walle/utils/structured-data`; the last
  item points at the current page URL. On by default, `jsonLd={false}` turns it off. A site
  that writes its own `BreadcrumbList` should set that to avoid a duplicate.

## [0.7.3] - 2026-09-29

### Fixed

- **`CollectionFilters` shifted the listing below it once JavaScript initialized.** The filter
  bar was rendered with the `hidden` attribute and only revealed by the script, so it took no
  layout space on first paint and then pushed content down once the script ran. It now renders
  visible from first paint; a `<noscript>` rule hides it when JavaScript is unavailable, since
  none of its controls do anything without the script.
- **PWA precache duplicated `manifest.webmanifest`.** `@vite-pwa/astro` appends a
  `manifest.webmanifest` precache entry once per Vite build environment without checking for
  one already present, producing up to 5 identical entries in one build. A walle integration
  now runs after AstroPWA and rewrites the built `sw.js` to keep the first entry for each URL.
- **`BlogTableOfContents` reached the PWA precache on every site, blog or not.** It is a
  scroll-position enhancement script, never needed to render the offline shell; excluded from
  the default precache glob regardless of commerce mode or whether the site uses blog posts.
- **An outline `Button` or `Badge` on a light brand color rendered with a low-contrast label.**
  `[data-outline]` read `--variant-color` (the raw brand color) as its text/border, sitting
  on the page's own surface rather than on the variant's own fill; a light brand color (a
  pale gold, for example) fails AA there even though it is exactly the color the variant is
  meant to show. `generateThemeCss()` now picks, per variant, whichever of the dark shade or
  the contrast token clears AA against the resolved surface color, and `[data-outline]` uses
  that instead. Falls back to the dark shade (the previous behavior) when there is no
  theme.json to compute against, which already clears AA for walle's own default palette.
- **A muted section rendered with a white background instead of the muted gray band.**
  `.section-wrapper[data-muted]` redefined `--surface-alt` in the same rule that reads it into
  `--wrapper-bg`, so `--wrapper-bg` resolved against the rule's own new value instead of the
  ambient one. The `--surface-alt` redefinition (which keeps `code`'s background from blending
  into the band) now lives on the section's inner wrapper, a descendant, so it no longer
  affects the section's own background.

### Added

- **`typography.fonts[].preload`** now also accepts an array of `{ weight, style, subset }`
  filters, passed straight through to Astro's own `<Font preload>` filter, instead of only a
  boolean that preloaded every configured weight and style on every page.

## [0.7.2] - 2026-09-28

### Added

- **`seo.alternates`.** Renders a `<link rel="alternate">` for a feed a site serves itself
  (`href`, `type`: `application/rss+xml` | `application/atom+xml` | `application/feed+json`,
  optional `title`), alongside the existing `seo.feeds` links. No route is injected: the site
  provides `href` itself.

### Fixed

- **Outline buttons rendered filled with an invisible label.** `.button[data-outline]` never
  reset `--button-bg`, so it kept inheriting the base rule's solid variant fill and rendered
  `--button-fg` text the same color as its own background, since a variant's `--variant-color`
  and `--variant-bg` are the same color by design. `outline` now sets `--button-bg: transparent`
  and a hover background/border matching the pre-0.7 outline hover look (the variant's own dark
  shade, via `--variant-bg-hover`), instead of the base rule's `color-mix(transparent, black
  30%)` near-black wash.
- **`Button`'s `position: relative` and `overflow: hidden` were dropped in 0.7.0.** Both
  restored on the base `.button` rule. A site decorating a `Button` with a positioned
  `::before`/`::after` (e.g. an `inset: 0` mask) relied on `position: relative` for the
  decoration to size to the button instead of escaping to the nearest positioned ancestor, and
  on `overflow: hidden` for the decoration to clip to the button's own border-radius.
- **`Link` ignored the semantic `--link`/`--link-hover` tokens.** An implicit-variant `Link` (no
  `variant` prop passed) always emitted `data-variant="primary"` and used
  `--variant-color`/`--variant-color-hover`, so a site setting `--link` independently of
  `--primary` for its own AA contrast got non-AA links after migrating off 0.6.1's removed
  `variant="default"`. `Link` with no explicit `variant` now reads `--link`/`--link-hover`
  directly; an explicit `variant` still uses that variant's own color pair.

## [0.7.1] - 2026-09-28

### Added

- **`typography.fonts[].display`.** Sets CSS `font-display` for a font entry (`auto`, `block`,
  `fallback`, `optional`, `swap`); left out, Astro's own default (`swap`) applies unchanged.
  `optional` removes the font-swap layout shift entirely by letting the browser skip the swap on
  a slow connection, at the cost of possibly showing only the fallback font on first load.

### Fixed

- **Layout shift when a web font swaps in.** Every `typography.fonts` entry now gets a
  metric-matched fallback font (Astro's `optimizedFallbacks`), instead of always falling back to
  a generic sans-serif regardless of the real font's shape. Set the new `fallback` field (`serif`,
  `sans-serif`, `monospace`, or `system-ui`) to match the configured font; default is
  `sans-serif`.

## [0.7.0] - 2026-09-26

An extensible design system: cascade layers, one variant and modifier vocabulary, public custom
properties, embedded component overrides, a config validated at build time, and optional features
that walle provides as routes. **Migration guide:
[wiki/get-started/updating.md](wiki/get-started/updating.md#migrating-to-070).**

### BREAKING

- **Cascade layers.** All walle CSS lives in `@layer walle.base`, `walle.components` and
  `walle.utilities`, declared first in `<head>` in that order followed by `site`. Site CSS goes in
  `@layer site`, which beats walle without specificity tricks; repeated selectors and `!important`
  workarounds are no longer needed and may now lose.
- **One variant vocabulary.** Every component takes `variant: "primary" | "secondary" |
  "alternative" | "site"` and boolean modifiers (`outline`, `inverse`, `filled`, `muted`).
  Old values are renamed (tables below).
- **Variants are data attributes and custom properties.** Styling hooks are the public
  `--<component>-*` properties on the component root; internal class names are not an interface.
- **Removed** spacing utilities, `visible-xs`/`visible-sm`, `container-centered`,
  `text-centered`, global `ul.meta-info`/`ul.tags` and `section` styling, the Button entrance
  animation and `effects`, and the tokens `--box-shadow`, `--box-shadow-hover`, `--gray-gradient`,
  `--transition-smooth`, `palette.accent`, `palette.muted`.
- **`.prose` is a global class.** `styles/prose.css` styles every element with the class `prose`
  (font size, line height, colors, `p`, headings, lists, code), not only the blog post body. A
  site's own element named `prose` picks those rules up; rename the site's class (for example
  `page-text`) or restyle it in `@layer site`.
- **One locale source.** `website.language` drives every date, price and number; walle's interface
  strings come from `app.json` `labels`. `commerce.locale` and `commerce.addToCartLabel` are removed.
- **`astro.ssr.enabled` is replaced by `astro.adapter: "node"`.** The site stays static; only routes
  with `prerender = false` render on demand.
- **Commerce is off by default**, selected with `commerce.mode: "off" | "catalog" | "shop"`
  (replaces `commerce.showBuyButton`). Walle injects `/products` and `/products/[handle]`; the
  seeded product pages from 0.6.x collide with them and must be deleted or moved to
  `commerce.pages.*`.
- **Config is validated at build time.** An unknown key, a wrong type or a removed key stops the
  build with the file name and key path.

### Added

- `SectionWrapper`, shared by every section, with `filled`/`muted`, a `background` slot and
  title, subtitle and tagline as props or slots; new `Hero` and `CallToAction` sections.
- `Map` component on Leaflet: server-rendered marker list, lazy map, `map` defaults in `app.json`.
- Embedded component overrides: `app.json` `components` (`navbar`, `footer`, `card`,
  `breadcrumbs`, `pageHeader`, `toc`) takes a built-in name or a `./src/...` file.
- Typed layout `Props` along the layout chain; `badgesAlign` on `DetailLayout`.
- `theme.json`: `*-contrast`, `heading`, `neutral`, `shadow`, wired `typography.scale`, and
  `typography.fonts` self-hosted through the Astro Fonts API with preload.
- `labels` for every walle interface string, including navigation, footer and blog landmarks.
- `astro.redirects` (sources excluded from the sitemap), `astro.prefetch` (hover by default).
- `pwa.offline`: an offline page precached with a navigation fallback.
- `seo.ogImage`: Open Graph images rendered at build time, per-collection templates.
- `seo.feeds`: RSS feeds from content collections, with alternate links in `<head>`.
- `walleCollections()` from `@walle/content`; `@walle/og` exports `renderOgImage` and `ogImageUrl`.
- A seeded 404 page; a seeded `global.css` with an empty `@layer site` block.
- Tests: Astro Container unit tests per component, CSS layer and token checks, config schema and
  schema sync tests, a Playwright cascade contract, a visual baseline per Astrobook story, and e2e
  scenarios for component overrides, commerce off, config validation, adapter, PWA offline,
  redirects, OG images, site variant, feeds and map. `yarn check` runs `astro check`.

### Changed

- Default palette: `--alternative` `#c99a3f` -> `#8a6423`, `--alternative-dark` `#a97f2c` ->
  `#73531d`, `--alternative-contrast` `--black` -> `--white`, `--status-success` `#1f874b` ->
  `#1b7a43`, so these clear WCAG AA as text and as fill. Visible on sites without their own
  `theme.json` palette.
- Blog post tags use the theme radius instead of a pill (`--blog-tag-radius: 2rem` restores it).
- Section content has a 16px gutter at 640px and below, was 24px (`--wrapper-gutter: var(--space-lg)`
  on `.section-wrapper` inside `@media (max-width: 640px)` restores it).
- Dates follow `website.language`: `en-US` shows "Jul 31, 2025", `en-GB` keeps "31 Jul 2025".
- Fonts from the `google` provider can have different metrics than Google's CSS API; use
  `fontsource` for a family that must match its previous rendering.
- `Head` emits an RSS alternate link only for enabled `seo.feeds` items, not an unconditional
  `rss.xml` link.
- New sites start without commerce or demo redirects, with OG images and a `posts` feed enabled.
- The `ai` module's `AGENTS.md` block and skills describe the customization ladder; `walle-update`
  adds a workaround cleanup pass.
- The wiki is reorganized into Get Started, Develop, Architecture and AI, and `.harness-walle/docs/`
  now holds those four sections instead of four flat pages.
- A filled `Button` derives its hover background from `--button-bg` (30% toward `--black`) instead
  of the variant's `*-dark` token, so one `--button-bg` override moves every state. Default hover
  shades are slightly lighter than before. A light variant with a dark `-contrast` should also set
  `--button-bg-hover`.
- RSS feeds keep the 50 newest entries when `limit` is not set.
- The seeded `posts` collection requires `publishDate`, which the seeded feed orders and dates
  entries by.
- Body text uses `--text` (was `--gray-darker`), so overriding `--text` restyles it.

### Fixed

- `just walle-setup` never set `core.hooksPath` in a git submodule or worktree, where `.git` is a
  file: it tested `[ -d .git ]` and now asks git (`git rev-parse --is-inside-work-tree`). The
  injected recipe is re-synced by `update`.
- `BlogTableOfContents` and `BlogArticleNavigation` named `Ronzino-Bold` and `Ronzino-Medium`, fonts
  no walle version defines, so their labels fell back to a generic sans-serif. They use
  `--font-heading` now.
- `BlogPostLayout` renders its header `muted` (the light band it had in 0.6) instead of a solid
  brand fill, and a centered `HeaderStandard` centers its subtitle.
- `HeaderStandard` `imageRight` had no effect and the image always rendered after the text. It now
  follows the documented default (image first); a site that relied on the old behavior adds
  `imageRight`.
- `Map` markers after the first missed their variant and popup, and markers had no accessible name.
- Content in filled sections (`p`, `a`, `code`) kept the base text color and could fail contrast;
  inline links in filled sections are underlined.
- `CollectionFilters` search input overflowed its container at 320px.
- `sitemapExclude` did nothing on sites with a non-root base path.
- The layer order is declared on Astrobook pages too, so story styles match the site.
- A fresh `walle init` site no longer links `/showcase` or `/products` from the navbar, the home
  page or `llms.txt`.
- Generated Open Graph images ignored `theme.json` (palette and fonts) and always used the default
  theme.
- Interface strings that were still hardcoded now come from `labels`: card link names, post dates,
  table of contents names and announcements, scrollable regions, logo alt text and the products
  pages (new `labels.products.*`, `labels.card`, `labels.scrollableRegion`, `labels.logo`).
- The managed product pages no longer show demo copy on real sites.
- The JSON schemas rejected nothing for removed keys (`astro.ssr`, `commerce.showBuyButton`,
  `commerce.locale`, `commerce.addToCartLabel`); `validate-configs` now reports them.
- A malformed `theme.json` stops the build with an error instead of silently using the defaults.
- `walle add backend` checks `astro.adapter: "node"` (it still looked for the removed `astro.ssr`).
- The generated post OG image is used only when `posts` is in `seo.ogImage.collections`, and a
  post's own `image` wins over it.

### Performance

CSS per page on the demo site, linked stylesheets plus inline styles, against 0.6.1:

| Build | Pages compared | Average CSS per page | Change |
|---|---|---|---|
| 0.6.1 | 11 | 74.2 kB | |
| 0.7.0, commerce in shop mode (the demo default) | 11 | 76.4 kB | +2.9% |
| 0.7.0, commerce off | 8 | 69.6 kB | -2.8% |

The unused utilities are gone, cart styles ship only in shop mode, and Leaflet's stylesheet loads
only when a map initializes. The remaining shop-mode growth is the new tokens, public custom
properties and section components.

### Removed

- `tests/e2e/scenarios-extended/20_forwarder_legacy.sh`: it tested a `scripts/@walle/cli.sh`
  forwarder that was never shipped and was permanently skipped.
- `11_component_variants.sh`, replaced by `11_component_overrides.sh`.

### Dependencies

- `astro` 7.3, `@astrojs/mdx` 8 (major), `@astrojs/node`, `@astrojs/sitemap`, `astro-icon`,
  `astrobook`, `nanostores` 1.5, `vitest` 5 (major), `@playwright/test`, `@axe-core/playwright`,
  `eslint` 10.11, `@typescript-eslint/*` 8.70, `prettier` 3.9.9, `yarn` 4.18.0.
- New: `leaflet`, `satori`, `@resvg/resvg-js`, `@astrojs/check` (plus `@emnapi/core` and
  `@emnapi/runtime`, required peers of its WebAssembly runtime).
- Node 24 is required (`engines`); a site's `.nvmrc` and CI `node-version` are seed files that
  `update` leaves alone, so set them to 24 by hand.
- The repository is prettier-clean and CI runs `yarn format`, so `src/@walle` no longer fails a
  consumer's `prettier --check` or the seeded pre-commit hook. The seeded `.prettierignore` now
  lists the paths the CLI generates or copies (`.harness-walle`, `.harness-coding`,
  `.claude/skills/@walle`, `AGENTS.md`, `.vscode/*.json`); existing sites add those lines
  themselves, `update` never touches the file.
- The seeded `.husky/pre-commit` now blocks the commit on a lint or format error (the old
  `cmd || (fix; exit 1)` exited only its subshell) and `.husky/pre-push` chains with `&&`; existing
  sites fix those two seed files themselves. A fresh `init` is prettier-clean: the JSON the CLI
  writes into `app.json` and `navbar.json` keeps prettier's layout, and `test-results` and
  `playwright-report` are not seeded.
- GitHub Actions: `softprops/action-gh-release` v3; `actions/checkout` v7 in the CI seed.
- Kept: `typescript` on 6.0.x (`@typescript-eslint` and `@astrojs/check` do not accept 7 yet),
  `prettier-plugin-astro` on 0.14.x (1.0.1 is not idempotent on walle sources), Node 24 (active
  LTS). `@vite-pwa/astro` 1.2.0, the latest release, does not declare Astro 7 in its peer range.

### Migration summary

Components:

| Component | Before | After |
|---|---|---|
| Button | `variant="white"` | `inverse` |
| Button | `variant="white"` with `outline` | `inverse outline` |
| Button | `effects` | removed |
| Badge | `variant="gray"` | `muted` |
| Badge | `variant="success" / "warning" / "danger"` | `status="success" / "warning" / "danger"` |
| Link | `variant="default"` | no prop |
| Link | `variant="muted" / "unstyled"` | `muted` / `unstyled` |
| Section, SectionFlow, SectionColumns | `variant="gray"` | `muted` |
| Section, SectionFlow, SectionColumns | `variant="primary"` | `filled` |
| HeaderStandard | `variant="white"` | no prop |
| HeaderStandard | `variant="primary"` | `filled` |
| HeaderStandard | `variant="secondary"` (the light band) | `muted` |

Tokens and config:

| Before | After |
|---|---|
| `--box-shadow` | `--shadow-md` |
| `--box-shadow-hover` | `--shadow-lg` |
| `--transition-smooth` | `--transition` / `--transition-normal` |
| `--gray-gradient`, `palette.accent`, `palette.muted` | removed |
| `astro.ssr.enabled` | `astro.adapter: "node"` |
| `commerce.showBuyButton` | `commerce.mode` |
| `commerce.locale` | `website.language` |
| `commerce.addToCartLabel` | `labels.cart.add` |

The full guide, with the CSS pattern replacements and the feature migrations, is in
[wiki/get-started/updating.md](wiki/get-started/updating.md#migrating-to-070).

## [0.6.1] - 2026-09-10

### Fixed

- **No more `collection "wiki" does not exist` warning on every page.** Consumers using
  `BaseLayout` logged it once per rendered page, in dev and at build. The layout now reads the
  `wiki` collection only on sites that have `/wiki` pages (the showcase).
- **No more 404s for `manifest.webmanifest` and `registerSW.js` in dev** on sites with the PWA
  enabled. The tags are emitted in production builds only, where the files exist.
- **No more `[astro-icon] Failed to load icons from "src/icons"` warning.** New sites get an empty
  `src/icons/`. Existing sites: add `src/icons/.gitkeep`.

## [0.6.0] — 2026-08-31

### Fixed

- **Navbar links spoke a different label than the one voice-control users read.** `NavbarLink`
  hardcoded `aria-label="Go to <href>"` on every link, silently replacing the visible text
  ("Home", "Chi siamo", ...) as the accessible name. A voice-control user (e.g. Dragon
  NaturallySpeaking) saying the visible label could not activate the link — WCAG 2.5.3 Label in
  Name. Text links now default to their native accessible name (the visible text); icon-only
  links (social icons with no visible name) keep the "Go to X" fallback so they still get one.

### Added

- `NavbarLink` accepts an optional `name` prop so callers can identify a link's visible text and
  suppress the aria-label fallback accordingly. Internal to the navbar component tree — no
  `navbar.json` schema change, existing consumers are unaffected.

## [0.5.1] — 2026-08-31

### Fixed

- **Breadcrumbs could push the whole page sideways on mobile.** Each crumb is a
  `white-space: nowrap` box, and `flex-wrap` on the list can only move a box to the next line,
  never shrink one already wider than its container — so a long final label (a page title, an
  event name) made the document wider than the viewport and gave the page a horizontal
  scrollbar. Reproduced on a consumer at 320/360/375/390/412px on every page whose title ran
  long. Two changes: the current page's crumb is now dropped below 640px, on the same reasoning
  that already drops Home there (it is the `<h1>` directly underneath, so it is the one label
  the visitor does not need repeated, and truncating it instead would spend a second line on an
  ellipsised copy of that heading); and, as a safety net that changes nothing for labels that
  already fit, a label that cannot fit is now clipped with an ellipsis rather than overflowing
  its container. A two-item trail (`Home / Current`) keeps its last crumb, so the nav is never
  left empty.

## [0.5.0] — 2026-08-31

### Added

- **Optional SEO budgets for `<title>` and the meta description.** `website.titleMaxLength` and
  `website.descriptionMaxLength` in `app.json`, both opt-in: without them titles and descriptions
  are emitted exactly as before on every existing consumer. They take deliberately opposite
  treatments. Over budget, a title drops the `" | <site title>"` **suffix** and keeps the page
  title whole, because the page title is the content and the suffix is boilerplate repeated on
  every page — on the consumer that prompted this, 10 of 14 over-budget titles were over budget
  only because of the suffix's 18 characters. A description has no boilerplate half to sacrifice,
  so it is cut at the last word boundary and gets an ellipsis; Google truncates past ~155
  characters anyway, so this only decides whether it ends on a word or mid-syllable.
- **`astro.sitemapExclude`.** Path prefixes kept out of `sitemap.xml`, for pages that must stay
  routable but not indexed (a status page, an offline fallback). Listing a `noindex` page in the
  sitemap is the "Submitted URL marked noindex" conflict Search Console reports. Omit the key to
  list every page, as before.
- **`truncateAtWord()` in `@walle/utils`.** Extracted rather than left inline because of the edge
  case it guards: `lastIndexOf(" ", n)` returns `-1` when the first `n` characters hold no space,
  and `slice(0, -1)` would then drop a single character instead of truncating, returning a string
  nearly as long as the original. Covered by 6 tests, two of them on that case.

## [0.4.0] — 2026-08-25

### Added

- **Optional PWA layer.** `pwa.enabled` in `app.json` turns on a web app manifest, a Workbox
  service worker and its registration; every other manifest field falls back to what the site
  already declares (title, description, language, theme palette, base path). Astro-side knobs are
  overridden natively via `defineWalleConfig({ pwa: … })`, and `runtimeCaching` merges instead of
  replacing (consumer rules first). Off by default: no integration mounted, nothing added to any
  page. See [wiki/pwa.md](wiki/architecture/pwa.md). This replaces the pattern of hand-patching manifest links
  and a registration script into `Head.astro`, a MANAGED file, where the next `update` wiped them
  without `check` noticing.

### Changed

- **A page now ships only the CSS of the components it can actually use.** Astro collects a page's
  CSS from its module graph rather than from what renders, so the component barrels put every
  component's `<style>` on every page. The barrels are now rewritten at build time down to the
  exports a project imports, walle's own files import each other directly, the cart is imported
  only in commerce mode, and the navbar/footer resolvers load only the selected variant. Measured
  on a consumer site: shared stylesheet 79.4 kB → 40.5 kB, with no CSS left for components no page
  renders.
- **The service worker registration no longer sits on the critical path.** The generated
  `registerSW.js` registers inside its own `load` listener, so `workbox-window` never enters the
  page bundle.

### Fixed

- **Forced reflow on every page load.** The navbar read `window.scrollY` inside its
  `DOMContentLoaded` handler, forcing a synchronous layout before the browser's own; it now runs
  one frame later, with the same result on a restored scroll position.
- **Layout thrashing in the scrollable-region a11y pass.** It now returns before touching geometry
  when a page has no `pre`, `table` or `[data-scrollable]`, and separates its reads from its
  writes instead of interleaving them per element.

## [0.3.2] — 2026-08-18

### Fixed

- **`BaseLayout`'s optional "Docs" nav-link check no longer spams `console.warn` on every
  request.** `getCollection("wiki")` doesn't throw when the collection is missing or empty (Astro
  only registers a collection in its content store once the loader writes at least one entry), so
  the existing `try/catch` never actually fired — Astro logged via `console.warn` and returned
  `[]` instead. Every consumer without a wiki collection (i.e. every seeded site) hit this on
  every single page load, in both `dev` and `build`. `console.warn` is now suppressed for the
  duration of that one lookup only.

## [0.3.1] — 2026-07-27

### Changed

- **Product detail page follows the standard e-commerce PDP layout.** `DetailLayout` gained a
  full-width `below` slot; the product page now puts the **gallery** in the main column, the **buy
  box** (title, price, variants, add-to-cart) in the aside, and the **description + recommendations**
  full-width below. Fixes the mobile bug where the add-to-cart stacked at the very bottom (after the
  description and upsell) — on mobile it now sits **right after the images**: gallery → buy box →
  description → recommendations. Description prose is capped to a readable measure (~70ch).
- **`ProductBuyCard`: removed the redundant "View details" cue and its `showDetailsLink` prop** — the
  whole card is already a stretched link to the detail page. Buy controls now anchor to the card
  bottom so price/add-to-cart line up across a grid.
- **Mobile commerce UX** (studied against Nike/Apple/Shopify PDPs):
  - Navbar on mobile now places the **cart trigger immediately left of the hamburger** (both on the
    right). The hamburger was moved to the end of the DOM so the reading/focus order matches the
    visual order (`brand · cart · hamburger`) — no CSS `order`, so keyboard tab order stays correct.
  - Product detail page gained a **Nike-style sticky add-to-cart bar** on mobile: a single full-width
    **Add to cart** button that appears while the buy box is off-screen and, when tapped, scrolls to
    the buy box (which takes focus, `tabindex="-1"`) so the shopper picks size/colour. Progressive
    enhancement (an anchor to `#buy-box`); no JS ⇒ it stays hidden.
  - Removed the redundant **"Back to products"** back-link from the product detail page — the
    breadcrumbs already provide that navigation.
  - New **`commerce.showAddToCartOnCards`** config (default `true`) to toggle the add-to-cart button on
    listing cards independently of the detail page.
- **`Carousel` no longer inherits the global `section { padding: 4rem 1.5rem }`** (it resets its own
  padding). That stray top padding was pushing the product gallery ~64px below the buy box on desktop —
  the slides and the buy box now top-align.
- **Consumer state folder renamed `.walle/` → `.harness-walle/`**, and the manifest `files` map is
  now grouped **by module** (`schemaVersion: 3`): `{ managed: { website: [paths…], … }, seed: {…},
inject: {…} }` instead of the v2 `{ managed: { path: module, … } }`. Both changes are cosmetic to
  the sync engine (the `files` map is informational — nothing reads it to prune), so **migration is
  automatic and idempotent**: any CLI command (`update`/`add`/`check`) renames the folder (or a legacy
  root `.walle.config.json`), reshapes a v2 `files` map to v3, and bumps `schemaVersion`. No consumer
  action needed. Schema (`walle.config.schema.json`), the CLI, wiki, and e2e (`04`, `07`, `14`, `16`)
  updated together; base + extended suites green.
- **`walle deps --apply` no longer silently leaves a build broken.** A missing runtime `dependency`
  from the seed is now added by `--apply` (and flagged by `check`), because synced `@walle` code
  hard-imports it; missing `devDependencies` (optional tooling) stay opt-out. Fixes 0.3.0 consumer
  builds failing on `@nanostores/persistent` (see below).

### Removed

- **`infrastructure` module** — the Terraform/OpenTofu starter scaffold is out of scope and has been
  removed: its seed files (`walle/infrastructure/`), the `walle.yml` seed entries, the CLI
  `validate_module` entry and enum in `walle.config.schema.json`, the extended e2e scenario, and all
  wiki/README/AGENTS references. `cli.sh add infrastructure` (and `infrastructure` in a manifest) now
  errors as an unknown module. No consumer used it, so `update` is unaffected. The devcontainer's
  optional Terraform tool check (harness-coding) is separate and untouched.

### Added

- **Wiki rendered into the showcase site** at `/wiki` (index + `/wiki/<page>`), built from the repo
  `wiki/*.md` at build time and **shipped by the Pages deploy** (the deploy checks out the whole repo
  and builds `walle/website`, where `../../wiki` resolves). Readable layout: a sidebar index, prose
  capped to a comfortable measure, wide tables/code that scroll, and — so the docs are actually
  navigable — the inter-doc markdown links are rewritten to real routes (`modules.md` → `/wiki/modules`,
  `../CHANGELOG.md` → the file on GitHub). The route is `website-seed-exclude`d and its content
  collection is existence-gated, so a consumer (which has no `wiki/` folder) never ships the UI and its
  build is unaffected. `BaseLayout` adds a **"Docs" navbar link only when the `wiki` collection has
  pages** (so the showcase gets it site-wide; a seeded consumer, whose collection is empty, does not —
  and a consumer that removed the collection is handled defensively). axe-checked (`/wiki`, `/wiki/cli`
  added to the a11y suite).
- **`just walle-deps` recipe** (injected into the consumer `justfile.project`), so dependency drift is
  reviewed and applied the same `just`-first way as everything else: `just walle-deps` /
  `just walle-deps --apply`.
- **README "For AI agents" section** — the missing entry point for an agent scaffolding a _new_
  project: the `init` bootstrap, the modules, and the `walle-customize` / `walle-update` skills it
  then drives, all through `just`.

### Fixed

- **Commerce runtime deps no longer break a consumer build.** `BaseLayout` statically imports
  `CartMount` (the `showCart` guard is render-time only), so every consumer build — vetrina
  included — pulls `commerce/cart.ts` into the module graph and hard-requires `nanostores` /
  `@nanostores/persistent`. A consumer whose seed `package.json` predates commerce (e.g. one created
  before 0.3.0) was missing them and 0.3.0 failed at build with `Rolldown failed to resolve import
"@nanostores/persistent"`. `walle deps` now treats a **missing runtime `dependency`** as a build
  breaker: `check` flags it and `--apply` adds it (previously `--apply` only bumped deps already
  present, and `check` could even print "up to date" while a required dep was absent). Missing
  `devDependencies` (vitest, playwright, astrobook, husky) stay opt-out — reported, never forced.
  The 0.3.0 deps table below is corrected: `nanostores` / `@nanostores/persistent` are required by
  **every** consumer, not "shop mode only".

### Fixed / Docs

- **Dangling & leaky references removed.** `AGENTS.md`, `wiki/commerce.md`, and the consumer-synced
  `cart.ts` / `shopify.ts` pointed at `openspec/…/shopify-astro-headless-report.md`, a file that lives
  only in a separate private repo — a broken link that also leaked internal planning docs into an OSS
  project and into every consumer. Replaced with self-contained descriptions.
- **`AGENTS.md` corrected**: dropped the non-existent `walle/template/` reference and the stale claim
  that markdown images are handled by a rehype plugin (they use relative co-located paths +
  `astro:assets` now). Removed the same dead `walle/template/` ignore from `eslint.config.js`.
- **Skills refreshed**: `walle-update` no longer lists the removed Terraform/infra seeds and now
  documents `just walle-deps`; `walle-customize` gained the **commerce (Shopify)** customization
  section it was missing.
- **`just`-first commands** across the README, skills, and versioning guide (e.g. `just walle-update`,
  `just walle-check`, `just walle-deps`, `just yarn …`), and clearer messaging that harness-coding
  provides a ready **VS Code devcontainer** dev environment.

## [0.3.0] — 2026-07-23

### Dependencies

Walle's `package.json` is a **seed** file — created once at `init` and owned by the consumer
afterwards — so `walle update` deliberately never rewrites it (it would clobber the deps a
consumer added). That means dependency bumps do **not** propagate automatically; each release lists
its dependency changes here so a consumer can apply them with `yarn up <pkg>@<range>`. See
[wiki/versioning.md](wiki/develop/versioning.md).

Walle-owned dependencies validated for this release (bump these; leave your own deps alone):

| Dependency                                  | Range                 | Notes                                                     |
| ------------------------------------------- | --------------------- | --------------------------------------------------------- |
| `astro`                                     | `^7.1.3`              | Content Layer, `astro:assets`                             |
| `astrobook`                                 | `^0.13.2`             | dev-only component catalog                                |
| `nanostores` / `@nanostores/persistent`     | `^1.4.1` / `^1.3.5`   | commerce cart — required by every build (see 0.3.1 Fixed) |
| `vitest`                                    | `^4.1.10`             | unit runner (major bump from 3.x)                         |
| `eslint`                                    | `^10.7.0`             | with `@typescript-eslint/* ^8.65.0`                       |
| `@playwright/test` / `@axe-core/playwright` | `^1.61.1` / `^4.12.1` | a11y + visual suites                                      |

CI actions (managed, so these **do** update on `walle update`): `actions/setup-node` `v6` → `v7`.

New **`walle deps`** command closes the loop: it compares your `package.json` against the release's
seed and reports Walle-owned drift (run automatically after `update`, disable with
`--no-deps-check`); `walle deps --apply` bumps just those entries, leaving your own dependencies
untouched. See [wiki/cli.md](wiki/develop/cli.md) and
[wiki/versioning.md](wiki/develop/versioning.md).

**Fixed — CLI command dispatch:** the launcher scanned every argument for a command keyword, so a
flag value equal to a command name (e.g. `init -n deps`, or a project literally named `check`) was
mistaken for the command. It now takes the command from the first argument only and passes the rest
through verbatim.

### Added

- **New base components**, all following the shared prop vocabulary, each with full Astrobook
  story coverage and passing the axe + 320px-reflow gates:
  - `elements/Link` — styled anchor with external-link detection (`rel="noopener noreferrer"`,
    external icon, `target` defaulting to `_blank` for other hosts).
  - `elements/Image` — `astro:assets` wrapper; remote URL sources render a plain `<img>` and
    require explicit `width`/`height` (CLS prevention); `alt` is required.
  - `elements/Price` — locale-aware `Intl.NumberFormat` price with accessible struck-through
    `compareAt` rendering.
  - `features/Carousel` — native CSS scroll-snap, prev/next controls, per-slide "i of N"
    labels, reduced-motion aware. No library, no autoplay, no infinite loop.
  - `features/Card/ProductCard` — renders a `ProductData` shape (schema.org-aligned: price,
    availability, badge) for headless-ecommerce data. Card boundary: has a price →
    `ProductCard`; no price → `BasicCard`.
  - `features/Sections/SectionColumns` — CSS-only responsive column grid (2–4 columns,
    collapses to one on narrow viewports).
- **320px reflow gate** (WCAG 1.4.10) in the Playwright a11y suite: every story page and demo
  page must render without page-level horizontal overflow at 320px.
- **`features/CollectionFilters`** — config-driven client-side filtering (search + multi-select
  facets over `data-*` attributes, live result count, progressive enhancement). **Replaces
  `BlogFilters`** (which was only used internally by `BlogPostsLayout`); generalises the
  filter pattern duplicated by consumer sites.
- **`layouts/DetailLayout`** — generic detail page (header with badges slot, back link,
  breadcrumbs, responsive main/aside grid), generalised from europeopensource.eu's
  `ProjectDetailLayout`; composes into product detail pages (see the seeded
  `/products/example` demo page).
- **SEO / AI structured data.** `features/StructuredData` renders schema.org JSON-LD from plain
  objects (builders in `@walle/utils/structured-data`); layouts wire it automatically:
  `AbstractLayout` → `WebSite` + `Organization` from config, `BlogPostLayout` → `Article`,
  `DetailLayout` → `Product`/`Offer` from the same `ProductData` that feeds the visible page.
- **`/llms.txt`** ([llmstxt.org](https://llmstxt.org)) — build-time markdown index of the site
  (identity + page tree + blog posts with descriptions), seeded as `src/pages/llms.txt.ts`.
- **`Head` metadata**: `og:locale` from the site language, `article:published_time` (and
  `og:type: article`) when the layout provides a publish date.
- **`/robots.txt`** — config-driven endpoint (`src/pages/robots.txt.ts`): emits `Allow`/`Disallow`
  from `app.json` `website.robots` and a `Sitemap:` pointer built from the resolved site URL, so it
  stays correct per consumer. Fixes the dev-server `404 /robots.txt`.
- **Showcase page** (`/showcase`, in the navbar): a live tour of every component — buttons, badges,
  links, price, cards, responsive columns, carousel — driven by the same semantic tokens. Added to
  `/llms.txt` and the axe gate.
- **Legal pages** `/privacy-policy` and `/terms-and-conditions` (already linked from the footer):
  neutral English placeholder copy, clearly marked as templates, `noindex`. Now covered by the axe
  gate.
- **Redesigned home page**: a flat hero with a terminal snippet, a "four layers" module grid
  (Website · CI/CD · Harness coding), the how-it-works flow, quick-start, and a showcase CTA.
  Reframed around the website, GitHub Actions CI/CD and the AI-ready harness-coding base
  (infrastructure references removed).
- **Shopify headless commerce module** (`src/@walle/commerce/`, [wiki/commerce.md](wiki/architecture/ecommerce.md)):
  a `products` content collection sourced from the Storefront API at build time (with a bundled
  fixture fallback so the demo builds with no credentials), static `/products` listing and
  `/products/[handle]` detail pages (zoomable gallery, `descriptionHtml` body, `RELATED` upsell,
  Product/Offer JSON-LD), a vanilla variant picker, and a client-side cart (`nanostores` + Storefront
  Cart API + hosted Shopify checkout). `commerce.showBuyButton` in `app.json` toggles vetrina (catalog
  only, zero cart JS) vs shop. When commerce is on but no store is connected, an in-memory **mock
  backend** (`cart-mock.ts`) runs the full add-to-cart/drawer/checkout flow from the fixture, so the
  demo (and any consumer) is fully reviewable with zero credentials; it switches to the live Cart API
  the moment the env vars are set. No SSR. Follows the project investigation report.
- **Product image galleries**: `Carousel` gains an optional `zoom` prop — image slides open full
  screen in a native `<dialog>` lightbox. The two demo blog posts and the products use real
  placeholder photography and professional English copy with search-friendly tags.

### Changed

- **New default look: flat and editorial.** Replaced the blue + magenta + yellow palette with a
  restrained navy (`--primary #243b6b`) + muted teal (`--secondary #2f5d57`) + warm gold
  (`--alternative #c99a3f`) system, kept deep enough that white text clears AA on every brand surface
  (verified by `contrast.test.ts`). Removed the gradient fills that read as dated: buttons, the hero,
  section headers, and the blog progress bars are now solid. Tightened the `--radius-*` scale to a
  crisp 2/4/6/8px and retired pill shapes on badges, nav chrome and tag chips. Consumers with a
  `theme.json` palette/radii override are unaffected.
- **`HeaderStandard` rebuilt** to integrate with the token system: proportionate type scale, token
  spacing, no mouse-parallax/reveal scripts; the `secondary` variant sits on `--surface-alt` with a
  bottom border so it reads as a distinct band.
- **`SectionFlow` fixed**: step circles now render the step number (were empty), and steps are visible
  without JavaScript (dropped the scroll-reveal that left them at `opacity:0`).
- **Navbar**: title-only brand constrained by a `.brand-title` class (plus a defensive `.brand-link h2`
  reset) so it no longer inherits the global heading clamp; the blog dropdown of individual article
  links was removed in favour of plain Blog and Products links.
- **`Carousel` reworked**: overlay side arrows (circular, token-styled) replace the right-aligned row;
  new `fit` prop (`uniform` = all image slides same height vs `auto` = native aspect), optional
  `counter` position indicator, click-to-zoom `<dialog>` lightbox, and a consistent inline-SVG icon
  set. The full-screen close button is pinned to the viewport corner (no longer overflows off-screen).
- **Cards restyled**: `BasicCard` and `ProductCard` drop the boxy 1px border for a clean shadow, and
  the image is full-bleed (top corners rounded, square bottom) instead of inset-and-rounded with a
  visible border gap.
- **Commerce cards & cart UX**: new `ProductBuyCard` (listing) with per-prop controls (add-to-cart,
  size chips with sold-out values disabled, quantity, "View details"), using an accessible
  stretched-link card; `VariantPicker` gains `showQuantity`/`hideOptions`/`compact`, an icon+label
  add-to-cart (label customizable per-prop and via `commerce.addToCartLabel`), and a
  discount-percentage badge on sale prices. The cart trigger can
  live in the navbar (`commerce.cartInNavbar`) or float, and the (mock or live) cart persists across
  navigation. Product detail upsell cards now show the price.
- **`tests/scaffold-check/`**: a manual smoke test that scaffolds a fresh consumer project from the
  working tree (`cli init --source`), installs, builds, and boots `just dev`, asserting HTTP 200 —
  the "builds in the repo, runs for a consumer" guarantee. Output is gitignored.
- **Commerce refinements**: listing cards drop the quantity stepper, keeping an icon+label add-to-cart
  (customizable text); the cart drawer shows the selected variant/size per line and uses the same
  grouped, bordered quantity stepper as the picker (fixed: its CSS was scoped and never matched the
  JS-built lines — now `:global`). [wiki/commerce.md](wiki/architecture/ecommerce.md) has a full step-by-step Shopify
  setup guide
  (Headless channel, public token, publishing, env vars, webhooks/build hook) and a "managing the
  store" table.
- **Dead code removed**: the `HeaderStandard` `effect` prop and `DetailLayout` `headerEffect` (no-ops
  after the redesign), the orphaned header/section-flow reveal scripts, and `pages/blog/interfaces.ts`
  (its one type inlined) — which also clears the stray `/blog/interfaces` build warning.
- **A11y (WCAG 2.2 AA / EAA 2026)**: commerce controls meet the 24px target-size minimum, the text
  logo is a `<span>` (out of the heading outline), product pages keep a correct heading order, and the
  new `/products`, product, and `/checkout-demo` pages are covered by the axe gate.
- **Blog markdown images** use relative, co-located paths (`![](./img.jpg)`) so `astro:assets`
  optimizes them and emits correct base-path URLs. Root-absolute `/img/...` paths 404 under a base
  path; the relative form is the Astro-native fix (and removes the deprecated `markdown.rehypePlugins`
  config, silencing the Astro 7 deprecation warning).
- **Navbar fixes**: the brand ("WALLE") is visible again — `NavbarResolver` no longer forwards an
  always-present `brand` slot token (Astro registers slot names statically, which was suppressing the
  variant's default brand); it now branches on `Astro.slots.has("brand")`, keeping the brand
  overridable. The image logo gained a default `.brand-logo` class that sizes reliably for raster
  **and SVG** (height-constrained, `--navbar-logo-height` token) and stays consumer-extensible. The
  demo navbar regained a real, article-free **"Company" dropdown** (Privacy Policy, Terms) so the
  dropdown feature stays demonstrated.
- **A11y — keyboard-scrollable regions**: a small `AbstractLayout` script makes an element focusable
  (`tabindex="0"` + `role="region"`) **only when its content actually overflows** and it has no
  focusable content of its own — satisfying WCAG 2.1.1 / axe `scrollable-region-focusable` for
  overflowing code blocks and wide tables (including consumer markdown) without adding spurious tab
  stops. Fixes a CI axe failure that only reproduced where fonts made a code block overflow.

- **BREAKING — unified component prop vocabulary.** Every `@walle` component now uses the shared
  API convention documented in [wiki/components.md](wiki/architecture/components.md). Consumer
  usages of `@walle` components need the following mechanical renames (find/replace):

  | Component        | Old prop                | New prop               |
  | ---------------- | ----------------------- | ---------------------- |
  | `Button`         | `link`                  | `href`                 |
  | `Button`         | `type` (visual style)   | `variant`              |
  | `Button`         | `buttonType`            | `type`                 |
  | `Button`         | `iconName`              | `icon`                 |
  | `Button`         | `disableEffects={true}` | `effects={false}`      |
  | `Button`         | `extraClass`            | `class`                |
  | `Badge`          | `color`                 | `variant`              |
  | `Badge`          | `link`                  | `href`                 |
  | `Badge`          | `iconName`              | `icon`                 |
  | `Badge`          | `extraClass`            | `class`                |
  | `BasicCard`      | `linkUrl`               | `href`                 |
  | `BasicCard`      | `linkTarget`            | `target`               |
  | `BasicCard`      | `imageUrl` + `imageAlt` | `image={{ src, alt }}` |
  | `BasicCard`      | `badge.color`           | `badge.variant`        |
  | `BasicCard`      | `extraClass`            | `class`                |
  | `HeaderStandard` | `imageSrc` + `imageAlt` | `image={{ src, alt }}` |
  | `Section`        | `type`                  | `variant`              |
  | `Section`        | `imageSrc` + `imageAlt` | `image={{ src, alt }}` |
  | `SectionFlow`    | `type`                  | `variant`              |
  | `Breadcrumbs`    | `items[].url`           | `items[].href`         |
  | `Breadcrumbs`    | `items[].iconName`      | `items[].icon`         |
  | `Breadcrumbs`    | `extraClass`            | `class`                |

  Consumer config files (`navbar.json`, `footer.json`) are **not** affected.

- **`BlogFilters` removed** — superseded by `CollectionFilters` (no consumer imported it
  directly; `BlogPostsLayout` migrated internally).
- **`Button` no longer nests `<button>` inside `<a>`** (invalid HTML, nested interactive
  elements). With `href` it renders a single `<a>` styled as a button; otherwise a `<button>`.
- **`rel="noopener"` is added automatically** on every `@walle` link with `target="_blank"`.
- Updated all website dependencies to latest (astro 7.1.3, eslint 10.7, eslint-plugin-astro 3,
  vitest 4, playwright 1.61); yarn 4.17.1. TypeScript stays on 6.0.3 until typescript-eslint
  supports TS 7.
- **Semantic design tokens.** `global.css` now exposes `--surface`, `--surface-alt`, `--text`,
  `--text-muted`, `--border`, `--link`, `--link-hover`, `--focus-ring`, `--disabled-opacity` on
  top of the palette; `@walle` components reference these for neutral surfaces/text/borders/focus.
  Override the semantic block to restyle every component at once.
- **WCAG 2.2 AA contrast fixes to default colors** (lightness only, hue unchanged; enforced by
  `tests/unit/contrast.test.ts`):
  - `--gray-dark` `#6b7280` → `#636a76` (muted text was 4.43:1 on gray sections and 4.1:1 on
    the Footer's gray background; the new value passes AA on all three gray surfaces)
  - Badge `success` `#2ecc71` → `#1f874b`, `warning` `#f39c12` → `#a36708`,
    `danger` `#e74c3c` → `#da2d1b` (white badge text was 2.1–3.9:1)

- **WCAG 2.2 AA accessibility baseline.** Skip link in `AbstractLayout` (label overridable via
  `skipLinkLabel`), global `prefers-reduced-motion` kill-switch, Navbar Esc-to-close returns
  focus to the trigger and dropdowns expose `aria-expanded`, `aria-current="page"` on
  breadcrumbs. Enforced in CI by an axe-core Playwright suite (`just a11y-test`) covering every
  Astrobook story page plus the demo-site pages — fails on serious/critical violations.

### Fixed

- `global.css` used invalid `rgb(var(--gray-light))` for `code` background and `hr` border —
  the value resolved to nothing; both now use semantic tokens.
- `BlogPostsLayout` rendered a second `<main>` nested inside `BaseLayout`'s — invalid landmark
  structure; now a `<div>`.
- **Astrobook visual regression was screenshotting 404 pages.** The spec's hardcoded
  `/astrobook/<group>/<Name>` URLs never matched astrobook's real route scheme —
  `<basePath>/astrobook/stories/<module>/<story>` (the site base prefix is required: in dev the
  unprefixed form answers 200 to `Accept: */*` but 404 to a browser's `Accept: text/html`).
  Story routes are now auto-discovered from the `astrobook/` directory with the base read from
  `app.json` (shared with the a11y suite), baselines regenerated, and both suites fail loudly
  if the page is the not-found fallback.
- Footer text (`--text-muted` on the `--gray` background) was below AA contrast — covered by
  the darker `--gray-dark` default and a new pairing in `contrast.test.ts`. The license lines
  additionally applied `opacity: 0.8` on top of the muted color, dropping effective contrast
  below AA again — removed in both footer variants.
- **`StructuredData` now escapes `<`/`>`/`&`** in the JSON-LD output, so an untrusted value
  (e.g. a product name from a headless-commerce source) containing `</script>` cannot close the
  element early or inject markup. Covered by `tests/unit/structured-data.test.ts`.
- `productJsonLd` emits the `Product` image for local `ImageMetadata` sources too (was
  string-only, dropping the image for the recommended optimized-asset path).
- `Price` normalizes a POSIX-style locale (`it_IT` → `it-IT`) so an `Intl.NumberFormat`
  `RangeError` can't crash the build on a config typo.
- Blog `data-search` and `/llms.txt` guard an absent `description` (no literal `"undefined"`);
  `CollectionFilters` option ids include the index so same-slug options don't collide.
- **CI: `setup-node` yarn cache** pointed at `walle/website/yarn.lock` (the lockfile is in the
  website subdir) — without it the a11y gate and the e2e job failed at setup with "lock file is
  not found".
- **Playwright configs** hardened: the functional config runs only `navbar.test.ts` (was also
  picking up the astrobook-served a11y suite against the wrong server) and navigates to the base
  path without a trailing slash (`trailingSlash: never`) — which also closed a latent hole where
  the home demo page was axe-testing the 404 page; both webServer commands use `--force` to
  replace stale astro dev locks.
- **e2e manifest validation** resolves `ajv`/`ajv-formats` from `walle/website/node_modules`
  (declared devDependencies) instead of a repo-root network install, so the harness passes
  offline.
- **CI e2e job** installs dependencies in `walle/website` (where the `packageManager` field
  lives) instead of the repo root, where `corepack prepare --activate` had nothing to resolve.
- **Navbar dropdown** dropped its invalid `role="menu"` (which requires `role="menuitem"`
  children): a navigation dropdown is a plain `<ul>`/`<li>`/`<a>` list. Fixes the
  `aria-required-children` (critical) and `listitem` (serious) violations Lighthouse flagged.
- **`SectionFlow` step titles are `<h3>`** (were `<h5>`, skipping heading levels after the
  section's `<h2>`) with their compact size preserved — fixes the heading-order violation.

## [0.2.1] — 2026-07-06

### Changed

- Fix and update harness-coding

## [0.2.0] — 2026-07-06

### Changed

- **Seed a fresh consumer from `walle/website/` directly; removed `walle/template/`.** One source
  of truth instead of a template that could drift. Walle's own GH-Pages `baseUrl`/`basePath` in
  `app.json` are reset to neutral defaults on seed.
- **What is managed / seed / inject is declared in `walle/walle.yml`.** The CLI reads this config
  instead of hardcoded per-module maps — add or move a path by editing the config, no code change.
- **`.walle/manifest.json` records a `files` map** grouping every written path by class → module;
  `.walle/config.yml` lists the enabled modules explicitly.

### Fixed

- **`init` now establishes the harness-coding base itself**, running its CLI first (`justfile`,
  `.devcontainer/`, git hooks) before seeding and injecting — previously it only warned, leaving a
  broken half-state. `--no-harness-coding` skips it; `WALLE_HARNESS_CODING_CLI` points at a local
  `cli.sh` for offline runs.

## [0.1.2] — 2026-07-06

### Changed

- **`ai` and `ci` modules are now default-on at `init`** (opt-out, same pattern as
  `harness-coding`), instead of opt-in. Use `--no-ai` / `--no-ci` to skip them.
  `backend` and `infrastructure` remain opt-in.

### Fixed

- Removed `walle/website/AGENTS.md` — a stray, unreferenced duplicate left over from before
  the repo restructured `website/` under `walle/`.
- Moved the AGENTS block source (`agents.block.md`) from `walle/cli/` to `walle/ai/`, matching
  the convention that each module owns its template content.
- Aligned `walle/template/package.json`'s Astro dependency versions (`astro`, `@astrojs/mdx`,
  `@astrojs/node`, `@astrojs/rss`) with `walle/website/package.json` — the consumer scaffold
  was pinning Astro 6 while the `@walle` components it ships (from `website/`) are built and
  tested against Astro 7.

## [0.1.1] — 2026-07-06

### Fixed

- **`harness-coding` module** — the reduced-form warning (no `.devcontainer/` at `init`) now
  names the exact harness-coding bootstrap command to run, instead of a generic message.

## [0.1.0] — 2026-07-06

First release.

### Added

- **`website`** module — Astro design system source (`@walle/` components, layouts, styles),
  scaffolded via `cli.sh init` and kept current with `cli.sh update`.
- **`ci`** module — GitHub Actions workflows for tests and deploy.
- **`backend`** module — starter API routes (health check, echo) and middleware for SSR projects.
- **`infrastructure`** module — Terraform/OpenTofu starter scaffold.
- **`ai`** module — AGENTS.md block and Claude Code skills for the consumer project.
- **`harness-coding`** module — devcontainer integration (opt-out at `init`).
- CLI (`cli.sh`): `init`, `update`, `add <module>`, `check` — manifest-driven (`.walle/manifest.json`,
  schema v2), with `--dry-run` support throughout.
