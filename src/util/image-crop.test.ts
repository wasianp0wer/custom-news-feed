import { describe, expect, it } from 'vitest';
import { layoutConfig } from '../config/layout-config';
import { imageCropVars, maxHeightCss } from './image-crop';

describe('image crop settings', () => {
	it('config holds the tuned values', () => {
		expect(layoutConfig.days.big.leadImageMaxHeight).toBe(600);
		expect(layoutConfig.days.normal.leadImageMaxHeight).toBe(420);
		expect(layoutConfig.days.slow.leadImageMaxHeight).toBeNull();
		expect(layoutConfig.images).toEqual({ tierMaxHeight: 310, sectionMaxHeight: 400, sectionLeadMaxHeight: null, focus: '30%' });
	});

	it('maxHeightCss turns null into none', () => {
		expect(maxHeightCss(600)).toBe('600px');
		expect(maxHeightCss(null)).toBe('none');
	});

	it('imageCropVars builds the global CSS variables', () => {
		expect(imageCropVars(layoutConfig.images)).toBe('--img-max-tier: 310px; --img-max-section: 400px; --img-focus: 30%');
	});
});
