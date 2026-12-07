/**
 * <i0-component name="command-preview" tag="ui-command-preview" version="1.0.0">
 *
 * NAME: command-preview
 * TAG: ui-command-preview
 * CATEGORY: base>overlays>dialogs
 * TAGS: preview, palette, command, detail, sheet
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The preview of one command palette row: a picture or a block of text,
 * a title and detail rows. It sits in the palette's pane and in its
 * Quick Look sheet, and it paints what the row gives and nothing else.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-command-preview .state.item=${this.state.row} .state.variant=${'pane'}></ui-command-preview>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   // The row is a palette item. A row with no preview shows its icon, label and description.
 *   static state = {
 *     row: {
 *       id: 'pump',
 *       label: 'Pump station',
 *       icon: 'gauge',
 *       preview: {
 *         image: '/images/robot-frien.jpg',
 *         alt: 'The pump station',
 *         description: 'Three pumps feed the north loop.',
 *         meta: [
 *           { label: 'Zone', value: 'North' },
 *           { label: 'Pumps', value: '3' },
 *         ],
 *       },
 *     },
 *   };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-command-palette
 * ui-command-item
 * ui-search-palette
 * ui-image
 * ui-detail-list
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-24
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/detail-list/index.js';
import 'uwc/icon/index.js';
import 'uwc/image/index.js';
import { WebComponent } from 'uwc';
import { isArray } from 'uwc/core/utilities.js';
const NO_ROWS = [];
/**
 * The kind of a row's preview: its own kind, else image when it has a picture, else text.
 * @param {object|null} [preview] - A row's preview object.
 * @returns {string} The kind.
 */
export function previewKind(preview) {
	if (preview?.kind) {
		return preview.kind;
	}
	if (preview?.image) {
		return 'image';
	}
	return 'text';
}
export class UICommandPreview extends WebComponent {
	static url = import.meta.url;
	static styles = {
		commandPreview: './index.css',
	};
	static state = {
		// The palette row { id, label, icon, description, preview }, or null.
		item: null,
		// 'pane' is compact, beside or above the list. 'sheet' is roomier, for a modal.
		variant: 'pane',
		// False leaves the title, and the icon beside it, to the container, such as a modal whose heading already names the row.
		showTitle: true,
	};
	onConnect() {
		super.onConnect();
		this.observe('item', this.playSwap);
		this.observe([
			'item',
			'variant',
		], this.reflectHost);
		this.reflectHost();
	}
	// The host carries the variant and the kind, so the sheet can lay out an image and a text preview apart.
	reflectHost() {
		this.dataset.variant = this.variantToken();
		this.dataset.kind = this.kindToken();
	}
	variantToken() {
		if (this.state.variant === 'sheet') {
			return 'sheet';
		}
		return 'pane';
	}
	// The row's preview object, or null when the row has none.
	previewObject() {
		return this.state.item?.preview ?? null;
	}
	kindToken() {
		return previewKind(this.previewObject());
	}
	titleText() {
		return this.previewObject()?.title || this.state.item?.label || '';
	}
	/**
	 * The long text. A row with a preview shows the preview's; a row with none shows its own line.
	 * @returns {string} Plain text, or '' when there is none.
	 */
	descriptionText() {
		const preview = this.previewObject();
		if (preview) {
			return preview.description || '';
		}
		return this.state.item?.description || '';
	}
	imageSource() {
		return this.previewObject()?.image || '';
	}
	imageAlt() {
		return this.previewObject()?.alt || this.titleText();
	}
	/**
	 * The sheet holds its picture to a ratio. The pane takes its ratio from the sheet's CSS,
	 * which changes with the pane's shape: a column in a tall pane, a row in a wide short one.
	 * @returns {string} Width / height, or '' when the stylesheet decides.
	 */
	imageAspect() {
		if (this.variantToken() === 'sheet') {
			return '3 / 2';
		}
		return '';
	}
	metaRows() {
		const rows = this.previewObject()?.meta;
		if (isArray(rows)) {
			return rows;
		}
		return NO_ROWS;
	}
	metaColumns() {
		if (this.variantToken() === 'sheet') {
			return 2;
		}
		return 1;
	}
	gapToken() {
		if (this.variantToken() === 'sheet') {
			return 'md';
		}
		return 'sm';
	}
	iconSize() {
		if (this.variantToken() === 'sheet') {
			return 'lg';
		}
		return 'md';
	}
	iconName() {
		if (this.previewObject()) {
			return '';
		}
		return this.state.item?.icon || '';
	}
	/**
	 * Crossfades the content in when the row changes. The first paint has no content to move.
	 */
	async playSwap() {
		const content = this.refs.content;
		if (content?.isConnected) {
			await this.animateIn({
				target: content,
				className: 'is-swapping',
			});
		}
	}
	// Each optional part is in the DOM only while it shows.
	imagePart() {
		if (!this.imageSource()) {
			return '';
		}
		return this.htmlElement`<ui-image
			class="command-preview-image"
			.state.src=${this.imageSource}
			.state.alt=${this.imageAlt}
			.state.fit=${'cover'}
			.state.aspect=${this.imageAspect}
			.state.radius=${'md'}></ui-image>`;
	}
	iconPart() {
		if (!this.iconName()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="command-preview-icon" .state.name=${this.iconName} .state.size=${this.iconSize}></ui-icon>`;
	}
	descriptionPart() {
		if (!this.descriptionText()) {
			return '';
		}
		return this.htmlElement`<p class="command-preview-description">${this.descriptionText}</p>`;
	}
	metaPart() {
		if (this.metaRows().length === 0) {
			return '';
		}
		return this.htmlElement`<ui-detail-list
			class="command-preview-meta"
			.state.items=${this.metaRows}
			.state.columns=${this.metaColumns}></ui-detail-list>`;
	}
	titlePart() {
		if (this.state.showTitle === false || !this.titleText()) {
			return '';
		}
		return this.htmlElement`<div class="command-preview-head" data-direction="row" data-align="center" data-gap="sm">
			${this.iconPart}
			<p class="command-preview-title">${this.titleText}</p>
		</div>`;
	}
	contentPart() {
		if (!this.state.item) {
			return '';
		}
		return this.htmlElement`<div class="command-preview-body" data-grid data-gap=${this.gapToken}>
			${this.imagePart}
			<div class="command-preview-text" data-direction="column" data-gap=${this.gapToken}>
				${this.titlePart}
				${this.descriptionPart}
				${this.metaPart}
			</div>
		</div>`;
	}
	render() {
		this.html`
			<div #content class="command-preview-content">
				${this.contentPart}
			</div>
		`;
	}
}
customElements.define('ui-command-preview', UICommandPreview);
