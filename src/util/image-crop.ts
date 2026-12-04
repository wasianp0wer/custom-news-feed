import type { ImageCropConfig } from './config';

/** CSS max-height value for a configured limit; null means uncropped. */
export function maxHeightCss(px: number | null): string {
	return px === null ? 'none' : `${px}px`;
}

/** Site-wide image crop CSS variables, applied on the app root. */
export function imageCropVars(images: ImageCropConfig): string {
	return `--img-max-tier: ${maxHeightCss(images.tierMaxHeight)}; --img-max-section: ${maxHeightCss(images.sectionMaxHeight)}; --img-focus: ${images.focus}`;
}
