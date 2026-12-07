/**
 * 	<i0-component name="code-line" tag="ui-code-line" version="1.0.0">
 *
 * 	NAME: code-line
 * 	TAG: ui-code-line
 * 	VERSION: 1.0.0
 *
 * 	── DESCRIPTION ──────────────────────────────────────────────────────
 * 	One source line. Gutter, code slices, and at most one note above and
 * 	one note after. An above-line note does not take a line number.
 * 	─────────────────────────────────────────────────────────────────────
 */
import 'uwc/icon/index.js';
import './note.js';
import { WebComponent } from 'uwc';
import { spellPieces } from './spell-words.js';
function segmentKey(slice) {
	return slice.key;
}
export class UICodeLine extends WebComponent {
	static url = import.meta.url;
	static styles = {
		codeLine: './line.css',
	};
	static state = {
		number: 1,
		text: '',
		slices: [],
		before: null,
		after: null,
		tint: '',
		spellcheck: false,
	};
	onConnect() {
		super.onConnect();
		if (this.paintSlice == null) {
			this.paintSlice = (slice) => {
				return this.segmentRow(slice);
			};
		}
	}
	segmentRow(slice) {
		const role = slice.role === '' ? null : slice.role;
		const mark = slice.mark === '' ? null : slice.mark;
		const tooltip = slice.tooltip === '' ? null : slice.tooltip;
		let tokenClass = role === null ? 'code-slice' : 'code-slice code-token';
		if (slice.spell === true) {
			tokenClass = `${tokenClass} code-word`;
		}
		return this.partial`<span class=${tokenClass} data-kind=${role} data-mark=${mark} style=${slice.style} tooltip=${tooltip} spellcheck=${this.spellAttr(slice)}>^text${slice.text}</span>`;
	}
	spellAttr(slice) {
		if (this.state.spellcheck !== true) {
			return null;
		}
		if (slice.spell === true) {
			return 'true';
		}
		return 'false';
	}
	visibleSlices() {
		return spellPieces(this.state.slices, this.state.spellcheck === true);
	}
	editMode() {
		if (this.state.spellcheck === true) {
			return 'plaintext-only';
		}
		return null;
	}
	spellRoot() {
		if (this.state.spellcheck === true) {
			return 'true';
		}
		return null;
	}
	readOnlyMark() {
		if (this.state.spellcheck === true) {
			return 'true';
		}
		return null;
	}
	keepSource(domEvent) {
		if (domEvent) {
			domEvent.preventDefault();
		}
	}
	tintName() {
		if (this.state.tint === '') {
			return null;
		}
		return this.state.tint;
	}
	beforeRow() {
		const note = this.state.before;
		if (note == null) {
			return null;
		}
		return this.htmlElement`
			<div class="code-line-before">
				<span class="code-gutter code-beam" data-direction="row" data-align="center" data-justify="end" aria-hidden="true" data-kind=${note.beam}>
					<ui-icon class="code-gutter-icon" .state.name=${note.icon} .state.size=${'xs'}></ui-icon>
				</span>
				<ui-code-note
					data-align-self="center"
					.state.place=${'before'}
					.state.icon=${note.icon}
					.state.text=${note.text}
					.state.tooltip=${note.tooltip}
					.state.multiple=${note.multiple}>
				</ui-code-note>
			</div>
		`;
	}
	afterNote() {
		const note = this.state.after;
		if (note == null) {
			return null;
		}
		return this.htmlElement`
			<ui-code-note
				data-align-self="center"
				.state.place=${'after'}
				.state.icon=${note.icon}
				.state.text=${note.text}
				.state.tooltip=${note.tooltip}
				.state.multiple=${note.multiple}>
			</ui-code-note>
		`;
	}
	render() {
		this.html`
			<div class="code-line" data-tint=${this.tintName}>
				${this.beforeRow}
				<div class="code-line-main">
					<span class="code-gutter" data-direction="row" data-align="center" data-justify="end" aria-hidden="true" data-tint=${this.tintName}>${this.state.number}</span>
					<code class="code-block-code" data-align-self="center" contenteditable=${this.editMode} spellcheck=${this.spellRoot} aria-readonly=${this.readOnlyMark} @beforeinput=${this.keepSource}>${this.each(this.visibleSlices(), this.paintSlice, segmentKey)}</code>
					${this.afterNote}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-code-line', UICodeLine);
