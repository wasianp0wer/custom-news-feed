import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { layoutConfig } from '../config/layout-config';
import { makeItem } from '../test/fixtures';
import type { DayLayout } from '../util/config';
import BreakingBanner from './BreakingBanner.svelte';
import HeadlineList from './HeadlineList.svelte';
import InTheNews from './InTheNews.svelte';
import LeadStory from './LeadStory.svelte';
import Rail from './Rail.svelte';
import SectionBlock from './SectionBlock.svelte';
import TierStory from './TierStory.svelte';

const img = { url: 'https://img.example.com/a.jpg', media_credit: '', width: 800 };
const hero: DayLayout = layoutConfig.days.big;
const bar: DayLayout = { ...layoutConfig.days.normal, relatedStyle: 'bar' };

function leadProps(over: Record<string, unknown> = {}) {
	return { item: makeItem({ title: 'Big headline', description: 'The dek text' }), related: [], layout: hero, showKicker: false, kicker: '', ...over } as any;
}

describe('LeadStory', () => {
	it('renders headline, dek and byline', () => {
		const { rerender } = render(LeadStory, leadProps());
		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Big headline');
		expect(screen.getByText('The dek text')).toBeInTheDocument();
		expect(screen.getByText(/Staff/)).toBeInTheDocument();
	});

	it('hides dek when layout.showDek false', () => {
		render(LeadStory, leadProps({ layout: { ...hero, showDek: false } }));
		expect(screen.queryByText('The dek text')).toBeNull();
	});

	it('hero puts headline over image', () => {
		const { container } = render(LeadStory, leadProps({ item: makeItem({ media_content: [img] }) }));
		expect(container.firstElementChild).toHaveClass('hero');
		const i = container.querySelector('img')!;
		expect(i.getAttribute('src')).toBe(img.url);
		expect(i.style.height).toBe('420px');
	});

	it('hero without image falls back to top', () => {
		const { container } = render(LeadStory, leadProps());
		expect(container.querySelector('img')).toBeNull();
		expect(container.firstElementChild).toHaveClass('top');
		expect(container.firstElementChild).not.toHaveClass('hero');
	});

	it('related as row vs bar vs none', () => {
		const related = [makeItem(), makeItem(), makeItem()];
		const a = render(LeadStory, leadProps({ related, layout: { ...hero, relatedStyle: 'row' } }));
		expect(a.container.querySelector('ul.related.row')!.querySelectorAll('li')).toHaveLength(3);
		a.unmount();
		const b = render(LeadStory, leadProps({ related, layout: bar }));
		expect(b.container.querySelector('ul.related.bar')).not.toBeNull();
		b.unmount();
		const c = render(LeadStory, leadProps({ related: [] }));
		expect(c.container.querySelector('ul')).toBeNull();
	});

	it('kicker shown or hidden', () => {
		const a = render(LeadStory, leadProps({ showKicker: true, kicker: 'Kennedy Center' }));
		expect(screen.getByText('Kennedy Center')).toBeInTheDocument();
		a.unmount();
		render(LeadStory, leadProps({ showKicker: false, kicker: 'Kennedy Center' }));
		expect(screen.queryByText('Kennedy Center')).toBeNull();
	});

	it('link targets', () => {
		const related = [makeItem({ title: 'Local one', link: '/local/1' }), makeItem({ title: 'Ext one', link: 'https://x.com/1' })];
		render(LeadStory, leadProps({ related, layout: bar }));
		expect(screen.getByRole('link', { name: 'Local one' })).not.toHaveAttribute('target');
		expect(screen.getByRole('link', { name: 'Ext one' })).toHaveAttribute('target', '_blank');
		expect(screen.getByRole('link', { name: 'Big headline' })).toHaveAttribute('target', '_blank');
	});
});

