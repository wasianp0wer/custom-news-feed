# Newspaper Layout Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the card-grid UI with a WaPo-style, rank-driven newspaper layout (big / normal / slow day front pages, mini-front section pages) without changing how stories are prioritized.

**Architecture:** A pure `planFrontPage()` / `planSectionFront()` in `src/util/front-page.ts` turns feed data + `layoutConfig` into a typed plan; small presentational Svelte 5 components render it. Responsiveness is CSS-only (one markup tree). Global tokens live in `src/app.css`.

**Tech Stack:** SvelteKit 2, Svelte 5 runes, TypeScript, scoped CSS; Vitest + @testing-library/svelte + jsdom (added in Task 1).

**Spec:** `docs/superpowers/specs/2026-12-04-newspaper-layout-redesign-design.md`

## Global Constraints

- Work on branch `newspaper-redesign` (create from `main` before Task 1; first commit = spec + `.gitignore` fix).
- Prioritization must match today's `src/routes/+page.svelte` exactly (spec §Prioritization), except: per-day counts replace the "3 − size" rule; Latest excludes every story shown elsewhere on the homepage (dedupe by `link`).
- Headlines/bylines/deks render with `{@html}`. Links starting with `/` have no `target`; all others `target="_blank"`.
- Keep the 5-minute `invalidateAll()` refresh (skipped when `document.hidden`).
- CSS tokens (defined in Task 2, used everywhere by name): `--color-accent: #001f3f`, `--color-breaking: #d62839`, `--color-rule: #dcdcdc`, `--color-itn-bg: color-mix(in srgb, var(--color-accent) 8%, #fff)`, `--font-headline: 'Times New Roman', Times, serif`, `--font-body: Georgia, serif`, `--font-ui: -apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif`, `--headline-weight: 700`, `--headline-line-height: 1.16`, `--size-tier-headline: 18px`, `--size-headline-only: 15px`, `--size-rail: 14px`, `--size-dek: 14px`, `--size-wordmark: 32px`, `--size-section-label: 13px`, `--gutter: 20px`, `--page-max: 1200px`.
- Mobile breakpoint: `max-width: 700px` (media query).
- No card chrome on stories: no borders around stories, no box-shadow, no scale-on-hover.
- Baseline `npm run check` has 2 errors (`[section]/[id]/+page.server.ts` breakingNewsItem type; `+page.svelte` setInterval type). Task 4 removes the second; no task may add new errors.
- Test command: `npx vitest run`. Every task ends with the full suite green and `npm run check` showing no new errors.

## Review Focus

1. **Empty or failed news feed** (`newsItems` = []): today the page throws on `topStory.categories`. Expect: no crash; plan has `lead: undefined`, page renders rail and sections. → Task 1 test `handles an empty news feed`, Task 4 renders without lead.
2. **Lead with no categories** (`categories: []`): expect day type from related count of `undefined` category = 0 related → slow; no kicker. → Task 1 test `lead without categories`.
3. **Items without `media_content`**: expect no grey box or broken `<img>`; hero lead falls back to top style. → Task 3 tests `TierStory without image`, `LeadStory hero without image`.
4. **Same story in two section feeds** (Guardian Style and Culture both carried "Michael Caine…" on 2026-12-04): expect it shown once, in the first section that has it. → Task 1 test `dedupes stories across homepage sections`.
5. **Short feeds** (fewer items than configured counts): expect fewer stories, no `undefined` entries or empty columns. → Task 1 test `short feeds produce no undefined entries`; Task 3 `HeadlineList` renders nothing for [].

---

## Task order and parallelism

| Task | Depends on | Parallel-safe with |
|---|---|---|
| 1. Test tooling, layout config, planning functions | — | — |
| 2. Global tokens + Masthead | 1 | 3 |
| 3. Story display components | 1 | 2 |
| 4. Homepage | 1, 3 | 5 |
| 5. Section pages | 1, 3 | 4 |
| 6. Cleanup + end-to-end verification | 2, 3, 4, 5 | — |

Tasks 2/3 and 4/5 have disjoint file lists and touch no lockfile/shared config (Task 1 owns `package.json`, lockfile, `vite.config.ts`).

---

### Task 1: Test tooling, layout config, planning functions

