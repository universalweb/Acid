/*
	menu/geometry.js — pointer boxes and the submenu aim triangle.
	Pure functions. Callers pass the numbers. Nothing here reads a menu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
// True when (x,y) sits inside `rect` grown by `pad` on every edge. The pad
// bridges the trigger↔panel offset gap so a pointer crossing it isn't read as
// "left the menu". Exported for nav-section / other leave-watch consumers.
export function withinPaddedRect(rect, pointerX, pointerY, pad) {
	return pointerX >= rect.left - pad &&
		pointerX <= rect.right + pad &&
		pointerY >= rect.top - pad &&
		pointerY <= rect.bottom + pad;
}
function pointInTriangle(pointerX, pointerY, ax, ay, bx, by, cx, cy) {
	const v0x = cx - ax;
	const v0y = cy - ay;
	const v1x = bx - ax;
	const v1y = by - ay;
	const v2x = pointerX - ax;
	const v2y = pointerY - ay;
	const dot00 = (v0x * v0x) + (v0y * v0y);
	const dot01 = (v0x * v1x) + (v0y * v1y);
	const dot02 = (v0x * v2x) + (v0y * v2y);
	const dot11 = (v1x * v1x) + (v1y * v1y);
	const dot12 = (v1x * v2x) + (v1y * v2y);
	const denom = (dot00 * dot11) - (dot01 * dot01);
	if (denom === 0) {
		return false;
	}
	const u = ((dot11 * dot02) - (dot01 * dot12)) / denom;
	const v = ((dot00 * dot12) - (dot01 * dot02)) / denom;
	return u >= 0 && v >= 0 && (u + v) <= 1;
}
/**
 * True when the pointer is moving from a row toward that row's submenu.
 * The triangle's apex is the previous pointer. Its base is the submenu
 * edge that faces the row. A point already inside the submenu counts.
 * @param {number} pointerX - Current pointer x.
 * @param {number} pointerY - Current pointer y.
 * @param {number} fromX - Previous pointer x.
 * @param {number} fromY - Previous pointer y.
 * @param {{left: number, top: number, right: number, bottom: number}} submenuRect - Open submenu box.
 * @returns {boolean} True when the move should not switch rows.
 */
export function aimsAtSubmenu(pointerX, pointerY, fromX, fromY, submenuRect) {
	if (!submenuRect) {
		return false;
	}
	if (pointerX >= submenuRect.left && pointerX <= submenuRect.right && pointerY >= submenuRect.top && pointerY <= submenuRect.bottom) {
		return true;
	}
	const edgeX = fromX <= submenuRect.left ? submenuRect.left : submenuRect.right;
	return pointInTriangle(pointerX, pointerY, fromX, fromY, edgeX, submenuRect.top, edgeX, submenuRect.bottom);
}
/**
 * How far the first row sits below the panel's top edge.
 * @param {HTMLElement} surface - The open panel.
 * @returns {number} Pixels to shift the panel toward the parent row.
 */
export function submenuCrossOffset(surface) {
	const row = surface.querySelector('ui-menu-item');
	if (row) {
		const delta = row.getBoundingClientRect().top - surface.getBoundingClientRect().top;
		if (delta > 0) {
			return delta;
		}
	}
	const style = getComputedStyle(surface);
	const pad = parseFloat(style.paddingTop);
	const border = parseFloat(style.borderTopWidth);
	const padValue = Number.isFinite(pad) ? pad : 0;
	const borderValue = Number.isFinite(border) ? border : 0;
	return padValue + borderValue;
}
