# 2602 News — Newspaper-style layout redesign

Date: 2026-12-04
Status: Draft for approval

## Intent

The site has started to look outdated: every story is an identical rounded card with a border, shadow and grow-on-hover, and the nav is a dark pill. The user wants it to read like a modern newspaper front page (Washington Post–style, "direction B" from the mockups), with a **dynamic layout** where a story's rank decides how it is presented — while **keeping the existing sections** and **keeping the existing system that prioritizes stories**.

Success: on a big news day the front page visibly shouts; on a slow day it is calm and dense; in both cases the same stories land in the same order they do today, and the page looks like a newspaper rather than a card grid.

## Goals

- Tiered, rank-driven presentation: lead package → image stories → headline-only stories, plus an Opinion/Latest rail.
- Three front-page "day types", each with its own lead and tier layout, selected by the existing related-story logic.
- A WaPo-style visual system: navy wordmark, bold uppercase section labels, hairline column rules, serif headlines, no cards.
- Section pages (Local, Opinions, Style, Culture, Sports, Investigations) become "mini front pages".
- One markup tree for desktop and mobile; responsiveness in CSS.
- The arrangement logic lives in a pure, unit-tested function.

## Non-goals

- No change to feeds, fetching, caching, or `StoryUtil.sortMultipleSources` ordering.
- No change to how the breaking banner is chosen (`+page.server.ts`: newest item < 5 min old and not "live").
- No redesign of the article reader (`[section]/[id]`) or Comics & Games pages beyond inheriting new global typography/colors and the new header.
- No runtime layout tuning in production (the playground stays a throwaway).
- No dark mode (not requested).

## Anti-goals (failure even if it "works")

- Stories appearing in a different priority order than today, or the top story's related stories being lost.
- A layout that looks cramped or broken when a feed returns fewer items than configured, or items without images.
- Reintroducing card chrome (borders/shadows/scale-on-hover) on stories.

## Constraints

- SvelteKit 2 + Svelte 5 runes, TypeScript, Netlify adapter. Tailwind 3 is installed but the codebase uses component-scoped CSS; continue with scoped CSS + global CSS variables.
- Headlines contain HTML entities and are rendered with `{@html}` today; keep that.
- External links open in a new tab; internal (`/…`) links do not — keep `target` logic.
- The page auto-refreshes every 5 minutes via `invalidateAll()`; keep.
- No test framework exists. Add **Vitest** (logic tests) as part of this work; the user's workflow is test-first.

## Approaches considered

1. **New layout components + pure arrangement function (chosen).** A pure function turns feed data + config into a front-page plan (day type, lead, related, image stories, headline stories, rail lists, sections). New presentational Svelte components render the plan. Per-day settings live in `layout-config.ts`; type/colour tokens in `app.css`. Mobile via CSS. Chosen because it isolates the prioritization logic where it can be tested, which directly protects the "keep the prioritization system" requirement, and removes the duplicated mobile markup.
2. **Restyle existing components.** Add variants to `TopStory`/`Story`/`StoryColumn`. Less churn, but those components are card-shaped, the arrangement math stays embedded in `+page.svelte`, and the `isOnMobile` duplicate tree remains.
3. **Ship the playground engine.** Port the prototype renderer and feed it the settings JSON. Allows continued tuning but is heavy, untyped, and hard to test.

## Prioritization (must be preserved exactly)

From `src/routes/+page.svelte` today:

- `topStory = newsItems[0]`; `topCategory = topStory.categories[0]`.
- `related = newsItems.slice(0, 20).filter(i => i.categories.includes(topCategory)).slice(1, 4)` (0–3 items).
- `topStorySize`: 3 if 3 related, 1 if 0 related, else 2; then **if `topCategory` is in `BasicCategories`, size is at least 2**.
- Remaining stories: `sortMultipleSources(12, newsItems.slice(1) without items in topCategory, investigativeItems.slice(0, investigationRows*3))`.
- Latest (today): all feeds merged, `.slice(1)`, excluding only the main-grid stories, sorted by `pubDate` desc.
- Kicker (red category label) is shown only when `topCategory` is **not** a basic category.

