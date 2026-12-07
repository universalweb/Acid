/*
 * anchorBox.js — the box a surface grows out of and shrinks back into.
 * read() is the element's box while it draws one. Once the element draws
 * none (hidden, or gone from the page), read() gives the last box that
 * element drew, so a surface opened from a row of a panel that has since
 * closed still shrinks back to where the row was. Another element with no
 * box gives its own empty box.
 * ui-dialog reads its anchor through one, and ui-drawer the element it grew
 * out of.
 * Author: Universal Web
 * Date: 2026-11-10
 */
export class AnchorBox {
	// The element whose box is kept, and that box. Both null until a box is drawn.
	element = null;
	box = null;
	/**
	 * The element's box, or the last one it drew when it draws none now.
	 * @param {Element} element - The element to read.
	 * @returns {DOMRect} A viewport box.
	 */
	read(element) {
		const box = element.getBoundingClientRect();
		if (box.width > 0 || box.height > 0) {
			this.element = element;
			this.box = box;
			return box;
		}
		return this.element === element ? this.box : box;
	}
	// Keep nothing, so the next read starts fresh.
	forget() {
		this.element = null;
		this.box = null;
	}
}
