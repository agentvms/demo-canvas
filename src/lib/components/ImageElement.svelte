<script lang="ts">
	import type { ImageElement } from '$lib/types';

	interface Props {
		element: ImageElement;
	}

	let { element }: Props = $props();
</script>

<div class="image-element" data-testid="image-element-{element.id}">
	<img
		src={element.src}
		alt={element.alt}
		style="object-fit: {element.objectFit};"
		draggable="false"
	/>
</div>

<style>
	.image-element {
		width: 100%;
		height: 100%;
		overflow: hidden;
		cursor: move;
	}

	.image-element img {
		width: 100%;
		height: 100%;
		display: block;
		pointer-events: none;
	}
</style>
