import { render, screen, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';

vi.mock('$app/stores', async () => {
	const { writable } = await import('svelte/store');
	return { page: writable({ url: new URL('http://x/local') }) };
});

import Masthead from './Masthead.svelte';

describe('Masthead', () => {
	it('shows wordmark linking home', () => {
		render(Masthead);
		expect(screen.getByRole('link', { name: '2602 News' })).toHaveAttribute('href', '/');
	});

	it('shows date line and tagline', () => {
		render(Masthead);
		const today = new Date().toLocaleDateString('en-US', {
			weekday: 'long',
			month: 'long',
			day: 'numeric',
			year: 'numeric',
			timeZone: 'America/New_York'
		});
		expect(screen.getByText(today, { exact: false })).toBeInTheDocument();
		expect(screen.getByText('News for the 703, 571, and 202', { exact: false })).toBeInTheDocument();
	});

	it('nav has all sections in order', () => {
		render(Masthead);
		const links = Array.from(screen.getByRole('navigation').querySelectorAll('a'));
		expect(links.map((a) => [a.textContent?.trim(), a.getAttribute('href')])).toEqual([
			['Home', '/'],
			['Investigations', '/investigations'],
			['Local', '/local'],
			['Opinions', '/opinions'],
			['Style', '/style'],
			['Culture', '/entertainment'],
			['Sports', '/sports'],
			['Comics and Games', '/justforfun']
		]);
	});

	it('marks the current section', () => {
		render(Masthead);
		expect(screen.getByRole('link', { name: 'Local' })).toHaveAttribute('aria-current', 'page');
		expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
	});

	it('menu toggle opens nav on mobile', async () => {
		render(Masthead);
		const nav = screen.getByRole('navigation');
		expect(nav).not.toHaveClass('is-open');
		await fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
		expect(nav).toHaveClass('is-open');
	});
});

describe('Masthead date timezone', () => {
	it('uses America/New_York, not server UTC', () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2026-12-05T02:00:00Z'));
		try {
			render(Masthead);
			expect(screen.getByText('Friday, December 4, 2026', { exact: false })).toBeInTheDocument();
		} finally {
			vi.useRealTimers();
		}
	});
});