**Files:**
- Modify: `package.json`, `package-lock.json` (devDeps: `vitest`, `@testing-library/svelte`, `@testing-library/jest-dom`, `jsdom`; script `"test": "vitest run"`)
- Modify: `vite.config.ts` (add `svelteTesting()` from `@testing-library/svelte/vite`; `test: { environment: 'jsdom', include: ['src/**/*.test.ts'], setupFiles: ['src/test/setup.ts'] }`)
- Create: `src/test/setup.ts` (imports `@testing-library/jest-dom/vitest`)
- Create: `src/test/fixtures.ts`
- Modify: `src/util/config.ts`, `src/config/layout-config.ts`
- Modify: `src/util/story.util.ts` (add two helpers)
- Create: `src/util/front-page.ts`, `src/util/front-page.test.ts`, `src/util/story.util.test.ts`

**Interfaces:**
- Produces (`src/util/config.ts`):
  ```ts
  export type DayType = 'big' | 'normal' | 'slow';
  export interface DayLayout {
    columns: number; leadSpan: 1 | 2 | 3; leadStyle: 'hero' | 'top';
    leadImageHeight: number; leadHeadlineSize: number; showDek: boolean;
    kicker: 'box' | 'off'; relatedStyle: 'row' | 'bar'; relatedSize: number;
    imageStories: number; imageHeight: number; imageDek: boolean;
    headlineStories: number; headlinesPerColumn: number; columnRules: boolean;
  }
  export interface LayoutConfig {
    days: Record<DayType, DayLayout>;
    rail: { opinionCount: number; latestCount: number };
    homeSections: { count: number; imageHeight: number };
    sectionFront: { imageStories: number; headlineStories: number };
    investigationRows: number;
  }
  ```
- Produces (`src/util/front-page.ts`):
  ```ts
  export interface FrontPageInput { newsItems: RssItem[]; investigativeItems: RssItem[]; opinionItems: RssItem[];
    localItems: RssItem[]; styleItems: RssItem[]; sportsItems: RssItem[]; popCultureItems: RssItem[] }
  export interface HomeSection { key: 'local' | 'style' | 'sports' | 'culture'; label: string; href: string; items: RssItem[] }
  export interface FrontPagePlan { dayType: DayType; layout: DayLayout; lead: RssItem | undefined; related: RssItem[];
    showKicker: boolean; kicker: string; imageStories: RssItem[]; headlineStories: RssItem[];
    opinion: RssItem[]; latest: RssItem[]; sections: HomeSection[] }
  export interface SectionFrontPlan { lead: RssItem | undefined; imageStories: RssItem[]; headlineStories: RssItem[] }
  export function planFrontPage(input: FrontPageInput, config?: LayoutConfig): FrontPagePlan;
  export function planSectionFront(items: RssItem[], config?: LayoutConfig): SectionFrontPlan;
  export function chunk<T>(items: T[], size: number): T[][];
  ```
- Produces (`StoryUtil`): `static linkTarget(link: string): '_blank' | undefined`; `static thumbnail(item: RssItem): MediaContent | undefined` (first `media_content` entry).
- Produces (`src/test/fixtures.ts`): `makeItem(overrides?: Partial<RssItem>): RssItem` (unique `link`/`_id` per call, `pubDate` defaulting to a fixed recent date, `categories: ['US news']`, `media_content: []`).

- [ ] **Step 1: Install tooling and confirm the runner works**

Run: `npm i -D vitest @testing-library/svelte @testing-library/jest-dom jsdom`, add config above, then `npx vitest run`.
Expected: "No test files found" (exit code non-zero is fine at this point).

- [ ] **Step 2: Write failing tests** in `src/util/story.util.test.ts` and `src/util/front-page.test.ts`

`story.util.test.ts`:
- `linkTarget('/local/123')` → `undefined`; `linkTarget('https://x.com/a')` → `'_blank'`.
- `thumbnail(makeItem())` → `undefined`; with `media_content: [{url:'u',width:1,media_credit:''}]` → that object.

