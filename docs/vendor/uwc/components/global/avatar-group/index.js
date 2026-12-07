/**
 * <i0-component name="avatar-group" tag="ui-avatar-group" version="1.1.6">
 *
 * NAME: avatar-group
 * TAG: ui-avatar-group
 * VERSION: 1.1.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Overlapping avatar stack. Size is a CSS custom property on this host
 * (--avatar-group-size), inherited by children — never copied onto each
 * item. max paints the first N plus a +N overflow chip. Each face shows
 * its person's name on hover, and the +N chip lists the hidden names.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-avatar-group .state.size=${'md'} .state.max=${3}
 *     .state.items=${[{ name: 'Ada' }, { name: 'Grace' }, { name: 'Alan' }, { name: 'Nix' }]}>
 *   </ui-avatar-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAvatarGroup } from './index.js';
 *   const host = new UIAvatarGroup({
 *     size: 'md',
 *     max: 3,
 *     items: [{ name: 'Ada' }, { name: 'Grace' }],
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { UIAvatar } from 'uwc/avatar/index.js';
import { isArray } from 'uwc/core/utilities.js';
const SIZES = new Set([
	'xs',
	'sm',
	'md',
	'lg',
	'xl',
]);
export class UIAvatarGroup extends WebComponent {
	static url = import.meta.url;
	static styles = {
		avatarGroup: './index.css',
	};
	static state = {
		items: [],
		max: 0,
		size: 'md',
		overflow: 0,
		visibleItems: [],
	};
	onConnect() {
		this.observe([
			'items',
			'max',
			'size',
		], this.syncGroup);
		this.syncGroup();
	}
	onRendered() {
		this.wireSlot();
		this.syncSlotOverflow();
	}
	wireSlot() {
		if (this.slotWired) {
			return;
		}
		const faces = this.refs.faces;
		if (!faces) {
			return;
		}
		this.slotWired = true;
		this.addEvent('slotchange', this.syncSlotOverflow, faces);
	}
	syncGroup() {
		this.dataset.size = SIZES.has(this.state.size) ? this.state.size : 'md';
		const items = isArray(this.state.items) ? this.state.items : [];
		const max = Number(this.state.max) || 0;
		const count = items.length;
		if (max > 0 && count > max) {
			this.state.visibleItems = items.slice(0, max);
			this.state.overflow = count - max;
			return;
		}
		this.state.visibleItems = items;
		this.state.overflow = 0;
	}
	syncSlotOverflow() {
		if (this.hasItems()) {
			return;
		}
		const faces = this.refs.faces?.assignedElements() ?? [];
		const max = Number(this.state.max) || 0;
		const count = faces.length;
		const hiddenStart = max > 0 && count > max ? max : count;
		for (let index = 0; index < count; index += 1) {
			faces[index].toggleAttribute('hidden', index >= hiddenStart);
		}
		this.state.overflow = max > 0 && count > max ? count - max : 0;
	}
	hasItems() {
		return isArray(this.state.items) && this.state.items.length > 0;
	}
	hideOverflow() {
		return !(this.state.overflow > 0);
	}
	overflowLabel() {
		return `+${this.state.overflow}`;
	}
	overflowAria() {
		return `${this.state.overflow} more`;
	}
	/* The slot stays a hidden attribute (keep:slot): the part is the faces slot itself, which hideFacesSlot hides while items draw the faces. */
	hideFacesSlot() {
		return this.hasItems();
	}
	itemKey(item, index) {
		return item?.id ?? item?.name ?? index;
	}
	/**
	 * Overlapping faces show initials, so each face names its person on
	 * hover. An item's own tooltip wins, which lets a host pass rich content.
	 * @param {object} item - Source avatar item.
	 * @returns {object} Row flags merged into the avatar's state.
	 */
	avatarRowState(item) {
		return {
			tooltip: item?.tooltip ?? item?.name ?? '',
		};
	}
	/**
	 * Names behind the +N chip, for its hover text.
	 * @returns {string} Comma-separated names of the hidden faces.
	 */
	overflowNames() {
		const items = isArray(this.state.items) ? this.state.items : [];
		const hidden = items.slice(items.length - (Number(this.state.overflow) || 0));
		const names = [];
		const hiddenCount = hidden.length;
		for (let index = 0; index < hiddenCount; index += 1) {
			if (hidden[index]?.name) {
				names.push(hidden[index].name);
			}
		}
		return names.join(', ');
	}
	/* The +N chip is in the DOM only while faces are cut off. */
	overflowPart() {
		if (this.hideOverflow()) {
			return '';
		}
		return this.htmlElement`<span class="avatar-overflow" data-direction="row" data-inline data-align="center" data-justify="center" tooltip=${this.overflowNames} aria-label=${this.overflowAria}>${this.overflowLabel}</span>`;
	}
	render() {
		this.html`
			<div
				class="avatar-group"
				data-direction="row"
				data-align="center"
				data-inline
				role="group">
				<slot #faces ?hidden=${this.hideFacesSlot}></slot>
				${this.list('visibleItems', UIAvatar, {
					keyFn: this.itemKey,
					rowState: this.avatarRowState,
				})}
				${this.overflowPart}
			</div>
		`;
	}
}
customElements.define('ui-avatar-group', UIAvatarGroup);
