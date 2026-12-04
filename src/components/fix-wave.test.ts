import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { layoutConfig } from '../config/layout-config';
import { makeItem } from '../test/fixtures';
import HeadlineList from './HeadlineList.svelte';
import LeadStory from './LeadStory.svelte';
import Rail from './Rail.svelte';
import TierStory from './TierStory.svelte';

const img = { url: 'https://example.com/a.jpg', medium: 'image', type: 'image/jpeg' } as any;

describe('TierStory noimg class', () => {
	it('is present only without a thumbnail', () => {
		const a = render(TierStory, { item: makeItem(), imageHeight: 100, showDek: false });
		expect(a.container.querySelector('article')).toHaveClass('noimg');
		a.unmount();
		const b = render(TierStory, { item: makeItem({ media_content: [img] }), imageHeight: 100, showDek: false });
		expect(b.container.querySelector('article')).not.toHaveClass('noimg');
	});
});

describe('deks hold feed HTML', () => {
	const desc = '<p>First para</p><p>Second</p>';
	it('TierStory dek is not a <p> and keeps inner paragraphs', () => {
		const { container } = render(TierStory, { item: makeItem({ description: desc }), imageHeight: 100, showDek: true });
		const dek = container.querySelector('.dek')!;
		expect(dek.tagName).not.toBe('P');
		expect(dek.querySelectorAll('p')).toHaveLength(2);
	});
	it('LeadStory dek is not a <p> and keeps inner paragraphs', () => {
		const { container } = render(LeadStory, { item: makeItem({ description: desc }), related: [], layout: { ...layoutConfig.days.big, showDek: true }, showKicker: false, kicker: '' });
		const dek = container.querySelector('.dek')!;
		expect(dek.tagName).not.toBe('P');
		expect(dek.querySelectorAll('p')).toHaveLength(2);
	});
});

describe('no empty author span', () => {
	it('Rail opinion', () => {
		const { container } = render(Rail, { opinion: [makeItem({ dc_creator: '' })], latest: [] });
		expect(container.querySelector('.author')).toBeNull();
	});
	it('HeadlineList', () => {
		const { container } = render(HeadlineList, { items: [makeItem({ dc_creator: '' })], showAuthor: true });
		expect(container.querySelector('.author')).toBeNull();
	});
	it('LeadStory and TierStory', () => {
		const a = render(LeadStory, { item: makeItem({ dc_creator: '' }), related: [], layout: layoutConfig.days.big, showKicker: false, kicker: '', showAuthor: true });
		expect(a.container.querySelector('.author')).toBeNull();
		a.unmount();
		const b = render(TierStory, { item: makeItem({ dc_creator: '' }), imageHeight: 1, showDek: false, showAuthor: true });
		expect(b.container.querySelector('.author')).toBeNull();
	});
	it('still renders when author present', () => {
		const { container } = render(Rail, { opinion: [makeItem({ dc_creator: 'Jo' })], latest: [] });
		expect(container.querySelector('.author')).toHaveTextContent('Jo');
	});
});
