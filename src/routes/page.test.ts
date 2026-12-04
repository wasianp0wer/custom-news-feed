import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import { layoutConfig } from '../config/layout-config';
import { makeItem } from '../test/fixtures';
import type { RssItem } from '../util/rss-parser';

vi.mock('$app/navigation', () => ({ invalidateAll: vi.fn(), invalidate: vi.fn() }));

import Page from './+page.svelte';
import { load } from './+page.server';

const many = (n: number, over: Partial<RssItem> = {}) => Array.from({ length: n }, () => makeItem(over));

function pageData(over: Record<string, unknown> = {}) {
	return {
		newsItems: [],
		localItems: many(8, { categories: ['Local'] }),
		opinionItems: many(8, { categories: ['Opinion'] }),
		investigativeItems: [],
		popCultureItems: many(8, { categories: ['Culture'] }),
		styleItems: many(8, { categories: ['Style'] }),
		sportsItems: many(8, { categories: ['Sport'] }),
		itnItems: [],
		breakingNewsItem: undefined,
		...over
	} as any;
}

/** lead + `related` same-category stories + 14 unrelated. */
function news(related: number, cat = 'Science') {
	return [makeItem({ categories: [cat], title: 'The Lead' }), ...many(related, { categories: [cat] }), ...many(14, { categories: ['Other'] })];
}

describe('homepage layout', () => {
	it('big day renders hero lead spanning all columns and 3 image stories', () => {
		const { container } = render(Page, { data: pageData({ newsItems: news(3) }) });
		const main = container.querySelector('.main') as HTMLElement;
		expect(main.getAttribute('style')).toContain('--cols: 3');
		expect((container.querySelector('.lead-cell') as HTMLElement).style.gridColumn).toBe('span 3');
		expect((container.querySelector('.lead-cell') as HTMLElement).style.getPropertyValue('--img-max-lead')).toBe('600px');
		expect(main.querySelectorAll('article.tier h3')).toHaveLength(3);
		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The Lead');
	});

	it('normal day uses 2 columns', () => {
		const { container } = render(Page, { data: pageData({ newsItems: news(1) }) });
		expect((container.querySelector('.main') as HTMLElement).getAttribute('style')).toContain('--cols: 2');
		expect((container.querySelector('.lead-cell') as HTMLElement).style.gridColumn).toBe('span 2');
		expect(container.querySelectorAll('.main article.tier')).toHaveLength(2);
	});

	it('slow day lead spans 1 column and 5 image stories', () => {
		const { container } = render(Page, { data: pageData({ newsItems: news(0) }) });
		expect((container.querySelector('.lead-cell') as HTMLElement).style.gridColumn).toBe('span 1');
		expect((container.querySelector('.lead-cell') as HTMLElement).style.getPropertyValue('--img-max-lead')).toBe('none');
		expect(container.querySelectorAll('.main article.tier')).toHaveLength(5);
	});

	it('headline-only stories are chunked per headlinesPerColumn', () => {
		const { container } = render(Page, { data: pageData({ newsItems: news(3) }) });
		const lists = container.querySelectorAll('.main ul.headlines');
		expect(lists).toHaveLength(3);
		lists.forEach((l) => expect(l.querySelectorAll('li')).toHaveLength(2));
	});

	it('renders without a lead when news feed is empty', () => {
		const { container } = render(Page, { data: pageData() });
		expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
		expect(container.querySelector('.lead-cell')).toBeNull();
		expect(screen.getByText('Opinion')).toBeInTheDocument();
	});

	it('breaking banner only when breakingNewsItem is set', () => {
		const a = render(Page, { data: pageData({ newsItems: news(3) }) });
		expect(screen.queryByText(/BREAKING/)).toBeNull();
		a.unmount();
		render(Page, { data: pageData({ newsItems: news(3), breakingNewsItem: makeItem({ title: 'Boom' }) }) });
		expect(screen.getByText(/BREAKING/)).toBeInTheDocument();
	});

	it('sections render in order Local, Style, Sports, Culture', () => {
		const { container } = render(Page, { data: pageData({ newsItems: news(3) }) });
		const labels = [...container.querySelectorAll('h2.label')].map((h) => h.textContent?.trim());
		expect(labels).toEqual(['Local', 'Style', 'Sports', 'Culture']);
	});
});

describe('homepage server load', () => {
	const parentData = (over: Record<string, unknown> = {}) => ({
		newsItems: many(5),
		localItems: many(30),
		opinionItems: many(30),
		investigativeItems: many(30),
		popCultureItems: many(30),
		styleItems: many(30),
		sportsItems: many(30),
		itnItems: [],
		...over
	});
	const run = async (p: any) => (await (load as any)({ parent: async () => p })) as any;

	it('slices', async () => {
		const out = await run(parentData());
		const { rail, homeSections, investigationRows } = layoutConfig;
		expect(out.opinionItems.length).toBeLessThanOrEqual(rail.opinionCount + rail.latestCount);
		for (const k of ['localItems', 'styleItems', 'sportsItems', 'popCultureItems']) {
			expect(out[k].length).toBeLessThanOrEqual(homeSections.count + rail.latestCount);
		}
		expect(out.investigativeItems.length).toBeLessThanOrEqual(investigationRows * 3);
	});

	it('sports drops how-to-watch items', async () => {
		const out = await run(
			parentData({ sportsItems: [makeItem({ description: 'How to watch the game' }), makeItem({ description: 'Where to watch it' }), makeItem({ description: 'ok' })] })
		);
		expect(out.sportsItems).toHaveLength(1);
	});

	it('breaking: newest < 5 min and not live is removed from newsItems', async () => {
		const fresh = makeItem({ pubDate: new Date(), title: 'Fresh news' });
		const out = await run(parentData({ newsItems: [fresh, makeItem()] }));
		expect(out.breakingNewsItem).toBe(fresh);
		expect(out.newsItems).toHaveLength(1);
	});

	it('breaking: live or old items stay in newsItems', async () => {
		const live = makeItem({ pubDate: new Date(), title: 'Live: updates' });
		const a = await run(parentData({ newsItems: [live, makeItem()] }));
		expect(a.breakingNewsItem).toBeUndefined();
		expect(a.newsItems).toHaveLength(2);
		const b = await run(parentData());
		expect(b.breakingNewsItem).toBeUndefined();
	});
});
