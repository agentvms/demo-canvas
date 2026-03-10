<script lang="ts">
	import {
		getViewport,
		getSelectedId,
		addText,
		addImage,
		addRectangle,
		addEllipse,
		addLine,
		deleteSelected,
		zoomTo,
		resetView
	} from '$lib/stores/canvas.svelte';
	import { screenToCanvas } from '$lib/utils/coordinates';

	let fileInput: HTMLInputElement | undefined = $state();

	const viewport = $derived(getViewport());
	const selectedId = $derived(getSelectedId());
	const zoomPercent = $derived(Math.round(viewport.zoom * 100));

	function handleAddText() {
		// Add text at center of current viewport
		const centerX = window.innerWidth / 2;
		const centerY = window.innerHeight / 2;
		const canvasPos = screenToCanvas(centerX, centerY, viewport);
		addText(canvasPos.x - 100, canvasPos.y - 50);
	}

	function handleAddImage() {
		fileInput?.click();
	}

	function handleFileChange(e: Event) {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		const url = URL.createObjectURL(file);
		const centerX = window.innerWidth / 2;
		const centerY = window.innerHeight / 2;
		const canvasPos = screenToCanvas(centerX, centerY, viewport);
		addImage(canvasPos.x - 150, canvasPos.y - 100, url, file.name);

		// Reset the input so the same file can be selected again
		input.value = '';
	}

	function handleAddRectangle() {
		const centerX = window.innerWidth / 2;
		const centerY = window.innerHeight / 2;
		const canvasPos = screenToCanvas(centerX, centerY, viewport);
		addRectangle(canvasPos.x - 75, canvasPos.y - 50);
	}

	function handleAddEllipse() {
		const centerX = window.innerWidth / 2;
		const centerY = window.innerHeight / 2;
		const canvasPos = screenToCanvas(centerX, centerY, viewport);
		addEllipse(canvasPos.x - 75, canvasPos.y - 75);
	}

	function handleAddLine() {
		const centerX = window.innerWidth / 2;
		const centerY = window.innerHeight / 2;
		const canvasPos = screenToCanvas(centerX, centerY, viewport);
		addLine(canvasPos.x - 100, canvasPos.y - 1);
	}

	function handleZoomIn() {
		const centerX = window.innerWidth / 2;
		const centerY = window.innerHeight / 2;
		zoomTo(viewport.zoom * 1.2, centerX, centerY);
	}

	function handleZoomOut() {
		const centerX = window.innerWidth / 2;
		const centerY = window.innerHeight / 2;
		zoomTo(viewport.zoom / 1.2, centerX, centerY);
	}

	function handleResetZoom() {
		resetView();
	}

	function handleDelete() {
		deleteSelected();
	}
</script>

<div class="toolbar" data-testid="toolbar">
	<button
		data-testid="toolbar-add-text"
		onclick={handleAddText}
		title="Add Text"
	>
		T
	</button>

	<button
		data-testid="toolbar-add-image"
		onclick={handleAddImage}
		title="Add Image"
	>
		&#128247;
	</button>

	<input
		bind:this={fileInput}
		type="file"
		accept="image/*"
		onchange={handleFileChange}
		class="hidden-file-input"
	/>

	<div class="separator"></div>

	<button
		data-testid="toolbar-add-rectangle"
		onclick={handleAddRectangle}
		title="Add Rectangle"
	>
		&#9645;
	</button>

	<button
		data-testid="toolbar-add-ellipse"
		onclick={handleAddEllipse}
		title="Add Ellipse"
	>
		&#9711;
	</button>

	<button
		data-testid="toolbar-add-line"
		onclick={handleAddLine}
		title="Add Line"
	>
		&#9473;
	</button>

	<div class="separator"></div>

	<button
		data-testid="toolbar-zoom-out"
		onclick={handleZoomOut}
		title="Zoom Out"
	>
		-
	</button>

	<span class="zoom-level" data-testid="toolbar-zoom-level">
		{zoomPercent}%
	</span>

	<button
		data-testid="toolbar-zoom-in"
		onclick={handleZoomIn}
		title="Zoom In"
	>
		+
	</button>

	<button
		data-testid="toolbar-zoom-reset"
		onclick={handleResetZoom}
		title="Reset Zoom"
	>
		Reset
	</button>

	<div class="separator"></div>

	<button
		data-testid="toolbar-delete"
		onclick={handleDelete}
		disabled={!selectedId}
		title="Delete Selected"
	>
		&#128465;
	</button>
</div>

<style>
	.toolbar {
		position: fixed;
		top: 12px;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 6px 12px;
		background: white;
		border-radius: 8px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
		z-index: 1000;
		user-select: none;
	}

	button {
		display: flex;
		align-items: center;
		justify-content: center;
		min-width: 32px;
		height: 32px;
		padding: 0 8px;
		border: 1px solid #ddd;
		border-radius: 4px;
		background: #fafafa;
		cursor: pointer;
		font-size: 14px;
		transition: background 0.15s;
	}

	button:hover:not(:disabled) {
		background: #e8e8e8;
	}

	button:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.zoom-level {
		min-width: 48px;
		text-align: center;
		font-size: 13px;
		color: #555;
		font-variant-numeric: tabular-nums;
	}

	.separator {
		width: 1px;
		height: 20px;
		background: #ddd;
		margin: 0 4px;
	}

	.hidden-file-input {
		display: none;
	}
</style>