**Day type** = `topStorySize`: 3 → **big**, 2 → **normal**, 1 → **slow**. (The user defines big = 3 related, normal = 1–2, slow = 0; the existing BasicCategories bump means a basic-category story with 0 related renders as normal — this is the existing rule and is kept.)

What changes:

- **Latest exclusion (user decision, 2026-12-04):** Latest excludes **every story shown anywhere else on the homepage** — the lead, related headlines, image and headline-only stories, Opinion items, and all homepage section items (Local, Style, Sports, Culture). Dedupe by `link`. Latest is therefore computed last, after everything else is planned. Ordering is unchanged (merged, `pubDate` desc).
- The count of non-lead stories is no longer `newStoryRows*3 - 2 - expandOpinion + (3 - size)`; it comes from the per-day config (`imageStories + headlineStories`). The first `imageStories` of the ordered list are image stories, the next `headlineStories` are headline-only. Order is unchanged.

## Layout settings (from the playground, sent 2026-12-04)

### Per day

| Setting | Big | Normal | Slow |
|---|---|---|---|
| Grid columns (main area) | 3 | 2 | 3 |
| Lead span (columns) | 3 (full) | 2 (full) | 1 |
| Lead style | hero (headline over image) | image on top | image on top |
| Lead image height | 420px | 300px | 200px |
| Lead headline | 44px | 34px | 26px |
| Lead dek | on | on | on |
| Kicker | red box | red box | off |
| Related links style | row of columns under lead | accent bar list | — (none exist) |
| Related link size | 15px | 17px | 15px |
| Image stories | 3 | 2 | 5 |
| Image story image height | 130px | 130px | 130px |
| Image story dek | on | on | on |
| Headline-only stories | 6 | 6 | 6 |
| Headline-only per column | 2 | 3 | 2 |
| Column rules | on | on | on |

Normal days may have 1 or 2 related links; render whatever exists.

### Shared

