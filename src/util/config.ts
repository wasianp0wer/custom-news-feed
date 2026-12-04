export type DayType = 'big' | 'normal' | 'slow';

export interface DayLayout {
	columns: number;
	leadSpan: 1 | 2 | 3;
	leadStyle: 'hero' | 'top';
	leadHeadlineSize: number;
	/** Max lead image height in px (taller images are cropped); null = uncropped. */
	leadImageMaxHeight: number | null;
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

/** Max image heights in px (taller images are cropped); null = uncropped. */
export interface ImageCropConfig {
	tierMaxHeight: number | null;
	sectionMaxHeight: number | null;
	sectionLeadMaxHeight: number | null;
	/** CSS object-position vertical focus for cropped images. */
	focus: string;
}

export interface LayoutConfig {
	days: Record<DayType, DayLayout>;
	rail: { opinionCount: number; latestCount: number };
	homeSections: { count: number };
	sectionFront: { imageStories: number; headlineStories: number };
	images: ImageCropConfig;
	investigationRows: number;
}
