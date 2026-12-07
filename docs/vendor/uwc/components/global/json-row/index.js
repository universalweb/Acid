/**
 * <i0-component name="json-row" tag="ui-json-row" version="1.2.3">
 *
 * NAME: json-row
 * TAG: ui-json-row
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-json-row — one flat row of a ui-json-inspector tree. It carries
 * only primitive display fields (key label, preview, value type, value
 * text, depth, path), never the live subtree, and owns its caret, its
 * three copy buttons (the path, the value, or both) and their copied
 * flash; a click asks for the opposite state through json-row:toggle.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-json-inspector .data=${this.state.payload} .state.expandDepth=${1}></ui-json-inspector>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The inspector renders one ui-json-row per visible node.
 * // json-row:toggle detail.data is path, expanded. The inspector owns the toggle.
 * static state = {
 *   payload: {
 *     block: {
 *       height: 4182907,
 *     },
 *   },
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * json-row:toggle { path:string, expanded }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-json-inspector
 * ui-copy-button
 * ui-button
 * ui-disclosure-arrow
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/copy-button/index.js';
import 'uwc/disclosure-arrow/index.js';
import { WebComponent } from 'uwc';
import { stopEvent } from 'uwc/core/events/handlers.js';
export class UIJsonRow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		jsonRow: './index.css',
	};
	static state = {
		keyLabel: '',
		isIndex: false,
		preview: '',
		valueType: 'string',
		depth: 0,
		expandable: false,
		expanded: false,
		path: '',
		// The full value as text, for the path-and-value copy. The inspector writes it.
		valueText: '',
		childCount: 0,
		matched: false,
		copyPath: true,
	};
	// The row asks for the opposite state; the inspector owns what is shown.
	handleToggle() {
		if (this.state.expandable !== true) {
			return;
		}
		this.emit('json-row:toggle', {
			path: this.state.path,
			expanded: this.state.expanded !== true,
		});
	}
	indentVar() {
		return `--depth:${this.state.depth}`;
	}
	ariaLevel() {
		return this.state.depth + 1;
	}
	ariaExpanded() {
		return this.state.expandable ? String(this.state.expanded) : null;
	}
	isLeaf() {
		return this.state.expandable !== true;
	}
	// The caret is the row's keyboard toggle, so it carries a name rather than aria-hidden. A leaf's has none.
	caretAria() {
		let label = null;
		if (this.state.expandable === true) {
			label = `${this.state.expanded ? 'Collapse' : 'Expand'} ${this.state.keyLabel}`;
		}
		return {
			label,
		};
	}
	copyHidden() {
		return this.state.copyPath !== true;
	}
	// The copy at the row's end: the path, then the value, as the row shows them.
	pathAndValue() {
		return `${this.state.path}: ${this.state.valueText}`;
	}
	/*
	 * The row toggles on a click anywhere in the row. The composed click is
	 * retargeted to this host; stopping it on a copy control keeps the row
	 * from opening.
	 */
	render() {
		this.html`
			<div class="json-row" data-direction="row" data-align="center" data-gap="sm" role="treeitem" data-type=${this.state.valueType} ?data-matched=${this.state.matched}
				aria-level=${this.ariaLevel} aria-expanded=${this.ariaExpanded} style=${this.indentVar}
				@click=${this.handleToggle}>
				<ui-button class="json-row-caret" ?data-leaf=${this.isLeaf} .state.variant=${'ghost'} .state.tone=${'muted'} .state.size=${'xs'} .state.disabled=${this.isLeaf} .state.aria=${this.caretAria}>
					<ui-disclosure-arrow slot="lead" .state.expanded=${this.state.expanded} .state.size=${'xs'}></ui-disclosure-arrow>
				</ui-button>
				${this.pathCopyPart}
				<span class="json-row-key" ?data-index=${this.state.isIndex}>${this.state.keyLabel}</span>
				<span class="json-row-separator">:</span>
				${this.valueCopyPart}
				<span class="json-row-value" data-type=${this.state.valueType}>${this.state.preview}</span>
				${this.bothCopyPart}
			</div>
		`;
	}
	// The three copies are in the DOM only while copyPath is on.
	pathCopyPart() {
		if (this.copyHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-copy-button
				class="json-row-copy json-row-copy-path"
				.state.value=${this.state.path}
				.state.display=${'icon'}
				.state.text=${'Copy path'}
				@click=${stopEvent}>
			</ui-copy-button>
		`;
	}
	valueCopyPart() {
		if (this.copyHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-copy-button
				class="json-row-copy json-row-copy-value"
				.state.value=${this.state.valueText}
				.state.display=${'icon'}
				.state.text=${'Copy value'}
				@click=${stopEvent}>
			</ui-copy-button>
		`;
	}
	bothCopyPart() {
		if (this.copyHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-copy-button
				class="json-row-copy json-row-copy-both"
				.state.value=${this.pathAndValue}
				.state.display=${'icon'}
				.state.text=${'Copy path and value'}
				@click=${stopEvent}>
			</ui-copy-button>
		`;
	}
}
customElements.define('ui-json-row', UIJsonRow);
