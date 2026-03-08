<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		getViewport,
		pan,
		zoomTo,
		deselectAll
	} from '$lib/stores/canvas.svelte';

	interface Props {
		children?: Snippet;
	}

	let { children }: Props = $props();

	let isPanning = $state(false);
	let lastMouseX = $state(0);
	let lastMouseY = $state(0);

	function handleMouseDown(e: MouseEvent) {
		// Only pan on left click on the canvas itself (not on elements)
		if (e.button !== 0) return;
		if (e.target !== e.currentTarget && !(e.target as HTMLElement).hasAttribute('data-testid')) return;

		// Check if click is on the viewport or transform layer (empty canvas area)
		const target = e.target as HTMLElement;
		const isEmptyArea =
			target.dataset.testid === 'canvas-viewport' ||
			target.dataset.testid === 'canvas-transform-layer';
		if (!isEmptyArea) return;

		isPanning = true;
		lastMouseX = e.clientX;
		lastMouseY = e.clientY;
		deselectAll();

		e.preventDefault();
	}

	function handleMouseMove(e: MouseEvent) {
		if (!isPanning) return;

		const dx = e.clientX - lastMouseX;
		const dy = e.clientY - lastMouseY;
		lastMouseX = e.clientX;
		lastMouseY = e.clientY;

		pan(dx, dy);
	}

	function handleMouseUp() {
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
	style:cursor={isPanning ? 'grabbing' : 'default'}
>
	<div
		class="canvas-transform-layer"
		data-testid="canvas-transform-layer"
		style="transform: translate({viewport.x}px, {viewport.y}px) scale({viewport.zoom}); transform-origin: 0 0;"
	>
		{#if children}
			{@render children()}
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
