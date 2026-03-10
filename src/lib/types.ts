export interface CanvasViewport {
	x: number;
	y: number;
	zoom: number;
}

export type ArrowheadStyle = 'single' | 'double' | 'none';

export interface BaseCanvasElement {
	id: string;
	type: 'text' | 'image' | 'arrow';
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

export interface ArrowElement extends BaseCanvasElement {
	type: 'arrow';
	startX: number;
	startY: number;
	endX: number;
	endY: number;
	color: string;
	lineWidth: number;
	arrowheadStyle: ArrowheadStyle;
}

export type CanvasElement = TextElement | ImageElement | ArrowElement;
