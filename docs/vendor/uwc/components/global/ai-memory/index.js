/**
 * <i0-component name="ai-memory" tag="ui-ai-memory" version="2.8.3">
 *
 * NAME: ai-memory
 * TAG: ui-ai-memory
 * VERSION: 2.8.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One memory record. The face is the type glyph, the heading, a
 * two-line snippet and a ui-meta-list meta line (type, domain,
 * importance, a non-project scope, a recall score, the stamp). The
 * stamp row says how long ago the memory was updated, else created. A
 * press morphs the card open in place onto the body, the reason a
 * recall matched, the record fields, the tags, the keywords, the
 * anchors, the links and the aliases, which scroll under a glass head
 * (glassHeader). Open is an icon. A session note (kind ephemeral) adds
 * promote. The row ends with its icons: promote, open, then the chevron
 * last. display detail lays the whole record out flat for a host that
 * frames it, such as a modal.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-memory .state=${{ id: 'l4kv7l7s', heading: 'Button corner radius', tags: ['type:gotcha', 'buttons'], domain: 'diagnostics', importance: 0.8, body: 'A theme must not set the per-control radius.' }}></ui-ai-memory>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiMemory } from './index.js';
 *   const host = new UIAiMemory({ id: 'l4kv7l7s', heading: 'Button corner radius', tags: ['type:gotcha'], domain: 'diagnostics' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-memory:maximize { maximized }
 * ai-memory:open { id:string, item:object }
 * ai-memory:promote { id:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-ai-task
 * ui-expandable-card
 * ui-meta-list
 * ui-detail-list
 * ui-icon-button
 * ui-badge
 * ui-chip
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/detail-list/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/meta-list/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/text/index.js';
import { componentHTML, composeAria } from 'uwc';
import { AiRecordCard, pushDetail } from 'uwc/ai-record-card/index.js';
import {
	blank,
	firstLine,
	lastSegment,
	textOf,
} from 'uwc/core/format/text.js';
import { epochOf } from 'uwc/core/time/instant.js';
import { formatLocaleStamp } from 'uwc/core/time/locale.js';
import { isArray, isPlainObject, isString } from 'uwc/core/utilities.js';
/* One glyph, tone and word per memory type. The type comes from the record's type: tag. */
const TYPE_FACES = {
	rule: {
		icon: 'scale',
		tone: 'info',
		label: 'Rule',
	},
	gotcha: {
		icon: 'triangle-alert',
		tone: 'warning',
		label: 'Gotcha',
	},
	fact: {
		icon: 'info',
		tone: 'accent',
		label: 'Fact',
	},
	decision: {
		icon: 'milestone',
		tone: 'success',
		label: 'Decision',
	},
	preference: {
		icon: 'heart',
		tone: 'info',
		label: 'Preference',
	},
	todo: {
		icon: 'list-checks',
		tone: 'neutral',
		label: 'Todo',
	},
	note: {
		icon: 'sticky-note',
		tone: 'neutral',
		label: 'Note',
	},
	ephemeral: {
		icon: 'zap',
		tone: 'accent',
		label: 'Session note',
	},
};
const UNTYPED_FACE = {
	icon: 'brain',
	tone: 'neutral',
	label: 'Memory',
};
const STATUS_TONES = {
	active: 'success',
	superseded: 'warning',
	archived: 'neutral',
};
const TYPE_TAG = 'type:';
/* An engram deep link names what it points at: i0://engram/todo/<id> is a todo. */
const ENGRAM_LINK = /^i0:\/\/engram\/([a-z][a-z-]*)\/(.+)$/;
/* The fields the type, the tag chips, the meta line and the detail rows read. */
const RECORD_KEYS = [
	'id',
	'kind',
	'tags',
	'domain',
	'memory',
	'scope',
	'project',
	'masterRepo',
	'importance',
	'confidence',
	'origin',
	'provider',
	'sessionId',
	'filePath',
	'created',
	'updated',
	'modified',
	'score',
];
/* Two decimals for a 0..1 field, or '' when it is not a number. */
function decimalOf(value) {
	return Number.isFinite(value) ? value.toFixed(2) : '';
}
/* The type a type: tag names, or ''. */
function tagType(tags) {
	if (!isArray(tags)) {
		return '';
	}
	const count = tags.length;
	for (let index = 0; index < count; index += 1) {
		const tag = tags[index];
		if (isString(tag) && tag.startsWith(TYPE_TAG)) {
			return tag.slice(TYPE_TAG.length);
		}
	}
	return '';
}
/* The type tag is the glyph, so it is not a chip. */
function isChipTag(tag) {
	return isString(tag) && tag !== '' && !tag.startsWith(TYPE_TAG);
}
/*
 * An anchor or a link object as one line. A string stays as it is. An object
 * is file#symbol, or its first named field.
 */
