/**
 * <i0-component name="file-edits" tag="ui-file-edits" version="2.4.3">
 *
 * NAME: file-edits
 * TAG: ui-file-edits
 * VERSION: 2.4.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The files an edit touched, one compact row per file with its path and
 * line counts, under a summary total. Each row shows the action as an
 * icon whose tooltip names it, the file's language glyph, and the path
 * cut at its start. The file name is bold; an index file's folder is
 * bold with it (modal/index.js), since index.js alone names nothing.
 * One file is its row alone, in place of the summary, with no list to
 * open. A rename shows the old path, an arrow and the new name; a move,
 * the new folder too. A list taller than maxHeight scrolls under its
 * summary, which is glass. A press on a row copies its path, the new
 * one for a rename or a move, and sends file-edits:copy. With openable,
 * an open button beside it sends file-edits:open and the owner opens
 * the file.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-file-edits .state.items=${this.state.files} .state.expanded=${true}></ui-file-edits>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   files: [
 *     { path: 'src/app.js', action: 'edited', added: 12, removed: 3 },
 *     { path: 'src/app.css', action: 'created', added: 40, removed: null },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * file-edits:open { path:string, action:string }
 * file-edits:copy { path:string, action:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-copy-button
 * ui-icon-button
 * ui-scroll-area
 * ui-ai-worker
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/copy-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/scroll-area/index.js';
import { componentPartial, WebComponent } from 'uwc';
import { isArray, isNumber, isString } from 'uwc/core/utilities.js';
import { fileIcon } from 'uwc/file-kind.js';
const ACTION_ICON = {
	created: 'file-plus',
	edited: 'file-pen',
	deleted: 'file-x',
	renamed: 'file-symlink',
	moved: 'folder-input',
};
const ACTION_LABEL = {
	created: 'Created',
	edited: 'Edited',
	deleted: 'Deleted',
	renamed: 'Renamed',
	moved: 'Moved',
};
function lineCount(value) {
	if (!isNumber(value) || !Number.isFinite(value)) {
		return null;
	}
	return value;
}
function addedLabel(value) {
	return `+${value}`;
}
function removedLabel(value) {
	return `\u2212${value}`;
}
function actionIcon(action) {
	if (isString(action) && ACTION_ICON[action]) {
		return ACTION_ICON[action];
	}
	return 'file';
}
function actionLabel(action) {
	if (isString(action) && ACTION_LABEL[action]) {
		return ACTION_LABEL[action];
	}
	if (isString(action) && action.length > 0) {
		return action;
	}
	return 'Changed';
}
// The last slash or backslash at or before end, or -1.
function lastSeparator(text, end) {
	return Math.max(text.lastIndexOf('/', end), text.lastIndexOf('\\', end));
}
// An index file says nothing on its own (index.js, Index.tsx), so its folder names it.
function isIndexFile(baseName) {
	return baseName.toLowerCase().startsWith('index.');
}
/*
 * A path's folder, and the muted lead and the bold name its line shows. An
 * index file's folder leaves the lead and joins the name: modal/index.js. The
 * folder is the real one, so a rename is told from a move by where the file
 * is, never by where its line turns bold.
 */
function splitPath(filePath) {
	const text = isString(filePath) ? filePath : '';
	const cut = lastSeparator(text, text.length);
	let nameCut = cut;
	if (cut > 0 && isIndexFile(text.slice(cut + 1))) {
		nameCut = lastSeparator(text, cut - 1);
	}
	return {
		directory: text.slice(0, cut + 1),
		lead: text.slice(0, nameCut + 1),
		baseName: text.slice(nameCut + 1),
	};
}
// The whole of a cut path: where it was, then where it is, for a rename or a move.
function pathTooltip(fromPath, filePath, showFrom) {
	return showFrom ? `${fromPath} → ${filePath}` : filePath;
}
// A plain path repeats its line, so it shows only while the line is cut. A rename adds the old path and always shows.
function pathCut(showFrom) {
	return showFrom ? false : '.file-edits-to';
}
// What a row event carries: the path and the action as the item gave them.
function rowDetail(item) {
	return {
		path: isString(item?.path) ? item.path : '',
		action: isString(item?.action) ? item.action : '',
	};
}
/*
 * The row's name. The copy button's label replaces the row's content as its
 * name, so it says what a press does and then what the row shows: the action,
 * where the file was, and the counts.
 */