- Fonts: headlines `'Times New Roman', Times, serif`, bold (700), line-height 1.16, tracking 0; body `Georgia, serif`.
- Sizes (rail counts confirmed from the user's final send: Opinion 7, Latest 5): image-story headline 18px, headline-only 15px, rail items 14px, dek 14px, wordmark 32px, section label 13px.
- Colours: accent `#001f3f`, breaking `#d62839`, rule `#dcdcdc`, ITN strip = accent at ~8% tint.
- Masthead: left-aligned "2602 News" wordmark; date and tagline ("News for the 703, 571, and 202") right-aligned; nav row below with active-tab underline in accent. In the News strip on.
- Rail: right side, plain style (no tint), 240px, **Opinion first (7 items)** then **Latest (5 items)**. Opinion items show author in small caps above the headline; Latest items show relative time (red when < 60 min, as today).
- Homepage sections (Local, Style, Sports, Culture), in that order: "feature + stacked list" — one feature with 150px image (feature-list renders it at +40px, i.e. 190px) on the left, the rest as a ruled headline list on the right; 7 stories per section.
- Gutter 20px; page max width 1200px.

## Components (proposed)

- `Masthead.svelte` — replaces `Header.svelte`: wordmark, date line, nav, mobile menu.
- `BreakingBanner.svelte`, `InTheNews.svelte` — extracted from `+page.svelte`, restyled (ITN keeps hover tooltip).
- `LeadStory.svelte` — props: item, related, style (`hero` | `top`), sizes, showKicker; renders related as `row` or `bar`.
- `TierStory.svelte` — image + headline + dek + byline.
- `HeadlineList.svelte` — ruled list of headlines (used in tiers, section lists).
- `Rail.svelte` — Opinion + Latest blocks; "More opinion ›" links to `/opinions`.
- `SectionBlock.svelte` — label + feature-list layout for homepage sections.
- `SectionFront.svelte` — mini front page for section routes (below).
- `ByLine`/`Dateline` — kept, restyled.
- Retire `Story.svelte`, `TopStory.svelte`, `StoryColumn.svelte` once nothing imports them.
- `src/util/front-page.ts` — pure `planFrontPage(data, config)` returning `{ dayType, lead, related, showKicker, imageStories, headlineStories, opinion, latest, sections }`.
- `src/config/layout-config.ts` — replaced with typed `{ days: { big, normal, slow }, rail, sections, sectionFront }`. Keep `investigationRows` (feeds the main list). `+page.server.ts` slices must provide at least the configured counts (e.g. `opinionItems` ≥ 7, each section ≥ 7).

Opinion "Expand/Condense" is removed in favour of the link.

## Section pages ("mini front page")

Routes: `/local`, `/opinions`, `/style`, `/entertainment` (Culture), `/sports`, `/investigations`. Each uses `SectionFront` with the **slow-day layout**: 3 columns; the section's first item is the lead (1 column, image on top, 26px); the next **4** items are image stories (2 rows × the 2 remaining columns); then up to **16** more items as headline-only lists across 4 columns. Both counts live in `layoutConfig.sectionFront` (`imageStories: 4`, `headlineStories: 16`) — *agent's call*, so long merged feeds (e.g. Local) don't produce dozens of headlines. No rail; full width. Page title is the section label style, not the current centred `h1` with underline.

Special cases:
- `/opinions`: author shown above each headline (as in the rail).
- `/sports`: today there is a "How to watch" column; keep it as a narrow right-hand list beside the mini front.

## Mobile (≤ 700px)

Single column in this order: masthead (wordmark centred, nav horizontally scrollable), breaking banner, lead (image on top, headline ~78% of desktop size), image stories as headline-left/thumbnail-right rows (no dek), headline-only stories, Opinion, Latest, then sections (feature then list). In the News strip hidden on mobile (as today). Remove the `isOnMobile` JS branch and resize listener.

## Global styling changes

- `app.css`: replace theme tokens with the shared values above; remove the gradient body background (white page); remove global `h1` centring/underline and `h2` left border (move any needed styles into components); keep `.story-content` styles for the article reader.
- Article reader and Comics & Games: inherit fonts/colours/new header only.

## Testing

- Add Vitest. Unit-test `planFrontPage`: day-type selection (0/1/2/3 related, BasicCategories bump), kicker visibility, related exclusion from the main list, ordering identical to current `sortMultipleSources` behaviour, per-day counts, Latest excluding every story shown elsewhere on the page (incl. related, Opinion, sections), graceful handling of short feeds and missing images.
- Components verified by `svelte-check` and by running the app (desktop + phone widths). Component tests optional.

## Left to the builder

- Exact component boundaries/names beyond the above; CSS structure.
- Image handling for items without `media_content`: render the story without an image (no placeholder box); a hero lead without an image falls back to the "top" style without image.
- Image aspect: `object-fit: cover` at the configured heights.
- Date formatting in the masthead.
- Whether to use container queries or media queries for the mobile breakpoint.

## Calls the agent made (check these)

- Section pages: 4 image stories + up to 16 headline-only (config).
- Items without images render without an image; a hero lead without an image falls back to the "top" style.
- Opinion "Expand" replaced by a "More opinion ›" link to `/opinions`.
- The old "3 − size" extra-stories rule is replaced by the per-day counts.
- The BasicCategories bump (basic-category lead with 0 related → normal day) is kept as part of the existing prioritization.
- Vitest added for logic tests.

## Reference

Playground prototype (throwaway): `.superpowers/brainstorm/41122-1796409467/content/layout-playground-v4.html` (git-ignored).
