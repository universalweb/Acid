/**
 * 	<i0-component name="code-note" tag="ui-code-note" version="1.0.0">
 *
 * 	NAME: code-note
 * 	TAG: ui-code-note
 * 	VERSION: 1.0.0
 *
 * 	── DESCRIPTION ──────────────────────────────────────────────────────
 * 	One collapsed annotation on a code line. After the line, the icon leads
 * 	the text. Above the line, the gutter owns the icon and this note is text.
 * 	─────────────────────────────────────────────────────────────────────
 */
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
export class UICodeNote extends WebComponent {
	static url = import.meta.url;
	static styles = {
		codeNote: './note.css',
	};
	static state = {
		place: 'after',
		icon: '',
		text: '',
		tooltip: '',
		multiple: false,
	};
	leadIcon() {
		if (this.state.place === 'before' || this.state.icon === '') {
			return null;
		}
		return this.htmlElement`<ui-icon class="code-note-icon" .state.name=${this.state.icon} .state.size=${'xs'}></ui-icon>`;
	}
	noteTooltip() {
		if (this.state.tooltip === '') {
			return null;
		}
		return this.state.tooltip;
	}
	render() {
		this.html`
			<span class="code-note" data-place=${this.state.place} data-direction="row" data-align="center" data-gap="xs" tooltip=${this.noteTooltip}>
				${this.leadIcon}
				<span class="code-note-text">${this.state.text}</span>
			</span>
		`;
	}
}
customElements.define('ui-code-note', UICodeNote);
