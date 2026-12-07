/**
 * <i0-component name="swatch" tag="ui-swatch" version="1.1.3">
 *
 * NAME: swatch
 * TAG: ui-swatch
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-swatch — one option in a <ui-swatch-group>: a colour, or a picture
 * such as a fabric, a pattern or a banner. Receives its item as-is
 * ({value, label?, color, image?, disabled?, active?}) and owns its
 * render. The fill is the option, not a label. A circle by default; a
 * tile is a wide rounded rectangle. On click it emits `swatch:select`
 * (detail.data.value); the parent owns selection and sets `active`.
 * Inside ui-swatch-group the group sets it, and the shape, from its own
 * state.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-swatch
 *   .state.value=${'oxblood'}
 *   .state.label=${'Oxblood'}
 *   .state.color=${'oklch(0.42 0.12 25)'}
 *   .state.active=${this.state.picked === 'oxblood'}
 *   @swatch:select=${this.handleSelect}></ui-swatch>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // swatch:select detail.data is value.
 * static state = {
 *   picked: '',
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * swatch:select { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { pictureUrl } from 'uwc/core/media/pictureUrl.js';
export class UISwatch extends WebComponent {
	static url = import.meta.url;
	static styles = {
		swatch: './index.css',
	};
	static state = {
		value: '',
		label: '',
		color: '',
		// A picture over the colour: a fabric, a pattern, a banner. Cropped to the swatch.
		image: '',
		// circle, or tile: a wide rounded rectangle as wide as its host.
		shape: 'circle',
		active: false,
		disabled: false,
	};
	swatchStyle() {
		const declarations = [];
		if (this.state.color) {
			declarations.push(`--swatch-color: ${this.state.color}`);
		}
		if (this.state.image) {
			declarations.push(`--swatch-image: ${pictureUrl(this.state.image)}`);
		}
		return declarations.join('; ');
	}
	shapeName() {
		return this.state.shape === 'tile' ? 'tile' : 'circle';
	}
	swatchLabel() {
		return this.state.label || String(this.state.value ?? '');
	}
	handleClick() {
		if (this.state.disabled === true) {
			return;
		}
		this.emit('swatch:select', {
			value: this.state.value,
		});
	}
	render() {
		this.html`
			<button #button
				class="swatch-button"
				data-direction="row"
				data-inline
				data-align="center"
				data-justify="center"
				type="button"
				data-shape=${this.shapeName}
				style=${this.swatchStyle}
				aria-label=${this.swatchLabel}
				aria-pressed=${this.state.active ? 'true' : 'false'}
				?disabled=${this.state.disabled === true}
				@click=${this.handleClick}></button>
		`;
	}
}
customElements.define('ui-swatch', UISwatch);
