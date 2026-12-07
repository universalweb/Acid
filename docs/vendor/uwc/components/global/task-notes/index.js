/**
 * <i0-component name="task-notes" tag="ui-task-notes" version="1.3.4">
 *
 * NAME: task-notes
 * TAG: ui-task-notes
 * VERSION: 1.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One scope's notes and progress reports: a composer for a note or a
 * progress report over a ui-timeline feed, newest first. The feed
 * scrolls under the composer, and an app's own component can draw an
 * entry's title, its text or its writer. A post sends task-notes:submit
 * and clears the draft, and the owner writes the entry and hands the
 * items back. ui-task-board opens it in a sheet, or a dialog, for the
 * board, a lane, a row or a card.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-task-notes
 *   .state.items=${this.state.notes}
 *   @task-notes:submit=${this.handleSubmit}></ui-task-notes>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // task-notes:submit detail.data is { kind, title, text }: kind is note or progress, and a note's title is ''.
 * static state = {
 *   notes: [
 *     { id: 'n-1', kind: 'progress', author: 'Ada', time: '2026-11-04T08:20:00Z', title: 'Cartridge swapped', text: 'Bled the loop twice.', commits: ['c3e81d5'] },
 *     { id: 'n-2', kind: 'note', author: 'Ben', time: '2026-11-04T09:10:00Z', text: 'The gasket lands Thursday.' },
 *   ],
 * };
 * handleSubmit(domEvent) {
 *   const { kind, title, text } = domEvent.detail.data;
 *   const entry = { id: String(Date.now()), kind, author: 'Ada', time: new Date().toISOString(), title, text };
 *   this.state.notes = [...this.state.notes, entry];
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * task-notes:submit { kind:string, title:string, text:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-task-board
 * ui-task-card
 * ui-task-column
 * ui-task-swimlane
 * ui-timeline
 * ui-drawer
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Thomas Marchi
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/input/index.js';
import 'uwc/keyboard/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/textarea/index.js';
import 'uwc/timeline/index.js';
import 'uwc/toggle-group/index.js';
import { WebComponent } from 'uwc';
import {
	NOTE_WORDS,
	noteDraftReady,
	noteFeedItems,
} from 'uwc/core/board/notes.js';
import { isApple } from 'uwc/core/environment/device.js';
import { mergeWords } from 'uwc/core/format/text.js';
import { UITaskNoteByline } from './byline.js';
const POST_KEYS = Object.freeze(isApple ? ['cmd', 'enter'] : ['ctrl', 'enter']);
/*
 * Every word the feed and the composer paint, by key. The feed's words are
 * the notes module's, so a board's strings rename both at once.
 */
export const TASK_NOTES_WORDS = Object.freeze({
	...NOTE_WORDS,
	kindPick: 'Kind of entry',
	noteKind: 'Note',
	progressKind: 'Progress report',
	titlePlaceholder: 'What landed',
	notePlaceholder: 'Write a note',
	progressPlaceholder: 'What changed, and what comes next',
	postNote: 'Add note',
	postProgress: 'Post progress',
	postShortcut: 'Post',
	emptyFeed: 'No notes or progress reports yet.',
	composerLabel: 'Write an entry',
});
/*
 * One scope's notes and progress reports: a composer above a feed, newest
 * first. A note is text. A progress report adds a title. The composer sends
 * task-notes:submit and clears itself; the owner writes the entry into its
 * data and hands the new items back. The feed is a ui-timeline in a
 * ui-scroll-area, so a long feed scrolls under the composer with faded edges.
 * For content richer than text, titleComponent, textComponent and
 * authorComponent hand every entry's title, text and writer to the app's own
 * classes, and an entry's own win.
 */