describe('TierStory', () => {
	it('with image', () => {
		const item = makeItem({ title: 'Tier title', description: 'Tier dek', media_content: [img] });
		const { container, unmount } = render(TierStory, { item, imageHeight: 130, showDek: true });
		expect(container.querySelector('img')!.style.height).toBe('130px');
		expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Tier title');
		expect(screen.getByText('Tier dek')).toBeInTheDocument();
		unmount();
		render(TierStory, { item, imageHeight: 130, showDek: false });
		expect(screen.queryByText('Tier dek')).toBeNull();
	});

	it('without image', () => {
		const { container } = render(TierStory, { item: makeItem(), imageHeight: 130, showDek: true });
		expect(container.querySelector('img')).toBeNull();
	});
});

describe('HeadlineList', () => {
	it('renders headings, optional author', () => {
		const items = [makeItem({ dc_creator: 'Jane Doe' }), makeItem(), makeItem()];
		const a = render(HeadlineList, { items });
		expect(screen.getAllByRole('heading')).toHaveLength(3);
		expect(screen.queryByText('Jane Doe')).toBeNull();
		a.unmount();
		render(HeadlineList, { items, showAuthor: true });
		expect(screen.getByText('Jane Doe')).toBeInTheDocument();
	});

	it('empty renders no list', () => {
		const { container } = render(HeadlineList, { items: [] });
		expect(container.querySelector('ul, ol')).toBeNull();
	});
});

describe('Rail', () => {
	const minutesAgo = (m: number) => new Date(Date.now() - m * 60000);
	it('renders opinion then latest', () => {
		const opinion = Array.from({ length: 7 }, (_, i) => makeItem({ title: `Op ${i}`, dc_creator: `Writer ${i}` }));
		const latest = [makeItem({ pubDate: minutesAgo(10) }), makeItem({ pubDate: minutesAgo(120) }), makeItem(), makeItem(), makeItem()];
		const { container } = render(Rail, { opinion, latest });
		const o = screen.getByText('Opinion');
		const l = screen.getByText('Latest');
		expect(o.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(container.querySelectorAll('h3')).toHaveLength(12);
		expect(screen.getByRole('link', { name: 'More opinion ›' })).toHaveAttribute('href', '/opinions');
		expect(screen.getByText('Writer 0')).toBeInTheDocument();
		const breaking = container.querySelectorAll('.breaking');
		expect(breaking).toHaveLength(1);
	});

	it('empty latest hides label', () => {
		render(Rail, { opinion: [makeItem()], latest: [] });
		expect(screen.queryByText('Latest')).toBeNull();
	});
});

describe('SectionBlock', () => {
	it('label link, hero image, list', () => {
		const items = [makeItem({ title: 'First', media_content: [img] }), makeItem({ title: 'Second' }), makeItem({ title: 'Third' })];
		const { container } = render(SectionBlock, { label: 'Culture', href: '/culture', items, imageHeight: 150 });
		const link = screen.getByRole('link', { name: 'Culture' });
		expect(link).toHaveAttribute('href', '/culture');
		expect(container.querySelector('img')!.style.height).toBe('190px');
		expect(container.querySelector('ul')!.querySelectorAll('li')).toHaveLength(2);
	});
});

describe('BreakingBanner', () => {
	it('starts with BREAKING: and links', () => {
		const item = makeItem({ title: 'Senate acts', link: 'https://x.com/s' });
		const { container } = render(BreakingBanner, { item });
		expect(container.textContent!.trim()).toMatch(/^BREAKING:/);
		expect(screen.getByRole('link', { name: 'Senate acts' })).toHaveAttribute('href', 'https://x.com/s');
	});
});

describe('InTheNews', () => {
	it('label, links, text-only items, tooltip', () => {
		const items = [
			{ title: 'Alpha', description: 'Alpha desc', link: '/wiki/Alpha', pubDate: '' },
			{ title: 'Beta', description: 'Beta desc', link: undefined, pubDate: '' }
		];
		render(InTheNews, { items });
		expect(screen.getByText('In the news')).toBeInTheDocument();
		expect(screen.getAllByRole('link')).toHaveLength(1);
		expect(screen.getByText('Beta')).toBeInTheDocument();
		expect(screen.getByText('Beta').closest('a')).toBeNull();
		expect(screen.getByText('Alpha desc')).toBeInTheDocument();
		expect(screen.getByText('Beta desc')).toBeInTheDocument();
	});
});
