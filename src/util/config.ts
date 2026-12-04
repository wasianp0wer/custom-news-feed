export type DayType = 'big' | 'normal' | 'slow';

export interface DayLayout {
	columns: number;
	leadSpan: 1 | 2 | 3;
	leadStyle: 'hero' | 'top';
	leadImageHeight: number;
	leadHeadlineSize: number;
	showDek: boolean;
	kicker: 'box' | 'off';
	relatedStyle: 'row' | 'bar';
	relatedSize: number;
	imageStories: number;
	imageHeight: number;
	imageDek: boolean;
	headlineStories: number;
	headlinesPerColumn: number;
	columnRules: boolean;
}

export interface LayoutConfig {
	days: Record<DayType, DayLayout>;
	rail: { opinionCount: number; latestCount: number };
	homeSections: { count: number; imageHeight: number };
	sectionFront: { imageStories: number; headlineStories: number };
	investigationRows: number;
}