export class UITaskNotes extends WebComponent {
	static url = import.meta.url;
	static styles = {
		taskNotes: './index.css',
	};
	static state = {
		/*
		 * The scope's entries in any order: { id, kind, author, time, text,
		 * title?, commits?, badge?, tone?, titleComponent?, textComponent? }, or
		 * engram's own fields (core/board/notes.js). badge replaces the kind's
		 * badge, and tone colours the entry's marker and badge. An entry's own
		 * titleComponent and textComponent win over the feed's.
		 */
		items: [],
		/*
		 * WebComponent classes for content richer than text. titleComponent draws
		 * every entry's title (a progress report's title, a note's author) and
		 * textComponent its text, in the feed's ui-timeline. Each mounts with the
		 * feed row as its state: label, description, time, badge, tone and id,
		 * with the source entry as entry. authorComponent draws every named
		 * writer, such as a link to the writer's page: a note's title, in place
		 * of titleComponent, and the writer in a progress report's line. It
		 * mounts with the writer's words as label and the entry as entry. An
		 * entry's own titleComponent still draws its title.
		 */
		titleComponent: null,
		textComponent: null,
		authorComponent: null,
		// day heads each day's entries with Today, Yesterday or the date, and its count. none lists them alone.
		groupBy: 'day',
		/*
		 * How the feed's ui-timeline looks, merged into its state: align,
		 * marker, line, timePosition (where the date sits: above, end or
		 * opposite) and density.
		 */
		timeline: {},
		// A viewer's feed: no composer, and every entry still reads.
		readOnly: false,
		// The kind the composer writes: note or progress.
		kind: 'note',
		// The draft. The composer clears it once it sends task-notes:submit.
		draftTitle: '',
		draftText: '',
		// A host's words by TASK_NOTES_WORDS key.
		strings: {},
		get words() {
			return mergeWords(TASK_NOTES_WORDS, this.state.strings);
		},
		// The feed's timeline rows and the kind pick's options. syncFeed and syncKinds write them; a page does not.
		feed: [],
		kindItems: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'items',
			'strings',
			'groupBy',
			'authorComponent',
		], this.syncFeed, {
			immediate: true,
		});
		this.observe('strings', this.syncKinds, {
			immediate: true,
		});
	}
	syncFeed() {
		this.state.feed = noteFeedItems(this.state.items, this.state.words, Date.now(), this.state.groupBy, {
			authorComponent: this.state.authorComponent,
			bylineComponent: UITaskNoteByline,
		});
	}
	syncKinds() {
		const words = this.state.words;
		this.state.kindItems = [
			{
				value: 'note',
				label: words.noteKind,
				icon: 'message-square',
			},
			{
				value: 'progress',
				label: words.progressKind,
				icon: 'flag',
			},
		];
	}
	isProgress() {
		return this.state.kind === 'progress';
	}
	// The title folds away under a note, so it takes no keys while it is shut.
	titleShut() {
		return !this.isProgress();
	}
	textPlaceholder() {
		return this.isProgress() ? this.state.words.progressPlaceholder : this.state.words.notePlaceholder;
	}
	postLabel() {
		return this.isProgress() ? this.state.words.postProgress : this.state.words.postNote;
	}
	postIcon() {
		return this.isProgress() ? 'flag' : 'message-square-plus';
	}
	draft() {
		return {
			kind: this.state.kind,
			title: this.state.draftTitle,
			text: this.state.draftText,
		};
	}
	postDisabled() {
		return noteDraftReady(this.draft()) !== true;
	}
	hideComposer() {
		return this.state.readOnly === true;
	}
	hideFeed() {
		return this.state.feed.length === 0;
	}
	hideEmpty() {
		return this.state.feed.length > 0;
	}
	composerPart() {
		if (this.hideComposer()) {
			return '';
		}
		return this.htmlElement`
			<div class="task-notes-composer" role="group" aria-label=${this.state.words.composerLabel}
				data-direction="column" data-gap="sm"
				@keydown=${this.handleComposerKeydown}>
				<ui-toggle-group class="task-notes-kind" data-align-self="start"
					.state.items=${this.state.kindItems}
					.state.value=${this.state.kind}
					.state.size=${'sm'}
					.state.aria.label=${this.state.words.kindPick}
					@toggle-group:change=${this.handleKindChange}></ui-toggle-group>
				<div class="task-notes-fields" data-direction="column">
					<div class="task-notes-title-fold" data-collapse data-collapse-fade ?data-open=${this.isProgress} ?inert=${this.titleShut}>
						<div data-collapse-inner>
							<div class="task-notes-title-room">
								<ui-input class="task-notes-title"
									.state.value=${this.state.draftTitle}
									.state.placeholder=${this.state.words.titlePlaceholder}
									.state.placeholderCase=${'none'}
									.state.aria.label=${this.state.words.titlePlaceholder}
									@input:input=${this.handleTitleInput}></ui-input>
							</div>
						</div>
					</div>
					<ui-textarea class="task-notes-text"
						.state.value=${this.state.draftText}
						.state.placeholder=${this.textPlaceholder}
						.state.aria.label=${this.textPlaceholder}
						.state.rows=${3}
						.state.autoResize=${true}
						@textarea:input=${this.handleTextInput}></ui-textarea>
				</div>
				<div class="task-notes-commit" data-direction="row" data-align="center" data-justify="end" data-gap="base">
					<ui-keyboard class="task-notes-shortcut"
						.state.values=${this.postKeys}
						.state.size=${'sm'}
						.state.tooltip=${this.state.words.postShortcut}></ui-keyboard>
					<ui-button class="task-notes-post"
						.state.text=${this.postLabel}
						.state.leadicon=${this.postIcon}
						.state.tone=${'primary'}
						.state.size=${'sm'}
						.state.disabled=${this.postDisabled}
						@button:click=${this.handlePostClick}></ui-button>
				</div>
			</div>
		`;
	}
	feedPart() {
		if (this.hideFeed()) {
			return '';
		}
		return this.htmlElement`
			<ui-timeline class="task-notes-feed"
				.state=${this.state.timeline}
				.state.labelComponent=${this.state.titleComponent}
				.state.descriptionComponent=${this.state.textComponent}
				.state.items=${this.state.feed}></ui-timeline>
		`;
	}
	emptyPart() {
		if (this.hideEmpty()) {
			return '';
		}
		return this.htmlElement`<p class="task-notes-empty">${this.state.words.emptyFeed}</p>`;
	}
	postKeys() {
		return POST_KEYS;
	}
	handleKindChange(domEvent) {
		domEvent.stopPropagation();
		this.state.kind = domEvent.detail?.data?.value === 'progress' ? 'progress' : 'note';
	}
	handleTitleInput(domEvent) {
		domEvent.stopPropagation();
		this.state.draftTitle = String(domEvent.detail?.data?.value ?? '');
	}
	handleTextInput(domEvent) {
		domEvent.stopPropagation();
		this.state.draftText = String(domEvent.detail?.data?.value ?? '');
	}
	// Cmd+Enter on Apple, Ctrl+Enter elsewhere, posts from either field.
	handleComposerKeydown(domEvent) {
		if (domEvent.key !== 'Enter' || domEvent.isComposing === true) {
			return;
		}
		if ((isApple ? domEvent.metaKey : domEvent.ctrlKey) !== true) {
			return;
		}
		domEvent.preventDefault();
		this.post();
	}
	handlePostClick(domEvent) {
		domEvent.stopPropagation();
		this.post();
	}
	/**
	 * Send the draft as task-notes:submit { kind, title, text } and clear it.
	 * A viewer's feed and an unfinished draft send nothing: a note needs text,
	 * a progress report a title as well.
	 * @returns {boolean} Whether the draft was sent.
	 */
	post() {
		const draft = this.draft();
		if (this.state.readOnly === true || noteDraftReady(draft) !== true) {
			return false;
		}
		const progress = draft.kind === 'progress';
		this.emit('task-notes:submit', {
			kind: progress ? 'progress' : 'note',
			title: progress ? draft.title.trim() : '',
			text: draft.text.trim(),
		});
		this.assignState({
			draftTitle: '',
			draftText: '',
		});
		return true;
	}
	/*
	 * The composer over the feed. The title opens on the collapse grid when the
	 * kind is a progress report, and its room below rides inside the fold, so a
	 * note's composer keeps no gap where the title was. The feed scrolls in what
	 * the composer leaves of a bounded parent, such as ui-drawer's body.
	 */
	render() {
		this.html`
			<section class="task-notes" data-direction="column" data-gap="lg">
				${this.composerPart}
				<ui-scroll-area class="task-notes-scroll" .state.maxHeight=${''}>
					${this.feedPart}
					${this.emptyPart}
				</ui-scroll-area>
			</section>
		`;
	}
}
customElements.define('ui-task-notes', UITaskNotes);