function refText(value) {
	if (isString(value)) {
		return value.trim();
	}
	if (!isPlainObject(value)) {
		return '';
	}
	const file = textOf(value.file) || textOf(value.path);
	const symbol = textOf(value.symbol);
	if (file && symbol) {
		return `${file}#${symbol}`;
	}
	return file || textOf(value.title) || textOf(value.href) || textOf(value.id);
}
/*
 * A link as one line. An engram deep link reads as what it points at and
 * its id (todo 01a1d8b9); another link string as its last segment, the
 * record id.
 */
function linkText(link) {
	if (!isString(link)) {
		return refText(link);
	}
	const trimmed = link.trim();
	const engram = ENGRAM_LINK.exec(trimmed);
	if (engram) {
		return `${engram[1]} ${engram[2]}`;
	}
	return lastSegment(trimmed);
}
/*
 * One memory record. The face is the type glyph, the heading, a two-line
 * snippet and a ui-meta-list meta line. A press morphs the card open onto
 * the body, the reason a recall matched, the record fields, the tags, the
 * anchors and the links. Open is an icon; a session note (kind ephemeral)
 * adds promote.
 */
export class UIAiMemory extends AiRecordCard {
	static url = import.meta.url;
	static styles = {
		aiMemory: './index.css',
	};
	static state = {
		// A session note carries description. The face uses it when heading is empty.
		description: '',
		snippet: '',
		// A stored record (atom, the default), or ephemeral for a session note.
		kind: '',
		memory: '',
		domain: '',
		scope: '',
		project: '',
		// The repo the project's memories live in, when it is not the project itself.
		masterRepo: '',
		status: '',
		importance: null,
		confidence: null,
		origin: '',
		provider: '',
		sessionId: '',
		// The record's file on disk.
		filePath: '',
		// ISO strings, as the record has them, or epoch milliseconds.
		created: '',
		updated: '',
		// The file's last write. Shown only when it is not the updated stamp.
		modified: '',
		anchors: [],
		links: [],
		// Other names the record answers to.
		aliases: [],
		keywords: [],
		// A recall hit adds its score and the reason it matched.
		score: null,
		why: '',
		openable: true,
		/*
		 * card: the face, which a press morphs open in place. detail: the whole
		 * record laid out flat, for a host that frames it (a modal or a page),
		 * with no face and no heading of its own.
		 */
		display: 'card',
		// Read from the record, not set by a host.
		typeName: '',
		chips: [],
		details: [],
		metaItems: [],
	};
	// The card's own events (ai-memory:maximize) take this tag's name.
	eventPrefix() {
		return 'ai-memory';
	}
	onConnect() {
		super.onConnect();
		this.observe(RECORD_KEYS, this.syncRecord);
		this.syncRecord();
	}
	syncRecord() {
		this.state.typeName = this.kindValue() === 'ephemeral' ? 'ephemeral' : tagType(this.state.tags);
		this.state.chips = isArray(this.state.tags) ? this.state.tags.filter(isChipTag) : [];
		this.state.details = this.detailRows();
		this.state.metaItems = this.metaRows();
	}
	// type, domain, importance, a scope other than project, the score and the stamp.
	metaRows() {
		const items = [
			{
				id: 'type',
				label: this.typeLabel(),
			},
		];
		const domain = textOf(this.state.domain).trim();
		if (domain) {
			items.push({
				id: 'domain',
				label: domain,
			});
		}
		if (this.importanceText()) {
			items.push({
				id: 'importance',
				label: this.importanceText(),
			});
		}
		// project is the usual scope, so the face names only global and skill.
		if (!blank(this.state.scope) && this.state.scope !== 'project') {
			items.push({
				id: 'scope',
				label: textOf(this.state.scope),
			});
		}
		if (this.scoreText()) {
			items.push({
				id: 'score',
				label: this.scoreText(),
			});
		}
		if (this.stampTime()) {
			items.push({
				id: 'stamp',
				time: this.stampTime(),
			});
		}
		return items;
	}
	detailRows() {
		const rows = [];
		const id = textOf(this.state.id).trim();
		if (id) {
			rows.push({
				label: 'Id',
				value: id,
				mono: true,
				copy: true,
			});
		}
		pushDetail(rows, 'Type', this.state.typeName ? this.typeFace().label : '');
		pushDetail(rows, 'Domain', textOf(this.state.domain), true);
		pushDetail(rows, 'Memory', textOf(this.state.memory));
		pushDetail(rows, 'Scope', [textOf(this.state.scope), textOf(this.state.project)].filter(Boolean).join(' · '));
		pushDetail(rows, 'Repo', this.repoText(), true);
		pushDetail(rows, 'Importance', decimalOf(this.state.importance));
		pushDetail(rows, 'Confidence', decimalOf(this.state.confidence));
		pushDetail(rows, 'Origin', textOf(this.state.origin));
		pushDetail(rows, 'Provider', textOf(this.state.provider));
		pushDetail(rows, 'Session', textOf(this.state.sessionId), true);
		pushDetail(rows, 'File', textOf(this.state.filePath), true, true);
		pushDetail(rows, 'Created', formatLocaleStamp(epochOf(this.state.created)));
		pushDetail(rows, 'Updated', formatLocaleStamp(epochOf(this.state.updated)));
		pushDetail(rows, 'Modified', this.modifiedText());
		pushDetail(rows, 'Score', decimalOf(this.state.score));
		return rows;
	}
	// The repo, only when the project's memories live in another one.
	repoText() {
		const repo = textOf(this.state.masterRepo).trim();
		return repo === textOf(this.state.project).trim() ? '' : repo;
	}
	// The file's last write, only when it is not the updated stamp.
	modifiedText() {
		const modified = epochOf(this.state.modified);
		if (!modified || modified === epochOf(this.state.updated)) {
			return '';
		}
		return formatLocaleStamp(modified);
	}
	kindValue() {
		return textOf(this.state.kind);
	}
	typeFace() {
		return TYPE_FACES[this.state.typeName] || UNTYPED_FACE;
	}
	glyphIcon() {
		return this.typeFace().icon;
	}
	glyphTone() {
		return this.typeFace().tone;
	}
	typeLabel() {
		return this.typeFace().label;
	}
	displayHeading() {
		const heading = textOf(this.state.heading).trim();
		if (heading) {
			return heading;
		}
		return textOf(this.state.description).trim();
	}
	dialogAria() {
		return composeAria({
			label: this.displayHeading() || undefined,
		}, this.state.aria, null);
	}
	snippetText() {
		const snippet = blank(this.state.snippet) ? firstLine(this.state.body) : textOf(this.state.snippet);
		if (snippet.trim() === this.displayHeading()) {
			return '';
		}
		return snippet;
	}
	snippetHidden() {
		return blank(this.snippetText());
	}
	isEmpty() {
		return this.displayHeading() === '' && blank(this.state.snippet) && blank(this.state.body);
	}
	importanceText() {
		return Number.isFinite(this.state.importance) ? `★${this.state.importance.toFixed(1)}` : '';
	}
	scoreText() {
		return Number.isFinite(this.state.score) ? `score ${this.state.score.toFixed(2)}` : '';
	}
	// When the memory last changed: the meta row says how long ago, and Details keeps the exact Created and Updated.
	stampTime() {
		return epochOf(this.state.updated) || epochOf(this.state.created);
	}
	statusTone() {
		return STATUS_TONES[this.state.status] || 'neutral';
	}
	statusHidden() {
		return blank(this.state.status);
	}
	bodyHidden() {
		return blank(this.state.body);
	}
	whyHidden() {
		return blank(this.state.why);
	}
	openHidden() {
		return this.state.openable === false;
	}
	promoteHidden() {
		return this.kindValue() !== 'ephemeral';
	}
	listHidden(value) {
		return !isArray(value) || value.length === 0;
	}
	keywordsHidden() {
		return this.listHidden(this.state.keywords);
	}
	anchorsHidden() {
		return this.listHidden(this.state.anchors);
	}
	linksHidden() {
		return this.listHidden(this.state.links);
	}
	aliasesHidden() {
		return this.listHidden(this.state.aliases);
	}
	refRow(ref) {
		return componentHTML`<li class="ai-memory-ref">${refText(ref)}</li>`;
	}
	// Links are other records: an engram link reads as what it points at and its id.
	linkRow(link) {
		return componentHTML`<li class="ai-memory-ref">${linkText(link)}</li>`;
	}
	detailDisplay() {
		return this.state.display === 'detail';
	}
	memoryItem() {
		return {
			id: textOf(this.state.id),
			heading: textOf(this.state.heading),
			description: textOf(this.state.description),
			body: textOf(this.state.body),
			snippet: textOf(this.state.snippet),
			kind: this.kindValue(),
			typeName: this.state.typeName,
			domain: textOf(this.state.domain),
			memory: textOf(this.state.memory),
			scope: textOf(this.state.scope),
			project: textOf(this.state.project),
			masterRepo: textOf(this.state.masterRepo),
			status: textOf(this.state.status),
			tags: isArray(this.state.tags) ? this.state.tags : [],
			importance: Number.isFinite(this.state.importance) ? this.state.importance : null,
			confidence: Number.isFinite(this.state.confidence) ? this.state.confidence : null,
			origin: textOf(this.state.origin),
			provider: textOf(this.state.provider),
			sessionId: textOf(this.state.sessionId),
			filePath: textOf(this.state.filePath),
			created: this.state.created,
			updated: this.state.updated,
			modified: this.state.modified,
			anchors: isArray(this.state.anchors) ? this.state.anchors : [],
			links: isArray(this.state.links) ? this.state.links : [],
			aliases: isArray(this.state.aliases) ? this.state.aliases : [],
			keywords: isArray(this.state.keywords) ? this.state.keywords : [],
			score: Number.isFinite(this.state.score) ? this.state.score : null,
			why: textOf(this.state.why),
		};
	}
	emitMemory(eventName) {
		this.emit(eventName, {
			id: textOf(this.state.id),
			item: this.memoryItem(),
		});
	}
	handleOpen(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled === true || this.state.openable === false) {
			return;
		}
		this.emitMemory('ai-memory:open');
	}
	handlePromote(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled === true || this.kindValue() !== 'ephemeral') {
			return;
		}
		this.emitMemory('ai-memory:promote');
	}
	// The expanded head: the type glyph leads the heading, and the status sits inside the window controls.
	headHeading() {
		return this.displayHeading();
	}
	headStart() {
		return this.htmlElement`
			<span slot="start" class="ai-memory-glyph" data-tone=${this.glyphTone} aria-hidden="true">
				<ui-icon .state.name=${this.glyphIcon} .state.size=${'sm'}></ui-icon>
			</span>
		`;
	}
	headEnd() {
		return this.htmlElement`<ui-badge slot="end" data-role="status" .state.label=${this.state.status} .state.tone=${this.statusTone} .state.size=${'sm'} ?hidden=${this.statusHidden}></ui-badge>`;
	}
	// The window's body is the record's detail.
	bodyContent() {
		return this.detailBody();
	}
	/*
	 * The record under its head: the body, why a recall matched, the fields,
	 * then the tags, keywords, anchors, links and aliases. Written once; the
	 * window and the detail display each place it, and never both at once: the
	 * detail display draws no face, so its window never opens.
	 */
	detailBody() {
		return this.htmlElement`
			<div class="ai-memory-sections" data-direction="column" data-gap="md">
				<p class="ai-record-text" data-role="body" ?hidden=${this.bodyHidden}>${this.state.body}</p>
				<p class="ai-memory-why ai-record-text" data-role="why" data-muted ?hidden=${this.whyHidden}>${this.state.why}</p>
				<ui-detail-list .state.columns=${2} .state.items=${this.state.details} ?hidden=${this.state.details.length === 0}></ui-detail-list>
				<section data-role="tags" data-direction="column" data-gap="xs" ?hidden=${this.state.chips.length === 0}>
					<ui-text class="ai-record-label" .state.text=${'Tags'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<div data-direction="row" data-wrap data-align="center" data-gap="xs">${this.list('chips', this.chipRow, this.chipKey)}</div>
				</section>
				<section data-role="keywords" data-direction="column" data-gap="xs" ?hidden=${this.keywordsHidden}>
					<ui-text class="ai-record-label" .state.text=${'Keywords'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<div data-direction="row" data-wrap data-align="center" data-gap="xs">${this.list('keywords', this.chipRow, this.chipKey)}</div>
				</section>
				<section data-role="anchors" data-direction="column" data-gap="xs" ?hidden=${this.anchorsHidden}>
					<ui-text class="ai-record-label" .state.text=${'Anchors'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<ul class="ai-memory-refs" data-direction="column" data-gap="2xs">${this.list('anchors', this.refRow)}</ul>
				</section>
				<section data-role="links" data-direction="column" data-gap="xs" ?hidden=${this.linksHidden}>
					<ui-text class="ai-record-label" .state.text=${'Links'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<ul class="ai-memory-refs" data-direction="column" data-gap="2xs">${this.list('links', this.linkRow)}</ul>
				</section>
				<section data-role="aliases" data-direction="column" data-gap="xs" ?hidden=${this.aliasesHidden}>
					<ui-text class="ai-record-label" .state.text=${'Aliases'} .state.variant=${'overline'} .state.tone=${'accent'}></ui-text>
					<ul class="ai-memory-refs" data-direction="column" data-gap="2xs">${this.list('aliases', this.refRow)}</ul>
				</section>
			</div>
		`;
	}
	// The trigger is the face, or the flat detail while display is detail. An empty record draws neither.
	triggerPart() {
		if (this.isEmpty()) {
			return '';
		}
		if (this.detailDisplay()) {
			return this.flatDetail();
		}
		return this.cardFace();
	}
	/*
	 * The whole record, flat: the type glyph, the meta line, the status and
	 * promote, then the detail. The host frames it and names it (a modal's
	 * heading, a page head), so the record draws no heading of its own.
	 */
	flatDetail() {
		return this.htmlElement`
			<article class="ai-memory ai-memory-detail" data-direction="column" data-gap="md">
				<header class="ai-memory-detail-head" data-direction="row" data-align="center" data-gap="sm">
					<span class="ai-memory-glyph" data-tone=${this.glyphTone} aria-hidden="true">
						<ui-icon .state.name=${this.glyphIcon} .state.size=${'sm'}></ui-icon>
					</span>
					<ui-meta-list class="ai-memory-meta" data-grow .state.items=${this.state.metaItems}></ui-meta-list>
					<ui-badge data-role="status" .state.label=${this.state.status} .state.tone=${this.statusTone} .state.size=${'sm'} ?hidden=${this.statusHidden}></ui-badge>
					<ui-icon-button data-action="promote" .state.icon=${'bookmark-plus'} .state.tooltip=${'Promote to a memory'} .state.size=${'sm'} .state.disabled=${this.faceDisabled} ?hidden=${this.promoteHidden} @click=${this.handlePromote}></ui-icon-button>
				</header>
				${this.detailBody}
			</article>
		`;
	}
	// The face, which a press grows open in place onto the detail.
	cardFace() {
		return this.htmlElement`
			<div class="ai-memory">
				<div class="ai-memory-card ai-record-frame" #card data-direction="row" data-align="start" data-gap="xs">
					<button
						class="ai-memory-face ai-record-face"
						#trigger
						type="button"
						aria-haspopup="dialog"
						aria-expanded=${this.triggerExpanded}
						?disabled=${this.faceDisabled}
						data-direction="row"
						data-align="start"
						data-gap="sm"
						data-grow
						@click=${this.handleTriggerClick}>
						<span class="ai-memory-glyph" data-tone=${this.glyphTone} aria-hidden="true">
							<ui-icon .state.name=${this.glyphIcon} .state.size=${'sm'}></ui-icon>
						</span>
						<span class="ai-memory-copy" data-direction="column" data-gap="2xs" data-grow>
							<span class="ai-memory-heading truncate">${this.displayHeading}</span>
							<span class="ai-memory-snippet" ?hidden=${this.snippetHidden}>${this.snippetText}</span>
							<ui-meta-list class="ai-memory-meta" .state.items=${this.state.metaItems}></ui-meta-list>
						</span>
					</button>
					<div class="ai-memory-actions" data-direction="row" data-align="center" data-gap="2xs">
						<ui-icon-button data-action="promote" .state.icon=${'bookmark-plus'} .state.tooltip=${'Promote to a memory'} .state.size=${'sm'} .state.disabled=${this.faceDisabled} ?hidden=${this.promoteHidden} @click=${this.handlePromote}></ui-icon-button>
						<ui-icon-button data-action="open" .state.icon=${'square-arrow-out-up-right'} .state.tooltip=${'Open'} .state.size=${'sm'} .state.disabled=${this.faceDisabled} ?hidden=${this.openHidden} @click=${this.handleOpen}></ui-icon-button>
						<span class="ai-record-caret" data-interactive @click=${this.handleTriggerClick}>
							<ui-icon class="expandable-card-card-chevron" .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>
						</span>
					</div>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-ai-memory', UIAiMemory);
