import type { CanvasElement, TextElement, ImageElement, ArrowElement, CanvasViewport } from '$lib/types';

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 5.0;

let nextZIndex = 1;

function generateId(): string {
	return crypto.randomUUID();
}

// Reactive state using Svelte 5 runes
let elements = $state<CanvasElement[]>([]);
let viewport = $state<CanvasViewport>({ x: 0, y: 0, zoom: 1 });
let selectedId = $state<string | null>(null);
let activeTool = $state<'select' | 'arrow'>('select');

export function getElements(): CanvasElement[] {
	return elements;
}

export function getViewport(): CanvasViewport {
	return viewport;
}

export function getSelectedId(): string | null {
	return selectedId;
}

export function addText(x: number, y: number): TextElement {
	const element: TextElement = {
		id: generateId(),
		type: 'text',
		x,
		y,
		width: 200,
		height: 100,
		zIndex: nextZIndex++,
		content: 'Double-click to edit',
		fontSize: 16,
		fontFamily: 'sans-serif',
		color: '#000000'
	};
	elements.push(element);
	selectedId = element.id;
	return element;
}

export function addImage(x: number, y: number, src: string, alt: string = 'Image'): ImageElement {
	const element: ImageElement = {
		id: generateId(),
		type: 'image',
		x,
		y,
		width: 300,
		height: 200,
		zIndex: nextZIndex++,
		src,
		alt,
		objectFit: 'contain'
	};
	elements.push(element);
	selectedId = element.id;
	return element;
}

export function updateElement(id: string, updates: Partial<CanvasElement>): void {
	const index = elements.findIndex((el) => el.id === id);
	if (index !== -1) {
		elements[index] = { ...elements[index], ...updates } as CanvasElement;
	}
}

export function deleteElement(id: string): void {
	const index = elements.findIndex((el) => el.id === id);
	if (index !== -1) {
		elements.splice(index, 1);
		if (selectedId === id) {
			selectedId = null;
		}
	}
}

export function selectElement(id: string | null): void {
	selectedId = id;
	if (id) {
		bringToFront(id);
	}
}

export function deselectAll(): void {
	selectedId = null;
}

export function bringToFront(id: string): void {
	const element = elements.find((el) => el.id === id);
	if (element) {
		element.zIndex = nextZIndex++;
	}
}

export function pan(dx: number, dy: number): void {
	viewport.x += dx;
	viewport.y += dy;
}

export function zoomTo(newZoom: number, cursorScreenX: number, cursorScreenY: number): void {
	const clampedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, newZoom));

	// Zoom toward cursor: keep the point under the cursor fixed
	const oldZoom = viewport.zoom;
	const scale = clampedZoom / oldZoom;

	viewport.x = cursorScreenX - (cursorScreenX - viewport.x) * scale;
	viewport.y = cursorScreenY - (cursorScreenY - viewport.y) * scale;
	viewport.zoom = clampedZoom;
}

export function resetView(): void {
	viewport.x = 0;
	viewport.y = 0;
	viewport.zoom = 1;
}

export function deleteSelected(): void {
	if (selectedId) {
		deleteElement(selectedId);
	}
}

export function getActiveTool(): 'select' | 'arrow' {
	return activeTool;
}

export function setActiveTool(tool: 'select' | 'arrow'): void {
	activeTool = tool;
}

export function addArrow(startX: number, startY: number, endX: number, endY: number): ArrowElement {
	const PADDING = 20;
	const minX = Math.min(startX, endX);
	const minY = Math.min(startY, endY);
	const maxX = Math.max(startX, endX);
	const maxY = Math.max(startY, endY);

	const x = minX - PADDING;
	const y = minY - PADDING;
	const width = maxX - minX + PADDING * 2;
	const height = maxY - minY + PADDING * 2;

	const element: ArrowElement = {
		id: generateId(),
		type: 'arrow',
		x,
		y,
		width,
		height,
		zIndex: nextZIndex++,
		startX: startX - x,
		startY: startY - y,
		endX: endX - x,
		endY: endY - y,
		color: '#000000',
		lineWidth: 2,
		arrowheadStyle: 'single'
	};
	elements.push(element);
	selectedId = element.id;
	return element;
}