`front-page.test.ts` (build news with `makeItem({ categories: [...] })`, pass `layoutConfig`):
- `day type is big with 3 related` → lead category 'Kennedy Center' + 3 more items in that category within first 20 → `dayType 'big'`, `related.length 3`, `layout === layoutConfig.days.big`.
- `day type is normal with 1 related` and `with 2 related` → `'normal'`.
- `day type is slow with 0 related` → `'slow'`.
- `basic category with 0 related is normal` → lead category 'US politics', no others → `'normal'`.
- `related only counts the first 20 news items` → 3 matching items at indexes 21–23 → `'slow'`.
- `kicker shown only for non-basic categories with kicker box` → 'Kennedy Center' big → `showKicker true, kicker 'Kennedy Center'`; 'US politics' → false; slow day → false.
- `main list excludes the lead's category and matches sortMultipleSources order` → expected = `StoryUtil.sortMultipleSources(12, {items: news.slice(1).filter(not topCategory)}, {items: investigative.slice(0, investigationRows*3)}).items`; assert `[...imageStories, ...headlineStories]` equals `expected.slice(0, imageStories+headlineStories)` for each day type, with `imageStories.length === layout.imageStories`.
- `does not mutate input arrays` → lengths and element identity of every input array unchanged after the call.
- `opinion is first rail.opinionCount items` → 10 opinion items → 7.
- `sections are local, style, sports, culture with hrefs` → keys in that order; hrefs `/local`, `/style`, `/sports`, `/entertainment`; labels `Local`, `Style`, `Sports`, `Culture`; each ≤ `homeSections.count`.
- `dedupes stories across homepage sections` → same `link` in styleItems[0] and popCultureItems[0] → appears in Style only; Culture backfills from its next item.
- `latest excludes everything shown elsewhere` → a story present as lead, as related, in main list, in opinion, and in a section never appears in `latest`; `latest` sorted by `pubDate` desc; length ≤ `rail.latestCount`; no duplicate links.
- `handles an empty news feed` → `newsItems: []` → `lead undefined`, `related []`, `dayType 'slow'`, no throw, opinion/sections still populated.
- `lead without categories` → `categories: []` → `'slow'`, `showKicker false`.
- `short feeds produce no undefined entries` → 2 news, 0 investigative → no `undefined` in any array.
- `planSectionFront splits lead, 4 image stories, up to 16 headlines` → 30 items → lead = items[0], image = items[1..4], headlines = items[5..20]; 3 items → lead + 2 image + 0 headlines; [] → lead undefined.
- `chunk` → `chunk([1,2,3,4,5], 2)` → `[[1,2],[3,4],[5]]`; `chunk([], 3)` → `[]`.

- [ ] **Step 3: Run tests to verify they fail**

Run: `npx vitest run`
Expected: FAIL — `planFrontPage`/`linkTarget` not exported.

- [ ] **Step 4: Implement**

`layout-config.ts` values (from spec tables):
- `days.big`: columns 3, leadSpan 3, hero, leadImageHeight 420, leadHeadlineSize 44, showDek true, kicker 'box', relatedStyle 'row', relatedSize 15, imageStories 3, imageHeight 130, imageDek true, headlineStories 6, headlinesPerColumn 2, columnRules true.
- `days.normal`: columns 2, leadSpan 2, top, 300, 34, true, 'box', 'bar', 17, 2, 130, true, 6, 3, true.
- `days.slow`: columns 3, leadSpan 1, top, 200, 26, true, 'off', 'bar', 15, 5, 130, true, 6, 2, true.
- `rail: { opinionCount: 7, latestCount: 5 }`, `homeSections: { count: 7, imageHeight: 150 }`, `sectionFront: { imageStories: 4, headlineStories: 16 }`, `investigationRows: 1`.

`planFrontPage` follows spec §Prioritization: size 3/2/1 from related count, then `max(size, 2)` if `BasicCategories.includes(topCategory)`; map 3→big, 2→normal, 1→slow. Pass **copies** to `sortMultipleSources` (it `shift()`s its inputs). Order of computation: lead/related → main list → opinion → sections (each section skips links already shown, including earlier sections) → latest last (merge all seven feeds, drop any shown link, dedupe by link, sort desc, slice).

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run` → all PASS. Run `npm run check` → still only the 2 baseline errors (old `+page.svelte` imports the old config keys — if it now errors, keep the old keys `newStoryRows, localStoryRows, opinionCount, expandedOpinionCount, latestCount, expandedLatestCount, styleRows, cultureRows, sportsRows` in `layoutConfig` as a deprecated block until Task 6 removes them).

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json vite.config.ts src/test src/util src/config
git commit -m "feat: add layout config and pure front-page planning with tests"
```

---

### Task 2: Global tokens + Masthead

**Files:**
- Modify: `src/app.css`
- Create: `src/components/Masthead.svelte`, `src/components/Masthead.test.ts`
- Modify: `src/routes/+layout.svelte` (use `Masthead`; `main` max-width `var(--page-max)`, padding-top matches masthead height — masthead is **not** fixed anymore, so remove the 64px offset)
- Delete: `src/routes/Header.svelte`

