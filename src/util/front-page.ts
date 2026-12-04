import { BasicCategories } from '../common/basic-cats';
import { layoutConfig } from '../config/layout-config';
import type { DayLayout, DayType, LayoutConfig } from './config';
import type { RssItem, RssPage } from './rss-parser';
import { StoryUtil } from './story.util';

export interface FrontPageInput {
	newsItems: RssItem[];
	investigativeItems: RssItem[];
	opinionItems: RssItem[];
	localItems: RssItem[];
	styleItems: RssItem[];
	sportsItems: RssItem[];
	popCultureItems: RssItem[];
}

export interface HomeSection {
	key: 'local' | 'style' | 'sports' | 'culture';
	label: string;
	href: string;
	items: RssItem[];
}

export interface FrontPagePlan {
	dayType: DayType;
	layout: DayLayout;
	lead: RssItem | undefined;
	related: RssItem[];
	showKicker: boolean;
	kicker: string;
	imageStories: RssItem[];
	headlineStories: RssItem[];
	opinion: RssItem[];
	latest: RssItem[];
	sections: HomeSection[];
}

export interface SectionFrontPlan {
	lead: RssItem | undefined;
	imageStories: RssItem[];
	headlineStories: RssItem[];
}

const DAY_BY_SIZE: Record<number, DayType> = { 3: 'big', 2: 'normal', 1: 'slow' };

export function chunk<T>(items: T[], size: number): T[][] {
	if (size <= 0) return items.length > 0 ? [items] : [];
	const out: T[][] = [];
	for (let i = 0; i < items.length; i += size) {
		out.push(items.slice(i, i + size));
	}
	return out;
}

export function planFrontPage(input: FrontPageInput, config: LayoutConfig = layoutConfig): FrontPagePlan {
	const lead: RssItem | undefined = input.newsItems[0];
	const topCategory = lead?.categories[0] ?? '';

	const related = input.newsItems
		.slice(0, 20)
		.filter((item) => item.categories.includes(topCategory))
		.slice(1, 4);

	let size = related.length === 3 ? 3 : related.length === 0 ? 1 : 2;
	if (BasicCategories.includes(topCategory)) {
		size = Math.max(size, 2);
	}
	const dayType = DAY_BY_SIZE[size];
	const layout = config.days[dayType];
	const showKicker = layout.kicker === 'box' && !!lead && !BasicCategories.includes(topCategory);

	// sortMultipleSources shift()s its inputs, so always hand it copies.
	const mainList = StoryUtil.sortMultipleSources(
		12,
		{ items: input.newsItems.slice(1).filter((item) => !item.categories.includes(topCategory)) } as RssPage,
		{ items: input.investigativeItems.slice(0, config.investigationRows * 3) } as RssPage
	).items.slice(0, layout.imageStories + layout.headlineStories);
	const imageStories = mainList.slice(0, layout.imageStories);
	const headlineStories = mainList.slice(layout.imageStories);

	const opinion = input.opinionItems.slice(0, config.rail.opinionCount);

	const shown = new Set<string>();
	for (const item of [lead, ...related, ...mainList, ...opinion]) {
		if (item) shown.add(item.link);
	}

	const defs: [HomeSection['key'], string, string, RssItem[]][] = [
		['local', 'Local', '/local', input.localItems],
		['style', 'Style', '/style', input.styleItems],
		['sports', 'Sports', '/sports', input.sportsItems],
		['culture', 'Culture', '/entertainment', input.popCultureItems]
	];
	const sections: HomeSection[] = defs.map(([key, label, href, source]) => {
		const items: RssItem[] = [];
		for (const item of source) {
			if (items.length >= config.homeSections.count) break;
			if (shown.has(item.link)) continue;
			shown.add(item.link);
			items.push(item);
		}
		return { key, label, href, items };
	});

	const seen = new Set<string>();
	const latest = [
		...input.newsItems,
		...input.investigativeItems,
		...input.opinionItems,
		...input.localItems,
		...input.styleItems,
		...input.sportsItems,
		...input.popCultureItems
	]
		.filter((item) => {
			if (shown.has(item.link) || seen.has(item.link)) return false;
			seen.add(item.link);
			return true;
		})
		.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime())
		.slice(0, config.rail.latestCount);

	return {
		dayType,
		layout,
		lead,
		related,
		showKicker,
		kicker: showKicker ? topCategory : '',
		imageStories,
		headlineStories,
		opinion,
		latest,
		sections
	};
}

export function planSectionFront(items: RssItem[], config: LayoutConfig = layoutConfig): SectionFrontPlan {
	const { imageStories, headlineStories } = config.sectionFront;
	return {
		lead: items[0],
		imageStories: items.slice(1, 1 + imageStories),
		headlineStories: items.slice(1 + imageStories, 1 + imageStories + headlineStories)
	};
}
