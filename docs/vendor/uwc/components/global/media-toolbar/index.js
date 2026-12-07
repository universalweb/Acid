/**
 * <i0-component name="media-toolbar" tag="ui-media-toolbar" version="1.1.2">
 *
 * NAME: media-toolbar
 * TAG: ui-media-toolbar
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Rotate, zoom, flip, download, fullscreen, and close, in a row or a
 * column.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-media-toolbar @media-toolbar:action=${this.handleAction}></ui-media-toolbar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // media-toolbar:action detail.data is action.
 * static state = {
 *   last: '',
 * };
 * handleAction(domEvent) {
 *   this.state.last = domEvent.detail.data.action;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * media-toolbar:action { action:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import 'uwc/maximize-button/index.js';
import { isTrue, WebComponent } from 'uwc';
export class UIMediaToolbar extends WebComponent {
	static url = import.meta.url;
	static styles = {
		toolbar: './index.css',
	};
	static state = {
		showFlip: true,
		showZoom: true,
		showRotate: true,
		showDownload: true,
		overlay: false,
		// 'horizontal' (a row, packed to the end) or 'vertical' (a column, packed to
		// the top) for a toolbar placed beside the media.
		orientation: 'horizontal',
	};
	emitAction(action) {
		this.emit('media-toolbar:action', {
			action,
		});
	}
	handleRotateLeft() {
		this.emitAction('rotate-left');
	}
	handleRotateRight() {
		this.emitAction('rotate-right');
	}
	handleZoomIn() {
		this.emitAction('zoom-in');
	}
	handleZoomOut() {
		this.emitAction('zoom-out');
	}
	handleFlipX() {
		this.emitAction('flip-x');
	}
	handleFlipY() {
		this.emitAction('flip-y');
	}
	handleDownload() {
		this.emitAction('download');
	}
	// The toggle only asks. The host owns overlay and writes it back.
	handleFullscreen(domEvent) {
		domEvent.stopPropagation();
		this.emitAction('fullscreen');
	}
	handleClose() {
		this.emitAction('close');
	}
	hideRotate() {
		return !isTrue(this.state.showRotate);
	}
	hideZoom() {
		return !isTrue(this.state.showZoom);
	}
	hideFlip() {
		return !isTrue(this.state.showFlip);
	}
	hideDownload() {
		return !isTrue(this.state.showDownload);
	}
	hideClose() {
		return !isTrue(this.state.overlay);
	}
	render() {
		this.html`
			<div class="media-tools" data-direction=${this.state.orientation === 'vertical' ? 'column' : 'row'} data-wrap data-align="center" data-justify=${this.state.orientation === 'vertical' ? 'start' : 'end'} data-gap="2xs">
				${this.rotateLeftPart}
				${this.rotateRightPart}
				${this.zoomInPart}
				${this.zoomOutPart}
				${this.flipXPart}
				${this.flipYPart}
				${this.downloadPart}
				<ui-maximize-button data-tool="full" .state.kind=${'fullscreen'} .state.maximized=${isTrue(this.state.overlay)} .state.size=${'sm'} @maximize-button:toggle=${this.handleFullscreen}></ui-maximize-button>
				${this.closePart}
			</div>
		`;
	}
	// Each tool is in the DOM only while its show flag is on; close only in the overlay.
	rotateLeftPart() {
		if (this.hideRotate()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button data-tool="rotate" .state.icon=${'rotate-ccw'} .state.tooltip=${'Rotate left'} .state.size=${'sm'} @icon-button:click=${this.handleRotateLeft}></ui-icon-button>
		`;
	}
	rotateRightPart() {
		if (this.hideRotate()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button data-tool="rotate" .state.icon=${'rotate-cw'} .state.tooltip=${'Rotate right'} .state.size=${'sm'} @icon-button:click=${this.handleRotateRight}></ui-icon-button>
		`;
	}
	zoomInPart() {
		if (this.hideZoom()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button data-tool="zoom" .state.icon=${'zoom-in'} .state.tooltip=${'Zoom in'} .state.size=${'sm'} @icon-button:click=${this.handleZoomIn}></ui-icon-button>
		`;
	}
	zoomOutPart() {
		if (this.hideZoom()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button data-tool="zoom" .state.icon=${'zoom-out'} .state.tooltip=${'Zoom out'} .state.size=${'sm'} @icon-button:click=${this.handleZoomOut}></ui-icon-button>
		`;
	}
	flipXPart() {
		if (this.hideFlip()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button data-tool="flip" .state.icon=${'flip-horizontal'} .state.tooltip=${'Flip horizontal'} .state.size=${'sm'} @icon-button:click=${this.handleFlipX}></ui-icon-button>
		`;
	}
	flipYPart() {
		if (this.hideFlip()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button data-tool="flip" .state.icon=${'flip-vertical'} .state.tooltip=${'Flip vertical'} .state.size=${'sm'} @icon-button:click=${this.handleFlipY}></ui-icon-button>
		`;
	}
	downloadPart() {
		if (this.hideDownload()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button data-tool="download" .state.icon=${'download'} .state.tooltip=${'Download'} .state.size=${'sm'} @icon-button:click=${this.handleDownload}></ui-icon-button>
		`;
	}
	closePart() {
		if (this.hideClose()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button data-tool="close" .state.icon=${'x'} .state.tooltip=${'Close'} .state.size=${'sm'} @icon-button:click=${this.handleClose}></ui-icon-button>
		`;
	}
}
customElements.define('ui-media-toolbar', UIMediaToolbar);