**Interfaces:**
- Consumes: Task 1 test tooling.
- Produces: CSS tokens listed in Global Constraints; `<Masthead />` (no props; reads `$page.url.pathname`).

- [ ] **Step 1: Write failing tests** `Masthead.test.ts` (mock `$app/stores` `page` with a writable `{ url: new URL('http://x/local') }`):
- `shows wordmark linking home` → link with text "2602 News", `href="/"`.
- `shows date line and tagline` → text "News for the 703, 571, and 202" and today's date formatted like "Friday, December 4, 2026" (use `toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' })`).
- `nav has all sections in order` → Home, Investigations, Local, Opinions, Style, Culture, Sports, Comics and Games with hrefs `/`, `/investigations`, `/local`, `/opinions`, `/style`, `/entertainment`, `/sports`, `/justforfun`.
- `marks the current section` → Local link has `aria-current="page"`, Home does not.
- `menu toggle opens nav on mobile` → button with accessible name "Menu"; after click, nav has class `is-open`.

- [ ] **Step 2: Run** `npx vitest run src/components/Masthead.test.ts` → FAIL (module not found).

- [ ] **Step 3: Implement** `Masthead.svelte` (spec §Shared: left wordmark in `--color-accent`, `--size-wordmark`, `--font-headline`; date + tagline right-aligned in `--font-ui` 11px; nav row below with 1px `--color-rule` borders, active link `box-shadow: inset 0 -3px 0 var(--color-accent)`; ≤700px: wordmark centred, nav horizontally scrollable, menu toggle hidden is acceptable **or** shown — keep the toggle and `is-open` class so the test holds). Header click on wordmark no longer forces `window.location.reload()`; a plain link is fine.

  `app.css`: add tokens; set `body` background `#fff` (remove gradient), `font-family: var(--font-body)`; remove global `h1` centring/border/size and `h2` left border/size (headings default to `--font-headline`, `--headline-weight`, `--headline-line-height`, margin 0); remove `.stories`, `.stories-mobile`, `.section-divider` rules; keep existing `--color-theme-*`, `--color-bg-*`, `--color-text`, `--story-grow-factor`, `.story-content`, `pre`, `button`, `input`, `.visually-hidden` so Comics & Games and the article reader still render.

- [ ] **Step 4: Run** `npx vitest run` → all PASS; `npm run check` → no new errors.

- [ ] **Step 5: Commit**

```bash
git add src/app.css src/components/Masthead.svelte src/components/Masthead.test.ts src/routes/+layout.svelte src/routes/Header.svelte
git commit -m "feat: newspaper masthead and global design tokens"
```

---

### Task 3: Story display components

