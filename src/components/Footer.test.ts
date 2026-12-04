import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Footer from './Footer.svelte';

describe('Footer', () => {
	it('explains that the site is an aggregator that owns none of the linked material', () => {
		render(Footer);
		const footer = screen.getByRole('contentinfo');
		expect(footer).toHaveTextContent('2602 News is a news aggregator');
		expect(footer).toHaveTextContent('We don’t own any of the stories, photos, or other material linked here');
	});

	it('says the site makes no profit', () => {
		render(Footer);
		expect(screen.getByRole('contentinfo')).toHaveTextContent('We make no money from this site');
	});

	it('encourages readers to support the publications they read', () => {
		render(Footer);
		expect(screen.getByRole('contentinfo')).toHaveTextContent('please consider subscribing to or donating to the publications');
	});
});
