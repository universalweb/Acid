/*
	layoutBox — where an element sits inside a positioned box, unrounded.
	offsetLeft, offsetTop and offsetWidth round to whole pixels, so a mark
	placed from them can land up to a pixel off a centre the eye compares it
	with: a thumb inside the ring of its lobe, a dot inside a radio circle.
	This keeps the fractions.
	The centre comes from the drawn boxes. A scale on an ancestor the two
	share (a surface opening from 0.96, a zoomed page) is divided out, so the
	result is in the frame's own CSS pixels. The size is the layout size from
	the computed style, so a press that scales the element about its centre
	moves neither its centre nor its size. A translate on the element itself
	does move it: an element that travels under its own transform (a
	magnified dock item, a lifted card) is read from its offsets instead.
	The frame is the box an absolutely placed mark is laid out in. The box
	counts from the frame's padding edge, and a frame that scrolls adds its
	scroll offset, as an absolutely placed child scrolls with the content.
	layoutInner is the frame's own inner box, unrounded: the room a mark's far
	edges count from. clientWidth rounds it, so a far edge counted from that
	lands up to half a pixel off on a frame of a fractional size.
	Author: Thomas Marchi
	Date: 2026-10-25
*/
function sideSum(styles, first, second) {
	return (parseFloat(styles[first]) || 0) + (parseFloat(styles[second]) || 0);
}
/*
 * The border box from computed style. A box with no computed length (display
 * inline or contents) falls back to its rounded offset size.
 */
function borderBox(element, styles) {
	let width = parseFloat(styles.width);
	let height = parseFloat(styles.height);
	if (!Number.isFinite(width) || !Number.isFinite(height)) {
		return {
			w: element.offsetWidth || 0,
			h: element.offsetHeight || 0,
		};
	}
	if (styles.boxSizing !== 'border-box') {
		width += sideSum(styles, 'paddingLeft', 'paddingRight') + sideSum(styles, 'borderLeftWidth', 'borderRightWidth');
		height += sideSum(styles, 'paddingTop', 'paddingBottom') + sideSum(styles, 'borderTopWidth', 'borderBottomWidth');
	}
	return {
		w: width,
		h: height,
	};
}
/**
 * An element's border-box size, unrounded and free of its own transform.
 * @param {Element} element - The element.
 * @returns {{w:number,h:number}} Width and height in CSS pixels.
 */
export function layoutSize(element) {
	return borderBox(element, getComputedStyle(element));
}
/*
 * The drawn size over the layout size on each axis: 1 with no transform on
 * the way to the viewport.
 */
function scaleOf(drawn, laid) {
	if (laid > 0 && drawn > 0) {
		return drawn / laid;
	}
	return 1;
}
/**
 * The element's border box in the frame's coordinates: x and y from the
 * frame's padding edge, plus the frame's scroll offset.
 * @param {Element} element - The element to read.
 * @param {Element} frame - The positioned box a mark is placed in.
 * @returns {{x:number,y:number,w:number,h:number}} The box in CSS pixels.
 */
export function layoutBox(element, frame) {
	const size = layoutSize(element);
	const frameStyles = getComputedStyle(frame);
	const frameSize = borderBox(frame, frameStyles);
	const frameRect = frame.getBoundingClientRect();
	const scaleX = scaleOf(frameRect.width, frameSize.w);
	const scaleY = scaleOf(frameRect.height, frameSize.h);
	const rect = element.getBoundingClientRect();
	const centreX = (((rect.left + rect.right) / 2) - frameRect.left) / scaleX;
	const centreY = (((rect.top + rect.bottom) / 2) - frameRect.top) / scaleY;
	return {
		x: centreX - (size.w / 2) - (parseFloat(frameStyles.borderLeftWidth) || 0) + (frame.scrollLeft || 0),
		y: centreY - (size.h / 2) - (parseFloat(frameStyles.borderTopWidth) || 0) + (frame.scrollTop || 0),
		w: size.w,
		h: size.h,
	};
}
/*
 * One axis of a frame's inner box. A scrollbar takes what the client size
 * leaves out beyond the borders. The two whole-pixel sizes round alike, so a
 * pixel or less there is rounding, not a bar.
 */
function innerSide(laid, borders, offsetSize, clientSize) {
	const bar = offsetSize - clientSize - Math.round(borders);
	if (bar > 1) {
		return laid - borders - bar;
	}
	return laid - borders;
}
/**
 * The frame's inner box, unrounded: its padding box less any scrollbar, the
 * box an absolutely placed child counts its far edges from. clientWidth and
 * clientHeight are the same box in whole pixels, and stand in for a frame
 * with no computed length.
 * @param {Element} frame - The positioned box.
 * @returns {{w:number,h:number}} The inner width and height in CSS pixels.
 */
export function layoutInner(frame) {
	const styles = getComputedStyle(frame);
	if (!Number.isFinite(parseFloat(styles.width)) || !Number.isFinite(parseFloat(styles.height))) {
		return {
			w: frame.clientWidth,
			h: frame.clientHeight,
		};
	}
	const size = borderBox(frame, styles);
	return {
		w: innerSide(size.w, sideSum(styles, 'borderLeftWidth', 'borderRightWidth'), frame.offsetWidth, frame.clientWidth),
		h: innerSide(size.h, sideSum(styles, 'borderTopWidth', 'borderBottomWidth'), frame.offsetHeight, frame.clientHeight),
	};
}
