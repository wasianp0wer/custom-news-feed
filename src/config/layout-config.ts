import type { LayoutConfig } from '../util/config';

export const layoutConfig: LayoutConfig = {
	days: {
		big: {
			columns: 3,
			leadSpan: 3,
			leadStyle: 'hero',
			leadImageHeight: 420,
			leadHeadlineSize: 44,
			showDek: true,
			kicker: 'box',
			relatedStyle: 'row',
			relatedSize: 15,
			imageStories: 3,
			imageHeight: 130,
			imageDek: true,
			headlineStories: 6,
			headlinesPerColumn: 2,
			columnRules: true
		},
		normal: {
			columns: 2,
			leadSpan: 2,
			leadStyle: 'top',
			leadImageHeight: 300,
			leadHeadlineSize: 34,
			showDek: true,
			kicker: 'box',
			relatedStyle: 'bar',
			relatedSize: 17,
			imageStories: 2,
			imageHeight: 130,
			imageDek: true,
			headlineStories: 6,
			headlinesPerColumn: 3,
			columnRules: true
		},
		slow: {
			columns: 3,
			leadSpan: 1,
			leadStyle: 'top',
			leadImageHeight: 200,
			leadHeadlineSize: 26,
			showDek: true,
			kicker: 'off',
			relatedStyle: 'bar',
			relatedSize: 15,
			imageStories: 5,
			imageHeight: 130,
			imageDek: true,
			headlineStories: 6,
			headlinesPerColumn: 2,
			columnRules: true
		}
	},
	rail: { opinionCount: 7, latestCount: 5 },
	homeSections: { count: 7, imageHeight: 150 },
	sectionFront: { imageStories: 4, headlineStories: 16 },
	investigationRows: 1,

	// Deprecated: still read by the old homepage until Task 6 removes it.
	newStoryRows: 3,
	localStoryRows: 2,
	opinionCount: 5,
	expandedOpinionCount: 11,
	latestCount: 5,
	expandedLatestCount: 12,
	styleRows: 1,
	cultureRows: 2,
	sportsRows: 2
};
