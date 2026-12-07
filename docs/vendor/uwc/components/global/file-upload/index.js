/**
 * <i0-component name="file-upload" tag="ui-file-upload" version="1.3.1">
 *
 * NAME: file-upload
 * TAG: ui-file-upload
 * VERSION: 1.3.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-file-upload — choose + drag/drop file list. el.files is the picked
 * File list, as on a native file input, and el.value is the same list.
 * `fileItems` is the reactive render buffer of `{ id, file }` (File by
 * reference). Rows are `ui-file-upload-item`. Emits file-upload:select
 * {files}, file-upload:remove {file,files}, file-upload:clear {files}.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-file-upload
 *   .state.multiple=${true}
 *   .state.accept=${'image/*'}
 *   @file-upload:select=${this.handleFiles}
 *   @file-upload:remove=${this.handleFiles}></ui-file-upload>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // file-upload:select detail.data is files.
 * // file-upload:remove detail.data is file, files.
 * // The chosen files live on the control. The event hands the parent the list.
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
 * file-upload:select { files:array }
 * file-upload:remove { file:object, files:array }
 * file-upload:clear { files:array }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/icon/index.js';
import {
	FormControl,
	isArray,
	isFile,
	isString,
} from 'uwc';
import { UIFileUploadItem } from 'uwc/file-upload-item/index.js';
/**
 * Stable id for a File (name + size + lastModified).
 * @param {File} file - Browser File.
 * @returns {string} Row id.
 */
function fileId(file) {
	return `${file.name}:${file.size}:${file.lastModified}`;
}
/**
 * Whether a file matches an accept token list (`image/*`, `.pdf`, mime).
 * @param {File} file - Browser File.
 * @param {string} accept - Comma-separated accept string.
 * @returns {boolean} True when the file is allowed.
 */
function fileMatchesAccept(file, accept) {
	if (!isString(accept) || !accept.trim()) {
		return true;
	}
	const tokens = accept.split(',');
	const tokenCount = tokens.length;
	const fileName = String(file.name || '').toLowerCase();
	const mime = String(file.type || '').toLowerCase();
	for (let index = 0; index < tokenCount; index += 1) {
		const token = tokens[index].trim().toLowerCase();
		if (!token) {
			continue;
		}
		if (token.endsWith('/*')) {
			const prefix = token.slice(0, token.indexOf('/'));
			if (mime.startsWith(`${prefix}/`)) {
				return true;
			}
			continue;
		}
		if (token.charAt(0) === '.') {
			if (fileName.endsWith(token)) {
				return true;
			}
			continue;
		}
		if (mime === token) {
			return true;
		}
	}
	return false;
}
/**
 * The Files in a write: one File, an array, or a FileList. Anything else is dropped.
 * @param {*} value - The written value.
 * @returns {Array<File>} The files, in order.
 */
