/**
 * Internal dependencies
 */
import { getRotatedBBox } from './camera';
import { getMaxZoom, getMinZoom } from './containment';
import { ABSOLUTE_MIN_ZOOM } from './constants';
import { MIN_CROP_SIZE, MIN_CROP_SOURCE_SIZE } from './stencil-math';
import type { CropperState, NormalizedRect, Size } from './types';

function getSnapSize( state: CropperState ): Size | null {
	if ( ! state.image ) {
		return null;
	}
	const snapRotation = Math.round( state.rotation / 90 ) * 90;
	return getRotatedBBox(
		state.image.naturalWidth,
		state.image.naturalHeight,
		snapRotation
	);
}

function getEffectiveMinSourceSize( sourceSize: number ): number {
	return Math.max( 1, Math.min( MIN_CROP_SOURCE_SIZE, sourceSize ) );
}

/**
 * Compute the minimum crop rect dimensions required to keep the selected
 * source image region above the source-pixel floor at the current zoom.
 *
 * @param state The current cropper state.
 * @return Minimum crop rectangle dimensions in normalized coordinates.
 */
export function getMinCropSizeForSource(
	state: CropperState
): Size | undefined {
	const snapSize = getSnapSize( state );
	if ( ! snapSize || snapSize.width === 0 || snapSize.height === 0 ) {
		return undefined;
	}
	return {
		width: Math.min(
			1,
			Math.max(
				MIN_CROP_SIZE,
				( getEffectiveMinSourceSize( snapSize.width ) /
					snapSize.width ) *
					state.zoom
			)
		),
		height: Math.min(
			1,
			Math.max(
				MIN_CROP_SIZE,
				( getEffectiveMinSourceSize( snapSize.height ) /
					snapSize.height ) *
					state.zoom
			)
		),
	};
}

/**
 * Expand a crop rect so it cannot select less than the source-pixel floor at
 * the current zoom. The crop grows around its center and is clamped to the
 * normalized visual bounds.
 *
 * @param state    The current cropper state.
 * @param cropRect Optional crop rect override. Defaults to state.cropRect.
 * @return A crop rect that satisfies the source-pixel minimum.
 */
export function restrictCropRectToSourceMinimum(
	state: CropperState,
	cropRect: NormalizedRect = state.cropRect
): NormalizedRect {
	const minCropSize = getMinCropSizeForSource( {
		...state,
		cropRect,
	} );
	if ( ! minCropSize ) {
		return cropRect;
	}
	const width = Math.min( 1, Math.max( cropRect.width, minCropSize.width ) );
	const height = Math.min(
		1,
		Math.max( cropRect.height, minCropSize.height )
	);
	const centerX = cropRect.x + cropRect.width / 2;
	const centerY = cropRect.y + cropRect.height / 2;
	const x = Math.max( 0, Math.min( centerX - width / 2, 1 - width ) );
	const y = Math.max( 0, Math.min( centerY - height / 2, 1 - height ) );
	if (
		x === cropRect.x &&
		y === cropRect.y &&
		width === cropRect.width &&
		height === cropRect.height
	) {
		return cropRect;
	}
	return { x, y, width, height };
}

/**
 * Compute the maximum zoom that keeps the crop's selected source image region
 * above the source-pixel floor.
 *
 * @param state    The current cropper state.
 * @param cropRect Optional crop rect override. Defaults to state.cropRect.
 * @return Maximum zoom for the crop, or Infinity before image load.
 */
export function getMaxZoomForSourceCrop(
	state: CropperState,
	cropRect: NormalizedRect = state.cropRect
): number {
	const snapSize = getSnapSize( state );
	if ( ! snapSize || snapSize.width === 0 || snapSize.height === 0 ) {
		return Infinity;
	}
	const maxFromWidth =
		( cropRect.width * snapSize.width ) /
		getEffectiveMinSourceSize( snapSize.width );
	const maxFromHeight =
		( cropRect.height * snapSize.height ) /
		getEffectiveMinSourceSize( snapSize.height );
	return Math.max( 0, Math.min( maxFromWidth, maxFromHeight ) );
}

/**
 * Resolve the effective zoom bounds shared by reducers, controls, and
 * interactions.
 *
 * @param state    The current cropper state.
 * @param override Optional caller cap (defaults to `MAX_ZOOM`).
 * @return Minimum and maximum zoom values for the current state.
 */
export function getZoomBounds(
	state: CropperState,
	override?: number
): { minZoom: number; maxZoom: number } {
	const minZoom = getMinZoom( state );
	const maxZoom = Math.max(
		ABSOLUTE_MIN_ZOOM,
		minZoom,
		Math.min(
			getMaxZoom( state, override ),
			getMaxZoomForSourceCrop( state )
		)
	);
	return { minZoom, maxZoom };
}
