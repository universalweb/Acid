/*
	DESCRIPTION: The keyboard move every lane board shares, the grab-and-drop
	pattern: Space grabs the focused item, the arrow keys aim it, Space or
	Enter drops it, and Escape cancels. One instance holds one session at a
	time. A drop the board refuses keeps the item grabbed, so the reader can
	aim again or cancel.
	WHAT STAYS WITH THE BOARD
	  This class never reads or writes the data. What a session holds, how a
	  drop lands, and how the board paints and words a grab are policy, named
	  as methods on `owner` the way DragReorder takes its callbacks. Aiming is
	  the board's own math too: it edits `session` and calls its paint method.
	PLACE RETURNS WHETHER THE MOVE IS OVER
	  `true` ends the session whether or not anything moved, so a drop on the
	  slot the item came from can say "Move cancelled." and let go. `false`
	  means refused: the session comes back and is painted again.
	── USAGE ────────────────────────────────────────────────────────────
	  this.cardGrab = new KeyboardGrab({
	    owner: this,
	    begin: 'beginCardGrab',  // (id) → session { id, … }, or null to refuse
	    paint: 'paintCardGrab',  // (session) → void; null clears the paint
	    place: 'placeCardGrab',  // (session) → true once the move is over
	    announce: 'announce',    // (text) → void
	    cancelText: 'moveCancelledText', // () → the cancel sentence; optional
	  });
	  this.cardGrab.toggle(id);  // Space
	  this.cardGrab.drop();      // Enter
	  // Escape is the layer stack: it calls cancel while a session is held.
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-10-02
*/
import { closeLayer, openLayer } from '../layers/layerStack.js';
import { MOVE_WORDS } from './moves.js';
export class KeyboardGrab {
	/**
	 * One keyboard grab for one kind of item on a board.
	 * @param {{owner: object, begin: string, paint: string, place: string, announce: string, cancelText?: string}} options - The board and the names of its policy methods.
	 */
	constructor(options) {
		this.owner = options.owner;
		this.begin = options.begin;
		this.paint = options.paint;
		this.place = options.place;
		this.announce = options.announce;
		/* The owner's method that words a cancel, or '' for the default sentence. */
		this.cancelText = options.cancelText ?? '';
		/* The grabbed item and where it is aimed, as the board's begin method built it; null while nothing is grabbed. */
		this.session = null;
	}
	static is(value) {
		return value instanceof KeyboardGrab;
	}
	/**
	 * Whether a session is grabbed. False while a drop is being placed,
	 * because the session is cleared for that call.
	 * @returns {boolean} Whether this grab is the open layer.
	 */
	active() {
		return this.session !== null;
	}
	/**
	 * Whether `id` is the grabbed item.
	 * @param {*} id - Item identity.
	 * @returns {boolean} True while that item is grabbed.
	 */
	holds(id) {
		return this.session !== null && String(this.session.id) === String(id);
	}
	/**
	 * Space: drop the grabbed item when it is `id`, otherwise let go of any
	 * other item and grab this one.
	 * @param {*} id - The focused item.
	 * @returns {void}
	 */
	toggle(id) {
		if (this.holds(id)) {
			this.drop();
			return;
		}
		this.cancel();
		this.start(id);
	}
	/**
	 * Grab `id` when the board's begin method returns a session for it.
	 * @param {*} id - Item identity.
	 * @returns {boolean} Whether it was grabbed.
	 */
	start(id) {
		const session = this.owner[this.begin](id);
		if (!session) {
			return false;
		}
		this.session = session;
		this.owner[this.paint](session);
		openLayer(this, {
			close: 'cancel',
			isOpen: 'active',
		});
		return true;
	}
	/**
	 * Escape: let go without moving, and say so.
	 * @returns {boolean} Whether anything was grabbed.
	 */
	cancel() {
		if (!this.clear()) {
			return false;
		}
		this.owner[this.paint](null);
		this.owner[this.announce](this.cancelWords());
		return true;
	}
	/**
	 * The sentence a cancel announces: the owner's words when it names a
	 * cancelText method, otherwise MOVE_WORDS.moveCancelled.
	 * @returns {string} Cancel sentence.
	 */
	cancelWords() {
		if (this.cancelText === '') {
			return MOVE_WORDS.moveCancelled;
		}
		return this.owner[this.cancelText]();
	}
	/**
	 * Space on the grabbed item, or Enter: place it where it is aimed. The
	 * session is cleared while the board places it, so a repaint during the
	 * move shows nothing grabbed.
	 * @returns {boolean} Whether the move is over.
	 */
	drop() {
		const session = this.session;
		if (!session) {
			return false;
		}
		this.session = null;
		this.owner[this.paint](null);
		if (this.owner[this.place](session) === true) {
			closeLayer(this);
			return true;
		}
		/*
		 * A refusal puts the same session back. openLayer keeps a layer
		 * that is still registered where it is, and puts one a read
		 * already dropped back on the stack.
		 */
		this.session = session;
		this.owner[this.paint](session);
		openLayer(this, {
			close: 'cancel',
			isOpen: 'active',
		});
		return false;
	}
	/**
	 * Forget the session without painting or announcing, for a board that
	 * repaints itself afterwards: another grab or a pointer drag took over, or
	 * the grabbed item was removed.
	 * @returns {boolean} Whether there was a session.
	 */
	clear() {
		if (this.session === null) {
			return false;
		}
		this.session = null;
		closeLayer(this);
		return true;
	}
}
