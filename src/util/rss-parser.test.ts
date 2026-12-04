import { describe, expect, it } from 'vitest';
import { RssParser } from './rss-parser';
import { StoryUtil } from './story.util';

function feed(channelTitle: string, description: string): string {
	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${channelTitle}</title><link>https://example.com</link><description>d</description>
<item>
<title>New apartment building making progress</title>
<link>https://example.com/story</link>
<pubDate>Fri, 04 Dec 2026 14:00:00 +0000</pubDate>
<dc:creator>Jane Reporter</dc:creator>
<category>News</category>
<description><![CDATA[${description}]]></description>
</item>
</channel></rss>`;
}

const IMG =
	'<img width="600" height="400" src="https://www.arlnow.com/wp-content/uploads/2026/12/photo-600x400.jpg" class="webfeedsFeaturedVisual wp-post-image" alt="" style="display: block; margin-bottom: 5px; clear:both;max-width: 100%;" decoding="async" />';
const BODY = '<p>The building is nearly finished.</p> The post <a href="https://example.com/story">New apartment</a> first appeared on ARLnow.';

describe('RssParser ARLnow/FFXnow images', () => {
	for (const source of ['ARLnow', 'FFXnow']) {
		it(`moves the leading summary <img> into media_content for ${source}`, async () => {
			const page = await new RssParser().parse(feed(source, IMG + BODY));
			const item = page.items[0];
			expect(StoryUtil.thumbnail(item)).toEqual({
				url: 'https://www.arlnow.com/wp-content/uploads/2026/12/photo-600x400.jpg',
				width: 600,
				media_credit: ''
			});
			expect(item.description).not.toContain('<img');
			expect(item.description).toContain('<p>The building is nearly finished.</p>');
		});
	}

	it('leaves items without a summary image untouched', async () => {
		const page = await new RssParser().parse(feed('ARLnow', BODY));
		const item = page.items[0];
		expect(StoryUtil.thumbnail(item)).toBeFalsy();
		expect(item.description).toContain('<p>The building is nearly finished.</p>');
	});
});
