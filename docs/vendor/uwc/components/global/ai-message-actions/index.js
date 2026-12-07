/**
 * <i0-component name="ai-message-actions" tag="ui-ai-message-actions" version="1.2.2">
 *
 * NAME: ai-message-actions
 * TAG: ui-ai-message-actions
 * VERSION: 1.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A toolbar for one message. Each action is an icon button. Copy takes
 * the message text at the click. Every action emits
 * ai-message-actions:action. remember and restore are opt-in.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-message-actions
 *   .state.messageId=${'m1'}
 *   .state.content=${'The quote is ready.'}
 *   @ai-message-actions:action=${this.handleAction}></ui-ai-message-actions>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-message-actions:action detail.data is action, messageId.
 * static state = {
 *   picked: '',
 * };
 * handleAction(domEvent) {
 *   this.state.picked = domEvent.detail.data.action;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-message-actions:action { action:string, messageId:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/copy-button/index.js';
import 'uwc/icon-button/index.js';
import { componentHTML, WebComponent } from 'uwc';
import { isArray, isString } from 'uwc/core/utilities.js';
const ACTION_FACE = {
	copy: {
		icon: 'copy',
		label: 'Copy',
	},
	regenerate: {
		icon: 'refresh-cw',
		label: 'Regenerate',
	},
	edit: {
		icon: 'pencil',
		label: 'Edit',
	},
	delete: {
		icon: 'trash-2',
		label: 'Delete',
	},
	remember: {
		icon: 'bookmark',
		label: 'Remember',
	},
	restore: {
		icon: 'history',
		label: 'Restore',
	},
};
function actionFace(action) {
	const known = ACTION_FACE[action?.id] || {};
	const icon = isString(action?.icon) && action.icon !== '' ? action.icon : known.icon || '';
	const label = isString(action?.label) && action.label !== '' ? action.label : known.label || '';
	return {
		icon,
		label,
	};
}
/*
 * The hit target can sit inside the control. The action id lives on the host,
 * and composedPath still includes that host when target points at the inner button.
 */
function actionNodeFromEvent(domEvent) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (node === domEvent.currentTarget) {
			return null;
		}
		const actionId = node?.dataset?.action;
		if (isString(actionId) && actionId !== '') {
			return node;
		}
	}
	return null;
}
export class UIAiMessageActions extends WebComponent {
	static url = import.meta.url;
	static styles = {
		messageActions: './index.css',
	};
	static state = {
		messageId: '',
		// Raw message markdown. Only the copy control reads it.
		content: '',
		actions: [
			{
				id: 'copy',
			},
			{
				id: 'regenerate',
			},
			{
				id: 'edit',
			},
			{
				id: 'delete',
			},
		],
		disabled: false,
		/*
		 * Derived: each action with its face and the disabled flag folded in.
		 * A light row takes plain values only and repaints when it is handed
		 * a new row, so a disabled flip has to ride the row.
		 */
		rows: [],
	};
	onConnect() {
		this.observe([
			'actions',
			'disabled',
		], this.syncRows, {
			immediate: true,
		});
	}
	syncRows() {
		const actions = isArray(this.state.actions) ? this.state.actions : [];
		const disabled = this.state.disabled === true;
		const rows = [];
		const count = actions.length;
		for (let index = 0; index < count; index += 1) {
			const action = actions[index];
			const face = actionFace(action);
			rows.push({
				id: action?.id,
				icon: face.icon,
				label: face.label,
				disabled,
			});
		}
		this.state.rows = rows;
	}
	/*
	 * The copy row reads the message at click time. Capture runs before the
	 * copy control reads its value, so a streamed message copies its final
	 * text and a token never repaints the rows.
	 */
	prepareCopy(domEvent) {
		const node = actionNodeFromEvent(domEvent);
		if (node?.dataset.action !== 'copy') {
			return;
		}
		node.state.value = this.state.content;
	}
	renderAction(row) {
		/*
		 * Framework faces at one size: a ghost square per action, the glyph at
		 * xs. The copy hit is named by its text inside the shadow. The other
		 * rows are named by their tooltip, which ui-icon-button renders in its
		 * own template, so this light row binds state only.
		 */
		if (row.id === 'copy') {
			return componentHTML`
				<ui-copy-button
					class="ai-message-actions-copy"
					data-action="copy"
					.state.display=${'icon'}
					.state.text=${row.label}
					.state.variant=${'ghost'}
					.state.size=${'sm'}
					?inert=${row.disabled}>
				</ui-copy-button>
			`;
		}
		return componentHTML`
			<ui-icon-button
				class="ai-message-actions-button"
				data-action=${row.id}
				.state.icon=${row.icon}
				.state.tooltip=${row.label}
				.state.size=${'sm'}
				.state.iconSize=${'xs'}
				.state.disabled=${row.disabled}>
			</ui-icon-button>
		`;
	}
	handleClick(domEvent) {
		if (this.state.disabled) {
			return;
		}
		const action = actionNodeFromEvent(domEvent)?.dataset.action;
		if (!action) {
			return;
		}
		this.emit('ai-message-actions:action', {
			action,
			messageId: this.state.messageId,
		});
	}
	render() {
		this.html`
			<div class="ai-message-actions" data-direction="row" data-inline data-align="center" data-gap="2xs" role="toolbar" aria-label="Message actions" @click.capture=${this.prepareCopy} @click=${this.handleClick}>
				${this.list('rows', this.renderAction)}
			</div>
		`;
	}
}
customElements.define('ui-ai-message-actions', UIAiMessageActions);
