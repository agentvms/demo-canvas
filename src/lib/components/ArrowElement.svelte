<script lang="ts">
	import type { ArrowElement } from '$lib/types';
	import { getSelectedId, updateElement, getViewport } from '$lib/stores/canvas.svelte';

	interface Props {
		element: ArrowElement;
	}

	let { element }: Props = $props();

	const isSelected = $derived(getSelectedId() === element.id);
	const viewport = $derived(getViewport());

	// Unique marker IDs to avoid conflicts between multiple arrows
	const markerId = $derived(`arrowhead-${element.id}`);
	const markerStartId = $derived(`arrowhead-start-${element.id}`);

	// Endpoint drag state
	let draggingEndpoint = $state<'start' | 'end' | null>(null);
	let dragStartScreenX = $state(0);
	let dragStartScreenY = $state(0);
	let originalStartX = $state(0);
	let originalStartY = $state(0);
	let originalEndX = $state(0);
	let originalEndY = $state(0);

	const HANDLE_RADIUS = 5;
	const MIN_ARROW_LENGTH = 20;

	function handleEndpointMouseDown(e: MouseEvent, endpoint: 'start' | 'end') {
		e.stopPropagation();
		e.preventDefault();
		draggingEndpoint = endpoint;
		dragStartScreenX = e.clientX;
		dragStartScreenY = e.clientY;
		originalStartX = element.startX;
		originalStartY = element.startY;
		originalEndX = element.endX;
		originalEndY = element.endY;
	}

	function handleMouseMove(e: MouseEvent) {
		if (!draggingEndpoint) return;

		const dx = (e.clientX - dragStartScreenX) / viewport.zoom;
		const dy = (e.clientY - dragStartScreenY) / viewport.zoom;

		let newStartX = originalStartX;
		let newStartY = originalStartY;
		let newEndX = originalEndX;
		let newEndY = originalEndY;

		if (draggingEndpoint === 'start') {
			newStartX = originalStartX + dx;
			newStartY = originalStartY + dy;
		} else {
			newEndX = originalEndX + dx;
			newEndY = originalEndY + dy;
		}

		// Convert local coords back to canvas (absolute) coords
		const absStartX = element.x + newStartX;
		const absStartY = element.y + newStartY;
		const absEndX = element.x + newEndX;
		const absEndY = element.y + newEndY;

		// Enforce minimum arrow length
		const dist = Math.sqrt((absEndX - absStartX) ** 2 + (absEndY - absStartY) ** 2);
		if (dist < MIN_ARROW_LENGTH) return;

		// Recalculate bounding box
		const PADDING = 20;
		const minX = Math.min(absStartX, absEndX);
		const minY = Math.min(absStartY, absEndY);
		const maxX = Math.max(absStartX, absEndX);
		const maxY = Math.max(absStartY, absEndY);

		const newX = minX - PADDING;
		const newY = minY - PADDING;
		const newWidth = maxX - minX + PADDING * 2;
		const newHeight = maxY - minY + PADDING * 2;

		updateElement(element.id, {
			x: newX,
			y: newY,
			width: newWidth,
			height: newHeight,
			startX: absStartX - newX,
			startY: absStartY - newY,
			endX: absEndX - newX,
			endY: absEndY - newY
		});
	}

	function handleMouseUp() {
		if (draggingEndpoint) {
			draggingEndpoint = null;
		}
	}
</script>

<svelte:window onmousemove={handleMouseMove} onmouseup={handleMouseUp} />

<svg
	width="100%"
	height="100%"
	viewBox="0 0 {element.width} {element.height}"
	xmlns="http://www.w3.org/2000/svg"
	style="position: absolute; top: 0; left: 0; pointer-events: none;"
>
	<defs>
		<marker
			id={markerId}
			markerWidth="10"
			markerHeight="7"
			refX="10"
			refY="3.5"
			orient="auto"
			markerUnits="strokeWidth"
		>
			<polygon points="0 0, 10 3.5, 0 7" fill={element.color} />
		</marker>
		<marker
			id={markerStartId}
			markerWidth="10"
			markerHeight="7"
			refX="0"
			refY="3.5"
			orient="auto"
			markerUnits="strokeWidth"
		>
			<polygon points="10 0, 0 3.5, 10 7" fill={element.color} />
		</marker>
	</defs>

	<line
		x1={element.startX}
		y1={element.startY}
		x2={element.endX}
		y2={element.endY}
		stroke={element.color}
		stroke-width={element.lineWidth}
		marker-end={element.arrowheadStyle !== 'none' ? `url(#${markerId})` : undefined}
		marker-start={element.arrowheadStyle === 'double' ? `url(#${markerStartId})` : undefined}
		style="pointer-events: stroke;"
	/>

	{#if isSelected}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<circle
			cx={element.startX}
			cy={element.startY}
			r={HANDLE_RADIUS}
			fill="white"
			stroke="#4a90d9"
			stroke-width="2"
			style="pointer-events: all; cursor: move;"
			onmousedown={(e) => handleEndpointMouseDown(e, 'start')}
		/>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<circle
			cx={element.endX}
			cy={element.endY}
			r={HANDLE_RADIUS}
			fill="white"
			stroke="#4a90d9"
			stroke-width="2"
			style="pointer-events: all; cursor: move;"
			onmousedown={(e) => handleEndpointMouseDown(e, 'end')}
		/>
	{/if}
</svg>
