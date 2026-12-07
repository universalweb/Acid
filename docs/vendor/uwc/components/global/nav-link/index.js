/**
 * <i0-component name="nav-link" tag="ui-nav-link" version="1.4.8">
 *
 * NAME: nav-link
 * TAG: ui-nav-link
 * VERSION: 1.4.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One href-centric link row. Own CE so list() routes assignState, icons
 * use ui-icon via .state, and the row emits nav-link:select for ONE
 * container listener on the pane, section, or rail.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-nav-link .state.label=${'Home'} .state.href=${'/'}></ui-nav-link>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UINavLink } from './index.js';
 *   const host = new UINavLink({ label: 'Home', href: '/' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * nav-link:select { id:string, item:object, index:number, href:string }
 * nav-link:active { active }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
import { formatCount } from 'uwc/core/format/number.js';
import { isArray } from 'uwc/core/utilities.js';
/**
 * The list() key for a nav row: its link id, else its group id, else its position.
 * @param {object} item - A link or group row.
 * @param {number} index - The row's position.
 * @returns {string|number} The row key.
 */
export function navItemKey(item, index) {
	return item.linkId ?? item.id ?? index;
}
/**
 * A nav row that holds rows of its own is a folder, drawn as a nested
 * ui-nav-group. Any other row is a link.
 * @param {object} item - A link or group row.
 * @returns {boolean} Whether the row is a folder.
 */
export function isNavFolder(item) {
	return isArray(item?.items);
}
export class UINavLink extends WebComponent {
	static url = import.meta.url;
	static styles = {
		'nav-link': './index.css',
	};
	static attrs = {
		'data-rail': '',
	};
	/**
	 * True for a ui-nav-link: the test a rail's hover pill finds its links by.
	 * @param {*} value - A node on an event's path.
	 * @returns {boolean} True for a link.
	 */
	static is(value) {
		return value instanceof UINavLink;
	}
	static state = {
		// linkId — not `id` (forbidden Element prototype state key). list() items
		// often carry `id`; the setter bridges them into linkId.
		linkId: '',
		get id() {
			return this.state.linkId;
		},
		set id(value) {
			this.state.linkId = value;
		},
		label: '',
		description: '',
		href: '#',
		icon: '',
		tooltip: '',
		disabled: false,
		itemIndex: -1,
		active: false,
		count: 0,
		/* The browser, or the router's intercept, follows the href, as for a plain ui-nav-trigger link; the select still emits. */
		native: false,
		/*
		 * The rail the link sits in: full or slim, '' outside one. ui-nav-rail and
		 * ui-nav-group set it through rowState, and the host carries it as
		 * data-rail for the sheet.
		 */
		rail: '',
	};
	onConnect() {
		super.onConnect();
		this.observe('rail', this.syncRailHost, {
			immediate: true,
		});
		this.observe('active', this.announceActive);
	}
	syncRailHost() {
		this.attrs['data-rail'] = this.state.rail || null;
		this.announceActive();
	}
	/*
	 * In a rail the active row's fill is the rail's one glide pill, so the link
	 * tells the rail when it becomes, or stops being, the active one. Outside a
	 * rail it keeps its own fill and says nothing.
	 */
	announceActive() {
		if (!this.state.rail) {
			return;
		}
		this.emit('nav-link:active', {
			active: this.state.active === true,
		});
	}
	hideCount() {
		return (Number(this.state.count) || 0) <= 0;
	}
	/*
	 * A link that is its icon and its label sits on one centre line, whichever
	 * of the two is taller. With a description the words are two lines, and the
	 * icon stays with the first.
	 */
	rowAlign() {
		return this.state.description ? 'start' : 'center';
	}
	countLabel() {
		return formatCount(this.state.count);
	}
	/*
	 * The tooltip says what the row does not show. The label shows there only
	 * while the row cuts it: a rail folded to its icons, or a label that runs
	 * past the row's end, so tooltipCut measures the label. A tooltip that
	 * says more than the label always shows.
	 */
	linkTip() {
		return this.state.tooltip || this.state.label || '';
	}
	linkCut() {
		const tooltip = this.state.tooltip || '';
		if (tooltip && tooltip !== (this.state.label || '')) {
			return false;
		}
		return '.nav-link-label';
	}
	handleClick(domEvent) {
		if (this.state.disabled) {
			domEvent.preventDefault();
			return;
		}
		const modifiedClick = Boolean(domEvent.metaKey ||
			domEvent.ctrlKey ||
			domEvent.shiftKey ||
			domEvent.altKey);
		if (modifiedClick) {
			return;
		}
		/*
		 * Unmodified click is in-app. Cancel native navigation — a real href is
		 * for cmd-click / copy / reload, not a full load. The host (Router
		 * intercept or nav-link:select) owns history. A `native` link is the
		 * exception and keeps the browser's navigation.
		 */
		if (this.state.native !== true) {
			domEvent.preventDefault();
		}
		domEvent.stopPropagation();
		const href = this.state.href || '#';
		const linkId = this.state.linkId || String(this.state.itemIndex);
		this.emit('nav-link:select', {
			id: linkId,
			item: {
				id: linkId,
				label: this.state.label,
				description: this.state.description,
				href,
				icon: this.state.icon,
			},
			index: this.state.itemIndex,
			href,
		});
	}
	descriptionPart() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`<span class="nav-link-description">${this.state.description}</span>`;
	}
	countPart() {
		if (this.hideCount()) {
			return '';
		}
		return this.htmlElement`<ui-badge class="nav-link-count"
			.state.label=${this.countLabel}
			.state.size=${'sm'}
			.state.tone=${'accent'}></ui-badge>`;
	}
	render() {
		this.html`
			<a #anchor class="nav-link" data-interactive data-direction="row" data-align=${this.rowAlign} data-gap="sm"
				href=${this.state.href || '#'}
				tooltip=${this.linkTip}
				tooltipCut=${this.linkCut}
				aria-disabled=${this.state.disabled ? 'true' : 'false'}
				aria-current=${this.state.active ? 'page' : null}
				?data-active=${this.state.active}
				@click=${this.handleClick}>
				${() => {
					return this.state.icon ? this.htmlElement`<ui-icon class="nav-link-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>` : '';
				}}
				<span class="nav-link-text">
					<span class="nav-link-label">${this.state.label || ''}</span>
					${this.descriptionPart}
				</span>
				${this.countPart}
			</a>
		`;
	}
}
customElements.define('ui-nav-link', UINavLink);
