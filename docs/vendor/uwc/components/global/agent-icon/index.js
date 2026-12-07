/**
 * <i0-component name="agent-icon" tag="ui-agent-icon" version="1.1.1">
 *
 * NAME: agent-icon
 * TAG: ui-agent-icon
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One face per AI agent, drawn by ui-avatar. The glyph is a ui-icon
 * from a fixed list of animals, a robot, and emotes. The same agent id
 * always picks the same glyph: FNV-1a 32-bit over the id's code units,
 * unsigned, modulo the list length. status is the avatar activity.
 * tintIcon paints the glyph and its corner mark, and tintBorder the
 * ring, in the status tone. radius is circle, rounded or square, as on
 * ui-button. The ring, the corner mark, and tooltip live on ui-avatar.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-agent-icon .state.agentId=${'ada'} .state.status=${'coding'}></ui-agent-icon>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAgentIcon } from './index.js';
 *   const host = new UIAgentIcon({ agentId: 'ada', status: 'coding' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-avatar
 * ui-ai-worker
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	AVATAR_ACTIVITIES,
	UIAvatar,
} from 'uwc/avatar/index.js';
import { isString } from 'uwc/core/utilities.js';
export { AVATAR_ACTIVITIES as AGENT_STATUSES };
/*
 * Order is the seed. FNV-1a modulo this length is the pick, so
 * inserting a name changes which id lands on which face.
 */
export const AGENT_IDENTITIES = [
	'bird',
	'bug',
	'cat',
	'dog',
	'fish',
	'panda',
	'rabbit',
	'rat',
	'shrimp',
	'snail',
	'squirrel',
	'turtle',
	'worm',
	'bot',
	'bot-message-square',
	'smile',
	'laugh',
	'meh',
	'frown',
	'angry',
];
const ACTIVITY_SET = new Set(AVATAR_ACTIVITIES);
const FNV_OFFSET = 2166136261;
const FNV_PRIME = 16777619;
/**
 * Stable face index for an agent id.
 * @param {string} agentId - The id the host stores for the worker.
 * @returns {number} Index into AGENT_IDENTITIES.
 */
export function agentIdentityIndex(agentId) {
	const text = isString(agentId) ? agentId : '';
	let hash = FNV_OFFSET;
	const count = text.length;
	for (let index = 0; index < count; index += 1) {
		hash ^= text.charCodeAt(index);
		hash = Math.imul(hash, FNV_PRIME);
	}
	return (hash >>> 0) % AGENT_IDENTITIES.length;
}
export class UIAgentIcon extends UIAvatar {
	static url = import.meta.url;
	static state = {
		agentId: '',
		/*
		 * Avatar activity. Presence status (online, away) is not this
		 * field. The dot stays off so busy is the ring, not the dot.
		 */
		status: 'idle',
	};
	statusValue() {
		const status = this.state.status;
		if (ACTIVITY_SET.has(status)) {
			return status;
		}
		return 'idle';
	}
	identityName() {
		const pinned = this.state.icon;
		if (isString(pinned) && pinned !== '') {
			return pinned;
		}
		return AGENT_IDENTITIES[agentIdentityIndex(this.state.agentId)];
	}
	iconName() {
		return this.identityName();
	}
	activityValue() {
		return this.statusValue();
	}
	/*
	 * status here is the activity. The presence dot reads the same
	 * field, and busy would paint that dot beside the ring.
	 */
	statusView() {
		return '';
	}
}
customElements.define('ui-agent-icon', UIAgentIcon);
