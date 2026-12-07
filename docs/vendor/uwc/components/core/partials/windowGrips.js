/*
	DESCRIPTION: The eight grips a window is resized from, four edges and
	four corners, for any host of the window frame
	(core/gestures/windowFrame.js). Each grip carries data-grip, the name the
	frame reads from a press, so the one pointer drag on the window serves
	them all. The bottom-right grip is a keyboard control as well: the arrow
	keys resize the window from that corner (frameResizeKey).
	The host draws them inside its window, which is their containing block,
	and says when they hide (gripsHidden). The look is the opt-in sheet
	beside this file, window-grips.css.
	── USAGE ────────────────────────────────────────────────────────────
	  static styles = { windowGrips: '../../core/partials/window-grips.css', own: './index.css' };
	  gripsHidden() { return this.state.resizable !== true; }
	  frameGrips() { return windowGrips(this); }
	  <div class="window" #panel>…${this.frameGrips}</div>
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
	Date: 2026-11-16
*/
import { frameResizeKey } from '../gestures/windowFrame.js';
/**
 * The grips as one element, built for the host and kept with it
 * (htmlElement), so each host has its own. It hides while the host's
 * gripsHidden() is true.
 * @param {object} host - The component whose window they resize.
 * @returns {HTMLElement} The grips.
 */
export function windowGrips(host) {
	return host.htmlElement`<div class="window-grips" ?hidden=${host.gripsHidden}>
		<div class="window-grip" data-grip="n" aria-hidden="true"></div>
		<div class="window-grip" data-grip="e" aria-hidden="true"></div>
		<div class="window-grip" data-grip="s" aria-hidden="true"></div>
		<div class="window-grip" data-grip="w" aria-hidden="true"></div>
		<div class="window-grip" data-grip="ne" aria-hidden="true"></div>
		<div class="window-grip" data-grip="nw" aria-hidden="true"></div>
		<div class="window-grip" data-grip="sw" aria-hidden="true"></div>
		<div class="window-grip" data-grip="se" role="button" tabindex="0"
			aria-roledescription="resize handle" aria-label="Resize window" aria-describedby="window-resize-keys"
			@keydown=${frameResizeKey}></div>
		<span id="window-resize-keys" hidden>Arrow keys resize the window from its bottom-right corner. Hold Shift to resize it further.</span>
	</div>`;
}
