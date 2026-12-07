/*
 * inline.js — what a picture loads. An SVG image loads nothing of its own,
 * so every image, sprite glyph, CSS url(), canvas or video frame
 * a copy names becomes data the picture carries. A source that does not load
 * is left out and named in the picture's skipped list; the picture is still
 * taken.
 * Author: Universal Web
 * Date: 2026-11-24
 */
import { loadResponse } from '../net/load.js';
const SVG_MIME = 'image/svg+xml';
const BYTE_CHUNK = 32768;
// Each sprite file is fetched and parsed once for the life of the page.
const spriteDocuments = new Map();
/**
 * A blob as a data URL. The bytes are read in chunks, so a large picture
 * never overflows the call stack.
 * @param {Blob} blob - The bytes.
 * @returns {Promise<string>} The data URL.
 */
export async function blobToDataUrl(blob) {
	const bytes = new Uint8Array(await blob.arrayBuffer());
	const byteCount = bytes.length;
	const parts = [];
	for (let start = 0; start < byteCount; start += BYTE_CHUNK) {
		parts.push(String.fromCharCode(...bytes.subarray(start, start + BYTE_CHUNK)));
	}
	const mediaType = blob.type || 'application/octet-stream';
	return `data:${mediaType};base64,${btoa(parts.join(''))}`;
}
/**
 * The data a url names, or null when it does not load.
 * @param {string} url - An absolute url, or a data URL.
 * @returns {Promise<string|null>} The data URL.
 */
export async function loadDataUrl(url) {
	if (url.startsWith('data:')) {
		return url;
	}
	const response = await loadResponse(url);
	if (!response) {
		return null;
	}
	return blobToDataUrl(await response.blob());
}
/**
 * A canvas's pixels now, or null for a canvas the page may not read back.
 * @param {HTMLCanvasElement} canvas - The canvas.
 * @returns {string|null} The data URL.
 */
function canvasDataUrl(canvas) {
	try {
		return canvas.toDataURL();
	} catch {
		// A canvas a cross-origin source drew on refuses toDataURL; it is left out.
		return null;
	}
}
/**
 * The frame a video shows now, or null for a video the page may not read back.
 * @param {HTMLVideoElement} video - The video.
 * @returns {Promise<string|null>} The data URL.
 */
async function videoDataUrl(video) {
	const frameWidth = video.videoWidth;
	const frameHeight = video.videoHeight;
	if (frameWidth === 0 || frameHeight === 0) {
		return null;
	}
	const frame = new OffscreenCanvas(frameWidth, frameHeight);
	frame.getContext('2d').drawImage(video, 0, 0, frameWidth, frameHeight);
	let blob = null;
	try {
		blob = await frame.convertToBlob();
	} catch {
		// A cross-origin video taints the frame; it is left out.
		return null;
	}
	return blobToDataUrl(blob);
}
/**
 * What a canvas or a video shows now, as data.
 * @param {HTMLCanvasElement|HTMLVideoElement} element - The canvas or video.
 * @returns {Promise<string|null>} The data URL, or null when it may not be read.
 */
export async function frameDataUrl(element) {
	if (element.localName === 'canvas') {
		return canvasDataUrl(element);
	}
	return videoDataUrl(element);
}
async function parseSprite(fileUrl) {
	const response = await loadResponse(fileUrl);
	if (!response) {
		return null;
	}
	return new DOMParser().parseFromString(await response.text(), SVG_MIME);
}
function spriteDocument(fileUrl) {
	let pending = spriteDocuments.get(fileUrl);
	if (!pending) {
		pending = parseSprite(fileUrl);
		spriteDocuments.set(fileUrl, pending);
	}
	return pending;
}
/**
 * The element a <use> draws: in its own tree for '#id', else in the sprite
 * file its href names.
 * @param {SVGUseElement} useElement - The live <use>.
 * @returns {Promise<Element|null>} The symbol or element, or null.
 */
export async function useTarget(useElement) {
	const href = useElement.getAttribute('href') || useElement.getAttribute('xlink:href') || '';
	const hashIndex = href.indexOf('#');
	if (hashIndex < 0) {
		return null;
	}
	const targetId = href.slice(hashIndex + 1);
	const filePart = href.slice(0, hashIndex);
	if (filePart === '') {
		return useElement.getRootNode().getElementById?.(targetId) ?? null;
	}
	const sprite = await spriteDocument(new URL(filePart, useElement.baseURI).href);
	return sprite?.getElementById(targetId) ?? null;
}
