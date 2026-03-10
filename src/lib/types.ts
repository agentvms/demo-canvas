export interface CanvasViewport {
	x: number;
	y: number;
	zoom: number;
}

export interface BaseCanvasElement {
	id: string;
	type: 'text' | 'image' | 'rectangle' | 'ellipse' | 'line';
	x: number;
	y: number;
	width: number;
	height: number;
	zIndex: number;
}

export interface TextElement extends BaseCanvasElement {
	type: 'text';
	content: string;
	fontSize: number;
	fontFamily: string;
	color: string;
}

export interface ImageElement extends BaseCanvasElement {
	type: 'image';
	src: string;
	alt: string;
	objectFit: 'cover' | 'contain' | 'fill';
}

export interface RectangleElement extends BaseCanvasElement {
	type: 'rectangle';
	fillColor: string;
	strokeColor: string;
	strokeWidth: number;
	borderRadius: number;
}

export interface EllipseElement extends BaseCanvasElement {
	type: 'ellipse';
	fillColor: string;
	strokeColor: string;
	strokeWidth: number;
}

export interface LineElement extends BaseCanvasElement {
	type: 'line';
	strokeColor: string;
	strokeWidth: number;
}

export type CanvasElement = TextElement | ImageElement | RectangleElement | EllipseElement | LineElement;
