import { describe, expect, it } from 'vitest';
import { layoutConfig } from '../config/layout-config';
import { makeItem } from '../test/fixtures';
import { chunk, planFrontPage, planSectionFront, type FrontPageInput } from './front-page';
import type { RssItem, RssPage } from './rss-parser';
import { StoryUtil } from './story.util';

const at = (minutesAgo: number) => new Date(Date.UTC(2026, 11, 4, 12, 0) - minutesAgo * 60000);

function many(n: number, overrides: () => Partial<RssItem> = () => ({})): RssItem[] {
	return Array.from({ length: n }, (_, i) => makeItem({ pubDate: at(i * 10), ...overrides() }));
}

function input(overrides: Partial<FrontPageInput> = {}): FrontPageInput {
	return {
		newsItems: [],
		investigativeItems: [],
		opinionItems: [],
		localItems: [],
		styleItems: [],
		sportsItems: [],
		popCultureItems: [],
		...overrides
	};
}

function newsWithRelated(topCat: string, relatedCount: number, relatedIndexStart = 1): RssItem[] {
	const news = many(30, () => ({ categories: ['Other'] }));
	news[0] = makeItem({ categories: [topCat], pubDate: at(0) });
	for (let i = 0; i < relatedCount; i++) {
		news[relatedIndexStart + i] = makeItem({ categories: [topCat], pubDate: at(5 + i) });
	}
	return news;
}

describe('planFrontPage day type', () => {
	it('day type is big with 3 related', () => {
		const plan = planFrontPage(input({ newsItems: newsWithRelated('Kennedy Center', 3) }), layoutConfig);
		expect(plan.dayType).toBe('big');
		expect(plan.related.length).toBe(3);
		expect(plan.layout).toBe(layoutConfig.days.big);
	});
	it('day type is normal with 1 related', () => {
		const plan = planFrontPage(input({ newsItems: newsWithRelated('Kennedy Center', 1) }), layoutConfig);
		expect(plan.dayType).toBe('normal');
	});
	it('day type is normal with 2 related', () => {
		const plan = planFrontPage(input({ newsItems: newsWithRelated('Kennedy Center', 2) }), layoutConfig);
		expect(plan.dayType).toBe('normal');
	});
	it('day type is slow with 0 related', () => {
		const plan = planFrontPage(input({ newsItems: newsWithRelated('Kennedy Center', 0) }), layoutConfig);
		expect(plan.dayType).toBe('slow');
		expect(plan.related).toEqual([]);
	});
	it('basic category with 0 related is normal', () => {
		const plan = planFrontPage(input({ newsItems: newsWithRelated('US politics', 0) }), layoutConfig);
		expect(plan.dayType).toBe('normal');
	});
	it('related only counts the first 20 news items', () => {
		const plan = planFrontPage(input({ newsItems: newsWithRelated('Kennedy Center', 3, 21) }), layoutConfig);
		expect(plan.dayType).toBe('slow');
	});
	it('kicker shown only for non-basic categories with kicker box', () => {
		const big = planFrontPage(input({ newsItems: newsWithRelated('Kennedy Center', 3) }), layoutConfig);
		expect(big.showKicker).toBe(true);
		expect(big.kicker).toBe('Kennedy Center');
		const basic = planFrontPage(input({ newsItems: newsWithRelated('US politics', 3) }), layoutConfig);
		expect(basic.showKicker).toBe(false);
		const slow = planFrontPage(input({ newsItems: newsWithRelated('Kennedy Center', 0) }), layoutConfig);
		expect(slow.showKicker).toBe(false);
	});
	it('lead without categories is slow with no kicker', () => {
		const news = many(5, () => ({ categories: [] }));
		const plan = planFrontPage(input({ newsItems: news }), layoutConfig);
		expect(plan.dayType).toBe('slow');
		expect(plan.showKicker).toBe(false);
	});
});

describe('planFrontPage main list', () => {
	it.each([
		['Kennedy Center', 3, 'big'],
		['Kennedy Center', 1, 'normal'],
		['Kennedy Center', 0, 'slow']
	] as const)('excludes lead category and matches sortMultipleSources order (%s, %i related)', (cat, rel, day) => {
		const news = newsWithRelated(cat, rel);
		const investigative = many(5, () => ({ categories: ['Investigation'] }));
		const plan = planFrontPage(input({ newsItems: news, investigativeItems: investigative }), layoutConfig);
		expect(plan.dayType).toBe(day);
		const layout = layoutConfig.days[day];
		const expected = StoryUtil.sortMultipleSources(
			12,
			{ items: news.slice(1).filter((i) => !i.categories.includes(cat)) } as RssPage,
			{ items: investigative.slice(0, layoutConfig.investigationRows * 3) } as RssPage
		).items;
		expect(plan.imageStories.length).toBe(layout.imageStories);
		expect([...plan.imageStories, ...plan.headlineStories]).toEqual(
			expected.slice(0, layout.imageStories + layout.headlineStories)
		);
		for (const item of [...plan.imageStories, ...plan.headlineStories]) {
			expect(item.categories).not.toContain(cat);
		}
	});

	it('does not mutate input arrays', () => {
		const inp = input({
			newsItems: newsWithRelated('Kennedy Center', 2),
			investigativeItems: many(4),
			opinionItems: many(10),
			localItems: many(8),
			styleItems: many(8),
			sportsItems: many(8),
			popCultureItems: many(8)
		});
		const snapshot = Object.entries(inp).map(([k, v]) => [k, [...v]] as const);
		planFrontPage(inp, layoutConfig);
		for (const [k, copy] of snapshot) {
			const now = inp[k as keyof FrontPageInput];
			expect(now.length).toBe(copy.length);
			now.forEach((item, i) => expect(item).toBe(copy[i]));
		}
	});

	it('short feeds produce no undefined entries', () => {
		const plan = planFrontPage(input({ newsItems: many(2) }), layoutConfig);
		const all = [
			plan.lead,
			...plan.related,
			...plan.imageStories,
			...plan.headlineStories,
			...plan.opinion,
			...plan.latest,
			...plan.sections.flatMap((s) => s.items)
		];
		expect(all.every((x) => x !== undefined)).toBe(true);
	});
});

