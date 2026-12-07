/**
 * <i0-component name="source-list" tag="ui-source-list" version="1.2.5">
 *
 * NAME: source-list
 * TAG: ui-source-list
 * CATEGORY: base>data>lists
 * TAGS: sources, links, references, files, citations
 * VERSION: 1.2.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A compact list of sources: other items, files and links, each a row
 * with its kind's glyph and a label. A link opens in a new tab. An item
 * or a file emits source-list:open. A source that cannot be followed is
 * muted words.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-source-list
 *   .state.items=${this.state.sources}
 *   .state.itemLabels=${this.state.cardLabels}></ui-source-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   sources: [
 *     {
 *       id: 's1',
 *       kind: 'item',
 *       target: 'gasket',
 *     },
 *     {
 *       id: 's2',
 *       kind: 'file',
 *       target: 'specs/pump-manual.pdf',
 *     },
 *     {
 *       id: 's3',
 *       kind: 'link',
 *       target: 'https://example.com/parts',
 *     },
 *   ],
 *   cardLabels: {
 *     gasket: 'Order 40mm gasket',
 *   },
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * source-list:open { item:object, index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-ai-sources
 * ui-attachment
 * ui-ai-context
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Thomas Marchi
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { componentPartial, WebComponent } from 'uwc';
import { linkHref, urlHost } from 'uwc/core/net/url.js';
import { isArray, isPlainObject } from 'uwc/core/utilities.js';
import { fileBaseName, fileIcon } from 'uwc/file-kind.js';
/* The kinds a source can be. Any other kind, or none, is read as a link. */
const SOURCE_KINDS = new Set([
	'item',
	'file',
	'link',
]);
/* The glyph of a kind when the source names none. A file's comes from its name. */
const KIND_ICONS = Object.freeze({
	item: 'square-kanban',
	link: 'link',
});
/* A source that cannot be followed shows a broken link, whatever its kind. */
const UNAVAILABLE_ICON = 'unlink';
/* A file target may be a URL, and its query and fragment are not the file's name. */
const QUERY_OR_FRAGMENT = /[?#]/u;
/* A record with no sources lists this one empty array, so a binding never sees a new one. */
const NO_SOURCES = Object.freeze([]);
/* The button tones a row takes. muted rests in the muted ink and lights under the pointer. */
const ROW_TONES = new Set([
	'neutral',
	'muted',
]);
/**
 * The sources a record holds, such as a card's: its array, else one shared
 * empty array.
 * @param {*} value - The record's sources.
 * @returns {Array<object>} The sources.
 */
export function sourcesOf(value) {
	return isArray(value) ? value : NO_SOURCES;
}
/**
 * The kind a source is read as.
 * @param {object} source - A source.
 * @returns {string} item, file or link.
 */
export function sourceKind(source) {
	const kind = source?.kind;
	if (SOURCE_KINDS.has(kind)) {
		return kind;
	}
	return 'link';
}
/**
 * The source's target, trimmed.
 * @param {object} source - A source.
 * @returns {string} The target, or ''.
 */
export function sourceTarget(source) {
	return String(source?.target ?? '').trim();
}
function filePath(target) {
	return target.split(QUERY_OR_FRAGMENT)[0];
}
/*
 * An item's label in the map. Own keys only, so an id such as constructor
 * never reads a property every object has.
 */
function itemLabelOf(itemLabels, target) {
	if (!isPlainObject(itemLabels) || !Object.hasOwn(itemLabels, target)) {
		return '';
	}
	return String(itemLabels[target] ?? '').trim();
}
/**
 * The words a source shows when it has no label: an item's label from the
 * map, a file's name, a link's host. The target when there is none of those.
 * @param {object} source - A source.
 * @param {object|null} [itemLabels] - Item labels by id, or null.
 * @returns {string} The derived label.
 */
export function sourceDefaultLabel(source, itemLabels = null) {
	const target = sourceTarget(source);
	switch (sourceKind(source)) {
		case 'item': {
			return itemLabelOf(itemLabels, target) || target;
		}
		case 'file': {
			return fileBaseName(filePath(target)) || target;
		}
		default: {
			return urlHost(target) || target;
		}
	}
}
/**
 * The words a source shows: its own label, else the derived one.
 * @param {object} source - A source.
 * @param {object|null} [itemLabels] - Item labels by id, or null.
 * @returns {string} The label.
 */
export function sourceLabel(source, itemLabels = null) {
	const label = String(source?.label ?? '').trim();
	if (label) {
		return label;
	}
	return sourceDefaultLabel(source, itemLabels);
}
/**
 * The glyph a source shows: its own icon, else its kind's. A file's glyph
 * follows its name, the way ui-attachment's does.
 * @param {object} source - A source.
 * @returns {string} A ui-icon name.
 */
export function sourceIcon(source) {
	const icon = String(source?.icon ?? '').trim();
	if (icon) {
		return icon;
	}
	const kind = sourceKind(source);
	if (kind === 'file') {
		return fileIcon('', filePath(sourceTarget(source)));
	}
	return KIND_ICONS[kind];
}
/**
 * Whether a source can be followed. An item can while the map holds its id,
 * or while there is no map to look in. A file can while it has a target. A
 * link can while its target is a safe link.
 * @param {object} source - A source.
 * @param {object|null} [itemLabels] - Item labels by id, or null.
 * @returns {boolean} Whether the row is live.
 */
export function sourceAvailable(source, itemLabels = null) {
	const target = sourceTarget(source);
	if (target === '') {
		return false;
	}
	switch (sourceKind(source)) {
		case 'item': {
			return !isPlainObject(itemLabels) || Object.hasOwn(itemLabels, target);
		}
		case 'file': {
			return true;
		}
		default: {
			return linkHref(target) !== '';
		}
	}
}
export class UISourceList extends WebComponent {
	static url = import.meta.url;
	static styles = {
		sourceList: './index.css',
	};
	static state = {
		items: [],
		itemLabels: null,
		unavailableText: 'Unavailable',
		// neutral, or muted for rows that sit beside other content, such as on a card.
		tone: 'neutral',
		aria: {
			label: 'Sources',
		},
	};
	/*
	 * rowState hands each row what it shows, worked out from the source and
	 * the map, so nothing is written onto the caller's sources. motion plays an
	 * intro on a source that arrives and an outro on one that leaves.
	 */
	listOptions = {
		rowState: this.rowView,
		motion: true,
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'itemLabels',
			'unavailableText',
			'tone',
		], this.syncRows);
	}
	// A rename or a delete elsewhere changes the map, not the sources, so the rows already on screen are told.
	syncRows() {
		this.list('items')?.reapplyRowState();
	}
	/**
	 * What one row shows. face is link for a link, open for an item or a file,
	 * and unavailable for a source that cannot be followed.
	 * @param {object} source - The source.
	 * @param {number} index - Its place in items.
	 * @returns {object} The row's view.
	 */
	rowView(source, index) {
		const itemLabels = this.state.itemLabels;
		const kind = sourceKind(source);
		const text = sourceLabel(source, itemLabels);
		const target = sourceTarget(source);
		// The tooltip says where a file or a link goes. An item's label is the whole of it, so it has none.
		const hint = kind === 'item' ? '' : target;
		if (sourceAvailable(source, itemLabels) !== true) {
			return {
				index,
				face: 'unavailable',
				text,
				glyph: UNAVAILABLE_ICON,
				hint,
				note: this.state.unavailableText,
			};
		}
		// The words after the label, such as a file's size. A row with none shows nothing there.
		const detail = String(source?.detail ?? '').trim();
		return {
			index,
			face: kind === 'link' ? 'link' : 'open',
			text,
			glyph: sourceIcon(source),
			href: kind === 'link' ? linkHref(target) : '',
			hint,
			detail,
			hideDetail: detail === '',
			tone: ROW_TONES.has(this.state.tone) ? this.state.tone : 'neutral',
		};
	}
	/*
	 * An item or a file is a button, and the page decides what opening it
	 * does. The source is the caller's own, copied, so a listener that keeps
	 * it holds a plain object.
	 */
	handleSourceOpen(domEvent, source, index) {
		this.emit('source-list:open', {
			item: {
				...source,
			},
			index,
		});
	}
	/*
	 * Partial rows, because each row carries a tooltip. The view is plain
	 * values from rowView. A row whose face changes takes the other template,
	 * and the list puts the new node in its place. The detail keeps ?hidden
	 * (keep:light): a row is built once from its view and takes no part.
	 */
	renderSource(view) {
		if (view.face === 'open') {
			return componentPartial`<li class="source-list-item">
				<button class="source-list-row" type="button" tooltip=${view.hint}
					data-variant="ghost" data-tone=${view.tone} data-size="xs"
					data-direction="row" data-align="center" data-justify="start" data-gap="sm"
					@click=${this.handleSourceOpen}>
					<ui-icon class="source-list-icon" data-flex="none" .state.name=${view.glyph} .state.size=${'xs'}></ui-icon>
					<span class="source-list-label truncate" data-flex="1">${view.text}</span>
					<span class="source-list-detail" data-flex="none" ?hidden=${view.hideDetail}>${view.detail}</span>
				</button>
			</li>`;
		}
		if (view.face === 'link') {
			return componentPartial`<li class="source-list-item">
				<a class="source-list-row" href=${view.href} target="_blank" rel="noopener noreferrer" tooltip=${view.hint}
					data-variant="ghost" data-tone=${view.tone} data-size="xs"
					data-direction="row" data-align="center" data-justify="start" data-gap="sm">
					<ui-icon class="source-list-icon" data-flex="none" .state.name=${view.glyph} .state.size=${'xs'}></ui-icon>
					<span class="source-list-label truncate" data-flex="1">${view.text}</span>
					<span class="source-list-detail" data-flex="none" ?hidden=${view.hideDetail}>${view.detail}</span>
					<ui-icon class="source-list-go" data-flex="none" .state.name=${'arrow-up-right'} .state.size=${'xs'}></ui-icon>
				</a>
			</li>`;
		}
		return componentPartial`<li class="source-list-item">
			<span class="source-list-row" data-unavailable tooltip=${view.hint}
				data-direction="row" data-align="center" data-gap="sm">
				<ui-icon class="source-list-icon" data-flex="none" .state.name=${view.glyph} .state.size=${'xs'}></ui-icon>
				<span class="source-list-label truncate" data-flex="1">${view.text}</span>
				<span class="source-list-note" data-flex="none">${view.note}</span>
			</span>
		</li>`;
	}
	render() {
		this.html`
			<ul class="source-list" role="list" aria=${this.state.aria} data-direction="column" data-gap="2xs">
				${this.list('items', this.renderSource, this.listOptions)}
			</ul>
		`;
	}
}
customElements.define('ui-source-list', UISourceList);
