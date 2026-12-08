# plgcleanup.org

Community Cleanup PLG — a static [Astro](https://astro.build) site for a Brooklyn
neighborhood cleanup group.
Live: **https://plgcleanup.org/** (Cloudflare Pages, auto-deploys on push to `main`).

The site is built to last with very little maintenance: a tiny dependency set, standard
Astro conventions, all content in plain Markdown, and dependencies that update themselves
via Dependabot PRs that CI checks before you merge.

---

## Contents

**Changing the site**

- [Editing the site (no coding needed)](#editing-the-site-no-coding-needed)
  - [If your edit doesn't appear after 2 minutes](#if-your-edit-doesnt-appear-after-2-minutes)
- [Access](#access) — how to ask for permission to edit
- [Pages CMS (form-based editing)](#pages-cms-form-based-editing)

**Taking care of the site**

- [Maintainer setup (first time)](#maintainer-setup-first-time)
  - [Turn on failure notifications](#turn-on-failure-notifications) — **start here**
  - [Installing and running Claude Code](#installing-and-running-claude-code)
- [Twice a year, do this](#twice-a-year-do-this)
- [TODO](#todo) — what still needs a human

**How it's built**

- [Stack](#stack)
  - [Dependency pins](#dependency-pins)
- [Commands](#commands)
- [Repository layout](#repository-layout)
- [How a few things work](#how-a-few-things-work)
- [Reusing this as a template](#reusing-this-as-a-template) — making it a different site
- [Accessibility](#accessibility)
  - [Checking accessibility by hand](#checking-accessibility-by-hand)
- [Search Engine Optimization](#search-engine-optimization)
- [Deployment & CI](#deployment--ci)

Also at the repo root: **[LAUNCH.md](LAUNCH.md)** (going live and the domain
cutover) and **[CLAUDE.md](CLAUDE.md)** (the operating manual the Claude agent
reads automatically).

---

## Editing the site (no coding needed)

Everything an organizer normally changes is plain text you can edit on GitHub (click a file,
click the ✏️ pencil, change the words, **Commit changes** — the site rebuilds itself). If an
edit has a mistake, the build fails and nothing broken goes live.

| To change…                                                                                     | Edit this                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The **cleanup schedule** (dates, times, corners)                                               | In [Pages CMS](#pages-cms-form-based-editing), open **Schedule** — or edit `src/data/schedule.json` directly. One row per cleanup; the site shows the next four and picks the first one for /join. Bad dates/times fail the build with a message naming the row. Adding a date also updates the [calendar feed](#the-calendar-feed) — anyone subscribed sees it within about a day, with nothing to send. |
| The **trash club map** on /new-york-trash-clubs                                                | In [Pages CMS](#pages-cms-form-based-editing), open **Trash clubs** — or edit `src/data/trash-clubs.json` directly. One row per club: name, link, where, and a `neighborhood` like `greenpoint-brooklyn` (or a `point`, or neither to list it without a map spot). A misspelled neighborhood fails the build with a message naming the club.                                                              |
| **Statistics** (pounds collected, volunteer count)                                             | In [Pages CMS](#pages-cms-form-based-editing), open **Statistics** — or edit `src/data/stats.json` directly. Plain numbers, no commas.                                                                                                                                                                                                                                                                    |
| Any **prose page** — About, FAQ, Terms, Partners, Service hours, Lost & found, NYC trash clubs | The matching file in `src/content/pages/` (e.g. `faq.md`). Write normal Markdown. **The filename is the web address** — `faq.md` is at `/faq` — so renaming a file moves the page.                                                                                                                                                                                                                        |
| **Gallery items** in the home-page carousel                                                    | One file per item in `src/content/gallery/` (e.g. `jaan.md`): the top block holds the title, pull quote, photo, and the photo's description; the text below is the full text shown when the card is opened.                                                                                                                                                                                               |
| A gallery **photo**                                                                            | Add the image to `src/assets/gallery/` and point that item's `image:` at it. Write the `alt:` line too — it describes the picture for people who can't see it.                                                                                                                                                                                                                                            |
| The site **name, navigation, or social links**                                                 | `src/site.config.ts` — one file holding everything that makes this site _this_ site. Every menu and the footer read from it.                                                                                                                                                                                                                                                                              |
| **Site settings** (e.g. rotating the carousel and the link-preview photo)                      | `SITE.features` in `src/site.config.ts` — flip a `true`/`false` toggle; each is documented in the file.                                                                                                                                                                                                                                                                                                   |

Prefer a form-based editor? See Pages CMS below — it edits these same files behind a friendly UI.

### If your edit doesn't appear after 2 minutes

Almost always this means the site **failed to rebuild**, so the previous version
is still live. That's the safety net working: a broken edit never replaces a
working site. Here's how to unstick it.

1. **Look for a GitHub issue.** A failed build opens one automatically, titled
   _"Site build failed — the latest edit did not go live"_. It links straight to
   the error. (Not getting notified? **Watch → Custom → ✓ Issues** on this repo.)
2. **Or check the Actions tab.** Go to the repo → **Actions** → click the run with
   a red ✗ → click the red step → read the **last few red lines**. The message
   names the file and the field. For example:

   ```
   The start time is "14:00". Write it like "10:00am", "9:30am", or "2pm".
   ```

3. **Fix it** by re-editing that file — in Pages CMS or the GitHub web editor.
4. **Or undo it.** On the repo's commit list, open your commit and use **Revert**.
   The site returns to the last good version.
5. **Still stuck?** Paste the red error text to the Claude agent and ask it to fix
   the file. That's what it's for.

Two emergency levers in the Cloudflare dashboard — sign in to the **Community Cleanup PLG**
account (not a personal one), then Workers & Pages → `plgcleanup-org`:

- **Rollback** — on any past deployment, puts that exact version back live now.
- **Retry deployment → clear build cache** — for failures that mention modules,
  packages, or installation rather than your content.

---

## Access

If you need administrator access to edit something on this website, email
**[communitycleanupplg@gmail.com](mailto:communitycleanupplg@gmail.com)** with
your **full name** and the **reason** you need it.

---

## Pages CMS (form-based editing)

[Pages CMS](https://pagescms.org) gives non-technical editors a form UI for the **gallery**,
the **prose pages**, the **schedule**, and the **statistics** — all backed by the same plain
files git already tracks (`src/content/**`, `src/data/schedule.json`, `src/data/stats.json`). It's
configured in `.pages.yml`.

**The monthly job** is **Schedule**: add a row per cleanup — date, start time, end time, street
corner — for the month ahead. The times default to the usual hour, so most rows need a date and a
corner. Rows can go in in any order; the site sorts them by date, points /join and the countdown at
the first one still to come, lists the next four on /schedule, and ignores dates that have passed.
Nothing needs moving after a cleanup happens, and old rows can be deleted whenever. The audit warns
three weeks before the last date, so the reminder arrives before the site goes stale.

**Activate it (one-time):**

1. Sign in at [app.pagescms.org](https://app.pagescms.org) with GitHub.
2. Install the Pages CMS **GitHub App**, and scope the install to **only this repository** — the
   app requests broad permissions, so don't grant it your whole account.
3. Open the repo in Pages CMS; it reads `.pages.yml` and shows the editing forms.

Edits commit straight to `main` and Cloudflare Pages redeploys (see [Deployment & CI](#deployment--ci)).
Give it **40–60 seconds** after saving for the change to build and go live on the site — a refresh
before then still shows the old version. A bad edit fails the build, so the last good site stays live.

**Not locked in.** `.pages.yml` is a thin adapter over the content — the files stay plain
Markdown + JSON validated by Astro at build time. Swapping to another Astro-friendly CMS
(e.g. [Decap](https://decapcms.org), [Sveltia](https://github.com/sveltia/sveltia-cms)) means
writing that CMS's config against the same files; no content migration.

---

## Stack

| Layer     | Choice                                                                                       |
| --------- | -------------------------------------------------------------------------------------------- |
| Framework | Astro 6, `output: "static"`                                                                  |
| Runtime   | Node 24 LTS (`.nvmrc`)                                                                       |
| Content   | Astro Content Collections (Markdown) + `src/data/schedule.ts` for the cleanup dates          |
| Carousel  | [Embla](https://www.embla-carousel.com/) (`embla-carousel`)                                  |
| Map       | [MapLibre](https://maplibre.org/) (`maplibre-gl`) + Protomaps, trash-club page only          |
| Images    | Astro `<Image>` → Sharp (build-time WebP) + a custom blur-up placeholder (`src/lib/lqip.ts`) |
| Fonts     | Fraunces (display) + Inter (body) — self-hosted variable woff2 in `public/fonts/`            |
| Styling   | Hand-written CSS with design tokens — no framework                                           |
| Deploy    | Cloudflare Pages (push → build → deploy)                                                     |
| Tooling   | `astro check` (types), Prettier, Dependabot, GitHub Actions CI                               |

Only **three** dependencies ship to the browser: `astro`, `embla-carousel`, and
`maplibre-gl` — the last on the trash-club page alone. Its key is
`SITE.protomapsKey`, locked to this site's origins in the Protomaps dashboard.
`sharp` and `d3-scale-chromatic` are `dependencies` entries too but are
build-time only — `sharp` encodes the images and the social share picture, and
`d3-scale-chromatic` supplies the club colours on the map (its colourblind-safe
Observable 10 palette) — so neither reaches a visitor.

### Dependency pins

Two deliberate holds. Both are checked by CI, neither is Dependabot's to change:

- **`overrides.esbuild: "^0.28.1"`** — Astro and Vite both declare `^0.27.x`, but
  that range sits inside a **live high-severity advisory**
  ([GHSA-g7r4-m6w7-qqqr](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr),
  arbitrary file read via the dev server). The override forces a fixed version.
  Dependabot cannot update `overrides`, so this needs a human.
  **Remove it when** Astro's own declared esbuild range reaches `^0.28` — verify
  with `npm ls esbuild` after deleting the block, then run the full verify loop.
- **`sharp: "^0.34.5"`** — pinned to the range Astro itself declares (`^0.34.0`).
  sharp 0.35 fixes inherited libvips CVEs, but taking it here **would not
  actually fix them**: because 0.35 falls outside Astro's range, npm installs
  0.35 at the root _and_ keeps a nested 0.34 under `astro` — so the image
  pipeline that processes every photo stays on the old copy, and you carry two
  builds of a heavy native module. Verified against the resolved lockfile.
  **Remove the hold when** Astro's declared range reaches `^0.35`.

  Note that sharp is held in `dependabot.yml` against **minor** bumps too, not
  just majors: it's a `0.x` package, so `0.34 → 0.35` is a minor by semver rules
  despite being a breaking release.

One setting has to move with Astro rather than with Dependabot:

- **`astroCompressHTML: "html"` in `.prettierrc.json`** tells prettier-plugin-astro
  (1.x) how Astro collapses whitespace, so that formatting never changes what a
  page renders. The plugin assumes Astro 7's `"jsx"` model by default; on Astro 6
  that default puts newlines inside links and buttons, which is the visible
  stray-underline bug. **When upgrading to Astro 7**, change it to `"jsx"` (or
  delete it) and run `npm run format`.

One dev dependency looks unused and isn't:

- **`@emnapi/runtime`** is needed by `@astrojs/check`'s own dependencies, but npm
  skips it on a Mac, and `npm run check` then stops at a prompt to install
  `@astrojs/check` instead of checking anything. Linux CI doesn't show this.

---

## Commands

```sh
npm install       # first time
npm run dev       # local dev server (also reachable from your phone on the same Wi-Fi)
npm run build     # production build → dist/
npm run preview   # serve the built dist/ locally
npm run check     # type-check (astro check)
npm run a11y      # colour-contrast gate — reads src/styles/tokens.css, no build needed
npm run format    # auto-format with Prettier
npm run audit     # the launch gate — see below (the pre-push hook runs this too)
npm run gen:logo  # regenerate favicon/touch-icon/logo.webp — after a logo OR palette change
```

`npm run audit` runs `scripts/seo-audit.mjs` over the built `dist/`. Together
with `npm run a11y` it is this project's test suite (there is deliberately no
test framework). It fails the build on: broken internal links and missing
assets, canonical/sitemap drift, a missing 404, duplicate titles or
descriptions, placeholder text (`todo`, `xyz`, `example.com`), junk image alt
text, an Event schema that has gone stale or gone missing, and the structural
accessibility problems listed under [Accessibility](#accessibility). It infers
the expected hostname from the built page itself, so it follows
`astro.config.mjs` automatically.

`npm run a11y` runs `scripts/contrast-check.mjs`, which parses the `:root` block
of `src/styles/tokens.css` and recomputes the WCAG contrast ratio of every
colour pairing the site renders. Add a pairing to `PAIRS` in that script whenever
you introduce one.

---

## Repository layout

```
src/
  site.config.ts           ← WHO THIS SITE IS: name, description, nav, social
                             links, structured data, feature switches. Start here.
  content.config.ts        ← schemas for the Markdown collections below
  content/
    pages/*.md             ← every prose page (About, FAQ, Terms, Partners,
                             Service hours, Lost & found, NYC trash clubs)
                             — the filename is the URL
    gallery/*.md           ← one per item, shown in the home carousel
  data/
    schedule.json          ← every cleanup in one `cleanups` list (date/times/corner) — Pages CMS writes this
    schedule.ts            ← reads schedule.json; picks the next cleanup, derives map links + times
    stats.json             ← editable running totals (pounds collected, volunteers) — Pages CMS writes this
    stats.ts               ← reads stats.json; validates + formats the numbers for display
    trash-clubs.json       ← the clubs on the /new-york-trash-clubs map — Pages CMS writes this
    trash-clubs.ts         ← reads trash-clubs.json; checks each neighborhood, builds what the map draws
    nyc-neighborhoods.geojson ← Chris Whong's NYC neighborhood shapes (CC BY-SA), unmodified
    countdown.ts           ← pure "in 3 days / tomorrow / right now" logic + copy (build + browser)
  integrations/
    delete-unused-images/  ← vendored build plugin that prunes unreferenced images
  lib/
    countdown.client.ts    ← recomputes the countdown in the browser so it never goes stale
    lqip.ts                ← build-time blur-up image placeholders
    gallery.ts             ← the carousel's running order + which photo leads it (and so shares)
    og.ts                  ← turns that lead photo into the social share image
  styles/
    tokens.css             ← design tokens (colors, type, spacing, motion) — reskin here
    fonts.css              ← the @font-face blocks, with the font-swap recipe on top
    base.css               ← reset, base typography, links, focus ring, shared buttons
    chrome.css             ← nav, footer, ticker, mobile menu (the counter styles itself)
  layouts/
    Base.astro             ← thin shell: <head>, style imports, header/slot/footer
  components/
    SiteHeader.astro       ← top nav (+ its client script)
    MobileMenu.astro       ← hamburger button + slide-over menu (+ its script)
    SiteFooter.astro       ← footer, incl. the split-flap sign-off line
    SplitFlap.astro        ← the airport-board stats counter; delete-able as one file
    Ticker.astro           ← the old full-width stats band; off, kept as an optional path
    NavLink.astro          ← one nav/footer link, incl. safe external-link handling
    Logo.astro             ← the logo mark — the only file that draws it
    Section.astro          ← the content column + its spacing options
    SectionHeading.astro   ← section label with the square bullet
    Button.astro           ← the CTA buttons
    Hero.astro             ← headline + supporting paragraphs
    FeatureGrid.astro      ← N-column grid of short text blocks
    Prose.astro            ← wrapper that styles rendered Markdown pages
    Carousel.astro         ← the gallery carousel (markup + scoped CSS)
    carousel.types.ts      ← its props, item shape, and default labels
    carousel.client.ts     ← the carousel's client behavior
  pages/
    index.astro            ← home (hero, why-volunteer, carousel)
    join.astro             ← /join (the next cleanup: when/where + map)
    schedule.astro         ← /schedule (the next four cleanups)
    [slug].astro           ← renders each Markdown file in content/pages/

public/
  favicon.svg, fonts/*.woff2, images/*   ← static assets served as-is
  _headers                               ← baseline security headers (Cloudflare Pages)
  robots.txt                             ← points crawlers at the sitemap

scripts/
  seo-audit.mjs            ← the launch gate: SEO, links, assets, accessibility structure
  contrast-check.mjs       ← recomputes the WCAG contrast of every colour pairing
```

Also at the repo root: **`LAUNCH.md`** (the go-live + domain-cutover runbook) and
**`CLAUDE.md`** (the operating manual the Claude Code agent loads automatically).

Page-specific CSS lives in a scoped `<style>` in its own page (`index.astro`, `join.astro`)
or component; only genuinely shared styles are global (`src/styles/`).

---

## How a few things work

- **Content Collections** (`src/content.config.ts`) validate every page and gallery item at
  build time — a missing photo or malformed field fails the build instead of shipping broken.
- **`schedule.ts`** is the single source of truth for the cleanups. The editable rows live in
  `schedule.json` (edited via Pages CMS); `schedule.ts` validates them, parses the friendly
  date/time, handles New York daylight saving, and builds each "Get directions" map link. It sorts
  the rows and exports the first one that hasn't finished as `NEXT_CLEANUP` — so the home CTA,
  /join, and the countdown follow the calendar without anyone moving a date; the daily redeploy
  (see [Deployment & CI](#deployment--ci)) is what walks them forward. Running totals
  (pounds, volunteers) live in `stats.ts` / `stats.json`.
- **Live countdown** — `countdown.ts` turns the event time into the "in N days / tomorrow / this
  Saturday" copy (home hero, its CTA button, and `/join`). It's pure and dependency-free, so the
  same code runs at build time _and_ in the browser: `src/lib/countdown.client.ts` recomputes it on
  load (and every minute) from the event timestamps, so the wording is always right for the
  visitor's clock — the static HTML never goes stale between deploys, and no scheduled rebuild is
  needed.
- **Carousel** — Embla owns the scroll physics; a small state machine keeps exactly one slide
  highlighted ("last interaction wins"). Item bodies are Markdown, rendered server-side. It takes
  every string it speaks as a prop, so it carries no copy of its own and can be reused as-is.
- **Site chrome** — `SiteHeader` and `MobileMenu` render as siblings so the general-sibling CSS
  that coordinates the scroll-aware nav keeps working; their scripts are plain (no framework).
- **Design tokens** — restyle the whole site from `src/styles/tokens.css` (colors, the type and
  spacing scales, motion, the focus ring, and the content-column width). `npm run a11y` rechecks
  the contrast of every colour pairing straight from that file.
- **Social share image** — the link preview on iMessage/WhatsApp/Facebook/etc. is always the photo
  leading the carousel, generated as a 1200×1200 JPEG (Sharp, face-aware crop). With
  `features.rotateGallery` on (the default), that lead photo takes turns: each gallery photo leads
  for one day, and once everyone has had a turn the deck is reshuffled and the round starts again —
  so nobody is featured twice running and nobody waits months. The rest of the carousel is
  re-shuffled on every build. Turn the switch off in `src/site.config.ts` and the lowest-`order`
  photo leads forever. See `src/lib/gallery.ts` and `src/lib/og.ts`.

### The calendar feed

`/schedule` offers a **Subscribe to the calendar** link. Someone clicks it once and every future
cleanup lands in their own calendar app — and stays right, because the app re-fetches the file and
the daily redeploy keeps it current. **Adding a date in Pages CMS is the whole job**; there is
nothing to send and nothing else to edit.

The file is `/cleanups.ics`, written at build time by `src/lib/calendar-feed.ts` (the iCalendar
format, hand-written — it's four rules and no dependency) from the same `schedule.json` rows
everything else reads. Its wording comes from `src/lib/event-schema.ts`, shared with the Google
search listings, so a cleanup can't read one way in a search result and another in a calendar.

**There are two links, and both are needed** — no single one reaches everybody:

- **Google Calendar** gets Google's own subscribe screen, which is an ordinary `https://` link and
  so works in any browser. It has to be done **from a computer**: Google Calendar's phone apps
  can't subscribe to a calendar by URL at all. Added once on a desktop, it syncs to the phone.
- **Apple Calendar and Outlook** get a `webcal://` link, which is one tap and works on the phone
  itself. **Chrome registers no handler for `webcal://` on any platform**, so clicking one there
  does nothing at all — no error, no tab. That is why it can't be the only link.

Two more things worth knowing before you promise anyone anything:

- **Google Calendar refreshes on its own schedule** — often 8–24 hours, sometimes days — and
  ignores how often the file asks to be re-read. Apple Calendar and Outlook honour it. So a
  same-day weather cancellation still belongs in the newsletter and on Instagram, not here.
- **A cleanup drops out of subscribers' calendars once it's over.** The feed carries what's still
  to come, so nobody keeps a record of the ones they attended.

---

### Map credits

The two maps on this site use other people's data, and their licences require
credit wherever the map is shown:

- Map © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors,
  drawn with [Protomaps](https://protomaps.com).
- Neighborhood boundaries from
  [NYC Neighborhood Boundaries](https://github.com/chriswhong/nyc-neighborhood-boundaries)
  by Chris Whong, derived from Zillow's neighborhood boundaries, licensed under
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The trash-club map credits both in the "Attribution" section of
`src/content/pages/new-york-trash-clubs.md`. The Trashathon map
(`src/components/TrashathonMap.astro`) uses only OpenStreetMap, credited behind
the small ⓘ button in its corner. Keep the credits if either map moves.

## Reusing this as a template

The presentation layer is deliberately separable from this particular
organization. To make it a different site:

1. **`src/site.config.ts`** — name, description, theme colour, navigation,
   social links, structured-data type, feature switches. The header, mobile
   menu, footer, and `<head>` all read from here; nothing else holds a brand
   name or a link.
2. **`src/styles/tokens.css`** — colours, type scale, spacing, motion, focus
   ring, column width. Run `npm run a11y` afterwards; it recomputes the WCAG
   contrast of every pairing and fails on a regression.
3. **`src/styles/fonts.css`** — the swap recipe is in the comment at the top:
   drop `.woff2` files in `public/fonts/`, rewrite the two `@font-face` blocks,
   then point `--font-body` / `--font-display` and `SITE.fonts` at them.
4. **`src/components/Logo.astro`** — replace the `<svg>`. It's the only file
   that draws the mark. The favicons (`public/favicon.svg`, `favicon.png`,
   `apple-touch-icon.png`) are all **generated** — `npm run gen:logo` redraws
   them from `public/images/logo.svg`, tinted from `--accent` and `--bg` in
   `tokens.css`. So run it after a palette change too, not just after redrawing
   the logo; `npm run audit` fails if the favicon and the palette disagree.
   The icons ship in two greens because the browser's tab strip is white in a
   light OS theme and near-black in a dark one — `favicon.svg` carries a
   `prefers-color-scheme` rule, and the PNG fallback takes the shade that
   clears 3:1 against both. The page itself has only one theme (`color-scheme:
dark` in `base.css` says so, which is why the scrollbars match).
5. **`src/content/`** — `pages/*.md` for prose pages, `gallery/*.md` plus photos
   in `src/assets/gallery/` for the carousel.
6. **`.pages.yml`** — if the editors use Pages CMS, mirror any field changes
   here. The nesting is fussy; a wrong shape parses fine and does nothing.

Two values are **not** in `site.config.ts`, because they're read outside the
Astro build and must be changed by hand:

- `site:` in **`astro.config.mjs`** — the canonical origin.
- the `Sitemap:` line in **`public/robots.txt`** — same origin, written literally.

Build pages by composing the kit in `src/components/` (`Section`,
`SectionHeading`, `Hero`, `FeatureGrid`, `Button`, `Carousel`) rather than
writing fresh markup and a fresh `<style>` block — see "The component kit" in
`CLAUDE.md` for the list and the two Astro gotchas that bite when extending it.

---

## Accessibility

The site targets **WCAG 2.2 AA**. What's automated, and what isn't:

**Checked on every build** (`npm run a11y`, then `npm run audit`):

- Contrast of every colour pairing the site renders, recomputed from
  `tokens.css` — including the focus ring, which must clear 3:1.
- `<html lang>`, one `<h1>` per page, no skipped heading levels.
- Images without `alt`, and alt text that is junk (`"..."`, `"photo"`).
- `aria-labelledby` / `aria-controls` / `aria-describedby` pointing at ids that
  don't exist, and duplicate ids.
- Links and buttons with no accessible name.
- Positive `tabindex`, `<iframe>` without a `title`, and a viewport that
  disables zoom.

**Built in, but not machine-checkable here:** a skip link, labelled landmarks,
`aria-roledescription` on the carousel with per-slide position labels, arrow /
Home / End keys on the carousel, off-screen slides taken out of the tab order and
the screen-reader tree, `inert` on the page behind an open mobile menu, focus
returned to the control that opened a panel, and `prefers-reduced-motion`
honoured for the carousel panel, the header, and the hamburger.

Two decisions in the carousel look like bugs and are not. Both have a comment at
the code:

- **Off-screen slides use `aria-hidden` + `tabindex="-1"`, not `inert`.** `inert`
  is the tidy one-attribute version, but it also makes the subtree
  non-hit-testable, so a slide that is inert when the pointer enters it never
  fires `pointerenter` and never runs its crossfade.
- **`prefers-reduced-motion` does NOT suppress the photo crossfade.** It
  suppresses the panel's slide-up and the caret's rotate — things that _move_.
  The crossfade only animates `filter` and `opacity`; nothing travels, and a
  cross-fade is the standard replacement reduced-motion guidance recommends
  _instead of_ movement. Suppressing it made the hover highlight snap on
  instantly for everyone with the OS setting enabled. The
  `@media (prefers-reduced-motion: reduce)` block must also stay **last** in
  `Carousel.astro` — it has the same specificity as the rules it overrides, so
  source order is the only thing that makes it win.

(The split-flap counter in the footer goes the other way: reduced motion skips
the script entirely and leaves the real number on the board, because a
thirty-second count-up is exactly the kind of decoration the setting is for.
Everyone else gets a stop/replay control — the band itself is the button — which
is what keeps an auto-starting animation inside WCAG 2.2.2. The retired ticker
was exempt for the opposite reason: it started paused, under explicit control.)

### Checking accessibility by hand

Nothing in CI runs a browser, so after touching the carousel, the mobile menu,
or anything focus-related, run `npm run preview` and walk through this:

1. Tab from the very top. The skip link appears first, and **every** control
   shows a visible focus ring — including the logo, the hamburger, and the
   carousel's toggle and close buttons.
2. In the carousel: ← and → move it, Home and End jump to the ends, and Tab does
   **not** reach slides that are scrolled out of view.
3. Open a card's panel, press **Escape** — focus lands back on the toggle that
   opened it, not at the top of the page.
4. Open a card's panel, then click a carousel arrow — focus is not lost.
5. Open the mobile menu (narrow window): Tab cycles inside it and never reaches
   the page behind; Escape closes it and returns focus to the button.
6. With VoiceOver (Safari): the carousel announces as a carousel, slides
   announce "N of M", and each photo reads its own alt text.

---

## Search Engine Optimization

Lighthouse scores 98–99/100 in production. Test:
[PageSpeed Insights](https://pagespeed.web.dev/analysis?url=https://plgcleanup.org) ·
[web.dev/measure](https://web.dev/measure/?url=https://plgcleanup.org) · or Chrome DevTools →
Lighthouse. The 98↔99 wobble is lab-run variance, not a fixable defect.

Two Lighthouse diagnostics are **deliberately won't-fix** — verified, and left as-is:

- **Forced reflow** — every flagged layout read is intentional. `fillTicker` (`Ticker.astro`)
  reads geometry once up front, clones off-DOM in a fragment, and writes in a single append. The
  `void el.offsetHeight` reads are the canonical "flush styles to restart a CSS transition" idiom —
  removing them breaks the animations. No cleaner fix exists.
- **Network dependency tree** — the critical chain is already flat (HTML → CSS → 2 fonts, both
  `preload`ed in `Base.astro`). Lighthouse shows this panel informationally; it isn't a scored penalty.

**Fonts are deliberately not subset.** Both are variable fonts (`public/fonts/`), already
Latin-only, and the site uses every axis: weights 200–700, live `opsz` (`font-optical-sizing:
auto`), and Fraunces `SOFT`/`WONK` at multiple values. The only safe lever (clamping the weight
range) saves ~9 KB / 4% total — imperceptible on preloaded, brotli-served, edge-cached files — while
adding a build step and a silent design-range footgun. Not worth it; revisit only if a font grows.

---

## Deployment & CI

- **Cloudflare Pages**: the `plgcleanup-org` project in the shared **Community Cleanup PLG**
  Cloudflare account. Build command `npm run build`, output dir `dist/`. Every push to `main`
  deploys. **Build cache is enabled** (project → Settings → Build → Build cache), which persists
  `node_modules` between deploys. This skips reinstalling Sharp and — because Astro caches every
  processed image in `node_modules/.astro` — only _changed_ photos are re-encoded. Adding one
  gallery item re-processes one image instead of all of them, so steady-state builds stay a few
  seconds rather than ~40. The source photos are 2000×3000, matching the largest variant we
  generate, so they're already right-sized — don't downscale them or the retina output softens.
- **Branch protection** (`main`): **block force pushes** and **block deletions** — the two things
  git can't easily recover from — are on. We deliberately do **not** require pull requests or
  reviews: Pages CMS and the GitHub web editor commit straight to `main`, and a review gate would
  add friction for non-technical editors without adding real safety. The safety net is layered
  instead: the content schema fails the build on a bad edit (so the last good site stays live),
  every edit is a revertable commit, and Cloudflare Pages keeps a one-click deployment rollback in
  its dashboard for the rare "that looks wrong, undo it now" moment.
- **CI** (`.github/workflows/ci.yml`): on each push/PR, runs the Prettier check,
  `astro check`, `astro build`, and the SEO/launch gate (`npm run audit`) — a broken
  change can't go live. On a failed push it opens a GitHub issue, so an editor who
  never looks at the Actions tab still finds out (see "If your edit doesn't appear"
  above).
- **Scheduled site checks** (`.github/workflows/site-checks.yml`): three jobs that
  run on a clock, not on your commits. A **Monday audit** re-runs the launch gate
  with the freshness check armed — it warns while the schedule has under three
  weeks of cleanups left, and once every date has passed it fails and files an
  issue, which is the tripwire against the site quietly going stale. A **weekly
  external-link check** (lychee) catches rotted outbound links. A **daily
  redeploy** rebuilds the site so the baked-in copy ("Join us this Sunday", the
  countdown line, the Event schema) keeps up with the calendar — and so /join
  moves on to the next cleanup in the schedule by itself.
- **Schedule runway** (`.github/workflows/schedule-runway.yml`): every morning it
  checks how far ahead `src/data/schedule.json` goes, and opens an issue (so an
  email goes to everyone watching issues) when two weeks of cleanups are left,
  and another when one week is left. Adding dates closes them on the next run.
- **How the site went live on plgcleanup.org** (2026-08-23), and how it moved to the shared
  Cloudflare account (2026-09-05), are recorded in **[LAUNCH.md](LAUNCH.md)**, along with the
  few steps still owed to a human.
- **Git hooks** (`.githooks/`, zero-dependency, activated by `npm install` via the `prepare`
  script): **pre-commit** auto-formats staged files with Prettier so commits are always clean;
  **pre-push** runs the full CI locally (format + types + build + the SEO audit) so `main`
  never goes red. Bypass
  either with `--no-verify`. Note: hooks only run on local `git` commits — edits via the GitHub web
  editor or Pages CMS skip them, so CI remains the real gate for content edits.
- **Dependencies** (`.github/dependabot.yml`): one grouped npm PR and one GitHub Actions PR a month, at most. Merge them once CI is
  green. **Major-version updates are held back on purpose** for `astro`,
  `embla-carousel`, `sharp`, and `typescript`: CI builds the site but never
  _clicks_ it, so a major that silently breaks the menu, the carousel, or the
  countdown would arrive as an ordinary green PR. Taking one on means asking the
  Claude agent to read the migration guide and then clicking through those three
  things in `npm run preview`. Minor and patch updates still flow automatically.

---

## Maintainer setup (first time)

Two things to do once, when you take this site on. The first takes fifteen
seconds and matters more than anything else in this file.

### Turn on failure notifications

**Do this before anything else.** When an edit breaks the site, or when the
weekly check notices the cleanup date has gone stale, this repository
automatically opens a **GitHub issue** describing what's wrong and how to fix it.
Those issues go to whoever is _watching_ the repository — and if nobody is, they
are written to an empty room. The site can then sit broken, or quietly advertise
an event that already happened, for as long as nobody happens to look.

To subscribe:

1. Open the repository on GitHub:
   <https://github.com/communitycleanupnyc/plgcleanup.org>
2. Click the **Watch** button near the top right (it may say "Unwatch" if you're
   already subscribed).
3. Choose **Custom**.
4. Tick **Issues**, then click **Apply**.

Choose **Custom → Issues** rather than "All Activity": you'll be told when
something is broken, without being emailed about every routine change.

**More than one person should do this.** A single watcher is one holiday — or one
changed email address, or one person moving out of the neighborhood — away from
being no watchers at all. Ask a second organizer to follow the same four steps.
If they need access in order to, see [Access](#access).

To check who is currently subscribed, open the repository's **Watch** button and
look at the list, or visit
<https://github.com/communitycleanupnyc/plgcleanup.org/watchers>.

### Installing and running Claude Code

Claude Code is an AI assistant that works on this website's files with you. You
describe what you want in plain English; it does the work and shows you before
changing anything. You need it for the dependency and Node steps in
[Twice a year, do this](#twice-a-year-do-this); you don't need it for ordinary
content edits, which are just text files on GitHub.

The walkthrough below assumes no prior experience. Budget an hour the first time
and about ten minutes on every visit after that.

The official quickstart lives at
**<https://code.claude.com/docs/en/quickstart>** — if anything below has drifted,
that page is correct and this one isn't.

**Before you start, you need:**

- **A paid Claude plan** — Pro, Max, Team, or Enterprise. The free Claude.ai plan
  does **not** include Claude Code.
- **macOS 13 or newer, or Windows 10 or newer**, with at least 4 GB of RAM.
- **A GitHub account** that has access to this repository (see [Access](#access)).

**Step 1 — Install the tools this website needs.** Two free downloads, both
"next, next, finish" installers:

- **Node.js** from <https://nodejs.org> — choose the version matching `.nvmrc` in
  this repo (currently **v24**). This is what builds the site.
- **Git** from <https://git-scm.com/downloads> — this is what downloads the code
  and sends your changes back. On Windows, accept the default options; one of
  them ("Git Bash") is used by Claude Code.

**Step 2 — Install Claude Code.** Two ways; pick one.

_The easier way — the desktop app (no terminal at all):_ download it from
<https://claude.com/download>, install it, and sign in with your Claude account.
This is the better choice if typing commands makes you nervous.

_The terminal way:_ open **Terminal** (macOS: press ⌘+Space, type "Terminal") or
**PowerShell** (Windows: press the Start key, type "PowerShell"), then paste one
line and press Enter.

On **macOS**:

```sh
curl -fsSL https://claude.ai/install.sh | bash
```

On **Windows**, in PowerShell:

```powershell
irm https://claude.ai/install.ps1 | iex
```

Check that it worked by typing `claude --version`. You should see a number
followed by `(Claude Code)`. If instead you see "command not found", close the
terminal window, open a fresh one, and try again.

**Step 3 — Download this website's code.** In the same terminal, one line at a
time:

```sh
cd ~/Documents
git clone https://github.com/communitycleanupnyc/plgcleanup.org.git
cd plgcleanup.org
npm install
```

That puts the site in a `plgcleanup.org` folder inside your Documents. You only
do this once — next time, just `cd ~/Documents/plgcleanup.org`.

**Step 4 — Start Claude Code.** From inside that folder, type:

```sh
claude
```

The first time, it opens your browser to sign in. After that it remembers you.
(If you installed the desktop app instead, open it and point it at the
`plgcleanup.org` folder.)

**Step 5 — Ask for what you need.** Type in plain English and press Enter. For
the twice-a-year checklist above, these work well, one at a time:

```text
read CLAUDE.md and the README, then do the twice-a-year maintenance
```

```text
upgrade astro to the next major version, read the migration guide first
```

```text
is the node version in .nvmrc still supported?
```

**What to expect, so nothing is alarming:**

- It **asks before changing any file** and shows you exactly what it wants to
  change. Read it; say no if it looks wrong.
- **Nothing reaches the live website** until changes are committed and pushed to
  GitHub — ask it to do that explicitly when you're happy, and it will.
- If a change is broken, **the site refuses to rebuild and the current version
  stays live**. See "If your edit doesn't appear after 2 minutes" above.
- After a dependency upgrade, ask it to run `npm run preview`, then open the
  address it prints in your browser and click the **mobile menu**, the
  **carousel**, and check the **countdown text**. Nothing automatic tests those,
  so this is the one part a person has to do.
- Type `/help` for commands, and `/exit` (or Ctrl+D twice) to quit.

**If you get stuck**, paste the error you're seeing straight into Claude Code and
ask what it means — that is genuinely the fastest route. For installation
problems specifically, see <https://code.claude.com/docs/en/troubleshoot-install>.

---

## Twice a year, do this

This site needs no routine attention — but a handful of things rot on a calendar
rather than on your commits, and each one is quiet until it isn't. Put a repeating
reminder somewhere real (June and December work) and spend twenty minutes:

1. **Take one held major update.** `astro`, `embla-carousel`, `sharp` and
   `typescript` never upgrade themselves (see Deployment & CI). Ask the Claude
   agent to read the migration guide and do one of them, then run
   `npm run preview` and click through the **mobile menu**, the **carousel**
   (open a card, use the arrows, swipe) and the **countdown copy** — CI
   builds the site but never clicks it, so those three are what a bad major
   breaks silently. One at a time, not all four at once.
2. **Check the Node version.** `.nvmrc` pins the Node release Cloudflare builds
   with. If that version is near end-of-life, bump it and confirm a deploy
   succeeds. Skipping this for years is how a site becomes unbuildable.
3. **Check that the alarms still reach someone.** More than one person should
   still be watching Issues — see
   [Turn on failure notifications](#turn-on-failure-notifications), and check the
   list at
   [/watchers](https://github.com/communitycleanupnyc/plgcleanup.org/watchers).
   GitHub also disables scheduled workflows in public repos after 60 days of no
   activity: repo → **Actions** → "site checks" → **Enable workflow** if it's off.
4. **Confirm the accounts are still in reach.** The domain registration (is
   auto-renew on, and on a card that hasn't expired?), the **Community Cleanup
   PLG** Cloudflare account that holds the domain and the `plgcleanup-org`
   project, and the Google Search Console property. At least two people should be able to
   get into each. A lapsed domain ends the site in a way no code can prevent.
5. **Skim the TODO list below** and delete anything already done.

Steps 1 and 2 are the only ones that need Claude Code. If you've never used
it, [Installing and running Claude Code](#installing-and-running-claude-code)
above starts from nothing.

---

## TODO

The running list of things known to need a human. Keep it here rather than in
scattered comments, and delete a line when it's done.

**Left over from launch**

- [ ] **Write a real quote for `kevin.md`.** It is the last gallery item still
      holding placeholder copy: `"..."` for both the pull quote and the body, and
      the seeded "Portrait of Kevin" for its alt text. It is live on the carousel.
      Write it or delete the file (the photo is pruned with it, and at least one
      gallery item must remain) — then do the next item. The other five were
      filled in between 2026-08-04 and the launch.
- [ ] **Finish arming the launch gate.** `SEO_SKIP_FRESH` is gone; remove
      `SEO_SKIP_PLACEHOLDER` too, per `LAUNCH.md` step A.4, once Kevin's quote is
      written. Until then the audit only warns about that one file.
- [ ] **Review the Volunteering Terms.** `src/content/pages/terms.md` was drafted
      by the Claude agent, not by a lawyer — read it and make it say what you
      actually mean, especially the photo-consent and under-18 paragraphs.
- [ ] **Keep the schedule fed.** Add more dates to `src/data/schedule.json` in
      Pages CMS → **Schedule**; the audit warns whenever the last date is under
      three weeks away.
- [ ] What is left in **[LAUNCH.md](LAUNCH.md)**: A.5 (issue watchers), and B.4
      to B.6 (the pages.dev bulk redirect, HSTS, Search Console). The domain
      cutover and the 2026-09-05 account move are done — but the old
      `plgcleanup` project in the jaan.io account is still there, kept as a
      rollback; delete it once the new one has held for a week or two
      (LAUNCH.md C).

- [ ] **Write real `alt` text for the gallery photos.** Every item now has a
      required `alt:` field, seeded as "Portrait of {name}" during the rename.
      That is accurate but thin — replace each with a description of what is
      actually in the frame. See the guidance in `.pages.yml` / `content.config.ts`.

**Content, whenever**

- [ ] `faq.md` — only two questions so far.
- [ ] `partners.md` — three of the partners are bare names with no description.
- [ ] `about.md` — the "Team" section names nobody.

**Housekeeping**

- [ ] **`sharp` and the libvips CVEs.** `npm audit` reports high-severity
      advisories fixed in sharp 0.35, but upgrading can't resolve them until
      Astro widens its own `^0.34.0` range — see "Dependency pins" for why.
      Low practical exposure: sharp is build-time only and processes only the
      photos organizers commit. Revisit when Astro moves.
- [ ] **Astro majors.** `npm audit` also flags advisories fixed only in Astro 7.
      Held per the majors policy above; upgrade deliberately.
- [ ] **Photo consent.** The site publishes volunteers' faces, first names, and
      quotes. `terms.md` now documents a takedown path (email us); worth
      confirming there's a record of consent for the people already published.
- [ ] **The ticker's play/pause control** was invisible (1.44:1) and now uses
      `--text-muted` (7.4:1). Check it looks right to you — it's more prominent
      than before by necessity.
