/**
 * <i0-component name="tag-input" tag="ui-tag-input" version="1.1.5">
 *
 * NAME: tag-input
 * TAG: ui-tag-input
 * VERSION: 1.1.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-tag-input — a token / tag entry field (filter chips, recipient
 * lists, label sets). A flex-wrap field of removable <ui-chip>s
 * followed by a growing text input.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-tag-input
 *   .state.values=${this.state.tags}
 *   .state.placeholder=${'Add a tag'}
 *   @tag-input:change=${this.handleTags}></ui-tag-input>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // tag-input:change detail.data is values.
 * // values is the seed, read on connect. A later write does not change the chips.
 * // The event does not write state.values.
 * static state = {
 *   tags: [
 *     'solo',
 *   ],
 *   picked: [],
 * };
 * handleTags(domEvent) {
 *   this.state.picked = domEvent.detail.data.values;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tag-input:add { value:string }
 * tag-input:remove { value:string }
 * tag-input:change { values:array }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { FormControl } from 'uwc';
import { UIChip } from 'uwc/chip/index.js';
import { animateIn } from 'uwc/core/dom/animation.js';
import { captureRects, playFlip } from 'uwc/core/dom/flip.js';
import { FocusAfterRemove } from 'uwc/core/dom/focus.js';
import { isArray, isString, queueAsyncError } from 'uwc/core/utilities.js';
// One clock for the chips and the text field, so they travel together.
const TAG_MOTION_MS = 300;
// A tag springs in where the text was typed and shrinks away when it goes.
const TAG_MOTION = {
	enter: 'spring-in',
	leave: 'zoom-out',
	duration: TAG_MOTION_MS,
};
export class UITagInput extends FormControl {
	static url = import.meta.url;
	static styles = {
		tagInput: './index.css',
	};
	static state = {
		values: [],
		// Reactive render buffer — chip-state objects derived from `liveTags`,
		// rebuilt only on a real mutation so list() keyed-diffs the chips.
		tagItems: [],
		placeholder: 'Add tag…',
		max: 0,
		size: 'md',
		tone: 'neutral',
		removable: true,
		allowDuplicates: false,
		delimiter: ',',
	};
	/*
	 * The live source of truth: { key, label, value } tags, seeded from the
	 * values seed once on connect and never re-read from it (uncontrolled).
	 * Two tags may share their text, and the keyed chip list keeps one row
	 * per key, so each tag carries a key of its own.
	 */
	liveTags = [];
	// The last tag key handed out.
	tagSerial = 0;
	focusAfterRemove = new FocusAfterRemove(this);
	// The chips: one row per tag key, moving as tags arrive and leave.
	tagListOptions = {
		keyFn: this.tagKey,
		motion: TAG_MOTION,
	};
	// Where the text field sat before the tags changed, until the frame that flies it.
	inputFirst = null;
	onConnect() {
		this.liveTags = this.normalizeTags(this.state.values);
		super.onConnect();
		// Observe only the PRIMITIVE group props (never `values` — that's seed-only, and
		// observing an array prop is what reintroduces the controlled wasted-set echo).
		// This keeps the chips reactive to runtime disabled/size/tone/removable changes.
		this.observe([
			'removable',
			'size',
			'tone',
			'disabled',
			'formDisabled',
		], this.rebuildItems);
		this.rebuildItems();
	}
	/**
	 * The tag strings. The chip objects stay on liveTags.
	 * @returns {Array} One string per tag.
	 */
	readValue() {
		return this.currentValues();
	}
	/**
	 * Replace the tags. No tag-input event.
	 * @param {*} next - The next tags.
	 * @returns {void}
	 */
	writeValue(next) {
		this.liveTags = this.normalizeTags(next);
		this.rebuildItems();
		this.syncFormControl();
	}
	/**
	 * Seed and a silent write share one chip shape.
	 * @param {*} list - The inbound tags.
	 * @returns {Array} Normalized chips.
	 */
	normalizeTags(list) {
		const incoming = isArray(list) ? list : [];
		const tags = new Array(incoming.length);
		for (let index = 0; index < incoming.length; index += 1) {
			const tag = incoming[index];
			tags[index] = this.liveTag(this.tagLabel(tag), this.tagValue(tag));
		}
		return tags;
	}
	/**
	 * One tag with a key of its own.
	 * @param {string} label - The words its chip shows.
	 * @param {string} value - The tag string.
	 * @returns {object} The tag.
	 */
	liveTag(label, value) {
		this.tagSerial += 1;
		return {
			key: this.tagSerial,
			label,
			value,
		};
	}
	/**
	 * The text field. The bubble focuses it.
	 * @returns {HTMLInputElement|null} The field.
	 */
	validityAnchor() {
		return this.refs.input ?? null;
	}
	rebuildItems() {
		this.holdInputPlace();
		const removable = this.state.removable && this.controlDisabled() !== true;
		const items = new Array(this.liveTags.length);
		for (let index = 0; index < this.liveTags.length; index += 1) {
			items[index] = {
				key: this.liveTags[index].key,
				text: this.liveTags[index].label,
				value: this.liveTags[index].value,
				removable,
				disabled: this.controlDisabled(),
				size: this.state.size,
				tone: this.state.tone,
			};
		}
		this.state.tagItems = items;
	}
	/*
	 * The text field is not a chip, so the list's motion leaves it behind and a
	 * tag that arrives or leaves would make it jump. Hold where it sat, and in
	 * the next frame, once the chips have their places, fly it from there on the
	 * chips' clock. Changes in one frame fly it once, from where the first found it.
	 */
	holdInputPlace() {
		const input = this.refs.input;
		if (!input || this.inputFirst !== null) {
			return;
		}
		this.inputFirst = captureRects([input]);
		this.flyInput().catch(queueAsyncError);
	}
	async flyInput() {
		await this.nextFrame();
		const first = this.inputFirst;
		this.inputFirst = null;
		playFlip([this.refs.input], first, {
			durationMs: TAG_MOTION_MS,
			composite: true,
		});
	}
	tagLabel(tag) {
		if (isString(tag)) {
			return tag;
		}
		return tag.label ?? String(tag.value ?? '');
	}
	tagValue(tag) {
		if (isString(tag)) {
			return tag;
		}
		return tag.value ?? tag.label ?? '';
	}
	tagKey(item) {
		return item.key;
	}
	atLimit() {
		return this.state.max > 0 && this.liveTags.length >= this.state.max;
	}
	hasTag(value) {
		return this.tagIndex(value) !== -1;
	}
	/**
	 * Where the tag with this text sits, matched without case.
	 * @param {string} value - The tag text.
	 * @returns {number} Its place, or -1 when no tag has it.
	 */
	tagIndex(value) {
		const probe = value.toLowerCase();
		for (let index = 0; index < this.liveTags.length; index += 1) {
			if (this.liveTags[index].value.toLowerCase() === probe) {
				return index;
			}
		}
		return -1;
	}
	/*
	 * A duplicate is not added. The tag already there nods, so the reader sees
	 * where it is instead of the text doing nothing.
	 */
	nodTag(index) {
		const chip = this.tagRows()[index];
		if (!chip) {
			return;
		}
		animateIn({
			target: chip,
			className: 'tag-input-nod',
		}).catch(queueAsyncError);
	}
	currentValues() {
		return this.liveTags.map((tag) => {
			return tag.value;
		});
	}
	addTag(raw) {
		const text = String(raw).trim();
		if (!text || this.controlDisabled() || this.atLimit()) {
			return false;
		}
		if (!this.state.allowDuplicates) {
			const heldAt = this.tagIndex(text);
			if (heldAt !== -1) {
				this.nodTag(heldAt);
				return false;
			}
		}
		this.liveTags = [
			...this.liveTags,
			this.liveTag(text, text),
		];
		this.rebuildItems();
		this.emit('tag-input:add', {
			value: text,
		});
		this.emitChange();
		return true;
	}
	/**
	 * Drop the one tag at a place. A tag that shares its text stays.
	 * @param {number} index - Its place among the tags.
	 * @returns {boolean} True when a tag went.
	 */
	removeTagAt(index) {
		if (this.controlDisabled() === true || index < 0 || index >= this.liveTags.length) {
			return false;
		}
		const next = this.liveTags.slice();
		const removed = next.splice(index, 1)[0];
		this.liveTags = next;
		this.rebuildItems();
		this.emit('tag-input:remove', {
			value: removed.value,
		});
		this.emitChange();
		return true;
	}
	removeLast() {
		this.removeTagAt(this.liveTags.length - 1);
	}
	emitChange() {
		this.emit('tag-input:change', {
			values: this.currentValues(),
		});
		this.syncFormControl();
	}
	commitInput() {
		const input = this.refs.input;
		if (input && this.addTag(input.value)) {
			input.value = '';
		}
	}
	handleKeydown(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		const input = this.refs.input;
		if (domEvent.key === 'Enter' || domEvent.key === this.state.delimiter) {
			domEvent.preventDefault();
			this.commitInput();
		} else if (domEvent.key === 'Backspace' && input && input.value === '') {
			this.removeLast();
		}
	}
	handlePaste(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		const text = domEvent.clipboardData?.getData('text') ?? '';
		if (!text.includes(this.state.delimiter) && !text.includes('\n')) {
			return;
		}
		domEvent.preventDefault();
		// Split on the CONFIGURED delimiter and any newline. Routing the delimiter
		// through a newline join avoids regex escaping and honors a custom delimiter
		// (the hardcoded `,` ignored it).
		const parts = text.split(this.state.delimiter).join('\n').split(/[\n\r]+/);
		for (let index = 0; index < parts.length; index += 1) {
			this.addTag(parts[index]);
		}
	}
	/*
	 * The x drops the chip it sits on, found by its place: two chips may share
	 * their text. A remove that held focus hands it to the chip now in that
	 * place. Arm first: the chip leaves the field as the tags change.
	 */
	handleChipRemove(domEvent) {
		const chip = domEvent.target;
		this.focusAfterRemove.arm(chip, domEvent.detail?.data?.value);
		this.focusAfterRemove.decide(this.removeTagAt(this.focusHeirs().indexOf(chip)) !== true);
	}
	// The chips in the order they show.
	tagRows() {
		return this.list('tagItems')?.rows() ?? [];
	}
	// The chips that may take focus after a remove.
	focusHeirs() {
		return this.tagRows();
	}
	// With no chip left, the text field takes focus.
	focusFallbacks() {
		return [this.refs.input];
	}
	focusInput() {
		this.refs.input?.focus();
	}
	render() {
		this.html`
			<div class="tag-input" data-direction="row" data-wrap data-align="center" data-align-content="start" data-gap="xs" ?data-disabled=${this.controlDisabled}
				@click=${this.focusInput} @chip:remove=${this.handleChipRemove}>
				${this.list('tagItems', UIChip, this.tagListOptions)}
				<input #input class="tag-input-input" type="text" dir="auto"
					placeholder=${this.state.placeholder}
					?disabled=${this.controlDisabled}
					@keydown=${this.handleKeydown} @paste=${this.handlePaste}>
			</div>
		`;
	}
}
customElements.define('ui-tag-input', UITagInput);
