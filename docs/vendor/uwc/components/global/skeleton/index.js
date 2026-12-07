/**
 * <i0-component name="skeleton" tag="ui-skeleton" version="1.0.4">
 *
 * NAME: skeleton
 * TAG: ui-skeleton
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Placeholder bars while content loads. text draws lines. rect and
 * circle draw one block.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-skeleton .state.lines=${3}></ui-skeleton>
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
import { componentHTML, WebComponent } from 'uwc';
export class UISkeleton extends WebComponent {
	static url = import.meta.url;
	static styles = {
		skeleton: './index.css',
	};
	static state = {
		height: '1em',
		lines: 1,
		radius: '0.25rem',
		variant: 'text',
		width: '100%',
		// Structural line keys for list() — rebuilt when lines/variant change.
		lineItems: [],
	};
	onConnect() {
		this.observe('lines', this.syncLines);
		this.observe('variant', this.syncLines);
		this.syncLines();
	}
	/* Pure-display bars: list of light rows (no ^html string builder). Multi-line
	   text variant tapers the last line to 70%; other variants are one bar. */
	syncLines() {
		const multi = this.state.variant === 'text' && Number(this.state.lines) > 1;
		const count = multi ? Math.max(1, Number(this.state.lines) || 1) : 1;
		const next = [];
		for (let index = 0; index < count; index += 1) {
			next.push({
				id: index,
				taper: multi && index === count - 1,
			});
		}
		this.state.lineItems = next;
	}
	lineRow(item) {
		const width = item.taper ? '70%' : this.state.width;
		const style = `width:${width};height:${this.state.height};border-radius:${this.state.radius}`;
		return componentHTML`<span class="skeleton-line effect-shimmer" style=${style}></span>`;
	}
	lineKey(item) {
		return item.id;
	}
	render() {
		this.html`
			<div class="skeleton" data-direction="column" data-gap="sm" data-variant=${this.state.variant} aria-busy="true" aria-live="polite">
				${this.list('lineItems', this.lineRow, this.lineKey)}
			</div>
		`;
	}
}
customElements.define('ui-skeleton', UISkeleton);
