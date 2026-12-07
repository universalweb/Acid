/**
 * <i0-component name="aspect-ratio" tag="ui-aspect-ratio" version="1.0.2">
 *
 * NAME: aspect-ratio
 * TAG: ui-aspect-ratio
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-aspect-ratio — Keeps its content at a fixed width-to-height ratio.
 * ratio is a number (16/9 → 1.777…) or "W/H" string.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-aspect-ratio .state.ratio=${'16/9'}>
 *   <p>Frame</p>
 * </ui-aspect-ratio>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
export class UIAspectRatio extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aspectRatio: './index.css',
	};
	static state = {
		// Number or "16/9" string.
		ratio: '16/9',
	};
	ratioStyle() {
		const raw = this.state.ratio;
		if (typeof raw === 'number' && raw > 0) {
			return `aspect-ratio:${raw}`;
		}
		const text = String(raw || '16/9').trim();
		if (text.includes('/')) {
			const [
				w,
				h,
			] = text.split('/');
			const width = Number(w);
			const height = Number(h);
			if (width > 0 && height > 0) {
				return `aspect-ratio:${width} / ${height}`;
			}
		}
		const num = Number(text);
		if (num > 0) {
			return `aspect-ratio:${num}`;
		}
		return 'aspect-ratio:16 / 9';
	}
	render() {
		this.html`
			<div class="aspect-ratio" style=${this.ratioStyle}>
				<div class="aspect-ratio-inner"><slot></slot></div>
			</div>
		`;
	}
}
customElements.define('ui-aspect-ratio', UIAspectRatio);
