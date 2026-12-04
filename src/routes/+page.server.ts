import { layoutConfig } from '../config/layout-config';
import type { RssItem } from '../util/rss-parser';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent }) => {
	const parentData = await parent();
	const { rail, homeSections, investigationRows } = layoutConfig;
	// Sections and the opinion rail are de-duplicated against stories shown higher up
	// (see planFrontPage), so keep `latestCount` spare items as headroom.
	const sectionLimit = homeSections.count + rail.latestCount;

	let breakingItem: RssItem | undefined = parentData.newsItems[0];
	if (breakingItem && (Date.now() - breakingItem.pubDate.getTime() > 1000 * 60 * 5 || breakingItem.title.toLowerCase().includes('live'))) {
		breakingItem = undefined;
	} else if (breakingItem) {
		parentData.newsItems.shift();
	}

	return {
		newsItems: parentData.newsItems ?? [],
		localItems: parentData.localItems.slice(0, sectionLimit),
		opinionItems: parentData.opinionItems.slice(0, rail.opinionCount + rail.latestCount),
		investigativeItems: parentData.investigativeItems.slice(0, investigationRows * 3),
		popCultureItems: parentData.popCultureItems.slice(0, sectionLimit),
		styleItems: parentData.styleItems.slice(0, sectionLimit),
		sportsItems: parentData.sportsItems
			.filter((item) => {
				const desc = item.description.toLowerCase();
				return !desc.includes('how to watch') && !desc.includes('where to watch');
			})
			.slice(0, sectionLimit),
		breakingNewsItem: breakingItem,
		itnItems: parentData.itnItems ?? []
	};
};
