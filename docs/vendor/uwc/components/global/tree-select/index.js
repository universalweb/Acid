/**
 * <i0-component name="tree-select" tag="ui-tree-select" version="1.2.0">
 *
 * NAME: tree-select
 * TAG: ui-tree-select
 * VERSION: 1.2.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-tree-select — form select over hierarchical tree data. Trigger +
 * overlay; the panel hosts <ui-tree> (no second flatten). The panel is
 * `popover="auto"` so it paints in the top layer (escapes preview
 * `.demo` paint-contain / overflow clip).
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-tree-select
 *   .state.items=${this.state.nodes}
 *   .state.placeholder=${'Pick a file'}
 *   .state.value=${this.state.path}
 *   @tree-select:change=${this.handlePick}></ui-tree-select>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // tree-select:change detail.data is value, item.
 * static state = {
 *   path: '',
 *   nodes: [
 *     {
 *       id: 'core',
 *       label: 'Core',
 *       children: [
 *         {
 *           id: 'base',
 *           label: 'base.js',
 *         },
 *       ],
 *     },
 *   ],
 * };
 * handlePick(domEvent) {
 *   this.state.path = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tree-select:input { value:string }
 * tree-select:change { value:string, item:object }
 * tree-select:open { open }
 * tree-select:close { open }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	applyOpenFlag,
	FormControl,
	writeOpenFlag,
} from 'uwc';
import { hideOverlay, positionOverlayWhenReady } from 'uwc/core/dom/anchor.js';
import { SurfaceController } from 'uwc/core/dom/surfaceController.js';
import { isEmpty, isString } from 'uwc/core/utilities.js';
import {
	displayPath,
	findTreeItem,
	nodeAt,
	pathFor,
	treeItemValue,
} from 'uwc/tree/index.js';
const OPEN_FLAG = {
	show: 'showFromOpenFlag',
	hide: 'hideFromOpenFlag',
	isOpen: 'panelOpen',
};
export class UITreeSelect extends FormControl {
	static url = import.meta.url;
	static styles = {
		popoverMotion: '../../core/dom/popover-motion.css',
		treeSelect: './index.css',
	};
	static state = {
		items: [],
		placeholder: 'Select…',
		open: false,
		query: '',
		expandDepth: 1,
		branchPress: 'toggle',
		emptyMessage: 'No matches.',
	};
	onConnect() {
		super.onConnect();
		this.observe('open', this.syncOpenFlag);
	}
	/**
	 * The trigger. The bubble focuses it.
	 * @returns {HTMLButtonElement|null} The button.
	 */
	validityAnchor() {
		return this.refs.trigger ?? null;
	}
	onRendered() {
		this.syncOpenFlag();
	}
	onDisconnect() {
		this.surfaceCtl?.detach();
	}
	// The open panel is one layer: Escape and a scroll close it. The popover is auto, so the browser handles a press outside.
	surfaceControl() {
		this.surfaceCtl ??= new SurfaceController(this, {
			surfaceRef: 'surface',
			closeMethod: 'closeList',
			openMethod: 'panelOpen',
			esc: true,
			outside: false,
		});
		return this.surfaceCtl;
	}
	positionPanel() {
		positionOverlayWhenReady(this.refs.surface, this.refs.trigger, {
			placement: 'bottom-start',
			offset: 6,
			matchWidth: true,
		});
	}
	handleBeforeToggle(domEvent) {
		if (domEvent.newState === 'open') {
			hideOverlay(this.refs.surface);
		}
	}
	handleToggle(domEvent) {
		writeOpenFlag(this, domEvent);
		if (domEvent.newState === 'open') {
			this.positionPanel();
			this.emit('tree-select:open', {
				open: true,
			});
			this.surfaceControl().attach();
			return;
		}
		this.emit('tree-select:close', {
			open: false,
		});
		this.surfaceCtl?.detach();
	}
	openList() {
		if (this.controlDisabled() === true) {
			return;
		}
		hideOverlay(this.refs.surface);
		this.showSurfacePopover(this.refs.surface);
	}
	closeList() {
		this.hideSurfacePopover(this.refs.surface);
	}
	showFromOpenFlag() {
		hideOverlay(this.refs.surface);
		this.showSurfacePopover(this.refs.surface);
	}
	hideFromOpenFlag() {
		this.hideSurfacePopover(this.refs.surface);
	}
	panelOpen() {
		return this.refs.surface?.matches(':popover-open') === true;
	}
	syncOpenFlag() {
		applyOpenFlag(this, OPEN_FLAG);
	}
	handleQuery(domEvent) {
		domEvent.stopPropagation();
		this.state.query = domEvent.target.value;
		this.openList();
		this.emit('tree-select:input', {
			value: this.state.query,
		});
	}
	handleTreeSelect(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		const data = domEvent.detail?.data;
		if (!data || data.item?.disabled === true) {
			return;
		}
		/*
		 * The event item is the inner tree's proxy. pathFor matches with ===,
		 * and each component keeps its own proxy cache, so the id is the lookup.
		 */
		const localItem = findTreeItem(this.state.items, data.id);
		let item = localItem;
		let path = '';
		if (localItem) {
			path = this.pathFor(localItem);
		}
		if (!path && isString(data.value) && isEmpty(data.value) === false) {
			path = data.value;
			if (!item) {
				item = findTreeItem(this.state.items, data.value);
			}
		}
		if (!path) {
			return;
		}
		this.state.value = path;
		this.closeList();
		this.emit('tree-select:change', {
			value: path,
			item,
		});
	}
	pathFor(node) {
		return pathFor(this.state.items, node);
	}
	nodeAt(path) {
		return nodeAt(this.state.items, path);
	}
	resolvedItem() {
		const path = this.state.value;
		const fromPath = this.nodeAt(path);
		if (fromPath) {
			return fromPath;
		}
		if (path && !String(path).includes('.')) {
			return findTreeItem(this.state.items, path);
		}
		return null;
	}
	selectedLabel() {
		const item = this.resolvedItem();
		if (!item) {
			return this.state.placeholder;
		}
		return displayPath(this.state.items, item);
	}
	isPlaceholder() {
		return !this.resolvedItem();
	}
	caretName() {
		return this.state.open ? 'chevron-up' : 'chevron-down';
	}
	treeValue() {
		const item = this.resolvedItem();
		return item ? treeItemValue(item) : '';
	}
	/*
	 * No $value on the filter. A two-way key is dropped from render deps,
	 * so the tree's filter spot stops reading query. The input takes query
	 * one way instead, so a query the page sets shows in the box.
	 */
	// @engram i0://engram/atom/huiv7k5l4qgzlfjnsjz7hxocjk — a two-way query is dropped from render deps
	render() {
		this.html`
			<div class="tree-select" ?data-disabled=${this.controlDisabled} ?data-open=${this.state.open}>
				<button type="button" class="tree-select-trigger" data-direction="row" data-align="center" data-justify="between" data-gap="sm" data-hover=${'hairline'} #trigger popovertarget="tree-select-pop"
					?disabled=${this.controlDisabled}
					aria-haspopup="tree" aria-expanded=${this.state.open ? 'true' : 'false'}>
					<span class="tree-select-label truncate" ?data-placeholder=${this.isPlaceholder}>${this.selectedLabel}</span>
					<ui-icon class="tree-select-caret" .state.name=${this.caretName} .state.size=${'sm'}></ui-icon>
				</button>
				<div class="tree-select-panel popover-motion glass" #surface id="tree-select-pop" popover="auto" role="dialog"
					@beforetoggle=${this.handleBeforeToggle}
					@toggle=${this.handleToggle}>
					<input #query class="tree-select-query" type="search" dir="auto" placeholder="Filter…" aria-label="Filter options"
						.value=${this.state.query}
						@input=${this.handleQuery}>
					<ui-tree
						.state.items=${this.state.items}
						.state.value=${this.treeValue}
						.state.filter=${this.state.query}
						.state.expandDepth=${this.state.expandDepth}							.state.branchPress=${this.state.branchPress}						.state.emptyMessage=${this.state.emptyMessage}
						@tree:select=${this.handleTreeSelect}></ui-tree>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-tree-select', UITreeSelect);
