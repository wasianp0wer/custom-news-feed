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
		const authors = screen.getAllByText('Jane Writer');
		expect(authors).toHaveLength(21);
		const heads = screen.getAllByRole('heading').filter((h) => [1, 3, 4].includes(Number(h.tagName[1])));
		expect(heads).toHaveLength(21);
		heads.forEach((h, i) => {
			const a = authors.find((el) => h.parentElement!.contains(el))!;
			expect(a.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		});
	});

	it('lead takes leadSpan columns; image stories are in a 2-column block', () => {
		const { container } = render(SectionFront, { title: 'Local', items: items(10) });
		const grid = container.querySelector('.grid') as HTMLElement;
		expect(grid.style.getPropertyValue('--lead-span')).toBe('1');
		expect(grid.style.getPropertyValue('--cols')).toBe('3');
		const images = container.querySelector('.images')!;
		expect(images.querySelectorAll('h3')).toHaveLength(4);
		expect(container.querySelector('.lead')!.contains(images)).toBe(false);
		expect((container.querySelector('.lead') as HTMLElement).style.getPropertyValue('--img-max-lead')).toBe('none');
	});

	it('aside snippet renders beside the front', () => {
		const aside = createRawSnippet(() => ({ render: () => '<p>How to watch</p>' }));
		const { container } = render(SectionFront, { title: 'Sports', items: items(5), aside });
		expect(container.querySelector('.aside')).toContainElement(screen.getByText('How to watch'));
	});
});
