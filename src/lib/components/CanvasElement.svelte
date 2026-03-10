<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { CanvasElement } from '$lib/types';
	import {
		getViewport,
		getSelectedId,
		selectElement,
		updateElement,
		bringToFront
	} from '$lib/stores/canvas.svelte';

	interface Props {
		element: CanvasElement;
		children?: Snippet;
	}

	let { element, children }: Props = $props();

	let isDragging = $state(false);
	let isResizing = $state(false);
	let resizeDirection = $state('');
	let dragStartX = $state(0);
	let dragStartY = $state(0);
	let elementStartX = $state(0);
	let elementStartY = $state(0);
	let elementStartW = $state(0);
	let elementStartH = $state(0);

	const MIN_SIZE = 50;

	const selectedId = $derived(getSelectedId());
	const isSelected = $derived(selectedId === element.id);
	const viewport = $derived(getViewport());

	interface ResizeHandle {
		dir: string;
		cursor: string;
		top?: number | string;
		bottom?: number | string;
		left?: number | string;
		right?: number | string;
	}

	const resizeHandles: ResizeHandle[] = [
		{ dir: 'nw', cursor: 'nw-resize', top: -4, left: -4 },
		{ dir: 'n', cursor: 'n-resize', top: -4, left: 'calc(50% - 4px)' },
		{ dir: 'ne', cursor: 'ne-resize', top: -4, right: -4 },
		{ dir: 'e', cursor: 'e-resize', top: 'calc(50% - 4px)', right: -4 },
		{ dir: 'se', cursor: 'se-resize', bottom: -4, right: -4 },
		{ dir: 's', cursor: 's-resize', bottom: -4, left: 'calc(50% - 4px)' },
		{ dir: 'sw', cursor: 'sw-resize', bottom: -4, left: -4 },
		{ dir: 'w', cursor: 'w-resize', top: 'calc(50% - 4px)', left: -4 }
	];

	function handleMouseDown(e: MouseEvent) {
		if (e.button !== 0) return;
		e.stopPropagation();

		selectElement(element.id);

		isDragging = true;
		dragStartX = e.clientX;
		dragStartY = e.clientY;
		elementStartX = element.x;
		elementStartY = element.y;
	}

	function handleResizeStart(e: MouseEvent, dir: string) {
		if (e.button !== 0) return;
		e.stopPropagation();
		e.preventDefault();

		isResizing = true;
		resizeDirection = dir;
		dragStartX = e.clientX;
		dragStartY = e.clientY;
		elementStartX = element.x;
		elementStartY = element.y;
		elementStartW = element.width;
		elementStartH = element.height;
	}

	function handleMouseMove(e: MouseEvent) {
		if (isDragging) {
			const dx = (e.clientX - dragStartX) / viewport.zoom;
			const dy = (e.clientY - dragStartY) / viewport.zoom;
			updateElement(element.id, {
				x: elementStartX + dx,
				y: elementStartY + dy
			});
		} else if (isResizing) {
			const dx = (e.clientX - dragStartX) / viewport.zoom;
			const dy = (e.clientY - dragStartY) / viewport.zoom;

			let newX = elementStartX;
			let newY = elementStartY;
			let newW = elementStartW;
			let newH = elementStartH;

			// Handle horizontal resize
			if (resizeDirection.includes('e')) {
				newW = Math.max(MIN_SIZE, elementStartW + dx);
			}
			if (resizeDirection.includes('w')) {
				const proposedW = elementStartW - dx;
				if (proposedW >= MIN_SIZE) {
					newW = proposedW;
					newX = elementStartX + dx;
				} else {
					newW = MIN_SIZE;
					newX = elementStartX + elementStartW - MIN_SIZE;
				}
			}

			// Handle vertical resize
			if (resizeDirection.includes('s')) {
				newH = Math.max(MIN_SIZE, elementStartH + dy);
			}
			if (resizeDirection.includes('n')) {
				const proposedH = elementStartH - dy;
				if (proposedH >= MIN_SIZE) {
					newH = proposedH;
					newY = elementStartY + dy;
				} else {
					newH = MIN_SIZE;
					newY = elementStartY + elementStartH - MIN_SIZE;
				}
			}

			updateElement(element.id, { x: newX, y: newY, width: newW, height: newH });
		}
	}

	function handleMouseUp() {
		if (isDragging) {
			isDragging = false;
		}
		if (isResizing) {
			isResizing = false;
			resizeDirection = '';
		}
	}
</script>

<svelte:window onmousemove={handleMouseMove} onmouseup={handleMouseUp} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="canvas-element"
	class:selected={isSelected}
	class:dragging={isDragging}
	data-testid="canvas-element-{element.id}"
	style="
		left: {element.x}px;
		top: {element.y}px;
		width: {element.width}px;
		height: {element.height}px;
		z-index: {element.zIndex};
	"
	onmousedown={handleMouseDown}
>
	{#if children}
		{@render children()}
	{/if}

	{#if isSelected && element.type !== 'arrow'}
		{#each resizeHandles as handle}
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				class="resize-handle"
				data-testid="resize-handle-{handle.dir}"
				style="
					cursor: {handle.cursor};
					{handle.top !== undefined ? `top: ${typeof handle.top === 'number' ? handle.top + 'px' : handle.top};` : ''}
					{handle.bottom !== undefined ? `bottom: ${typeof handle.bottom === 'number' ? handle.bottom + 'px' : handle.bottom};` : ''}
					{handle.left !== undefined ? `left: ${typeof handle.left === 'number' ? handle.left + 'px' : handle.left};` : ''}
					{handle.right !== undefined ? `right: ${typeof handle.right === 'number' ? handle.right + 'px' : handle.right};` : ''}
				"
				onmousedown={(e) => handleResizeStart(e, handle.dir)}
			></div>
		{/each}
	{/if}
</div>

<style>
	.canvas-element {
		position: absolute;
		user-select: none;
	}

	.canvas-element.selected {
		outline: 2px solid #4a90d9;
		outline-offset: 1px;
	}

	.canvas-element.dragging {
		opacity: 0.9;
	}

	.resize-handle {
		position: absolute;
		width: 8px;
		height: 8px;
		background: #4a90d9;
		border: 1px solid white;
		border-radius: 2px;
		z-index: 10;
	}
</style>
