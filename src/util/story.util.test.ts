import { describe, expect, it } from 'vitest';
import { makeItem } from '../test/fixtures';
import { StoryUtil } from './story.util';

describe('StoryUtil.linkTarget', () => {
	it('returns undefined for internal links', () => {
		expect(StoryUtil.linkTarget('/local/123')).toBeUndefined();
	});
	it('returns _blank for external links', () => {
		expect(StoryUtil.linkTarget('https://x.com/a')).toBe('_blank');
	});
});

describe('StoryUtil.thumbnail', () => {
	it('returns undefined without media', () => {
		expect(StoryUtil.thumbnail(makeItem())).toBeUndefined();
	});
	it('returns the first media_content entry', () => {
		const media = { url: 'u', width: 1, media_credit: '' };
		expect(StoryUtil.thumbnail(makeItem({ media_content: [media, { ...media, url: 'v' }] }))).toBe(media);
	});
});
