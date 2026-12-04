import { RssSource, type RssItem } from '../util/rss-parser';
import { StoryUtil } from '../util/story.util';

let counter = 0;

export function makeItem(overrides: Partial<RssItem> = {}): RssItem {
	counter += 1;
	const title = overrides.title ?? `Story ${counter}`;
	return {
		// Mirrors rss-parser: _id is a hash of the title only, so equal titles collide.
		_id: StoryUtil.hashObject({ title }),
		title,
		description: `Description ${counter}`,
		link: `https://example.com/story-${counter}`,
		pubDate: new Date('2026-12-04T12:00:00Z'),
		guid: `guid-${counter}`,
		dc_creator: 'Staff',
		media_content: [],
		content: '',
		categories: ['US news'],
		source: RssSource.GUARDIAN,
		...overrides
	};
}
