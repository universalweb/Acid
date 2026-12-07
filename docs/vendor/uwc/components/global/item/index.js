/**
 * <i0-component name="item" tag="ui-item" version="1.1.10">
 *
 * NAME: item
 * TAG: ui-item
 * VERSION: 1.1.10
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Versatile media / title / description / actions row. Slots are media,
 * title, description, and actions; enumerated dims ride as data-*
 * attributes. Opt-in grip, in-place edit, and a check or switch choice
 * card. Reorder stays on the owner. checked and edited text are item
 * data; dragHandle, dragHandleOnly, control, and controlPosition are
 * presentation. current is the selected row in a set. A click, a
 * double-click or a drag does not select the words of an interactive or
 * linked row's main face, or of a choice card anywhere; an interactive
 * row's header, actions and footer text still selects, and so does an
 * open editor's field. Padding reads --item-padding-block and
 * --item-padding-inline, with each size as the fallback, so the host
 * may set either property, including 0. Gap stays on data-gap.
 * --item-border-width defaults to 1px; set 0 when the card already has
 * a border. --item-copy-gap defaults to --space-2.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-item .state.heading=${'Inbox'} .state.description=${'No new mail'}
 *     .state.variant=${'outline'} .state.icon=${'inbox'}>
 *     <ui-button slot="actions" .state.text=${'Open'}></ui-button>
 *   </ui-item>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIItem } from './index.js';
 *   const host = new UIItem({
 *     heading: 'Inbox',
 *     description: 'No new mail',
 *     variant: 'outline',
 *     interactive: true,
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * item:select { value:string, heading:string }
 * item:grab { value:string, heading:string, clientX:number, clientY:number, pointerId:number }
 * item:edit { field:string, value:string, heading:string }
 * item:change { value:string, heading:string, checked }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/checkbox/index.js';
import 'uwc/icon/index.js';
import 'uwc/inplace/index.js';
import 'uwc/switch/index.js';
import {
	composeAria,
	isSlotFilled,
	syncSlotPresence,
	WebComponent,
} from 'uwc';
import { isEmpty, isTrue } from 'uwc/core/utilities.js';
export class UIItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		item: './index.css',
	};
	static state = {
		heading: '',
		description: '',
		variant: 'default',
		size: 'default',
		align: 'center',
		interactive: false,
		/* Selected row in a set. Distinct from the choice-control checked flag. */
		current: false,
		disabled: false,
		href: '',
		target: '',
		value: '',
		icon: '',
		mediaVariant: 'default',
		/*
		 * Off by default so an existing row keeps its markup.
		 * dragHandle, dragHandleOnly, control, and controlPosition are
		 * presentation: the owner passes them, the caller's item does not.
		 */
		dragHandle: false,
		dragHandleOnly: false,
		editable: false,
		control: '',
		controlPosition: 'end',
		checked: false,
		/*
		 * Author aria. label replaces the name the row's words give its choice control.
		 */
		aria: {},
		/*
		 * Written once the title or description slot holds content: the slot then
		 * replaces that field's editor for good, so a slotchange during the swap
		 * cannot mount it again. State, because the faces are bare method-ref
		 * spots that re-run only on the state they read. A page does not bind them.
		 */
		titleSlotted: false,
		descriptionSlotted: false,
	};
	onConnect() {
		this.observe([
			'variant',
			'size',
			'align',
			'interactive',
			'current',
			'disabled',
			'checked',
			'href',
			'dragHandleOnly',
			'control',
			'controlPosition',
		], this.syncHost);
		this.observe('icon', this.syncSlotFlags);
		this.observe('editable', this.retireFilledEditors);
		this.syncHost();
	}
	onRendered() {
		this.syncSlotFlags();
		this.retireFilledEditors();
	}
	syncHost() {
		this.dataset.variant = this.state.variant || 'default';
		this.dataset.size = this.state.size || 'default';
		this.dataset.align = this.state.align || 'center';
		this.toggleAttribute('data-interactive', this.isInteractive());
		this.toggleAttribute('data-current', isTrue(this.state.current));
		this.toggleAttribute('data-disabled', isTrue(this.state.disabled));
		// Owners paint a selected row from the host. Absent when unchecked.
		this.toggleAttribute('data-checked', isTrue(this.state.checked));
		this.syncControlAttrs();
	}
	/**
	 * Host flags for the grip opt-out and the choice control.
	 * Absent when the ability is off, so the default attribute set stays put.
	 * @returns {void}
	 */
	syncControlAttrs() {
		if (isTrue(this.state.dragHandleOnly)) {
			this.setAttribute('data-drag-handle-only', '');
		} else {
			this.removeAttribute('data-drag-handle-only');
		}
		const kind = this.controlKind();
		if (kind) {
			this.dataset.control = kind;
			this.dataset.controlPosition = this.controlEdge();
			return;
		}
		this.removeAttribute('data-control');
		this.removeAttribute('data-control-position');
	}
	/**
	 * @returns {''|'check'|'switch'}
	 */
	controlKind() {
		if (this.state.control === 'check' || this.state.control === 'switch') {
			return this.state.control;
		}
		return '';
	}
	/**
	 * @returns {boolean}
	 */
	hasControl() {
		return this.controlKind() !== '';
	}
	/**
	 * @returns {boolean}
	 */
	controlIsSwitch() {
		return this.controlKind() === 'switch';
	}
	/**
	 * End matches the choice card: copy, then the switch.
	 * @returns {'start'|'end'}
	 */
	controlEdge() {
		if (this.state.controlPosition === 'start') {
			return 'start';
		}
		return 'end';
	}
	/**
	 * @returns {'sm'|'md'}
	 */
	controlSize() {
		if (this.state.size === 'xs' || this.state.size === 'sm') {
			return 'sm';
		}
		return 'md';
	}
	/**
	 * Words that name the choice control. The heading, otherwise the description.
	 * @returns {string|undefined} Name, or undefined when the row has no words.
	 */
	controlName() {
		const heading = String(this.state.heading ?? '').trim();
		if (heading) {
			return heading;
		}
		const description = String(this.state.description ?? '').trim();
		if (description) {
			return description;
		}
		return undefined;
	}
	/**
	 * The choice control is named by the row's words. The author's `aria.label` replaces them.
	 * @returns {object} Screen-reader attributes for the checkbox or switch.
	 */
	controlAria() {
		return composeAria({
			label: this.controlName(),
		}, this.state.aria, null);
	}
	/**
	 * A press that belongs to the grip, the check, the switch, or an editor.
	 * The row must not toggle or select on top of that control.
	 * @param {Event} domEvent
	 * @returns {boolean}
	 */
	pressIsNested(domEvent) {
		const path = domEvent.composedPath();
		const count = path.length;
		for (let index = 0; index < count; index += 1) {
			const node = path[index];
			const tag = node?.localName;
			if (tag === 'ui-checkbox' || tag === 'ui-switch' || tag === 'ui-inplace' || tag === 'input' || tag === 'textarea') {
				return true;
			}
			if (node?.classList?.contains('item-grip') === true || node?.classList?.contains('item-actions') === true) {
				return true;
			}
			if (tag === 'button' || tag === 'ui-button') {
				return true;
			}
			if (tag === 'a' && node.classList?.contains('item-main') !== true) {
				return true;
			}
		}
		return false;
	}
	/**
	 * @param {boolean} checked
	 * @returns {void}
	 */
	applyChecked(checked) {
		this.state.checked = checked;
		this.emit('item:change', {
			value: this.state.value,
			heading: this.state.heading,
			checked,
		});
	}
	/**
	 * The card click toggles. The native control keeps its own keyboard,
	 * so a press that started inside it is left alone.
	 * @param {MouseEvent} domEvent
	 * @returns {void}
	 */
	handleCardClick(domEvent) {
		if (!this.hasControl() || this.hasHref() || isTrue(this.state.disabled)) {
			return;
		}
		if (this.pressIsNested(domEvent)) {
			return;
		}
		this.applyChecked(!isTrue(this.state.checked));
	}
	/**
	 * @param {Event} domEvent
	 * @returns {void}
	 */
	handleControlChange(domEvent) {
		if (isTrue(this.state.disabled) || !this.hasControl()) {
			return;
		}
		domEvent.stopPropagation();
		this.applyChecked(Boolean(domEvent.detail?.data?.checked));
	}
	/**
	 * Signal the press. The owner decides whether the row moves.
	 * @param {PointerEvent} domEvent
	 * @returns {void}
	 */
	handleGripDown(domEvent) {
		if (domEvent.button != null && domEvent.button !== 0) {
			return;
		}
		if (isTrue(this.state.disabled) || !isTrue(this.state.dragHandle)) {
			return;
		}
		domEvent.preventDefault();
		domEvent.stopPropagation();
		/*
		 * A dispatched pointer has no active id, and setPointerCapture throws.
		 * A real press still captures so the owner can track it.
		 */
		const grip = domEvent.currentTarget;
		if (domEvent.isTrusted === true && grip && domEvent.pointerId != null) {
			grip.setPointerCapture(domEvent.pointerId);
		}
		this.emit('item:grab', {
			value: this.state.value,
			heading: this.state.heading,
			clientX: domEvent.clientX,
			clientY: domEvent.clientY,
			pointerId: domEvent.pointerId,
		});
	}
	/**
	 * @returns {boolean}
	 */
	showGrip() {
		return isTrue(this.state.dragHandle);
	}
	/**
	 * Grip button, or nothing. The hole rebinds when the flag flips.
	 * @returns {Element|string}
	 */
	gripFace() {
		if (!this.showGrip()) {
			return '';
		}
		return this.htmlElement`
			<button
				type="button"
				class="item-grip"
				data-drag-handle
				aria-label="Drag to reorder"
				?disabled=${isTrue(this.state.disabled)}
				@pointerdown=${this.handleGripDown}>
				<ui-icon .state.name=${'grip-vertical'} .state.size=${'sm'}></ui-icon>
			</button>
		`;
	}
	/**
	 * @param {'start'|'end'} edge
	 * @returns {boolean}
	 */
	controlOnEdge(edge) {
		return this.hasControl() && this.controlEdge() === edge;
	}
	/**
	 * Labelless check. One cached element, moved between the edge holes.
	 * @returns {Element}
	 */
	checkFace() {
		return this.htmlElement`
			<ui-checkbox
				class="item-control"
				.state.checked=${isTrue(this.state.checked)}
				.state.disabled=${isTrue(this.state.disabled)}
				.state.size=${this.controlSize()}
				.state.aria=${this.controlAria()}
				@checkbox:change=${this.handleControlChange}></ui-checkbox>
		`;
	}
	/**
	 * Labelless switch. Same cache rule as the check.
	 * @returns {Element}
	 */
	switchFace() {
		return this.htmlElement`
			<ui-switch
				class="item-control"
				.state.checked=${isTrue(this.state.checked)}
				.state.disabled=${isTrue(this.state.disabled)}
				.state.size=${this.controlSize()}
				.state.aria=${this.controlAria()}
				@switch:change=${this.handleControlChange}></ui-switch>
		`;
	}
	/**
	 * Choice control for one edge. The other edge stays empty.
	 * @param {'start'|'end'} edge
	 * @returns {Element|string}
	 */
	controlFace(edge) {
		if (!this.controlOnEdge(edge)) {
			return '';
		}
		if (this.controlIsSwitch()) {
			return this.switchFace();
		}
		return this.checkFace();
	}
	/**
	 * Start-edge control. Bare so a control or edge change re-runs the spot.
	 * @returns {Element|string}
	 */
	controlAtStart() {
		return this.controlFace('start');
	}
	/**
	 * End-edge control. Bare so a control or edge change re-runs the spot.
	 * @returns {Element|string}
	 */
	controlAtEnd() {
		return this.controlFace('end');
	}
	/**
	 * @param {Event} domEvent
	 * @param {'heading'|'description'} field
	 * @returns {void}
	 */
	commitEdit(domEvent, field) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value ?? '';
		if (field === 'description') {
			this.state.description = value;
		} else {
			this.state.heading = value;
		}
		this.emit('item:edit', {
			field,
			value,
			heading: this.state.heading,
		});
	}
	/**
	 * @param {Event} domEvent
	 * @returns {void}
	 */
	handleHeadingSave(domEvent) {
		this.commitEdit(domEvent, 'heading');
	}
	/**
	 * @param {Event} domEvent
	 * @returns {void}
	 */
	handleDescriptionSave(domEvent) {
		this.commitEdit(domEvent, 'description');
	}
	/**
	 * The field's mounted in-place editor. A retired editor's cached root keeps
	 * its ref while it is swapped out of the tree, so only a connected one counts.
	 * @param {'heading'|'description'} field - The field whose editor to find.
	 * @returns {Element|null} The mounted ui-inplace, or null when none is in the tree.
	 */
	editorFor(field) {
		const editor = field === 'heading' ? this.refs.item_editor_title : this.refs.item_editor_description;
		return editor?.isConnected === true ? editor : null;
	}
	/**
	 * Plain display does not open itself. Resolve the editor when the press
	 * happens so a patched row cannot keep a stale node.
	 * @param {Event} domEvent
	 * @param {'heading'|'description'} field
	 * @returns {void}
	 */
	openFieldEditor(domEvent, field) {
		if (!isTrue(this.state.editable) || isTrue(this.state.disabled)) {
			return;
		}
		if (field === 'heading' && this.state.titleSlotted === true) {
			return;
		}
		if (field === 'description' && this.state.descriptionSlotted === true) {
			return;
		}
		const editor = this.editorFor(field);
		if (!editor || editor.state?.active === true) {
			return;
		}
		domEvent.stopPropagation();
		domEvent.preventDefault();
		// The item names the value; ui-inplace writes it into the input or textarea.
		editor.state.value = field === 'heading' ? (this.state.heading ?? '') : (this.state.description ?? '');
		editor.open();
	}
	/**
	 * @param {Event} domEvent
	 * @returns {void}
	 */
	openHeadingEditor(domEvent) {
		this.openFieldEditor(domEvent, 'heading');
	}
	/**
	 * @param {Event} domEvent
	 * @returns {void}
	 */
	openDescriptionEditor(domEvent) {
		this.openFieldEditor(domEvent, 'description');
	}
	/**
	 * A filled title or description slot replaces the editor.
	 * Once filled, stay on the slot so a slotchange during the swap cannot
	 * mount the editor again. The flags are state, so every face that reads
	 * them re-runs on the write.
	 * @returns {void}
	 */
	retireFilledEditors() {
		if (!isTrue(this.state.editable)) {
			return;
		}
		if (this.state.titleSlotted !== true && isSlotFilled(this.refs.title)) {
			this.state.titleSlotted = true;
		}
		if (this.state.descriptionSlotted !== true && isSlotFilled(this.refs.description)) {
			this.state.descriptionSlotted = true;
		}
	}
	/**
	 * @returns {void}
	 */
	onTitleSlot() {
		this.retireFilledEditors();
		this.syncSlotFlags();
	}
	/**
	 * @returns {void}
	 */
	onDescriptionSlot() {
		this.retireFilledEditors();
		this.syncSlotFlags();
	}
	/**
	 * @returns {boolean}
	 */
	showHeadingEditor() {
		return isTrue(this.state.editable) && this.state.titleSlotted !== true;
	}
	/**
	 * @returns {boolean}
	 */
	showDescriptionEditor() {
		return isTrue(this.state.editable) && this.state.descriptionSlotted !== true;
	}
	/**
	 * While the editor is up the slot fallback stays blank. isSlotFilled
	 * counts a non-blank assigned text node, and the heading painted by the
	 * editor must not count as a caller assignment.
	 * @returns {string}
	 */
	titleText() {
		if (this.showHeadingEditor()) {
			return '';
		}
		return this.state.heading ?? '';
	}
	/**
	 * @returns {string}
	 */
	descriptionText() {
		if (this.showDescriptionEditor()) {
			return '';
		}
		return this.state.description ?? '';
	}
	/**
	 * @returns {Element|string}
	 */
	headingEditor() {
		if (!this.showHeadingEditor()) {
			return '';
		}
		return this.htmlElement`
			<ui-inplace
				#item_editor_title
				class="item-editor"
				.state.value=${this.state.heading ?? ''}
				.state.display=${'plain'}
				.state.saveOnBlur=${true}
				.state.disabled=${isTrue(this.state.disabled)}
				@inplace:save=${this.handleHeadingSave}>
				<span slot="display">${this.state.heading ?? ''}</span>
				<input aria-label="Title" dir="auto">
			</ui-inplace>
		`;
	}
	/**
	 * @returns {Element|string}
	 */
	descriptionEditor() {
		if (!this.showDescriptionEditor()) {
			return '';
		}
		return this.htmlElement`
			<ui-inplace
				#item_editor_description
				class="item-editor"
				.state.value=${this.state.description ?? ''}
				.state.display=${'plain'}
				.state.saveOnBlur=${true}
				.state.disabled=${isTrue(this.state.disabled)}
				@inplace:save=${this.handleDescriptionSave}>
				<span slot="display">${this.state.description ?? ''}</span>
				<textarea aria-label="Description" dir="auto"></textarea>
			</ui-inplace>
		`;
	}
	/**
	 * An empty title or description still takes the column gap. The wrapper
	 * paints only when the slot, the state copy, or the editor fills it.
	 * @param {HTMLSlotElement|undefined} slot - Title or description slot.
	 * @param {string} copy - Heading or description state.
	 * @param {boolean} editorOpen - The in-place editor is mounted in the wrapper.
	 * @returns {boolean} Whether the wrapper should paint.
	 */
	copyFilled(slot, copy, editorOpen) {
		if (isSlotFilled(slot)) {
			return true;
		}
		if (editorOpen === true) {
			return true;
		}
		return !isEmpty(String(copy ?? '').trim());
	}
	syncSlotFlags() {
		syncSlotPresence(this, this.refs.header, this.refs.header_wrap, 'data-has-header');
		syncSlotPresence(this, this.refs.footer, this.refs.footer_wrap, 'data-has-footer');
		syncSlotPresence(this, this.refs.actions, this.refs.actions_wrap, 'data-has-actions');
		const mediaFilled = isSlotFilled(this.refs.media) || !this.hideIcon();
		syncSlotPresence(this, this.refs.media, this.refs.media_wrap, 'data-has-media', mediaFilled);
		const titleFilled = this.copyFilled(this.refs.title, this.state.heading, this.showHeadingEditor());
		syncSlotPresence(this, this.refs.title, this.refs.title_wrap, 'data-has-title', titleFilled);
		const descriptionFilled = this.copyFilled(this.refs.description, this.state.description, this.showDescriptionEditor());
		syncSlotPresence(this, this.refs.description, this.refs.description_wrap, 'data-has-description', descriptionFilled);
	}
	hasHref() {
		return !isEmpty(String(this.state.href ?? '').trim());
	}
	isInteractive() {
		return isTrue(this.state.interactive) || this.hasHref();
	}
	hideIcon() {
		return isEmpty(this.state.icon);
	}
	sizeGap() {
		switch (this.state.size) {
			case 'xs': {
				return 'xs';
			}
			case 'sm': {
				return 'sm';
			}
			default: {
				return 'md';
			}
		}
	}
	iconSize() {
		if (this.state.size === 'default') {
			return 'md';
		}
		return 'sm';
	}
	/**
	 * Selected marker for the activating element. False removes the attribute.
	 * @returns {'true'|false} Current marker, or false when the row is idle.
	 */
	currentToken() {
		if (isTrue(this.state.current)) {
			return 'true';
		}
		return false;
	}
	/**
	 * Idle interactive rows take the shared wash. A current row omits it:
	 * the wash lives in uwc.util and would replace the selected fill.
	 * @returns {'wash hairline'|''|false} Hover recipe, or false when the row is selected.
	 */
	hoverToken() {
		if (isTrue(this.state.current)) {
			return false;
		}
		if (this.isInteractive() && !isTrue(this.state.disabled)) {
			return 'wash hairline';
		}
		return '';
	}
	mainRole() {
		if (this.hasHref()) {
			return undefined;
		}
		if (isTrue(this.state.interactive) || this.hasControl()) {
			return 'button';
		}
		return undefined;
	}
	mainTabIndex() {
		if (isTrue(this.state.disabled)) {
			return '-1';
		}
		if (this.hasHref()) {
			return undefined;
		}
		if (isTrue(this.state.interactive) || this.hasControl()) {
			return '0';
		}
		return undefined;
	}
	linkRel() {
		if (this.state.target === '_blank') {
			return 'noopener noreferrer';
		}
		return undefined;
	}
	handleActivate(domEvent) {
		const key = domEvent.key;
		const isToggleKey = domEvent.type === 'keydown' && (key === 'Enter' || key === ' ');
		/*
		 * Enter and Space activate. Any other key, Escape included, belongs
		 * to the layer under the row. A disabled row still swallows the
		 * activation keys so they do not follow a link.
		 */
		if (domEvent.type === 'keydown' && isToggleKey !== true) {
			return;
		}
		if (isTrue(this.state.disabled)) {
			domEvent.preventDefault();
			return;
		}
		if (this.pressIsNested(domEvent)) {
			return;
		}
		if (isToggleKey) {
			domEvent.preventDefault();
		}
		/*
		 * A control owns activation. Click toggles from the card handler so
		 * this method does not also emit item:select. Enter and Space land
		 * here because the row itself is focusable.
		 */
		if (this.hasControl() && !this.hasHref()) {
			if (isToggleKey) {
				this.applyChecked(!isTrue(this.state.checked));
			}
			return;
		}
		/* A display row is not a control. Only interactive or href activates. */
		if (!this.isInteractive()) {
			return;
		}
		this.emit('item:select', {
			value: this.state.value,
			heading: this.state.heading,
		});
	}
	/**
	 * The hit target is a div or an anchor. Those cannot be one element,
	 * so only that root swaps. Grip and the choice control stay siblings,
	 * outside the anchor.
	 * @returns {Element}
	 */
	mainFace() {
		if (this.hasHref()) {
			return this.linkedMain();
		}
		return this.plainMain();
	}
	/**
	 * @returns {Element}
	 */
	plainMain() {
		return this.htmlElement`
			<div
				class="item-main"
				data-direction="row"
				data-align=${this.state.align || 'center'}
				data-gap=${this.sizeGap}
				role=${this.mainRole}
				tabindex=${this.mainTabIndex}
				aria-current=${this.currentToken}
				aria-disabled=${isTrue(this.state.disabled) ? 'true' : 'false'}
				@click=${this.handleActivate}
				@keydown=${this.handleActivate}>
				${this.mediaFace()}${this.contentFace()}
			</div>
		`;
	}
	/**
	 * @returns {Element}
	 */
	linkedMain() {
		return this.htmlElement`
			<a
				class="item-main"
				data-interactive
				data-direction="row"
				data-align=${this.state.align || 'center'}
				data-gap=${this.sizeGap}
				href=${this.state.href}
				target=${this.state.target || undefined}
				rel=${this.linkRel}
				aria-current=${this.currentToken}
				aria-disabled=${isTrue(this.state.disabled) ? 'true' : 'false'}
				tabindex=${this.mainTabIndex}
				@click=${this.handleActivate}>
				${this.mediaFace()}${this.contentFace()}
			</a>
		`;
	}
	/**
	 * @returns {Element}
	 */
	mediaFace() {
		return this.htmlElement`
			<div
				class="item-media"
				hidden
				#media_wrap
				data-direction="row"
				data-align="center"
				data-variant=${this.state.mediaVariant || 'default'}>
				${this.iconPart}
				<slot name="media" #media @slotchange=${this.syncSlotFlags}></slot>
			</div>
		`;
	}
	// The glyph is in the DOM only while the item has an icon. It reads state alone.
	iconPart() {
		if (this.hideIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon .state.name=${this.state.icon} .state.size=${this.iconSize}></ui-icon>`;
	}
	/**
	 * @returns {Element}
	 */
	contentFace() {
		return this.htmlElement`
			<div class="item-content" data-direction="column">
				<div
					class="item-title"
					hidden
					#title_wrap
					?data-editing=${this.showHeadingEditor}
					@click=${this.openHeadingEditor}>
					<slot name="title" #title @slotchange=${this.onTitleSlot}>${this.titleText()}</slot>
					${this.headingEditor()}
				</div>
				<p
					class="item-description"
					hidden
					#description_wrap
					?data-editing=${this.showDescriptionEditor}
					@click=${this.openDescriptionEditor}>
					<slot name="description" #description @slotchange=${this.onDescriptionSlot}>${this.descriptionText()}</slot>
					${this.descriptionEditor()}
				</p>
				<slot></slot>
			</div>
		`;
	}
	render() {
		this.html`
			<div
				class="item"
				data-hover=${this.hoverToken}
				data-variant=${this.state.variant || 'default'}
				data-size=${this.state.size || 'default'}
				@click=${this.handleCardClick}>
				<div
					class="item-header"
					hidden
					#header_wrap
					data-direction="row"
					data-align="center"
					data-justify="between"
					data-gap="sm">
					<slot name="header" #header @slotchange=${this.syncSlotFlags}></slot>
				</div>
				<div
					class="item-body"
					data-direction="row"
					data-align=${this.state.align || 'center'}
					data-gap=${this.sizeGap}>
					${this.gripFace}${this.controlAtStart}${this.mainFace}${this.controlAtEnd}
					<div
						class="item-actions"
						hidden
						#actions_wrap
						data-direction="row"
						data-align="center"
						data-gap="xs">
						<slot name="actions" #actions @slotchange=${this.syncSlotFlags}></slot>
					</div>
				</div>
				<div
					class="item-footer"
					hidden
					#footer_wrap
					data-direction="row"
					data-align="center"
					data-justify="between"
					data-gap="sm">
					<slot name="footer" #footer @slotchange=${this.syncSlotFlags}></slot>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-item', UIItem);
