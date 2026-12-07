/**
 * <i0-component name="inplace" tag="ui-inplace" version="1.5.4">
 *
 * NAME: inplace
 * TAG: ui-inplace
 * VERSION: 1.5.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Display/editor swap. Click or Enter on the display opens the editor
 * (button mode). Plain mode is text-only; the host calls open(). Escape
 * rides the layer stack. Optional save/cancel chrome. The editor opens
 * on state.value: an input, a textarea, an editable div
 * (contenteditable), or a component with state.value. saveOnBlur
 * commits when focus leaves the editor and its actions. Wraps any
 * slotted control, not just inputs. A key a slotted control already
 * handled (its default prevented, such as Enter on a menu row) does not
 * save or cancel, and Enter on a button, link, or menu row slotted
 * beside the field presses that control. inplace:save fires only when
 * the text changed; inplace:close carries saved, true after Save and
 * false after Cancel, so a host that edits more than the text can
 * commit or revert the rest. Closing returns focus to the display when
 * the edit held it and the display can take focus. While actions is on,
 * Save and Cancel are in the DOM only while an edit is open, so an edit
 * that never opens holds neither. With actions off, an open edit builds
 * neither. It hears its form's reset and a disabled fieldset, and it
 * submits nothing. Reset closes an open edit without saving, writes
 * back the value from the first connect, and emits inplace:reset.
 * Disabled by its own flag or by its form, the display does not open.
 * Only the form's flag closes an open edit without saving. The author's
 * flag leaves the open edit and its draft. A label around it names the
 * inplace, so label the editor with for and id, or with aria.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-inplace .state.value=${'Jane'} .state.actions=${true}>
 *     <span slot="display">Jane</span>
 *     <ui-input></ui-input>
 *   </ui-inplace>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIInplace } from './index.js';
 *   const host = new UIInplace({ value: 'Jane', actions: true });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * inplace:open { value:string }
 * inplace:close { value:string, saved }
 * inplace:save { value:string }
 * inplace:reset { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import { ValueControl } from 'uwc';
import {
	FOCUS_IN_PLACE, focusIfConnected, focusUnclaimed, hasFocusWithin,
} from 'uwc/core/dom/focus.js';
import { controlDisabledState, mayCaptureReset } from 'uwc/core/forms/formControl.js';
import { closeLayer, openLayer } from 'uwc/core/layers/layerStack.js';
import { isTrue } from 'uwc/core/utilities.js';
// A slotted editor with no assigned slot yet, in the order editorControl prefers.
const EDITOR_SELECTOR = 'input, textarea, ui-input, [contenteditable]:not([contenteditable="false"])';
/**
 * An editable div (or any element) that holds plain text, not a form value.
 * @param {Element|null|undefined} node - Slotted editor.
 * @returns {boolean} Whether the node is contenteditable.
 */
