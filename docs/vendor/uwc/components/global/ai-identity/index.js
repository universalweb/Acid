/**
 * <i0-component name="ai-identity" tag="ui-ai-identity" version="1.2.3">
 *
 * NAME: ai-identity
 * TAG: ui-ai-identity
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * An author chip: an avatar and a label, with an optional caption under
 * it. An empty label becomes YOU, AI, or SYSTEM from the author. Any
 * other author is shown in capitals. The face can be a photo, initials,
 * a glyph or an agent's seeded glyph, and it can carry an activity ring
 * or a presence dot.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-identity .state.author=${'assistant'}></ui-ai-identity>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-avatar
 * ui-agent-icon
 * ui-ai-message
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import { WebComponent } from 'uwc';
import { AGENT_IDENTITIES, agentIdentityIndex } from 'uwc/agent-icon/index.js';
// The chip and the message header name an author the same way.
export function authorLabel(author) {
	if (author === 'user') {
		return 'YOU';
	}
	if (author === 'assistant') {
		return 'AI';
	}
	if (author === 'system') {
		return 'SYSTEM';
	}
	return String(author || '').toUpperCase();
}
export class UIAiIdentity extends WebComponent {
	static url = import.meta.url;
	static styles = {
		identity: './index.css',
	};
	static state = {
		author: 'assistant',
		label: '',
		// A second line under the label: the model, a role, a time. Empty keeps one line.
		caption: '',
		src: '',
		// A ui-icon name drawn as the face in place of the photo and the initials.
		icon: '',
		// With no icon, picks the agent's glyph the way ui-agent-icon does, so one agent keeps one face.
		agentId: '',
		// The avatar's activity ring (thinking, coding, done, error…). Empty draws none.
		phase: '',
		// The avatar's presence dot (online, away, busy, offline). Empty draws none.
		status: '',
		radius: 'circle',
		size: 'sm',
	};
	get displayLabel() {
		return this.state.label || authorLabel(this.state.author);
	}
	get avatarName() {
		return this.state.label || this.state.author || 'AI';
	}
	faceIcon() {
		if (this.state.icon) {
			return this.state.icon;
		}
		if (this.state.agentId) {
			return AGENT_IDENTITIES[agentIdentityIndex(this.state.agentId)];
		}
		return '';
	}
	/*
	 * The ring takes the phase's tone: an author chip says what its author is
	 * doing. With no phase the avatar draws no ring, so the flag changes nothing.
	 */
	// The caption is in the DOM only while there is one.
	captionPart() {
		if (!this.state.caption) {
			return '';
		}
		return this.htmlElement`<span class="ai-identity-caption truncate">${this.state.caption}</span>`;
	}
	render() {
		this.html`
			<div class="ai-identity" data-direction="row" data-inline data-align="center" data-gap="xs" data-author=${this.state.author}>
				<ui-avatar
					.state.src=${this.state.src}
					.state.name=${this.avatarName}
					.state.icon=${this.faceIcon}
					.state.phase=${this.state.phase}
					.state.status=${this.state.status}
					.state.radius=${this.state.radius}
					.state.tintBorder=${true}
					.state.size=${this.state.size}></ui-avatar>
				<span class="ai-identity-copy" data-direction="column" data-gap="2xs">
					<span class="ai-identity-label truncate">${this.displayLabel}</span>
					${this.captionPart}
				</span>
			</div>
		`;
	}
}
customElements.define('ui-ai-identity', UIAiIdentity);
