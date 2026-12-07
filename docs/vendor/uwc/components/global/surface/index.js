/**
 * <i0-component name="surface" tag="ui-surface" version="1.6.2">
 *
 * NAME: surface
 * TAG: ui-surface
 * VERSION: 1.6.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-surface — padded, toned frame. Layout vocabulary declared on the
 * host (data-direction, data-gap, data-row-gap, data-column-gap,
 * data-align, data-justify, data-wrap, data-grid) is mirrored onto the
 * inner frame, which is the box that lays out the default slot.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-surface .state.tone=${this.state.tone} .state.padding=${'md'}>
 *   <p>A panel.</p>
 * </ui-surface>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   tone: 'panel',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-surface-edge
 * ui-card
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/surface-edge/index.js';
import { WebComponent } from 'uwc';
export class UISurface extends WebComponent {
	static url = import.meta.url;
	static styles = {
		surface: './index.css',
	};
	static state = {
		tone: 'panel',
		fill: 'wash',
		padding: 'md',
		radius: 'md',
		elevation: '0',
		border: false,
		interactive: false,
		edge: '',
		edgeSide: 'top',
		// The flowing border's words (core effects.css): hover, always or auto, and beam. Empty draws none.
		flowBorder: '',
		// The border takes the theme's hover colour while the pointer is over the frame or focus is inside it.
		hoverBorder: false,
	};
	/*
	 * Slotted children are laid out by .surface-frame (the slot is display:contents).
	 * A layout attribute on the host never reaches them, so the frame carries the copy.
	 */
	frameDirection() {
		return this.getAttribute('data-direction') ?? '';
	}
	frameGap() {
		return this.getAttribute('data-gap') ?? '';
	}
	frameRowGap() {
		return this.getAttribute('data-row-gap') ?? '';
	}
	frameColumnGap() {
		return this.getAttribute('data-column-gap') ?? '';
	}
	frameAlign() {
		return this.getAttribute('data-align') ?? '';
	}
	frameJustify() {
		return this.getAttribute('data-justify') ?? '';
	}
	frameWrap() {
		return this.hasAttribute('data-wrap');
	}
	frameGrid() {
		return this.hasAttribute('data-grid');
	}
	frameStructure() {
		return this.getAttribute('data-structure') ?? '';
	}
	/**
	 * The frame's top-left corner radius as the browser resolved it, such as `8px`.
	 * A caller that clips this surface rounds the clip with it (ui-panel's maximize morph).
	 * @returns {string} A CSS length.
	 */
	frameRadius() {
		const frame = this.refs.frame;
		return frame ? globalThis.getComputedStyle(frame).borderTopLeftRadius : '0px';
	}
	/**
	 * The tone bar. An empty edge returns nothing, so a surface without one never builds it.
	 * @returns {HTMLElement|string} The edge, or an empty string.
	 */
	edgeNode() {
		if (this.state.edge === '') {
			return '';
		}
		return this.htmlElement`<ui-surface-edge part="edge" .state.tone=${this.state.edge} .state.side=${this.state.edgeSide}></ui-surface-edge>`;
	}
	/**
	 * The frame's hover recipe: the core hairline, while the hover border is on and the frame has a border.
	 * A flowing border that lights on hover or always is the frame's hover already, so the border stays put
	 * and the edge is drawn once.
	 * @returns {string} 'hairline', or an empty string.
	 */
	frameHover() {
		if (this.state.hoverBorder !== true || this.state.border !== true) {
			return '';
		}
		const words = this.state.flowBorder.split(/\s+/);
		return words.includes('hover') || words.includes('always') ? '' : 'hairline';
	}
	/**
	 * Controls the frame holds after its content. A surface has none. A subclass
	 * returns its own (ui-section's resize handles), so it keeps the one frame.
	 * @returns {HTMLElement|string} The controls, or an empty string.
	 */
	frameControls() {
		return '';
	}
	render() {
		/* Enumerated dims → data-* ATTRIBUTES. This supersedes the old `sf-`
		   class-prefix workaround: an attribute selector can't be matched by the
		   uwc.util `.surface`/`.tone-*` class utilities at all, so the tones are
		   self-owned without needing a private namespace. (util's `[data-tone]`
		   rules set only `--tone-fill`, which surface ignores — no conflict.) */
		this.html`
			<div
				class="surface-frame"
				part="frame"
				#frame
				data-direction=${this.frameDirection}
				data-gap=${this.frameGap}
				data-row-gap=${this.frameRowGap}
				data-column-gap=${this.frameColumnGap}
				data-align=${this.frameAlign}
				data-justify=${this.frameJustify}
				?data-wrap=${this.frameWrap}
				?data-grid=${this.frameGrid}
				data-structure=${this.frameStructure}
				data-tone=${this.state.tone}
				data-fill=${this.state.fill}
				data-padding=${this.state.padding}
				data-radius=${this.state.radius}
				data-elevation=${this.state.elevation}
				?data-border=${this.state.border}
				?data-interactive=${this.state.interactive}
				?data-edge=${this.state.edge !== ''}
				data-flow-border=${this.state.flowBorder}
				data-hover=${this.frameHover}>
				${this.edgeNode}
				<slot></slot>
				${this.frameControls}
			</div>
		`;
	}
}
customElements.define('ui-surface', UISurface);
