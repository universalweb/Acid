/*
 * validityNote — the note a form control shows when its check fails.
 * Every FormControl binds it. A failed check cancels the browser's own
 * bubble and shows the shared ui-validity-note on the control instead:
 * see-through glass, the tone's glyph, and a tip toward the control's face.
 * As in the browser's own flow, the first control that fails in one check
 * takes focus and gets the note.
 * Core never imports global: the element is reached through the resolver,
 * as dialogs/confirm.js reaches its singletons. Until it is defined, and in
 * an app that cannot load it, a failed check keeps the browser's bubble.
 * Author: Thomas Marchi
 * Date: 2026-10-24
 */
import { focusIfConnected } from '../dom/focus.js';
import { resolveTag } from '../resolver.js';
const NOTE_TAG = 'ui-validity-note';
/**
 * The one note every control shares, and the listener on every control.
 */
class ValidityNotes {
	// The page's note, created on the first failed check that shows it.
	note = null;
	// The control the note is showing for.
	owner = null;
	// Whether the resolver has been asked for the element.
	requested = false;
	/*
	 * A form's check fires invalid on every failing control in tree order,
	 * in one task, and the browser reports the first. The first in a batch
	 * wins and a 0ms timer ends the batch. A microtask would not: the
	 * browser runs one between its calls to each control's listener.
	 */
	batchOpen = false;
	// FormControl.checkValidity() calls in flight. A silent check shows nothing.
	silentChecks = 0;
	static closeBatch(notes) {
		notes.batchOpen = false;
	}
	handleEvent(domEvent) {
		if (domEvent.type === 'invalid') {
			this.reportInvalid(domEvent);
			return;
		}
		const control = domEvent.currentTarget;
		if (control.validity?.valid === true) {
			this.hide(control);
		}
	}
	/**
	 * A failed check. The browser's bubble gives way to the note only once
	 * the note's element is defined.
	 * @param {Event} domEvent - The control's invalid event.
	 * @returns {void}
	 */
	reportInvalid(domEvent) {
		if (this.silentChecks > 0 || !customElements.get(NOTE_TAG)) {
			return;
		}
		domEvent.preventDefault();
		if (this.batchOpen) {
			return;
		}
		this.batchOpen = true;
		setTimeout(ValidityNotes.closeBatch, 0, this);
		const control = domEvent.currentTarget;
		// The browser focuses the first failing control; a cancelled check leaves that to the page.
		focusIfConnected(control.validityAnchor?.() ?? control);
		this.show(control);
	}
	bind(control) {
		if (!this.requested) {
			this.requested = true;
			resolveTag(NOTE_TAG);
		}
		control.addEventListener('invalid', this);
		control.addEventListener('input', this);
		control.addEventListener('change', this);
	}
	unbind(control) {
		control.removeEventListener('invalid', this);
		control.removeEventListener('input', this);
		control.removeEventListener('change', this);
		this.hide(control);
	}
	show(control) {
		const message = control?.validationMessage || '';
		if (message === '' || control.isConnected !== true || !customElements.get(NOTE_TAG)) {
			return;
		}
		if (this.owner && this.owner !== control) {
			this.note?.hide();
		}
		this.note ??= document.createElement(NOTE_TAG);
		this.owner = control;
		this.mount(control);
		this.note.show(control.validityNoteAnchor?.() ?? control, message);
	}
	hide(control) {
		if (this.owner !== control) {
			return;
		}
		this.owner = null;
		this.note?.hide();
	}
	/*
	 * The note sits in the control's own tree. An open modal dialog leaves
	 * everything outside its subtree inert, and an inert note is neither
	 * announced nor reachable. The move is a plain append, never moveBefore:
	 * Chromium can leave a popover moved with moveBefore out of the
	 * accessibility tree (notRendered) once it is shown again, and the note
	 * would go unannounced. The note is hidden before every move, so it has no
	 * open state to keep.
	 */
	mount(control) {
		const root = control.shadowRoot ?? control;
		if (this.note.parentNode !== root) {
			root.append(this.note);
		}
	}
}
const validityNotes = new ValidityNotes();
/**
 * Listen for a failed check and for the edit that clears it. The first bind
 * asks the resolver for ui-validity-note.
 * @param {Element} control - A form control.
 * @returns {void}
 */
export function bindValidityNote(control) {
	validityNotes.bind(control);
}
/**
 * Drop the listeners, and the note if this control owns it.
 * @param {Element} control - A form control.
 * @returns {void}
 */
export function unbindValidityNote(control) {
	validityNotes.unbind(control);
}
/**
 * Hide the note when this control owns it.
 * @param {Element} control - The control that was invalid.
 * @returns {void}
 */
export function hideValidityNote(control) {
	validityNotes.hide(control);
}
/**
 * Run a check that shows no note: the platform still fires invalid, as a
 * native checkValidity() does, and nothing is reported.
 * @param {ElementInternals} internals - The control's internals.
 * @returns {boolean} Whether the control passes.
 */
export function checkWithoutNote(internals) {
	validityNotes.silentChecks += 1;
	const valid = internals.checkValidity();
	validityNotes.silentChecks -= 1;
	return valid;
}
