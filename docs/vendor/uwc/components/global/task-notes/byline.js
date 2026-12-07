/**
 * 	<i0-component name="task-note-byline" tag="ui-task-note-byline" version="1.3.0">
 *
 * 	NAME: task-note-byline
 * 	TAG: ui-task-note-byline
 * 	VERSION: 1.3.0
 *
 * 	── DESCRIPTION ──────────────────────────────────────────────────────
 * 	A progress report's line in a ui-task-notes feed, when the host draws
 * 	its writers: the date, the writer through the host's author class, and
 * 	the commits. ui-task-notes mounts it as the report's time component.
 * 	─────────────────────────────────────────────────────────────────────
 */
import { WebComponent } from 'uwc';
import { appContentRows, mountAppContent } from 'uwc/core/board/appExtensions.js';
import { BYLINE_SEPARATOR } from 'uwc/core/board/notes.js';
export class UITaskNoteByline extends WebComponent {
	static url = import.meta.url;
	static state = {
		// The feed row's key and its source entry, which the writer's class reads.
		id: '',
		entry: null,
		// { stamp, author, commits, authorComponent } from core/board/notes.js noteFeedItem.
		byline: null,
		// The one row the writer's class mounts with: the row's key, the writer as label, and the entry.
		authorRows: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'id',
			'entry',
			'byline',
		], this.syncAuthorRows, {
			immediate: true,
		});
	}
	syncAuthorRows() {
		const byline = this.state.byline;
		this.state.authorRows = appContentRows(byline?.authorComponent, {
			id: this.state.id,
			label: byline?.author ?? '',
			entry: this.state.entry,
		});
	}
	authorRow(row) {
		return mountAppContent(this.state.byline.authorComponent, row);
	}
	leadWords() {
		const stamp = this.state.byline?.stamp;
		return stamp ? `${stamp}${BYLINE_SEPARATOR}` : '';
	}
	tailWords() {
		const commits = this.state.byline?.commits;
		return commits ? `${BYLINE_SEPARATOR}${commits}` : '';
	}
	render() {
		this.html`${this.leadWords}${this.list('authorRows', this.authorRow)}${this.tailWords}`;
	}
}
customElements.define('ui-task-note-byline', UITaskNoteByline);
