/**
 * <i0-component name="attachment" tag="ui-attachment" version="1.0.4">
 *
 * NAME: attachment
 * TAG: ui-attachment
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A file already sent or received. It shows the name, the size, and a
 * type icon. It can be a link, or removable.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-attachment
 *   .state.name=${'quote.pdf'}
 *   .state.size=${248000}
 *   .state.mime=${'application/pdf'}></ui-attachment>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * attachment:remove { id:string, name:string }
 * attachment:open { id:string, name:string, href:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/close-button/index.js';
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
import { fileKind, fileTypeIcon, formatFileSize } from 'uwc/file-kind.js';
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
export class UIAttachment extends WebComponent {
	static url = import.meta.url;
	static styles = {
		attachment: './index.css',
	};
	static state = {
		id: '',
		name: '',
		/* Bytes. 0 and '' both mean "no size to show" rather than "zero bytes",
		   because an attachment record often carries the name alone. */
		size: 0,
		/*
		 * MIME when the caller has it; the extension is used when it does not.
		 * Named `mime` rather than `type`: `type` is a forbidden state key here
		 * (it collides with native element properties), and this is the more exact
		 * word for what it holds anyway.
		 */
		mime: '',
		/* Optional preview image. Only honoured for image kinds — a thumbnail of
		   a .zip is a broken image with extra steps. */
		src: '',
		/* Optional caption under the name: "uploaded 2h ago", an author, a note. */
		description: '',
		href: '',
		removable: false,
		disabled: false,
		size_: 'md',
		/*
		 * The src that failed to load, so a broken thumbnail falls back to the type
		 * icon rather than the browser's broken-image glyph. Reactive, because the
		 * figure is chosen from it — a plain field would change without repainting.
		 * Storing the URL (ui-avatar's shape) means a changed src recovers with no
		 * reset step to sequence.
		 */
		failedSrc: '',
	};
	kind() {
		return fileKind(this.state.mime, this.state.name);
	}
	iconName() {
		return fileTypeIcon(this.kind());
	}
	/*
	 * A ZERO size means "no size on the record", not "an empty file". An
	 * attachment often carries only a name, and formatFileSize(0) is a perfectly
	 * good "0 B" — which would be a lie here. An actually-empty file is a case
	 * worth showing nothing for too.
	 */
	sizeLabel() {
		const bytes = Number(this.state.size);
		if (!Number.isFinite(bytes) || bytes <= 0) {
			return '';
		}
		return formatFileSize(bytes);
	}
	hideSize() {
		return this.sizeLabel() === '';
	}
	hideDescription() {
		return String(this.state.description ?? '').trim() === '';
	}
	/* A thumbnail only for images, only with a src, and only while it works. */
	showThumb() {
		const src = String(this.state.src ?? '').trim();
		return src !== '' && this.kind() === 'image' && this.state.failedSrc !== src;
	}
	hideThumb() {
		return !this.showThumb();
	}
	hideIcon() {
		return this.showThumb();
	}
	thumbSrc() {
		return this.showThumb() ? String(this.state.src).trim() : '';
	}
	handleThumbError(domEvent) {
		const src = String(domEvent?.currentTarget?.getAttribute('src') ?? '').trim();
		if (src === '' || this.state.failedSrc === src) {
			return;
		}
		this.state.failedSrc = src;
	}
	hideRemove() {
		return this.state.removable !== true;
	}
	removeLabel() {
		return this.state.name ? `Remove ${this.state.name}` : 'Remove attachment';
	}
	handleRemove() {
		if (this.state.disabled === true) {
			return;
		}
		this.emit('attachment:remove', {
			id: this.state.id,
			name: this.state.name,
		});
	}
	/*
	 * A row with an href is a real <a> — middle-click, copy-link and open-in-new
	 * all keep working, which a click handler would silently break. Without one
	 * the row reports the intent instead and the host decides what opening means.
	 */
	handleActivate(domEvent) {
		if (this.state.disabled === true) {
			domEvent.preventDefault();
			return;
		}
		if (String(this.state.href ?? '').trim() !== '') {
			return;
		}
		this.emit('attachment:open', {
			id: this.state.id,
			name: this.state.name,
			href: this.state.href,
		});
	}
	rowTag() {
		return String(this.state.href ?? '').trim() === '' ? 'div' : 'a';
	}
	rowSize() {
		return SIZES.has(this.state.size_) ? this.state.size_ : 'md';
	}
	attachmentGap() {
		if (this.rowSize() === 'sm') {
			return 'xs';
		}
		return 'sm';
	}
	/*
	 * Each optional part is in the DOM only while it shows. The <a> and <div>
	 * templates are never in the DOM together, so one literal per part serves both.
	 */
	thumbPart() {
		if (this.hideThumb()) {
			return '';
		}
		return this.htmlElement`<img class="attachment-thumb" alt="" loading="lazy" src=${this.thumbSrc} @error=${this.handleThumbError}>`;
	}
	iconPart() {
		if (this.hideIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="attachment-icon" aria-hidden="true" .state.name=${this.iconName} .state.size=${'sm'}></ui-icon>`;
	}
	sizePart() {
		if (this.hideSize()) {
			return '';
		}
		return this.htmlElement`<span class="attachment-size">${this.sizeLabel}</span>`;
	}
	descriptionPart() {
		if (this.hideDescription()) {
			return '';
		}
		return this.htmlElement`<span class="attachment-description truncate">${this.state.description}</span>`;
	}
	removePart() {
		if (this.hideRemove()) {
			return '';
		}
		return this.htmlElement`<ui-close-button class="attachment-remove" .state.aria.label=${this.removeLabel} .state.size=${'sm'} @close-button:click=${this.handleRemove}></ui-close-button>`;
	}
	/*
	 * The row is an <a> when there is an href and a <div> when there is not, so
	 * the two forms are separate templates: a tag name is not a spot, and an
	 * <a> with no href is neither focusable nor useful.
	 *
	 * The body is written out in both rather than shared through a method spot,
	 * because `htmlElement` mounts EXACTLY ONE root and this body is two
	 * siblings (figure + copy) — returning both throws. Wrapping them in a
	 * carrier element just to satisfy that would add a box to the layout for a
	 * code-sharing reason, which is the wrong trade in a flex row.
	 */
	render() {
		if (this.rowTag() === 'a') {
			this.html`
				<a class="attachment" data-interactive data-direction="row" data-align="center" data-gap=${this.attachmentGap} data-kind=${this.kind} data-size=${this.rowSize}
					?data-disabled=${this.state.disabled}
					href=${this.state.href}
					@click=${this.handleActivate}>
					<span class="attachment-figure">
						${this.thumbPart}
						${this.iconPart}
					</span>
					<span class="attachment-copy" data-direction="column" data-gap="2xs">
						<span class="attachment-name truncate">${this.state.name}</span>
						<span class="attachment-meta" data-direction="row" data-align="center" data-gap="xs">
							${this.sizePart}
							${this.descriptionPart}
						</span>
					</span>
					${this.removePart}
				</a>
			`;
			return;
		}
		this.html`
			<div class="attachment" data-interactive data-direction="row" data-align="center" data-gap=${this.attachmentGap} data-kind=${this.kind} data-size=${this.rowSize}
				?data-disabled=${this.state.disabled}
				@click=${this.handleActivate}>
				<span class="attachment-figure">
					${this.thumbPart}
					${this.iconPart}
				</span>
				<span class="attachment-copy" data-direction="column" data-gap="2xs">
					<span class="attachment-name truncate">${this.state.name}</span>
					<span class="attachment-meta" data-direction="row" data-align="center" data-gap="xs">
						${this.sizePart}
						${this.descriptionPart}
					</span>
				</span>
				${this.removePart}
			</div>
		`;
	}
}
customElements.define('ui-attachment', UIAttachment);
