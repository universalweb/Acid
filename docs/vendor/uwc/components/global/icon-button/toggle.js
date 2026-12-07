import { IconButtonBase } from './index.js';
/*
 * The pressed toggle that ui-heart-button and ui-check-button share. The owner
 * writes pressed. A press asks for the other state through the event named by
 * emitName, and the button never flips itself, so a change that was refused
 * cannot show as made. Each subclass keeps its icon, its name, its colours,
 * its event name and its motion.
 */
export class IconToggleBase extends IconButtonBase {
	static url = import.meta.url;
	static styles = {
		iconToggle: './toggle.css',
	};
	static state = {
		// Whether the toggle is on. The owner writes it. Also aria-pressed.
		pressed: false,
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'pressed',
			'variant',
			'size',
		], this.syncFace, {
			immediate: true,
		});
		/*
		 * The icon button observes pressed for the host flags, not variant.
		 * A check's pressed face depends on variant, so a change of face has
		 * to refresh the flags without a press.
		 */
		this.observe(['variant'], this.syncHostFlags);
	}
	/*
	 * link is the glyph-only face. The painted variant is not this answer:
	 * a pressed check reports solid from its own buttonVariant, and the face
	 * it was given is still link.
	 */
	glyphOnly() {
		return this.state.variant === 'link';
	}
	/*
	 * Marks the glyph-only face before the first render. link inherits the
	 * font around it, so data-size names the button step and the sheet puts
	 * that step's font back. A subclass calls this, then paints its states.
	 */
	syncFace() {
		this.toggleAttribute('data-glyph', this.glyphOnly());
		const size = this.state.size;
		if (size === 'xs' || size === 'sm' || size === 'md' || size === 'lg') {
			this.dataset.size = size;
			return;
		}
		this.dataset.size = 'md';
	}
	handleActivate() {
		if (this.state.disabled || this.state.loading) {
			return;
		}
		this.emit(this.state.emitName, {
			pressed: this.state.pressed !== true,
		});
	}
}
