<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		getViewport,
		pan,
		zoomTo,
		deselectAll,
		getActiveTool,
		setActiveTool,
		addArrow
	} from '$lib/stores/canvas.svelte';
	import { screenToCanvas } from '$lib/utils/coordinates';

	interface Props {
		children?: Snippet;
	}

	let { children }: Props = $props();

	let isPanning = $state(false);
	let lastMouseX = $state(0);
	let lastMouseY = $state(0);

	// Arrow drawing state
	let isDrawingArrow = $state(false);
	let arrowStartX = $state(0);
	let arrowStartY = $state(0);
	let arrowPreviewEndX = $state(0);
	let arrowPreviewEndY = $state(0);

	const activeTool = $derived(getActiveTool());

	function handleMouseDown(e: MouseEvent) {
		// Only act on left click on the canvas itself (not on elements)
		if (e.button !== 0) return;
		if (e.target !== e.currentTarget && !(e.target as HTMLElement).hasAttribute('data-testid')) return;

		// Check if click is on the viewport or transform layer (empty canvas area)
		const target = e.target as HTMLElement;
		const isEmptyArea =
			target.dataset.testid === 'canvas-viewport' ||
			target.dataset.testid === 'canvas-transform-layer';
		if (!isEmptyArea) return;

		if (activeTool === 'arrow') {
			// Start drawing an arrow
			const canvasPos = screenToCanvas(e.clientX, e.clientY, getViewport());
			isDrawingArrow = true;
			arrowStartX = canvasPos.x;
			arrowStartY = canvasPos.y;
			arrowPreviewEndX = canvasPos.x;
			arrowPreviewEndY = canvasPos.y;
			e.preventDefault();
			return;
		}

		isPanning = true;
		lastMouseX = e.clientX;
		lastMouseY = e.clientY;
		deselectAll();

		e.preventDefault();
	}

	function handleMouseMove(e: MouseEvent) {
		if (isDrawingArrow) {
			const canvasPos = screenToCanvas(e.clientX, e.clientY, getViewport());
			arrowPreviewEndX = canvasPos.x;
			arrowPreviewEndY = canvasPos.y;
			return;
		}

		if (!isPanning) return;

		const dx = e.clientX - lastMouseX;
		const dy = e.clientY - lastMouseY;
		lastMouseX = e.clientX;
		lastMouseY = e.clientY;

		pan(dx, dy);
	}

	function handleMouseUp() {
		if (isDrawingArrow) {
			const dist = Math.sqrt(
				(arrowPreviewEndX - arrowStartX) ** 2 + (arrowPreviewEndY - arrowStartY) ** 2
			);
			if (dist >= 20) {
				addArrow(arrowStartX, arrowStartY, arrowPreviewEndX, arrowPreviewEndY);
			}
			isDrawingArrow = false;
			setActiveTool('select');
			return;
		}
		isPanning = false;
	}

	function handleWheel(e: WheelEvent) {
		e.preventDefault();

		const viewport = getViewport();
		const zoomFactor = 0.001;
		const delta = -e.deltaY * zoomFactor;
		const newZoom = viewport.zoom * (1 + delta);

		zoomTo(newZoom, e.clientX, e.clientY);
	}

	// Get the current viewport for the transform
	const viewport = $derived(getViewport());
</script>

<svelte:window onmousemove={handleMouseMove} onmouseup={handleMouseUp} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="canvas-viewport"
	data-testid="canvas-viewport"
	onmousedown={handleMouseDown}
	onwheel={handleWheel}
	style:cursor={isPanning ? 'grabbing' : activeTool === 'arrow' ? 'crosshair' : 'default'}
>
	<div
		class="canvas-transform-layer"
		data-testid="canvas-transform-layer"
		style="transform: translate({viewport.x}px, {viewport.y}px) scale({viewport.zoom}); transform-origin: 0 0;"
	>
		{#if children}
			{@render children()}
		{/if}

		{#if isDrawingArrow}
			<svg
				class="arrow-preview"
				style="position: absolute; top: 0; left: 0; width: 0; height: 0; overflow: visible; pointer-events: none; z-index: 10000;"
			>
				<defs>
					<marker
						id="preview-arrowhead"
						markerWidth="10"
						markerHeight="7"
						refX="10"
						refY="3.5"
						orient="auto"
						markerUnits="strokeWidth"
					>
						<polygon points="0 0, 10 3.5, 0 7" fill="#666" />
					</marker>
				</defs>
				<line
					x1={arrowStartX}
					y1={arrowStartY}
					x2={arrowPreviewEndX}
					y2={arrowPreviewEndY}
					stroke="#666"
					stroke-width="2"
					stroke-dasharray="6 3"
					marker-end="url(#preview-arrowhead)"
				/>
			</svg>
		{/if}
	</div>
</div>

<style>
	.canvas-viewport {
		position: absolute;
		top: 0;
		left: 0;
		width: 100vw;
		height: 100vh;
		overflow: hidden;
		background-color: #f0f0f0;
		/* Dot grid background */
		background-image: radial-gradient(circle, #ccc 1px, transparent 1px);
		background-size: 20px 20px;
	}

	.canvas-transform-layer {
		position: absolute;
		top: 0;
		left: 0;
		width: 0;
		height: 0;
	}
</style>
