<script lang="ts">
	import type { RectangleElement, EllipseElement, LineElement } from '$lib/types';

	interface Props {
		element: RectangleElement | EllipseElement | LineElement;
	}

	let { element }: Props = $props();
</script>

<div class="shape-element" data-testid="shape-element-{element.type}">
	<svg
		width="100%"
		height="100%"
		viewBox="0 0 {element.width} {element.height}"
		preserveAspectRatio="none"
		style="pointer-events: none;"
	>
		{#if element.type === 'rectangle'}
			<rect
				x={element.strokeWidth / 2}
				y={element.strokeWidth / 2}
				width={element.width - element.strokeWidth}
				height={element.height - element.strokeWidth}
				fill={element.fillColor}
				stroke={element.strokeColor}
				stroke-width={element.strokeWidth}
				rx={element.borderRadius}
				ry={element.borderRadius}
			/>
		{:else if element.type === 'ellipse'}
			<ellipse
				cx={element.width / 2}
				cy={element.height / 2}
				rx={(element.width - element.strokeWidth) / 2}
				ry={(element.height - element.strokeWidth) / 2}
				fill={element.fillColor}
				stroke={element.strokeColor}
				stroke-width={element.strokeWidth}
			/>
		{:else if element.type === 'line'}
			<line
				x1={0}
				y1={element.height / 2}
				x2={element.width}
				y2={element.height / 2}
				stroke={element.strokeColor}
				stroke-width={element.strokeWidth}
			/>
		{/if}
	</svg>
</div>

<style>
	.shape-element {
		width: 100%;
		height: 100%;
		cursor: move;
	}
</style>
