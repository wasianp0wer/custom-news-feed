import { RssSource, type RssItem } from '../util/rss-parser';

let counter = 0;

export function makeItem(overrides: Partial<RssItem> = {}): RssItem {
	counter += 1;
	return {
		_id: `id-${counter}`,
		title: `Story ${counter}`,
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
