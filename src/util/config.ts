export type DayType = 'big' | 'normal' | 'slow';

export interface DayLayout {
	columns: number;
	leadSpan: 1 | 2 | 3;
	leadStyle: 'hero' | 'top';
	leadHeadlineSize: number;
	showDek: boolean;
	kicker: 'box' | 'off';
	relatedStyle: 'row' | 'bar';
	relatedSize: number;
	imageStories: number;
	imageDek: boolean;
	headlineStories: number;
	headlinesPerColumn: number;
	columnRules: boolean;
}

export interface LayoutConfig {
	days: Record<DayType, DayLayout>;
	rail: { opinionCount: number; latestCount: number };
	homeSections: { count: number };
	sectionFront: { imageStories: number; headlineStories: number };
	investigationRows: number;
}
