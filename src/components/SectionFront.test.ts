import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import { makeItem } from '../test/fixtures';
import SectionFront from './SectionFront.svelte';

function items(n: number, over = {}) {
	return Array.from({ length: n }, () => makeItem(over));
}

describe('SectionFront', () => {
	it('renders section title as label', () => {
		render(SectionFront, { title: 'Local', items: items(3) });
		expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Local');
	});

	it('lead + 4 image stories + headline lists', () => {
		const { container } = render(SectionFront, { title: 'Local', items: items(30) });
		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
		expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
		expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(16);
		const cols = container.querySelectorAll('.listcol');
		expect(cols).toHaveLength(4);
		cols.forEach((c) => expect(c.querySelectorAll('h4')).toHaveLength(4));
	});

	it('few items: lead + 1 image story, no lists', () => {
		const { container } = render(SectionFront, { title: 'Local', items: items(2) });
		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
		expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1);
		expect(screen.queryAllByRole('heading', { level: 4 })).toHaveLength(0);
		expect(container.querySelector('.listcol')).toBeNull();
	});

	it('showAuthor shows author above image-story and list headlines', () => {
		render(SectionFront, { title: 'Opinions', items: items(30, { dc_creator: 'Jane Writer' }), showAuthor: true });
		expect(screen.getAllByText('Jane Writer').length).toBeGreaterThanOrEqual(20);
	});

	it('aside snippet renders beside the front', () => {
		const aside = createRawSnippet(() => ({ render: () => '<p>How to watch</p>' }));
		const { container } = render(SectionFront, { title: 'Sports', items: items(5), aside });
		expect(container.querySelector('.aside')).toContainElement(screen.getByText('How to watch'));
	});
});