function isEditableText(node) {
	if (node?.isContentEditable === true) {
		return true;
	}
	const flag = node?.getAttribute?.('contenteditable');
	return flag != null && flag !== 'false';
}
export class UIInplace extends ValueControl {
	/*
	 * Form-associated so its form can reset it and a disabled fieldset can
	 * disable it. It attaches no internals, so it never submits: a named
	 * editor is the form's field.
	 */
	static formAssociated = true;
	static url = import.meta.url;
	static styles = {
		inplace: './index.css',
	};
	static state = {
		active: false,
		disabled: false,
		// Set by the form, not the author: a disabled fieldset, or a disabled attribute on the host.
		formDisabled: false,
		actions: false,
		// Commit when focus leaves the editor and its Save and Cancel.
		saveOnBlur: false,
		display: 'button',
	};
	snapshot = '';
	// How the open edit ended: close(true) sets it; inplace:close reports it.
	closeSaved = false;
	// The closing edit held focus, so the display takes it back once it shows.
	returnFocus = false;
	focusTimer = null;
	returnTimer = null;
	// The value a form reset writes back: state.value at the first connect.
	resetValue = '';
	// The connect generation that took resetValue (mayCaptureReset writes it).
	resetGeneration = null;
	resetTimer = null;
	get hideDisplay() {
		return isTrue(this.state.active);
	}
	get hideEditor() {
		return !isTrue(this.state.active);
	}
	get hideActions() {
		return !isTrue(this.state.active) || !isTrue(this.state.actions);
	}
	get isPlainDisplay() {
		return this.state.display === 'plain';
	}
	onConnect() {
		this.captureResetValue();
		this.setAttribute('aria-live', 'polite');
		this.observe('active', this.onActiveChange);
		this.observe('value', this.syncClosedEditor);
		this.observe([
			'disabled',
			'formDisabled',
		], this.syncDisabled);
		this.observe([
			'actions',
			'display',
		], this.syncHost);
		this.on('keydown', this.handleKeydown);
		this.on('focusout', this.handleFocusOut);
		this.syncHost();
		this.syncEditLayer();
	}
	onMount() {
		this.syncClosedEditor();
	}
	onDisconnect() {
		closeLayer(this);
	}
	/**
	 * Whether the editor is the open layer.
	 * @returns {boolean} Whether an edit is active.
	 */
	editOpen() {
		return isTrue(this.state.active);
	}
	/**
	 * Escape cancels the edit. The stack calls this with the reason.
	 * @returns {void}
	 */
	cancelEdit() {
		this.close(false);
	}
	syncEditLayer() {
		if (this.editOpen()) {
			openLayer(this, {
				close: 'cancelEdit',
				isOpen: 'editOpen',
			});
			return;
		}
		closeLayer(this);
	}
	/**
	 * Keep the value a form reset writes back: state.value at the first
	 * connect. A later connect, such as a move, keeps it.
	 * @returns {void}
	 */
	captureResetValue() {
		if (mayCaptureReset(this) !== true) {
			return;
		}
		this.resetValue = this.state.value;
	}
	/**
	 * The author flag or the form flag.
	 * @returns {boolean} True when the inplace is disabled.
	 */
	controlDisabled() {
		return controlDisabledState(this.state);
	}
	/*
	 * Either flag disables the display button and blocks the next open. A
	 * disabled fieldset also disables the editor in it, so an open edit cannot
	 * go on: it closes without saving. The author's flag leaves an open edit to
	 * its host: a card that turns read-only mid-edit keeps the draft.
	 */
	syncDisabled() {
		this.syncHost();
		if (this.state.formDisabled === true) {
			this.finishEdit(false, false);
		}
	}
	/**
	 * The form was reset. An open edit closes without saving, and the value goes
	 * back to the first connect's. A ui-input editor resets after this host, so
	 * the editor takes the value once the whole form has reset. inplace:reset
	 * carries the value for a host whose display slot shows its own copy. No
	 * inplace:save.
	 * @returns {void}
	 */
	formResetCallback() {
		this.finishEdit(false, false);
		this.state.value = this.resetValue;
		(this.resetTimer ??= this.createTimeout(UIInplace.onFormReset, 0)).run();
		this.emit('inplace:reset', {
			value: this.state.value,
		});
	}
	/**
	 * Every field of the form has reset. The closed editor takes the value.
	 * @param {UIInplace} component - The inplace whose form was reset.
	 * @returns {void}
	 */
	static onFormReset(component) {
		component.syncClosedEditor();
	}
	/**
	 * The form's disabled flag: a disabled fieldset around the inplace, or a
	 * disabled attribute on it. It does not write the author's disabled.
	 * @param {boolean} disabled - True when the form disables the inplace.
	 * @returns {void}
	 */
	formDisabledCallback(disabled) {
		this.state.formDisabled = disabled === true;
	}
	syncHost() {
		this.toggleAttribute('data-active', isTrue(this.state.active));
		this.toggleAttribute('data-disabled', this.controlDisabled());
		this.toggleAttribute('data-actions', isTrue(this.state.actions));
		this.setAttribute('data-display', this.isPlainDisplay ? 'plain' : 'button');
	}
	onActiveChange(next, previous) {
		this.syncHost();
		/*
		 * `active` is the editing flag, so membership is synced from it —
		 * not a one-shot push in open() — and a render cannot re-promote
		 * an already-open editor above a newer layer.
		 */
		this.syncEditLayer();
		if (next === true && previous !== true) {
			this.snapshot = this.state.value;
			this.closeSaved = false;
			this.seedEditor();
			this.emit('inplace:open', {
				value: this.state.value,
			});
			this.armFocus();
			return;
		}
		/*
		 * saved tells Save from Cancel even when the text did not change, so a
		 * host that edits more than the text (an icon beside the field) can
		 * commit or revert the rest. inplace:save fires only on a text change.
		 */
		if (next !== true && previous === true) {
			// A cancelled draft leaves the field: the editor holds the saved value again.
			this.syncClosedEditor();
			/*
			 * The display shows after this flush, so it takes focus on a timer.
			 * focusDisplay reads focus again when that fires, so a host handler
			 * that moves focus on inplace:close keeps it.
			 */
			if (this.returnFocus === true) {
				this.armReturnFocus();
			}
			this.emit('inplace:close', {
				value: this.state.value,
				saved: this.closeSaved,
			});
			this.closeSaved = false;
			this.returnFocus = false;
		}
	}
	armFocus() {
		(this.focusTimer ??= this.createTimeout(this.focusEditor, 0)).run();
	}
	armReturnFocus() {
		(this.returnTimer ??= this.createTimeout(this.focusDisplay, 0)).run();
	}
	editorControl(component) {
		const host = component || this;
		const assigned = host.refs.editor?.assignedElements({
			flatten: true,
		}) || [];
		const count = assigned.length;
		for (let index = 0; index < count; index += 1) {
			const node = assigned[index];
			const tag = node?.tagName;
			if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'UI-INPUT') {
				return node;
			}
			if (node?.state && node.state.value !== undefined) {
				return node;
			}
			if (isEditableText(node)) {
				return node;
			}
		}
		return host.querySelector(EDITOR_SELECTOR);
	}
	/*
	 * The editor opens on the current value, whatever kind it is. A cancelled
	 * edit, or a save the host refused, must not come back on the next open.
	 * The host sets state.value; this writes it into the editor.
	 */
	seedEditor() {
		const editor = this.editorControl();
		if (!editor) {
			return;
		}
		const value = this.state.value ?? '';
		if (editor.state && editor.state.value !== undefined) {
			editor.state.value = value;
			return;
		}
		if (isEditableText(editor)) {
			editor.textContent = value;
			return;
		}
		editor.value = value;
	}
	/*
	 * ui-inplace submits nothing: it hears its form only for a reset and a
	 * disabled fieldset. Its editor sits in the caller's light DOM, so a named
	 * input, textarea or ui-input in it is already the form's field. While no
	 * edit is open that field holds the saved value, so the form sends it,
	 * never a cancelled draft, and a required editor cleared and then cancelled
	 * does not block the form. Only a form reads a closed editor, so an editor
	 * outside one waits for the next open.
	 */
	syncClosedEditor() {
		if (this.editOpen() || !this.editorControl()?.form) {
			return;
		}
		this.seedEditor();
	}
	focusEditor(component) {
		const host = component || this;
		host.editorControl(host)?.focus?.();
	}
	/*
	 * The display is painted after the close event. Skip when the edit
	 * reopened, the host is gone, or focus already sits somewhere else.
	 */
	focusDisplay(component) {
		const host = component || this;
		if (isTrue(host.state.active) || host.isDisconnected === true || focusUnclaimed(host) !== true) {
			return;
		}
		focusIfConnected(host.displayHeir(), FOCUS_IN_PLACE);
	}
	displayHeir() {
		if (this.isPlainDisplay) {
			const assigned = this.refs.display_slot?.assignedElements({
				flatten: true,
			}) || [];
			return assigned[0] ?? null;
		}
		return this.refs.display ?? null;
	}
	readEditorValue() {
		const editor = this.editorControl();
		if (!editor) {
			return this.state.value;
		}
		if (editor.state && editor.state.value !== undefined) {
			return editor.state.value;
		}
		// Rendered text keeps the line breaks an editable div writes as <br> or <div>.
		if (isEditableText(editor)) {
			return editor.innerText ?? editor.textContent;
		}
		if (editor.value !== undefined) {
			return editor.value;
		}
		return this.state.value;
	}
	open() {
		if (this.controlDisabled() || isTrue(this.state.active)) {
			return;
		}
		this.state.active = true;
	}
	/*
	 * :focus-within is read here, while the edit is still shown. A blur
	 * close does not come through here: focus is already leaving.
	 */
	close(shouldSave) {
		this.finishEdit(shouldSave, hasFocusWithin(this));
	}
	finishEdit(shouldSave, returnFocus) {
		if (!isTrue(this.state.active)) {
			return;
		}
		this.closeSaved = shouldSave === true;
		this.returnFocus = returnFocus === true;
		if (shouldSave === true) {
			const next = this.readEditorValue();
			if (next !== this.state.value) {
				this.state.value = next;
				this.emit('inplace:save', {
					value: next,
				});
			}
		} else {
			this.state.value = this.snapshot;
		}
		this.state.active = false;
	}
	handleDisplayClick() {
		this.open();
	}
	/*
	 * Save and Cancel answer the native click, not icon-button:click. That
	 * click is composed and would reach the host, where a caller that opens
	 * the editor on click (a tag add) would open it again. It stops here.
	 */
	handleSave(domEvent) {
		domEvent?.stopPropagation();
		this.close(true);
	}
	handleCancel(domEvent) {
		domEvent?.stopPropagation();
		this.close(false);
	}
	/*
	 * A press on Save or Cancel would take focus from the editor first, and a
	 * saveOnBlur edit would commit before Cancel landed. Focus moves on
	 * mousedown, so that is the press to stop.
	 */
	keepEditorFocus(domEvent) {
		domEvent.preventDefault();
	}
	/**
	 * Whether a node that takes focus is still this edit: the host, the
	 * slotted editor, or Save and Cancel in the shadow. A browser retargets a
	 * move into the shadow to the host; the shadow check covers a node that
	 * was not retargeted.
	 * @param {EventTarget|null} node - The node taking focus.
	 * @returns {boolean} Whether focus stays in this edit.
	 */
	holdsFocus(node) {
		if (!node) {
			return false;
		}
		return node === this || this.contains(node) || this.shadowRoot?.contains(node) === true;
	}
	/*
	 * The display hides as the edit opens. WebKit can take focus off it before
	 * the editor takes it, with no related target: that blur is the open, not
	 * focus leaving the edit.
	 */
	blurFromDisplay(domEvent) {
		const face = this.displayHeir();
		return Boolean(face) && domEvent.composedPath().includes(face);
	}
	handleFocusOut(domEvent) {
		if (!isTrue(this.state.active) || !isTrue(this.state.saveOnBlur)) {
			return;
		}
		if (this.blurFromDisplay(domEvent) || this.holdsFocus(domEvent.relatedTarget)) {
			return;
		}
		// Focus is leaving, so the display must not pull it back.
		this.finishEdit(true, false);
	}
	/*
	 * The host's listener sees a key from Save or Cancel with its target
	 * retargeted to the host. Only the composed path still names the button.
	 */
	enterShouldIgnore(domEvent) {
		const target = domEvent.composedPath()[0] ?? domEvent.target;
		if (!target) {
			return false;
		}
		if (target.tagName === 'TEXTAREA' || isTrue(target.isContentEditable)) {
			return true;
		}
		/*
		 * Save, Cancel, and any button, link, or menu row slotted beside the
		 * field (an icon picker) answer Enter themselves.
		 */
		if (target.closest?.('.inplace-actions, button, a[href], [role="button"], [role="menuitem"]')) {
			return true;
		}
		return false;
	}
	enterCommits(domEvent) {
		if (domEvent.repeat) {
			return false;
		}
		if (!this.enterShouldIgnore(domEvent)) {
			return true;
		}
		return isTrue(domEvent.ctrlKey) || isTrue(domEvent.metaKey);
	}
	handleKeydown(domEvent) {
		if (!isTrue(this.state.active)) {
			return;
		}
		/*
		 * A control inside the editor already used this key: Enter on a menu
		 * row picks the row, it does not save the edit around the menu.
		 */
		if (domEvent.defaultPrevented) {
			return;
		}
		switch (domEvent.key) {
			case 'Enter': {
				if (!this.enterCommits(domEvent)) {
					return;
				}
				domEvent.preventDefault();
				domEvent.stopPropagation();
				this.close(true);
				break;
			}
			default: {
				break;
			}
		}
	}
	/*
	 * One named `display` slot. Button and plain cannot both sit in the
	 * tree — the first slot of that name would steal the assigned nodes.
	 * Both faces stay hidden attributes. The plain span is keep:slot: displayHeir
	 * reads refs.display_slot while the edit is open, and a span that is out
	 * reads nothing, so a saveOnBlur edit would close as it opens. The button is
	 * keep:focus: it holds focus as it hides, and blurFromDisplay matches its
	 * focusout through refs.display.
	 */
	displayFace() {
		if (this.isPlainDisplay) {
			return this.htmlElement`
				<span
					class="inplace-display inplace-plain"
					?hidden=${this.hideDisplay}>
					<slot #display_slot name="display">${this.state.value}</slot>
				</span>
			`;
		}
		return this.htmlElement`
			<button
				#display
				class="inplace-display"
				type="button"
				tabindex="0"
				?hidden=${this.hideDisplay}
				?disabled=${this.controlDisabled}
				@click=${this.handleDisplayClick}>
				<slot name="display">${this.state.value}</slot>
			</button>
		`;
	}
	/*
	 * Save and Cancel are in the DOM only while an edit is open with actions
	 * on, so an edit that never opens holds no buttons. The part keeps its
	 * buttons for the next open.
	 */
	actionsFace() {
		if (this.hideActions) {
			return '';
		}
		return this.htmlElement`
			<div
				class="inplace-actions"
				data-direction="row"
				data-gap="xs"
				data-align="center"
				@mousedown=${this.keepEditorFocus}>
				<ui-icon-button class="inplace-save" .state.icon=${'check'} .state.size=${'sm'} .state.iconSize=${'sm'} .state.tone=${'success'} .state.tooltip=${'Save'} @click=${this.handleSave}></ui-icon-button>
				<ui-icon-button class="inplace-cancel" .state.icon=${'x'} .state.size=${'sm'} .state.iconSize=${'sm'} .state.tone=${'danger'} .state.tooltip=${'Cancel'} @click=${this.handleCancel}></ui-icon-button>
			</div>
		`;
	}
	/*
	 * The editor stays a hidden attribute (keep:slot): editorControl reads
	 * refs.editor.assignedElements() while the edit is closed, and the focus
	 * timer needs it in the tick the edit opens.
	 */
	render() {
		this.html`
			<div class="inplace">
				${this.displayFace}
				<div class="inplace-editor" ?hidden=${this.hideEditor}>
					<slot #editor></slot>
					${this.actionsFace}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-inplace', UIInplace);
