export interface CanvasViewport {
	x: number;
	y: number;
	zoom: number;
}

export interface BaseCanvasElement {
	id: string;
	type: 'text' | 'image';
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

export type CanvasElement = TextElement | ImageElement;