**Files:**
- Create: `src/components/LeadStory.svelte`, `TierStory.svelte`, `HeadlineList.svelte`, `Rail.svelte`, `SectionBlock.svelte`, `BreakingBanner.svelte`, `InTheNews.svelte`
- Modify: `src/components/ByLine.svelte`, `src/components/Dateline.svelte` (restyle only: `--font-ui` 11px, colour #6f6f6f; breaking time colour `--color-breaking`; no API change)
- Test: `src/components/story-components.test.ts`

**Interfaces:**
- Consumes: `DayLayout` (Task 1), `StoryUtil.linkTarget`, `StoryUtil.thumbnail`, `makeItem`, `chunk`.
- Produces (props):
  - `LeadStory { item: RssItem; related: RssItem[]; layout: DayLayout; showKicker: boolean; kicker: string }`
  - `TierStory { item: RssItem; imageHeight: number; showDek: boolean; highlightTime?: boolean }`
  - `HeadlineList { items: RssItem[]; showAuthor?: boolean; showTime?: boolean }` (one ruled vertical list; caller chunks into columns)
  - `Rail { opinion: RssItem[]; latest: RssItem[] }`
  - `SectionBlock { label: string; href: string; items: RssItem[]; imageHeight: number }`
  - `BreakingBanner { item: RssItem }`
  - `InTheNews { items: ItnItem[] }`

- [ ] **Step 1: Write failing tests** (`@testing-library/svelte` `render`, `screen`):
- `LeadStory renders headline, dek and byline` → `h1` text = title; dek text present when `layout.showDek`; absent when false.
- `LeadStory hero puts headline over image` → `layout.leadStyle 'hero'` + item with image → root has class `hero`, `img` src = thumbnail url, `img` style height `420px`.
- `LeadStory hero without image` → no `img`; root has class `top`, not `hero`.
- `LeadStory related as row vs bar` → 3 related with `relatedStyle 'row'` → `ul.related.row` with 3 `li`; `'bar'` → `ul.related.bar`; `related []` → no `ul`.
- `LeadStory kicker` → `showKicker true, kicker 'Kennedy Center'` → text visible; false → absent.
- `LeadStory link targets` → external link `target="_blank"`; internal `/local/1` no target.
- `TierStory with image` → `img` height `130px`, `h3` title, dek shown iff `showDek`.
- `TierStory without image` → no `img` element.
- `HeadlineList` → 3 items → 3 headings; `showAuthor` → `dc_creator` shown above headline; `[]` → renders no list element.
- `Rail` → labels "Opinion" then "Latest" in DOM order; 7 opinion + 5 latest headings; link "More opinion ›" with `href="/opinions"`; empty `latest` → no "Latest" label; opinion items show `dc_creator` above the headline; a latest item published 10 min ago has its time styled `.breaking` (ByLine `showBreakingTime` with `breakingMinutes={60}`, as today), one 2 hours ago does not.
- `SectionBlock` → label link text = `label`, `href`; first item has `img` height `190px` (imageHeight + 40) when it has an image; remaining items in a list.
- `BreakingBanner` → text starts "BREAKING:" and links to item.link.
- `InTheNews` → "In the news" label + one link per item; items with `link undefined` render as text, not `<a>`; tooltip text = description.

- [ ] **Step 2: Run** `npx vitest run src/components/story-components.test.ts` → FAIL (modules not found).

- [ ] **Step 3: Implement** each component with scoped CSS using the Global Constraints tokens. Visual reference: `.superpowers/brainstorm/41122-1796409467/content/layout-playground-v4.html` (classes `.lead`, `.t2`, `.compact`, `.rail`, `.section`, `.kicker`, `.related.bar`, `.related.cols`). Images: `object-fit: cover; width: 100%`. Kicker box: white on `--color-breaking`, 10px uppercase `--font-ui`. Rail: plain (no tint), section labels 12px 800 uppercase accent. Mobile (≤700px): `TierStory` becomes headline-left / 96×72 thumbnail-right, dek hidden; `LeadStory` stacks image on top and headline at 78% size; related row becomes a column.

- [ ] **Step 4: Run** `npx vitest run` → all PASS; `npm run check` → no new errors.

- [ ] **Step 5: Commit**

```bash
git add src/components
git commit -m "feat: newspaper story components (lead, tier, lists, rail, sections)"
```

---

### Task 4: Homepage

**Files:**
- Modify: `src/routes/+page.svelte` (full rewrite), `src/routes/+page.server.ts`
- Create: `src/routes/page.test.ts`

**Interfaces:**
- Consumes: `planFrontPage`, `chunk`, `layoutConfig` (Task 1); all Task 3 components.
- Produces: homepage only.

- [ ] **Step 1: Write failing test** `src/routes/page.test.ts` rendering `+page.svelte` with `data` built from fixtures (mock `$app/navigation` `invalidateAll`):
- `big day renders hero lead spanning all columns and 3 image stories` → `.main` has `style` containing `--cols: 3`; lead element `grid-column: span 3`; 3 `TierStory` `h3`s.
- `normal day uses 2 columns` → `--cols: 2`; lead `span 2`.
- `slow day lead spans 1 column and 5 image stories`.
- `headline-only stories are chunked per headlinesPerColumn` → big day: 6 headlines → 3 list columns.
- `renders without a lead when news feed is empty` → no `h1`; Opinion label still present.
- `breaking banner only when breakingNewsItem is set`.
- `sections render in order Local, Style, Sports, Culture`.
- `server load slices` (unit test of `load` from `+page.server.ts` with a mocked `parent`) → `opinionItems.length ≤ rail.opinionCount + rail.latestCount`; each section ≤ `homeSections.count + rail.latestCount`; `investigativeItems ≤ investigationRows*3`; sports still drops "how to watch"/"where to watch" items; breaking logic unchanged (newest < 5 min and not "live" → removed from `newsItems` and returned as `breakingNewsItem`).

- [ ] **Step 2: Run** `npx vitest run src/routes/page.test.ts` → FAIL.

- [ ] **Step 3: Implement.** `+page.svelte`: `const plan = $derived(planFrontPage(data))`; markup order: `BreakingBanner?`, `InTheNews` (hidden ≤700px), `.layout` grid (`minmax(0,1fr) 240px`, gap `--gutter`) containing `.main` (`grid-template-columns: repeat(var(--cols), minmax(0,1fr))`, `grid-auto-flow: dense`, column rules when `layout.columnRules`) with `LeadStory` (`grid-column: span {layout.leadSpan}`), `TierStory`×n, `HeadlineList` per chunk; then `Rail`; then `SectionBlock` per `plan.sections`. Delete the `isOnMobile` branch and resize listener; ≤700px the `.layout` and `.main` collapse to one column (all children `grid-column: 1 / -1`), rail follows main. Keep the 5-minute refresh; type the interval as `ReturnType<typeof setInterval>`. Keep `<svelte:head>` title/description. `+page.server.ts`: same breaking logic; slices per test above.

- [ ] **Step 4: Run** `npx vitest run` → all PASS; `npm run check` → only the `[section]/[id]` baseline error remains.

- [ ] **Step 5: Commit**

```bash
git add src/routes/+page.svelte src/routes/+page.server.ts src/routes/page.test.ts
git commit -m "feat: rank-driven newspaper homepage with big/normal/slow layouts"
```

---

### Task 5: Section pages

**Files:**
- Create: `src/components/SectionFront.svelte`, `src/components/SectionFront.test.ts`
- Modify: `src/routes/{local,opinions,style,entertainment,sports,investigations}/+page.svelte`

**Interfaces:**
- Consumes: `planSectionFront`, `chunk`, `layoutConfig` (Task 1); `LeadStory`, `TierStory`, `HeadlineList` (Task 3).
- Produces: `SectionFront { title: string; items: RssItem[]; showAuthor?: boolean; aside?: Snippet }`.

- [ ] **Step 1: Write failing tests** `SectionFront.test.ts`:
- `renders section title as label` → heading text = title (uppercase via CSS; assert text content).
- `lead + 4 image stories + headline lists` → 30 items → one `h1` (lead, rendered by `LeadStory` with `layoutConfig.days.slow`, `related []`, `showKicker false`), 4 `h3`, 16 list headings chunked into 4 columns of 4.
- `few items` → 2 items → lead + 1 image story, no lists.
- `showAuthor` → author text above image-story and list headlines.
- `aside snippet renders beside the front` → passes a snippet; its content is in the DOM inside `.aside`.

- [ ] **Step 2: Run** `npx vitest run src/components/SectionFront.test.ts` → FAIL.

- [ ] **Step 3: Implement** `SectionFront` (3-column grid, full width, no rail; label styled like homepage section labels with accent rule; ≤700px single column). Update routes: titles `Local`, `Opinions` (`showAuthor`), `Style`, `Culture`, `Sports` (aside = "How to watch" `HeadlineList` of the first 4 how-to-watch items, main items exclude them — keep existing filter), `Investigations`. Loaders unchanged.

- [ ] **Step 4: Run** `npx vitest run` → all PASS; `npm run check` → no new errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/SectionFront.svelte src/components/SectionFront.test.ts src/routes/local src/routes/opinions src/routes/style src/routes/entertainment src/routes/sports src/routes/investigations
git commit -m "feat: mini front page layout for section pages"
```

---

### Task 6: Cleanup and end-to-end verification

**Files:**
- Delete: `src/components/TopStory.svelte`, `src/components/StoryColumn.svelte` (keep `Story.svelte` — used by `justforfun` and `morons`)
- Modify: `src/config/layout-config.ts`, `src/util/config.ts` (remove deprecated keys if Task 1 kept them)

- [ ] **Step 1:** `grep -rn "TopStory\|StoryColumn\|newStoryRows\|expandedOpinionCount" src` → only the files being deleted/edited. Delete/edit them.
- [ ] **Step 2:** `npx vitest run` → all PASS. `npm run check` → only the `[section]/[id]` baseline error. `npm run build` → succeeds.
- [ ] **Step 3:** Run `npm run dev`; capture headless Chrome screenshots of `/`, `/local`, `/opinions`, `/sports`, `/justforfun` at 1280px and 390px widths (`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --window-size=1280,2400 --screenshot=...`). Check: no cards/shadows; lead size matches the live related count; no horizontal scroll at 390px; Comics & Games still usable.
- [ ] **Step 4: Commit**

```bash
git add -A src
git commit -m "chore: remove card-era components and deprecated layout config"
```
