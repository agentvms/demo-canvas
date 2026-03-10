import type { CanvasElement, TextElement, ImageElement, RectangleElement, EllipseElement, LineElement, CanvasViewport } from '$lib/types';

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

export function addRectangle(x: number, y: number): RectangleElement {
	const element: RectangleElement = {
		id: generateId(),
		type: 'rectangle',
		x,
		y,
		width: 150,
		height: 100,
		zIndex: nextZIndex++,
		fillColor: '#4a90d9',
		strokeColor: '#2a6cb0',
		strokeWidth: 2,
		borderRadius: 0
	};
	elements.push(element);
	selectedId = element.id;
	return element;
}

export function addEllipse(x: number, y: number): EllipseElement {
	const element: EllipseElement = {
		id: generateId(),
		type: 'ellipse',
		x,
		y,
		width: 150,
		height: 150,
		zIndex: nextZIndex++,
		fillColor: '#50c878',
		strokeColor: '#36a85c',
		strokeWidth: 2
	};
	elements.push(element);
	selectedId = element.id;
	return element;
}

export function addLine(x: number, y: number): LineElement {
	const element: LineElement = {
		id: generateId(),
		type: 'line',
		x,
		y,
		width: 200,
		height: 2,
		zIndex: nextZIndex++,
		strokeColor: '#333333',
		strokeWidth: 2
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
