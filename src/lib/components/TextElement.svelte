<script lang="ts">
	import type { TextElement } from '$lib/types';
	import { updateElement } from '$lib/stores/canvas.svelte';

	interface Props {
		element: TextElement;
	}

	let { element }: Props = $props();

	let isEditing = $state(false);
	let editableDiv: HTMLDivElement | undefined = $state();

	function handleDoubleClick(e: MouseEvent) {
		e.stopPropagation();
		isEditing = true;
		// Focus the contenteditable after it becomes visible
		requestAnimationFrame(() => {
			if (editableDiv) {
				editableDiv.focus();
				// Select all text for easy replacement
				const range = document.createRange();
				range.selectNodeContents(editableDiv);
				const sel = window.getSelection();
				sel?.removeAllRanges();
				sel?.addRange(range);
			}
		});
	}

	function handleBlur() {
		if (isEditing && editableDiv) {
			const newContent = editableDiv.textContent || '';
			updateElement(element.id, { content: newContent });
			isEditing = false;
		}
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			isEditing = false;
			editableDiv?.blur();
		}
		// Stop propagation so Delete/Backspace don't delete the element while editing
		e.stopPropagation();
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="text-element"
	data-testid="text-element-{element.id}"
	ondblclick={handleDoubleClick}
	style="
		font-size: {element.fontSize}px;
		font-family: {element.fontFamily};
		color: {element.color};
	"
>
	{#if isEditing}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="text-editable"
			contenteditable="true"
			bind:this={editableDiv}
			onblur={handleBlur}
			onkeydown={handleKeyDown}
		>
			{element.content}
		</div>
	{:else}
		<div class="text-display">
			{element.content}
		</div>
	{/if}
</div>

<style>
	.text-element {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: flex-start;
		padding: 8px;
		overflow: hidden;
		cursor: move;
	}

	.text-display {
		width: 100%;
		word-wrap: break-word;
		white-space: pre-wrap;
		pointer-events: none;
	}

	.text-editable {
		width: 100%;
		min-height: 1em;
		outline: none;
		word-wrap: break-word;
		white-space: pre-wrap;
		cursor: text;
		background: rgba(255, 255, 255, 0.9);
		border-radius: 2px;
	}
</style>
