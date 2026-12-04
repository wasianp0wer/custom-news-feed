import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import { layoutConfig } from '../config/layout-config';
import { makeItem } from '../test/fixtures';

vi.mock('$app/navigation', () => ({ invalidateAll: vi.fn(), invalidate: vi.fn() }));

import HeadlineList from './HeadlineList.svelte';
import LeadStory from './LeadStory.svelte';
import Page from '../routes/+page.svelte';
import Rail from './Rail.svelte';
import SectionBlock from './SectionBlock.svelte';
import SectionFront from './SectionFront.svelte';

// ARLnow and FFXnow both publish "Morning Notes for <date>": same title => same _id, different link.
const dupes = (n: number, over = {}) => Array.from({ length: n }, () => makeItem({ title: 'Morning Notes', ...over }));

describe('items sharing a title (and therefore _id)', () => {
	it('fixture _id collides for equal titles', () => {
		const [a, b] = dupes(2);
		expect(a._id).toBe(b._id);
		expect(a.link).not.toBe(b.link);
	});

	it('HeadlineList renders both', () => {
		render(HeadlineList, { items: dupes(2) });
		expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(2);
	});

	it('Rail renders opinion and latest', () => {
		render(Rail, { opinion: dupes(2), latest: dupes(2) });
		expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
	});

	it('SectionBlock renders all', () => {
		render(SectionBlock, { label: 'Local', href: '/local', items: dupes(4), imageHeight: 100 });
		expect(screen.getAllByRole('link', { name: 'Morning Notes' })).toHaveLength(4);
	});

	it('LeadStory renders related', () => {
		render(LeadStory, { item: makeItem(), related: dupes(2), layout: layoutConfig.days.big, showKicker: false, kicker: '' });
		expect(screen.getAllByRole('link', { name: 'Morning Notes' })).toHaveLength(2);
	});

	it('SectionFront renders all', () => {
		render(SectionFront, { title: 'Local', items: dupes(30) });
		expect(screen.getAllByRole('link', { name: 'Morning Notes' }).length).toBe(21);
	});

	it('homepage renders all', () => {
		const data = {
			newsItems: dupes(30, { categories: ['Science'] }),
			localItems: dupes(8),
			opinionItems: dupes(8),
			investigativeItems: [],
			popCultureItems: dupes(8),
			styleItems: dupes(8),
			sportsItems: dupes(8),
			itnItems: [],
			breakingNewsItem: undefined
		} as any;
		render(Page, { data });
		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
	});
});