function fileEntries(value) {
	if (isFile(value)) {
		return [value];
	}
	if (!isArray(value) && !(globalThis.FileList && value instanceof globalThis.FileList)) {
		return [];
	}
	return Array.from(value).filter(isFile);
}
export class UIFileUpload extends FormControl {
	static url = import.meta.url;
	static styles = {
		fileUpload: './index.css',
	};
	static state = {
		accept: '',
		multiple: false,
		disabled: false,
		chooseLabel: 'Choose',
		dropLabel: 'Drop files here or click to browse',
		emptyMessage: 'No files selected.',
		over: false,
		fileItems: [],
		uploadIcon: {
			name: 'upload',
			size: 'lg',
		},
	};
	liveFiles = [];
	dragDepth = 0;
	onConnect() {
		super.onConnect();
		this.rebuildItems();
		this.observe('fileItems', this.syncFormControl);
	}
	currentFiles() {
		return this.liveFiles.slice();
	}
	/**
	 * The chosen files, in order.
	 * @returns {Array<File>} A copy of the list.
	 */
	readValue() {
		return this.currentFiles();
	}
	/**
	 * The chosen files, the same list as el.value.
	 * @returns {Array<File>} A copy of the list.
	 */
	get files() {
		return this.readValue();
	}
	/**
	 * Replace the files without an event. Anything that is not a File is
	 * dropped, a repeat of one file is kept once, and a control without
	 * multiple keeps the first. accept is not applied: the caller chose them.
	 * @param {*} next - One File, an array of them, or a FileList.
	 * @returns {void}
	 */
	writeValue(next) {
		const incoming = fileEntries(next);
		const files = [];
		const incomingCount = incoming.length;
		for (let index = 0; index < incomingCount; index += 1) {
			const file = incoming[index];
			if (!this.hasFile(file, files)) {
				files.push(file);
			}
		}
		this.liveFiles = this.state.multiple === true ? files : files.slice(0, 1);
		this.rebuildItems();
	}
	/**
	 * One entry per file under the name, each the File itself, so the form
	 * sends the files. No files send nothing.
	 * @returns {FormData|null} The submission.
	 */
	formValue() {
		return this.filesData(this.liveFiles);
	}
	/**
	 * The platform state is the same files as FormData, so a restore gets the
	 * files back rather than their names.
	 * @param {Array<File>} state - The snapshot.
	 * @returns {FormData|null} The restore state.
	 */
	serializeState(state) {
		return this.filesData(fileEntries(state));
	}
	/**
	 * Files as FormData under the control's name.
	 * @param {Array<File>} files - The files.
	 * @returns {FormData|null} Null when there are none.
	 */
	filesData(files) {
		const fileCount = files.length;
		if (fileCount === 0) {
			return null;
		}
		const data = new FormData();
		const formName = this.state.name ? String(this.state.name) : '';
		for (let index = 0; index < fileCount; index += 1) {
			data.append(formName, files[index]);
		}
		return data;
	}
	missingMessage() {
		return 'Please select a file.';
	}
	// Choose is the keyboard's way in, so a failed check focuses it.
	validityAnchor() {
		return this.refs.choose ?? null;
	}
	/**
	 * Content-stable id — used for row keys AND dedupe.
	 * @param {File} file - Browser File.
	 * @returns {string} `name:size:lastModified`.
	 */
	idFor(file) {
		return fileId(file);
	}
	rebuildItems() {
		const files = this.liveFiles;
		const items = new Array(files.length);
		const fileCount = files.length;
		for (let index = 0; index < fileCount; index += 1) {
			const file = files[index];
			items[index] = {
				id: this.idFor(file),
				file,
			};
		}
		this.state.fileItems = items;
	}
	/**
	 * Whether `file`'s content id is already present.
	 * @param {File} file - Browser File to look for.
	 * @param {Array} [files] - List to search; defaults to the live selection.
	 * The batch add passes the array it is BUILDING, because dedupe has to
	 * consider files already accepted from the same drop and not just the ones
	 * that were there beforehand.
	 * @returns {boolean} True when an equal-id file is already in the list.
	 */
	hasFile(file, files) {
		const list = files || this.liveFiles;
		const probe = this.idFor(file);
		const fileCount = list.length;
		for (let index = 0; index < fileCount; index += 1) {
			if (this.idFor(list[index]) === probe) {
				return true;
			}
		}
		return false;
	}
	addFileList(fileList) {
		if (this.controlDisabled() || !fileList || !fileList.length) {
			return;
		}
		const accept = this.state.accept;
		const incoming = [];
		const listCount = fileList.length;
		for (let index = 0; index < listCount; index += 1) {
			const file = fileList[index];
			if (!file || !fileMatchesAccept(file, accept)) {
				continue;
			}
			incoming.push(file);
		}
		if (!incoming.length) {
			return;
		}
		if (this.state.multiple === true) {
			const next = this.liveFiles.slice();
			const incomingCount = incoming.length;
			for (let index = 0; index < incomingCount; index += 1) {
				const file = incoming[index];
				/*
				 * Against `next`, not the pre-batch list: two copies of one file
				 * (same name/size/lastModified, different folders) ride in on a
				 * single multi-file drop, and checking only what was there before
				 * let both land — duplicate ids in a keyed list.
				 */
				if (!this.hasFile(file, next)) {
					next.push(file);
				}
			}
			this.liveFiles = next;
		} else {
			this.liveFiles = [incoming[0]];
		}
		this.rebuildItems();
		this.emit('file-upload:select', {
			files: this.currentFiles(),
		});
	}
	removeFile(itemId) {
		const files = this.liveFiles;
		const next = [];
		let removed = null;
		const fileCount = files.length;
		for (let index = 0; index < fileCount; index += 1) {
			const file = files[index];
			const id = this.idFor(file);
			if (id === itemId) {
				removed = file;
				continue;
			}
			next.push(file);
		}
		if (!removed) {
			return;
		}
		this.liveFiles = next;
		this.rebuildItems();
		this.emit('file-upload:remove', {
			file: removed,
			files: this.currentFiles(),
		});
	}
	clearFiles() {
		if (!this.liveFiles.length) {
			return;
		}
		this.liveFiles = [];
		this.rebuildItems();
		this.emit('file-upload:clear', {
			files: [],
		});
	}
	/*
	 * The zone's click handler. Choose sits inside the zone and has no handler
	 * of its own: its click bubbles here, so one press is one open.
	 */
	openPicker() {
		if (this.controlDisabled()) {
			return;
		}
		this.refs.input?.click();
	}
	handleInputChange(domEvent) {
		domEvent.stopPropagation();
		this.addFileList(domEvent.target.files);
		domEvent.target.value = '';
	}
	handleDragEnter(domEvent) {
		domEvent.preventDefault();
		if (this.controlDisabled()) {
			return;
		}
		this.dragDepth += 1;
		if (!this.state.over) {
			this.state.over = true;
		}
	}
	handleDragOver(domEvent) {
		domEvent.preventDefault();
	}
	handleDragLeave(domEvent) {
		domEvent.preventDefault();
		this.dragDepth -= 1;
		if (this.dragDepth <= 0) {
			this.dragDepth = 0;
			if (this.state.over) {
				this.state.over = false;
			}
		}
	}
	handleDrop(domEvent) {
		domEvent.preventDefault();
		this.dragDepth = 0;
		if (this.state.over) {
			this.state.over = false;
		}
		if (this.controlDisabled()) {
			return;
		}
		this.addFileList(domEvent.dataTransfer?.files);
	}
	handleItemRemove(domEvent) {
		this.removeFile(domEvent.detail?.data?.id);
	}
	hasFiles() {
		return this.state.fileItems.length > 0;
	}
	isFileListEmpty() {
		return this.state.fileItems.length === 0;
	}
	render() {
		this.html`
			<div class="file-upload" data-direction="column" data-gap="md" ?data-disabled=${this.controlDisabled} ?data-over=${this.state.over}>
				<input #input class="file-upload-input visually-hidden" type="file" tabindex="-1"
					accept=${this.state.accept}
					?multiple=${this.state.multiple}
					?disabled=${this.controlDisabled}
					@change=${this.handleInputChange}>
				<div class="file-upload-zone" data-interactive data-direction="column" data-align="center" data-justify="center" data-gap="sm"
					@click=${this.openPicker}
					@dragenter=${this.handleDragEnter}
					@dragover=${this.handleDragOver}
					@dragleave=${this.handleDragLeave}
					@drop=${this.handleDrop}>
					<ui-icon class="file-upload-icon" .state=${this.state.uploadIcon}></ui-icon>
					<span class="file-upload-drop">${this.state.dropLabel}</span>
					<ui-button class="file-upload-choose" #choose
						.state.variant=${'outline'}
						.state.size=${'sm'}
						.state.text=${this.state.chooseLabel}
						.state.disabled=${this.controlDisabled}></ui-button>
				</div>
				${this.listPart}
				${this.emptyPart}
				${this.actionsPart}
			</div>
		`;
	}
	// The file list is in the DOM only while there are files.
	listPart() {
		if (this.isFileListEmpty()) {
			return '';
		}
		return this.htmlElement`
			<div class="file-upload-list" data-direction="column" data-gap="sm"
				@file-upload-item:remove=${this.handleItemRemove}>
				${this.list('fileItems', UIFileUploadItem)}
			</div>
		`;
	}
	// The empty message is in the DOM only while there are no files.
	emptyPart() {
		if (this.hasFiles()) {
			return '';
		}
		return this.htmlElement`<div class="file-upload-empty">${this.state.emptyMessage}</div>`;
	}
	// The Clear row is in the DOM only while there are files to clear.
	actionsPart() {
		if (this.isFileListEmpty()) {
			return '';
		}
		return this.htmlElement`
			<div class="file-upload-actions" data-direction="row" data-justify="end">
				<ui-button class="file-upload-clear"
					.state.variant=${'ghost'}
					.state.size=${'sm'}
					.state.text=${'Clear'}
					.state.disabled=${this.controlDisabled}
					@button:click=${this.clearFiles}></ui-button>
			</div>
		`;
	}
}
customElements.define('ui-file-upload', UIFileUpload);
