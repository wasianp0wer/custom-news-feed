import type { LayoutConfig } from '../util/config';

export const layoutConfig: LayoutConfig = {
	days: {
		big: {
			columns: 3,
			leadSpan: 3,
			leadStyle: 'hero',
			leadHeadlineSize: 44,
			leadImageMaxHeight: 600,
			showDek: true,
			kicker: 'box',
			relatedStyle: 'row',
			relatedSize: 15,
			imageStories: 3,
			imageDek: true,
			headlineStories: 6,
			headlinesPerColumn: 2,
			columnRules: true
		},
		normal: {
			columns: 2,
			leadSpan: 2,
			leadStyle: 'top',
			leadHeadlineSize: 34,
			leadImageMaxHeight: 420,
			showDek: true,
			kicker: 'box',
			relatedStyle: 'bar',
			relatedSize: 17,
			imageStories: 2,
			imageDek: true,
			headlineStories: 6,
			headlinesPerColumn: 3,
			columnRules: true
		},
		slow: {
			columns: 3,
			leadSpan: 1,
			leadStyle: 'top',
			leadHeadlineSize: 26,
			leadImageMaxHeight: null,
			showDek: true,
			kicker: 'off',
			relatedStyle: 'bar',
			relatedSize: 15,
			imageStories: 5,
			imageDek: true,
			headlineStories: 6,
			headlinesPerColumn: 2,
			columnRules: true
		}
	},
	rail: { opinionCount: 7, latestCount: 5 },
	homeSections: { count: 7 },
	sectionFront: { imageStories: 4, headlineStories: 16 },
	images: { tierMaxHeight: 310, sectionMaxHeight: 400, sectionLeadMaxHeight: null, focus: '30%' },
	investigationRows: 1
};
