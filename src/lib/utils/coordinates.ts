import type { CanvasViewport } from '$lib/types';

/**
 * Convert screen (pixel) coordinates to canvas (world) coordinates.
 * Screen coords come from mouse events; canvas coords are where elements live.
 */
export function screenToCanvas(
	screenX: number,
	screenY: number,
	viewport: CanvasViewport
): { x: number; y: number } {
	return {
		x: (screenX - viewport.x) / viewport.zoom,
		y: (screenY - viewport.y) / viewport.zoom
	};
}

/**
 * Convert canvas (world) coordinates to screen (pixel) coordinates.
 */
export function canvasToScreen(
	canvasX: number,
	canvasY: number,
	viewport: CanvasViewport
): { x: number; y: number } {
	return {
		x: canvasX * viewport.zoom + viewport.x,
		y: canvasY * viewport.zoom + viewport.y
	};
}
