/**
 * <i0-component name="file-upload-item" tag="ui-file-upload-item" version="1.0.6">
 *
 * NAME: file-upload-item
 * TAG: ui-file-upload-item
 * VERSION: 1.0.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-file-upload-item — one selected-file row. Thumbnail (object URL
 * for image/video, type-icon glyph otherwise) plus a type icon, name,
 * size, and close. Emits file-upload-item:remove { id }.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-file-upload
 *   .state.multiple=${true}
 *   @file-upload:select=${this.handleFiles}
 *   @file-upload:remove=${this.handleFiles}></ui-file-upload>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ui-file-upload draws one ui-file-upload-item per chosen file. A page does not place the row.
 * // file-upload:select detail.data is files.
 * // file-upload:remove detail.data is file, files.
 * // file-upload-item:remove detail.data is id. The upload handles that event.
 * static state = {
 *   files: [],
 * };
 * handleFiles(domEvent) {
 *   this.state.files = domEvent.detail.data.files;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * file-upload-item:remove { id:string }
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
import 'uwc/item/index.js';
import { WebComponent } from 'uwc';
/*
 * Kind detection, the type-icon map and the size formatter now live in
 * ../file-kind.js. ui-attachment answers the same three questions about a file
 * the user has ALREADY sent — no picker, no input — so a second copy would be
 * two places to disagree on what counts as an image, or on whether 1024 bytes
 * reads as "1.0 KB".
 *
 * Imported for use below AND re-exported, because consumers already import
 * these three from this module.
 */
import {
	fileKind,
	fileTypeIcon,
	formatFileSize,
} from 'uwc/file-kind.js';
export {
	fileKind,
	fileTypeIcon,
	formatFileSize,
};
export class UIFileUploadItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		fileUploadItem: './index.css',
	};
	static state = {
		id: '',
		file: null,
		hasMedia: false,
	};
	previewUrl = '';
	onConnect() {
		this.observe('file', this.onFileChange);
		this.armPreview();
	}
	onDisconnect() {
		this.revokePreview();
	}
	onFileChange() {
		this.armPreview();
	}
	armPreview() {
		this.revokePreview();
		const file = this.state.file;
		const kind = file ? fileKind(file.type, file.name) : 'file';
		let nextUrl = '';
		if (file && (kind === 'image' || kind === 'video')) {
			nextUrl = globalThis.URL.createObjectURL(file);
		}
		this.previewUrl = nextUrl;
		const hasMedia = Boolean(nextUrl);
		if (this.state.hasMedia !== hasMedia) {
			this.state.hasMedia = hasMedia;
		}
	}
	revokePreview() {
		const url = this.previewUrl;
		if (!url) {
			return;
		}
		this.previewUrl = '';
		globalThis.URL.revokeObjectURL(url);
	}
	handlePreviewError() {
		this.revokePreview();
		if (this.state.hasMedia) {
			this.state.hasMedia = false;
		}
	}
	seekPoster(domEvent) {
		const media = domEvent.currentTarget;
		if (!media || media.currentTime > 0) {
			return;
		}
		if (!Number.isFinite(media.duration) || media.duration <= 0) {
			return;
		}
		media.currentTime = Math.min(0.1, media.duration / 4);
	}
	handleRemove() {
		this.emit('file-upload-item:remove', {
			id: this.state.id,
		});
	}
	currentKind() {
		const file = this.state.file;
		return fileKind(file?.type, file?.name);
	}
	typeIconName() {
		return fileTypeIcon(this.currentKind());
	}
	fileLabel() {
		return this.state.file?.name || '';
	}
	sizeLabel() {
		return formatFileSize(this.state.file?.size);
	}
	removeLabel() {
		const fileName = this.fileLabel();
		if (fileName) {
			return `Remove ${fileName}`;
		}
		return 'Remove file';
	}
	hasMediaPreview() {
		return this.state.hasMedia === true && Boolean(this.previewUrl);
	}
	hideImagePreview() {
		return !(this.hasMediaPreview() && this.currentKind() === 'image');
	}
	hideVideoPreview() {
		return !(this.hasMediaPreview() && this.currentKind() === 'video');
	}
	hideFallback() {
		return this.hasMediaPreview() && (this.currentKind() === 'image' || this.currentKind() === 'video');
	}
	render() {
		this.html`
			<div class="file-upload-item" data-kind=${this.currentKind}>
				<ui-item
					.state.size=${'sm'}
					.state.align=${'center'}>
					<div slot="media" class="file-upload-item-lead" data-direction="row" data-align="center" data-gap="md">
						<div class="file-upload-item-thumb-slot">
							${this.imagePart()}
							${this.videoPart()}
							${this.fallbackPart()}
						</div>
						<ui-icon class="file-upload-item-kind" aria-hidden="true"
							.state.name=${this.typeIconName}
							.state.size=${'sm'}></ui-icon>
					</div>
					<span slot="title" class="file-upload-item-name truncate">${this.fileLabel}</span>
					<span slot="description" class="file-upload-item-size">${this.sizeLabel}</span>
					<ui-close-button
						slot="actions"
						class="file-upload-item-close"
						.state.aria.label=${this.removeLabel}
						.state.size=${'sm'}
						@close-button:click=${this.handleRemove}></ui-close-button>
				</ui-item>
			</div>
		`;
	}
	// The image is in the DOM only for an image file with a live preview. It reads the preview URL, a plain field, so it is called.
	imagePart() {
		if (this.hideImagePreview()) {
			return '';
		}
		return this.htmlElement`<img class="file-upload-item-media" alt="" src=${this.previewUrl} @error=${this.handlePreviewError}>`;
	}
	// The video is in the DOM only for a video file with a live preview. Called, like the image, for the preview URL.
	videoPart() {
		if (this.hideVideoPreview()) {
			return '';
		}
		return this.htmlElement`<video class="file-upload-item-media" muted playsinline preload="metadata" src=${this.previewUrl} @loadeddata=${this.seekPoster} @error=${this.handlePreviewError}></video>`;
	}
	// The type glyph stands in until a picture or a video shows. It reads the preview URL through hasMediaPreview, so it is called.
	fallbackPart() {
		if (this.hideFallback()) {
			return '';
		}
		return this.htmlElement`
			<div class="file-upload-item-fallback" aria-hidden="true">
				<ui-icon .state.name=${this.typeIconName} .state.size=${'md'}></ui-icon>
			</div>
		`;
	}
}
customElements.define('ui-file-upload-item', UIFileUploadItem);
