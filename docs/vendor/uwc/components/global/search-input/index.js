/**
 * <i0-component name="search-input" tag="ui-search-input" version="2.0.0">
 *
 * NAME: search-input
 * TAG: ui-search-input
 * VERSION: 2.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-search-input — A search field. It is a ui-input wrapper pinned to
 * type=search. Leading search glyph, a trailing clear (a
 * ui-icon-button) when non-empty, optional loading spinner. Debounced
 * `search-input:search` (default 250ms) plus live `search-input:input`.
 * Enter → `search-input:submit`. Escape clears the query unless
 * escapeClears is false. iconFace replaces the field with a search icon
 * that opens it in a ui-popover, and an accent dot sits on that icon
 * while a query is set.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-search-input
 *   .state.value=${this.state.query}
 *   .state.placeholder=${'Filter'}
 *   @search-input:input=${this.handleQuery}></ui-search-input>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // search-input:input detail.data is value.
 * static state = {
 *   query: '',
 * };
 * handleQuery(domEvent) {
 *   this.state.query = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * search-input:input { value:string }
 * search-input:change { value:string }
 * search-input:search { value:string }
 * search-input:submit { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-popover
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/input/index.js';
import 'uwc/popover/index.js';
import { FormControl, hasValue, isNumber } from 'uwc';
import { playClearMotion } from 'uwc/core/forms/clearMotion.js';
const DEFAULT_DEBOUNCE = 250;
export class UISearchInput extends FormControl {
	static url = import.meta.url;
	static styles = {
		searchInput: './index.css',
	};
	static state = {
		placeholder: 'Search…',
		// The inner field's autocomplete token: 'off' keeps the browser's list of past searches closed.
		autocomplete: '',
		size: 'md',
		tone: 'default',
		loading: false,
		debounce: DEFAULT_DEBOUNCE,
		tooltip: '',
		/*
		 * A search icon that opens the field in a popover, for a toolbar with
		 * no room for the field. The icon carries a dot while a query is set,
		 * and the placeholder is its tooltip and its name.
		 */
		iconFace: false,
		// Where the iconFace popover lines up under the icon: start, center or end.
		align: 'start',
		/*
		 * A search icon that grows into the field in place, for a toolbar that
		 * shows the field only while it is in use. The field stays open while it
		 * has focus or holds a query, and folds back to the icon once it is empty
		 * and focus leaves it, or on Escape. iconFace wins when both are set.
		 */
		expandable: false,
		// True from a press on the growing face's icon until focus leaves the search. The search writes it.
		expanded: false,
		/*
		 * Escape clears a query first. false leaves Escape to whatever holds
		 * the field, as a palette that closes on it does.
		 */
		escapeClears: true,
		// True while the clear motion plays. The search writes it.
		clearing: false,
		// The face the field shows, 'field', 'icon' or 'expand'. syncFace sets it from iconFace and expandable.
		face: 'field',
	};
	/* The clear button stays a hidden attribute (keep:focus): its own press, handleClear, clears the value that hides it, so removal would drop the focus the press holds. */
	hideClear() {
		const value = this.state.value;
		return !(hasValue(value) && value !== '');
	}
	hideSpinner() {
		return this.state.loading !== true;
	}
	onConnect() {
		super.onConnect();
		this.syncFace();
		this.observe([
			'iconFace',
			'expandable',
		], this.syncFace);
		this.on('keydown', this.handleKeydown);
	}
	/*
	 * The field lives in one face at a time. A face that changes, live or
	 * while the field was away, gives up its root first, so the other face's
	 * spot builds its own instead of taking the node this one is about to
	 * clear, and validity is read again from the new field, which is where
	 * focus lands on a failed check. The new face starts folded.
	 */
	syncFace() {
		const face = this.pickFace();
		if (face !== this.state.face) {
			if (this.refs.search) {
				this.releaseHtmlElement(this.refs.search);
				this.scheduleConstraintSync();
			}
			this.assignState({
				face,
				expanded: false,
			});
		}
		this.setAttribute('data-face', face);
	}
	// The popover icon, the icon that grows, or the plain field.
	pickFace() {
		if (this.state.iconFace === true) {
			return 'icon';
		}
		return this.state.expandable === true ? 'expand' : 'field';
	}
	hasQuery() {
		return !this.hideClear();
	}
	/**
	 * Focus the inner field. The host itself is not in the tab order. A folded
	 * growing face opens first, so the caret lands a frame later.
	 * @returns {void}
	 */
	focus() {
		if (this.state.face === 'expand' && this.expandShut()) {
			this.expand();
			return;
		}
		this.refs.field?.focus();
	}
	/**
	 * The inner ui-input, whose report is this control's validity.
	 * @returns {FormControl|null} The field, or null before the first render.
	 */
	nestedControl() {
		return this.refs.field ?? null;
	}
	/**
	 * Open the growing face and put the caret in the field. The field leaves
	 * inert on the next paint, and only then can it take the caret.
	 * @returns {Promise<void>}
	 */
	async expand() {
		if (this.state.face !== 'expand' || this.controlDisabled()) {
			return;
		}
		this.state.expanded = true;
		await this.nextFrame();
		if (this.expandOpen()) {
			this.refs.field?.focus();
		}
	}
	// Open while the field has focus or holds a query, so a query written from code shows.
	expandOpen() {
		return this.state.expanded === true || String(this.state.value ?? '').trim() !== '';
	}
	// A folded field takes no caret and no press: the icon is the control.
	expandShut() {
		return !this.expandOpen();
	}
	expandedFlag() {
		return this.expandOpen() ? 'true' : 'false';
	}
	// The open field covers the icon, so the icon leaves the tab order.
	openerTabIndex() {
		return this.expandOpen() ? -1 : 0;
	}
	openerTip() {
		return this.state.tooltip || this.state.placeholder;
	}
	handleExpand(domEvent) {
		domEvent.stopPropagation();
		this.expand();
	}
	// Focus that reaches the field keeps it open, however it came: a press, Tab or a script.
	handleExpandFocusIn(domEvent) {
		if (this.refs.grow?.contains(domEvent.target) !== true) {
			return;
		}
		this.state.expanded = true;
	}
	// Focus that leaves the search folds an empty field back to its icon. The clear and the icon are inside it.
	handleExpandFocusOut(domEvent) {
		const next = domEvent.relatedTarget;
		if (next && this.refs.expand?.contains(next) === true) {
			return;
		}
		this.state.expanded = false;
	}
	/*
	 * Escape on an open, empty field folds it back to its icon. The icon takes
	 * the focus first, so the caret never drops to the page and the leaving
	 * focus does not fold the field a second time.
	 */
	foldOnEscape(domEvent) {
		if (this.state.face !== 'expand' || this.state.expanded !== true) {
			return;
		}
		domEvent.preventDefault();
		this.refs.opener?.focus();
		this.state.expanded = false;
	}
	handleInput(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value ?? '';
		this.state.value = value;
		this.emit('search-input:input', {
			value,
		});
		this.armSearch();
	}
	handleChange(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value ?? '';
		this.state.value = value;
		this.emit('search-input:change', {
			value,
		});
	}
	armSearch() {
		const delay = this.state.debounce;
		const ms = isNumber(delay) && delay > 0 ? delay : 0;
		if (ms === 0) {
			this.searchTimer?.clear();
			this.emitSearch(this);
			return;
		}
		(this.searchTimer ??= this.createTimeout(this.emitSearch, ms)).run(undefined, ms);
	}
	emitSearch(component) {
		const host = component || this;
		host.emit('search-input:search', {
			value: host.state.value,
		});
	}
	/*
	 * The text sweeps out toward the clear and the clear turns away
	 * (playClearMotion), then the field empties and the placeholder returns.
	 */
	async handleClear() {
		if (this.controlDisabled()) {
			return;
		}
		this.searchTimer?.clear();
		const played = await playClearMotion(this, this.refs.field?.validityAnchor?.());
		if (!played) {
			return;
		}
		this.assignState({
			value: '',
			clearing: false,
		});
		this.emit('search-input:input', {
			value: '',
		});
		this.emit('search-input:change', {
			value: '',
		});
		this.emit('search-input:search', {
			value: '',
		});
		// The growing face stays open while it has focus, so the caret goes back into the field.
		if (this.state.face === 'expand') {
			this.refs.field?.focus();
		}
	}
	handleKeydown(domEvent) {
		if (this.controlDisabled()) {
			return;
		}
		if (domEvent.key === 'Escape') {
			if (this.state.value === '') {
				this.foldOnEscape(domEvent);
				return;
			}
			if (this.state.escapeClears === false) {
				return;
			}
			domEvent.preventDefault();
			this.handleClear();
			return;
		}
		if (domEvent.key === 'Enter') {
			this.searchTimer?.clear();
			this.emit('search-input:submit', {
				value: this.state.value,
			});
		}
	}
	// The popover has opened, so its field is there to take the caret.
	handleFaceOpen() {
		this.refs.field?.focus();
	}
	inlineField() {
		return this.state.face === 'field' ? this.fieldElement() : '';
	}
	popoverField() {
		return this.state.face === 'icon' ? this.fieldElement() : '';
	}
	expandField() {
		return this.state.face === 'expand' ? this.fieldElement() : '';
	}
	/*
	 * The icon face: a ghost search icon whose popover holds the field. A dot
	 * on the icon's corner shows while a query is set, so a closed search
	 * still reads as on.
	 */
	iconFaceElement() {
		if (this.state.face !== 'icon') {
			return '';
		}
		return this.htmlElement`<ui-popover class="search-input-pop" ?data-active=${this.hasQuery}
			.state.text=${this.state.placeholder}
			.state.tooltip=${this.state.tooltip || this.state.placeholder}
			.state.triggerIcon=${'search'}
			.state.triggerVariant=${'ghost'}
			.state.triggerSize=${this.state.size}
			.state.align=${this.state.align}
			@popover:open=${this.handleFaceOpen}>${this.popoverField}</ui-popover>`;
	}
	/*
	 * The growing face: the search icon, and the field folded to nothing beside
	 * it on the core inline collapse. The two share one cell, so the field grows
	 * out from under the icon and its own glyph lands where the icon's stood.
	 */
	expandFaceElement() {
		if (this.state.face !== 'expand') {
			return '';
		}
		return this.htmlElement`<div class="search-input-expand" #expand data-size=${this.state.size} ?data-open=${this.expandOpen}
			@focusin=${this.handleExpandFocusIn}
			@focusout=${this.handleExpandFocusOut}>
			<ui-icon-button class="search-input-opener" #opener
				.state.icon=${'search'}
				.state.size=${this.state.size}
				.state.tooltip=${this.openerTip}
				.state.expanded=${this.expandedFlag}
				.state.tabIndex=${this.openerTabIndex}
				.state.disabled=${this.controlDisabled}
				@icon-button:click=${this.handleExpand}></ui-icon-button>
			<div class="search-input-grow" #grow data-collapse="inline" data-collapse-fade ?data-open=${this.expandOpen} ?inert=${this.expandShut}>
				<div class="search-input-grow-inner" data-collapse-inner>${this.expandField}</div>
			</div>
		</div>`;
	}
	render() {
		this.html`${this.iconFaceElement}${this.expandFaceElement}${this.inlineField}`;
	}
	spinnerPart() {
		if (this.hideSpinner()) {
			return '';
		}
		return this.htmlElement`<ui-icon slot="trailing" class="search-input-spin" data-shrink="0" .state.name=${'loader-circle'} .state.size=${'sm'} .state.spin=${true}></ui-icon>`;
	}
	// One call site, so one cached root: the inline face, the popover or the growing face holds it.
	fieldElement() {
		return this.htmlElement`
			<search class="block search-input-search" #search>
				<ui-input #field class="search-input-field" ?data-clearing=${this.state.clearing}
					.state.type=${'search'}
					.state.value=${this.state.value}
					.state.name=${this.state.name}
					.state.placeholder=${this.state.placeholder}
					.state.size=${this.state.size}
					.state.tone=${this.state.tone}
					.state.disabled=${this.controlDisabled}
					.state.required=${this.state.required}
					.state.autocomplete=${this.state.autocomplete}
					.state.tooltip=${this.state.tooltip}
					.state.placeholderCase=${'none'}
					@input:input=${this.handleInput}
					@input:change=${this.handleChange}>
					<ui-icon slot="leading" data-shrink="0" .state.name=${'search'} .state.size=${'sm'} .state.tone=${'muted'}></ui-icon>
					${this.spinnerPart}
					<ui-icon-button slot="trailing" class="search-input-clear" .state.icon=${'x'} .state.size=${'xs'} .state.iconSize=${'sm'} .state.tone=${'muted'} .state.circle=${true} .state.tooltip=${'Clear search'} .state.disabled=${this.controlDisabled} ?hidden=${this.hideClear} ?data-clearing=${this.state.clearing} @icon-button:click=${this.handleClear}></ui-icon-button>
					<slot name="trailing" slot="trailing"></slot>
				</ui-input>
			</search>
		`;
	}
}
customElements.define('ui-search-input', UISearchInput);