function rowName(filePath, actionWord, previousPath, counts) {
	let rowLabel = `Copy path ${filePath}. ${actionWord}`;
	if (previousPath.length > 0) {
		rowLabel += ` from ${previousPath}`;
	}
	if (counts.length > 0) {
		rowLabel += `, ${counts}`;
	}
	return rowLabel;
}
// The open button's name says which file it opens; its tooltip says Open.
function openAria(filePath) {
	return {
		label: `Open ${filePath}`,
	};
}
export class UIFileEdits extends WebComponent {
	static url = import.meta.url;
	static styles = {
		chatRow: '../../core/dom/chat-row.css',
		fileEdits: './index.css',
	};
	static state = {
		items: [],
		title: '',
		expanded: false,
		/*
		 * Bound on the open list, the summary included: a CSS length, or a number
		 * of pixels. A longer list scrolls under the summary. Empty leaves the
		 * list as tall as its rows, for an owner that already scrolls.
		 */
		maxHeight: '18rem',
		/*
		 * True puts an open button beside each row's copy, which sends
		 * file-edits:open for the host to open the file. A deleted file has none.
		 */
		openable: false,
	};
	onConnect() {
		super.onConnect();
		this.observe(['openable'], this.reapplyRows);
	}
	// A write to a key every row reads patches the rows on screen in place.
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	/**
	 * The list's keys a row reads. The list merges them over the item renderFile
	 * draws from.
	 * @returns {object} The keys the row takes from the list.
	 */
	fileRowState() {
		return {
			openable: this.state.openable === true,
		};
	}
	fileItems() {
		const items = this.state.items;
		if (!isArray(items)) {
			return [];
		}
		return items;
	}
	get fileCount() {
		return this.fileItems().length;
	}
	get listEmpty() {
		return this.fileCount === 0;
	}
	// One file is shown as its own row, so there is no list to open.
	get isSingle() {
		return this.fileCount === 1;
	}
	get isShown() {
		if (this.listEmpty || this.isSingle) {
			return false;
		}
		return this.state.expanded === true;
	}
	// The lone row lives in the body, so the body stays live while it shows that row.
	get bodyInert() {
		if (this.isSingle) {
			return false;
		}
		return this.isShown !== true;
	}
	get expandedFlag() {
		if (this.isShown === true) {
			return 'true';
		}
		return 'false';
	}
	get headingText() {
		const heading = this.state.title;
		if (isString(heading) && heading.length > 0) {
			return heading;
		}
		const count = this.fileCount;
		if (count === 0) {
			return 'No files changed';
		}
		if (count === 1) {
			return '1 file changed';
		}
		return `${count} files changed`;
	}
	sumLines(key) {
		const items = this.fileItems();
		const count = items.length;
		let total = 0;
		let seen = false;
		for (let index = 0; index < count; index += 1) {
			const value = lineCount(items[index]?.[key]);
			if (value === null) {
				continue;
			}
			seen = true;
			total += value;
		}
		if (!seen) {
			return null;
		}
		return total;
	}
	get addedTotalText() {
		const total = this.sumLines('added');
		if (total === null) {
			return '';
		}
		return addedLabel(total);
	}
	get removedTotalText() {
		const total = this.sumLines('removed');
		if (total === null) {
			return '';
		}
		return removedLabel(total);
	}
	get addedTotalHidden() {
		return this.addedTotalText.length === 0;
	}
	get removedTotalHidden() {
		return this.removedTotalText.length === 0;
	}
	get totalsHidden() {
		if (this.addedTotalHidden && this.removedTotalHidden) {
			return true;
		}
		return false;
	}
	handleToggle() {
		if (this.listEmpty || this.isSingle) {
			return;
		}
		this.state.expanded = this.state.expanded !== true;
	}
	// Both row handlers are bound in the row partial, so each is given its item. The open button sends the open.
	handleOpen(domEvent, item) {
		this.emit('file-edits:open', rowDetail(item));
	}
	/*
	 * The row's ui-copy-button owns the clipboard write, the check and the
	 * announcement, and reports only a write that landed.
	 */
	handleCopy(domEvent, item) {
		this.emit('file-edits:copy', rowDetail(item));
	}
	/*
	 * The from path, arrow, directory, tool, counts and open button stay hidden
	 * attributes (keep:light): a row function takes no part, and each flag is the
	 * row's own value.
	 */
	renderFile(item) {
		const filePath = isString(item?.path) ? item.path : '';
		const action = isString(item?.action) ? item.action : '';
		const fromPath = isString(item?.from) ? item.from : '';
		const toolText = isString(item?.tool) ? item.tool : '';
		const destination = splitPath(filePath);
		const previous = splitPath(fromPath);
		const added = lineCount(item?.added);
		const removed = lineCount(item?.removed);
		// A rename or a move names where the file was. Only a move changes its folder, so only a move shows the new one.
		const showFrom = fromPath.length > 0 && fromPath !== filePath;
		const nameOnly = showFrom && previous.directory === destination.directory;
		// git calls a move a rename; the row says which it was. The open payload keeps the action as given.
		const shownAction = action === 'renamed' && showFrom && !nameOnly ? 'moved' : action;
		const addedText = added === null ? '' : addedLabel(added);
		const removedText = removed === null ? '' : removedLabel(removed);
		const countsText = `${addedText} ${removedText}`.trim();
		// A deleted file has nothing to open. Its row keeps the button's room, so every copy glyph stays in one column.
		const openVoid = action === 'deleted';
		/*
		 * A partial, not componentHTML: the row's tooltips and its copy event are
		 * behaviors. The row is a ui-copy-button whose value is the path: where the
		 * file is now, so a rename or a move copies the new path. A press copies,
		 * and the open button follows it, outside it, since a button never holds
		 * another. The data attributes on that host are style hooks; the events
		 * read the item.
		 */
		return componentPartial`
			<li class="file-edits-item" data-direction="row" data-align="center" data-gap="2xs">
				<ui-copy-button class="file-edits-row" data-flex="1" data-action=${action} data-path=${filePath}
					.state.value=${filePath}
					.state.display=${'icon'}
					.state.text=${rowName(filePath, actionLabel(shownAction), showFrom ? fromPath : '', countsText)}
					.state.copiedText=${'Path copied'}
					@copy-button:copy=${this.handleCopy}>
					<span class="file-edits-face" data-direction="row" data-align="center" data-gap="xs" data-flex="1">
						<ui-icon class="file-edits-action" data-shrink="0" .state.name=${actionIcon(shownAction)} .state.size=${'xs'} tooltip=${actionLabel(shownAction)}></ui-icon>
						<ui-icon class="file-edits-kind" data-shrink="0" .state.name=${fileIcon('', filePath)} .state.size=${'sm'}></ui-icon>
						<span class="file-edits-path" data-direction="row" data-align="center" data-gap="2xs" data-flex="1" tooltip=${pathTooltip(fromPath, filePath, showFrom)} tooltipVerbatim tooltipCut=${pathCut(showFrom)}>
							<span class="file-edits-from truncate-start" ?hidden=${!showFrom}><bdi><span class="file-edits-dir">${previous.lead}</span><span class="file-edits-base">${previous.baseName}</span></bdi></span>
							<ui-icon class="file-edits-arrow" data-shrink="0" .state.name=${'arrow-right'} .state.size=${'xs'} ?hidden=${!showFrom}></ui-icon>
							<span class="file-edits-to truncate-start" ?data-name-only=${nameOnly}><bdi><span class="file-edits-dir" ?hidden=${nameOnly}>${destination.lead}</span><span class="file-edits-base">${destination.baseName}</span></bdi></span>
						</span>
						<span class="file-edits-tool" data-shrink="0" ?hidden=${toolText.length === 0}>${toolText}</span>
						<span class="file-edits-counts" data-direction="row" data-align="baseline" data-gap="xs" data-shrink="0" ?hidden=${addedText.length === 0 && removedText.length === 0}>
							<span class="file-edits-added" ?hidden=${addedText.length === 0}>${addedText}</span>
							<span class="file-edits-removed" ?hidden=${removedText.length === 0}>${removedText}</span>
						</span>
					</span>
				</ui-copy-button>
				<ui-icon-button class="file-edits-open" data-shrink="0"
					.state.icon=${'square-arrow-out-up-right'}
					.state.tooltip=${'Open'}
					.state.aria=${openAria(filePath)}
					.state.size=${'sm'}
					?hidden=${item?.openable !== true}
					?data-void=${openVoid}
					?inert=${openVoid}
					@click=${this.handleOpen}></ui-icon-button>
			</li>
		`;
	}
	/*
	 * The summary is the core .header-glass and lies over the top of the body.
	 * The rows start one summary down and scroll under it in a ui-scroll-area,
	 * which keeps a focused row clear of it and reports its edges, so the sheet
	 * can shade the summary while rows are beneath it.
	 *
	 * One file is its own row. data-single hides the summary and the body shows
	 * that row in the summary's place. The body drops data-collapse, so it is a
	 * plain box: when a second file arrives it becomes the list closed or open at
	 * once, instead of collapsing from the height of the new rows. The same list
	 * spot paints both forms, so the first row stays mounted across the change.
	 */
	render() {
		this.html`
			<section class="file-edits" data-chat-row ?data-expanded=${this.isShown} ?data-empty=${this.listEmpty} ?data-single=${this.isSingle}>
				${this.summaryPart}
				<div class="file-edits-body" data-chat-body ?data-collapse=${!this.isSingle} ?data-open=${this.isShown} ?inert=${this.bodyInert}>
					<div class="file-edits-body-inner" data-chat-body-inner data-collapse-inner>
						<ui-scroll-area class="file-edits-scroll" .state.maxHeight=${this.state.maxHeight} .state.fade=${'end'} .state.adaptiveFade=${true} .state.reportEdges=${true} .state.scrollPaddingStart=${'var(--file-edits-head-size)'}>
							<div class="file-edits-body-pad" data-chat-pad>
								<ul class="file-edits-list" data-direction="column" data-gap="2xs">${this.list('items', this.renderFile, {
									rowState: this.fileRowState,
								})}</ul>
							</div>
						</ui-scroll-area>
					</div>
				</div>
			</section>
		`;
	}
	// The summary is in the DOM only while there is a list to head: one file shows as its own row.
	summaryPart() {
		if (this.isSingle) {
			return '';
		}
		return this.htmlElement`
			<div class="file-edits-summary header-glass" data-chat-summary data-direction="row" data-align="stretch">
				<button type="button" class="file-edits-toggle" data-chat-toggle data-direction="row" data-align="center" data-gap="sm" data-flex="1" aria-expanded=${this.expandedFlag} @click=${this.handleToggle}>
					<ui-icon class="file-edits-mark" data-shrink="0" .state.name=${'files'} .state.size=${'sm'}></ui-icon>
					<span class="file-edits-heading truncate" data-flex="1">${this.headingText}</span>
					${this.totalsPart}
					${this.chevronPart}
				</button>
			</div>
		`;
	}
	// The line totals are in the DOM only while some file gave a count.
	totalsPart() {
		if (this.totalsHidden) {
			return '';
		}
		return this.htmlElement`
			<span class="file-edits-totals" data-direction="row" data-align="baseline" data-gap="xs" data-shrink="0">
				${this.addedTotalPart}
				${this.removedTotalPart}
			</span>
		`;
	}
	// The added total is in the DOM only while some file counted added lines.
	addedTotalPart() {
		if (this.addedTotalHidden) {
			return '';
		}
		return this.htmlElement`<span class="file-edits-added">${this.addedTotalText}</span>`;
	}
	// The removed total is in the DOM only while some file counted removed lines.
	removedTotalPart() {
		if (this.removedTotalHidden) {
			return '';
		}
		return this.htmlElement`<span class="file-edits-removed">${this.removedTotalText}</span>`;
	}
	// The disclosure chevron is in the DOM only while there is a list to open.
	chevronPart() {
		if (this.listEmpty) {
			return '';
		}
		return this.htmlElement`<ui-icon class="file-edits-chevron" data-chat-chevron data-shrink="0" .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>`;
	}
}
customElements.define('ui-file-edits', UIFileEdits);
