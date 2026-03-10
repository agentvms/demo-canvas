<script lang="ts">
	import Canvas from '$lib/components/Canvas.svelte';
	import CanvasElement from '$lib/components/CanvasElement.svelte';
	import TextElementComponent from '$lib/components/TextElement.svelte';
	import ImageElementComponent from '$lib/components/ImageElement.svelte';
	import ArrowElementComponent from '$lib/components/ArrowElement.svelte';
	import ArrowPropertiesPanel from '$lib/components/ArrowPropertiesPanel.svelte';
	import Toolbar from '$lib/components/Toolbar.svelte';
	import {
		getElements,
		getSelectedId,
		deleteSelected,
		deselectAll
	} from '$lib/stores/canvas.svelte';
	import type { TextElement, ImageElement, ArrowElement } from '$lib/types';

	const elements = $derived(getElements());
	const selectedId = $derived(getSelectedId());
	const selectedElement = $derived(elements.find((el) => el.id === selectedId));

	function handleKeyDown(e: KeyboardEvent) {
		// Don't handle keyboard shortcuts when editing text
		const target = e.target as HTMLElement;
		if (target.isContentEditable) return;

		if (e.key === 'Delete' || e.key === 'Backspace') {
			const selectedId = getSelectedId();
			if (selectedId) {
				e.preventDefault();
				deleteSelected();
			}
		} else if (e.key === 'Escape') {
			deselectAll();
		}
	}
</script>

<svelte:head>
	<title>Infinite Canvas</title>
</svelte:head>

<svelte:window onkeydown={handleKeyDown} />

<Toolbar />

<Canvas>
	{#each elements as element (element.id)}
		<CanvasElement {element}>
			{#if element.type === 'text'}
				<TextElementComponent element={element as TextElement} />
			{:else if element.type === 'image'}
				<ImageElementComponent element={element as ImageElement} />
			{:else if element.type === 'arrow'}
				<ArrowElementComponent element={element as ArrowElement} />
			{/if}
		</CanvasElement>
	{/each}
</Canvas>

{#if selectedElement?.type === 'arrow'}
	<ArrowPropertiesPanel element={selectedElement as ArrowElement} />
{/if}