describe('planFrontPage rail and sections', () => {
	it('opinion is first rail.opinionCount items', () => {
		const opinion = many(10);
		const plan = planFrontPage(input({ opinionItems: opinion }), layoutConfig);
		expect(plan.opinion).toEqual(opinion.slice(0, 7));
	});

	it('sections are local, style, sports, culture with hrefs', () => {
		const plan = planFrontPage(
			input({ localItems: many(10), styleItems: many(10), sportsItems: many(10), popCultureItems: many(10) }),
			layoutConfig
		);
		expect(plan.sections.map((s) => s.key)).toEqual(['local', 'style', 'sports', 'culture']);
		expect(plan.sections.map((s) => s.href)).toEqual(['/local', '/style', '/sports', '/entertainment']);
		expect(plan.sections.map((s) => s.label)).toEqual(['Local', 'Style', 'Sports', 'Culture']);
		for (const s of plan.sections) {
			expect(s.items.length).toBeLessThanOrEqual(layoutConfig.homeSections.count);
		}
	});

	it('dedupes stories across homepage sections', () => {
		const style = many(3);
		const culture = [{ ...style[0] }, ...many(2)];
		const plan = planFrontPage(input({ styleItems: style, popCultureItems: culture }), layoutConfig);
		const styleSection = plan.sections.find((s) => s.key === 'style')!;
		const cultureSection = plan.sections.find((s) => s.key === 'culture')!;
		expect(styleSection.items.map((i) => i.link)).toContain(style[0].link);
		expect(cultureSection.items.map((i) => i.link)).not.toContain(style[0].link);
		expect(cultureSection.items).toEqual(culture.slice(1));
	});

	it('latest excludes everything shown elsewhere', () => {
		const news = newsWithRelated('Kennedy Center', 3);
		const opinion = many(3);
		const style = many(3);
		const extra = many(10, () => ({ categories: ['Other'] }));
		const plan = planFrontPage(
			input({ newsItems: news, opinionItems: opinion, styleItems: style, localItems: extra }),
			layoutConfig
		);
		const shown = new Set<string>([
			plan.lead!.link,
			...plan.related.map((i) => i.link),
			...plan.imageStories.map((i) => i.link),
			...plan.headlineStories.map((i) => i.link),
			...plan.opinion.map((i) => i.link),
			...plan.sections.flatMap((s) => s.items.map((i) => i.link))
		]);
		expect(plan.latest.length).toBeGreaterThan(0);
		for (const item of plan.latest) expect(shown.has(item.link)).toBe(false);
		const links = plan.latest.map((i) => i.link);
		expect(new Set(links).size).toBe(links.length);
		expect(plan.latest.length).toBeLessThanOrEqual(layoutConfig.rail.latestCount);
		for (let i = 1; i < plan.latest.length; i++) {
			expect(plan.latest[i - 1].pubDate.getTime()).toBeGreaterThanOrEqual(plan.latest[i].pubDate.getTime());
		}
		expect(plan.related.length).toBe(3);
	});

	it('handles an empty news feed', () => {
		const plan = planFrontPage(input({ opinionItems: many(3), styleItems: many(3) }), layoutConfig);
		expect(plan.lead).toBeUndefined();
		expect(plan.related).toEqual([]);
		expect(plan.dayType).toBe('slow');
		expect(plan.opinion.length).toBe(3);
		expect(plan.sections.find((s) => s.key === 'style')!.items.length).toBe(3);
	});
});

describe('planSectionFront', () => {
	it('splits lead, 4 image stories, up to 16 headlines', () => {
		const items = many(30);
		const plan = planSectionFront(items, layoutConfig);
		expect(plan.lead).toBe(items[0]);
		expect(plan.imageStories).toEqual(items.slice(1, 5));
		expect(plan.headlineStories).toEqual(items.slice(5, 21));
	});
	it('handles short lists', () => {
		const items = many(3);
		const plan = planSectionFront(items, layoutConfig);
		expect(plan.lead).toBe(items[0]);
		expect(plan.imageStories).toEqual(items.slice(1));
		expect(plan.headlineStories).toEqual([]);
	});
	it('handles an empty list', () => {
		expect(planSectionFront([], layoutConfig).lead).toBeUndefined();
	});
});

describe('chunk', () => {
	it('splits into groups', () => {
		expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
	});
	it('returns [] for empty', () => {
		expect(chunk([], 3)).toEqual([]);
	});
});

describe('chunk with non-positive size', () => {
	it('does not loop forever', () => {
		expect(chunk([1, 2, 3], 0)).toEqual([[1, 2, 3]]);
		expect(chunk([1, 2], -1)).toEqual([[1, 2]]);
		expect(chunk([], 0)).toEqual([]);
	});
});
