<script lang="ts">
	import type { ArrowElement, ArrowheadStyle } from '$lib/types';
	import { updateElement } from '$lib/stores/canvas.svelte';

	interface Props {
		element: ArrowElement;
	}

	let { element }: Props = $props();

	function handleStyleChange(style: ArrowheadStyle) {
		updateElement(element.id, { arrowheadStyle: style });
	}

	function handleColorChange(e: Event) {
		const value = (e.target as HTMLInputElement).value;
		updateElement(element.id, { color: value });
	}

	function handleLineWidthChange(e: Event) {
		const value = Number((e.target as HTMLInputElement).value);
		updateElement(element.id, { lineWidth: value });
	}
</script>

<div class="arrow-properties-panel" data-testid="arrow-properties-panel">
	<div class="panel-title">Arrow Properties</div>

	<div class="property-group">
		<span class="property-label">Arrowhead Style</span>
		<div class="style-buttons">
			<button
				class:active={element.arrowheadStyle === 'single'}
				onclick={() => handleStyleChange('single')}
				title="Single-sided arrow"
				data-testid="arrow-style-single"
			>
				&#8594;
			</button>
			<button
				class:active={element.arrowheadStyle === 'double'}
				onclick={() => handleStyleChange('double')}
				title="Double-sided arrow"
				data-testid="arrow-style-double"
			>
				&#8596;
			</button>
			<button
				class:active={element.arrowheadStyle === 'none'}
				onclick={() => handleStyleChange('none')}
				title="No arrowhead (line only)"
				data-testid="arrow-style-none"
			>
				&mdash;
			</button>
		</div>
	</div>

	<div class="property-group">
		<label class="property-label" for="arrow-color">Color</label>
		<input
			id="arrow-color"
			type="color"
			value={element.color}
			oninput={handleColorChange}
			data-testid="arrow-color-picker"
		/>
	</div>

	<div class="property-group">
		<label class="property-label" for="arrow-line-width">Line Width: {element.lineWidth}px</label>
		<input
			id="arrow-line-width"
			type="range"
			min="1"
			max="10"
			value={element.lineWidth}
			oninput={handleLineWidthChange}
			data-testid="arrow-line-width"
		/>
	</div>
</div>

<style>
	.arrow-properties-panel {
		position: fixed;
		top: 60px;
		right: 12px;
		width: 200px;
		padding: 12px;
		background: white;
		border-radius: 8px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
		z-index: 1000;
		user-select: none;
	}

	.panel-title {
		font-size: 13px;
		font-weight: 600;
		color: #333;
		margin-bottom: 10px;
		padding-bottom: 6px;
		border-bottom: 1px solid #eee;
	}

	.property-group {
		margin-bottom: 10px;
	}

	.property-label {
		display: block;
		font-size: 12px;
		color: #666;
		margin-bottom: 4px;
	}

	.style-buttons {
		display: flex;
		gap: 4px;
	}

	.style-buttons button {
		flex: 1;
		padding: 4px 8px;
		border: 1px solid #ddd;
		border-radius: 4px;
		background: #fafafa;
		cursor: pointer;
		font-size: 14px;
		transition: background 0.15s;
	}

	.style-buttons button:hover {
		background: #e8e8e8;
	}

	.style-buttons button.active {
		background: #4a90d9;
		color: white;
		border-color: #3a7bc8;
	}

	input[type='color'] {
		width: 100%;
		height: 30px;
		border: 1px solid #ddd;
		border-radius: 4px;
		cursor: pointer;
		padding: 2px;
	}

	input[type='range'] {
		width: 100%;
		cursor: pointer;
	}
</style>
