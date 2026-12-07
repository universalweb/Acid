/**
 * <i0-component name="task-row" tag="ui-task-row" version="1.1.1">
 *
 * NAME: task-row
 * TAG: ui-task-row
 * CATEGORY: boards>tasks
 * TAGS: task, row, swimlane, progress, priority
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One task as a row of a task board. The fold button names the task by
 * its reference and its title, and beside it the row shows the priority
 * as the card's icon menu, the people and how much of the task is done.
 * The name is a fixed-width column and the meta sits in fixed tracks,
 * so every row's columns line up, and the head spans the view. The
 * cells are the swimlane's. Each row is a ruled line.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-task-row
 *   .state.id=${this.state.id}
 *   .state.label=${this.state.label}
 *   .state.priority=${this.state.priority}
 *   .state.assignee=${this.state.assignee}
 *   .state.lanes=${this.state.lanes}
 *   @task-swimlane:toggle=${this.handleToggle}></ui-task-row>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // task-swimlane:toggle detail.data is id.
 * static state = {
 *   id: 'tk:537',
 *   label: 'Task rows by status',
 *   priority: 'high',
 *   assignee: [
 *     {
 *       name: 'Ada',
 *     },
 *   ],
 *   lanes: [
 *     {
 *       id: 'open',
 *       label: 'Open',
 *       statusType: 'todo',
 *       items: [
 *         {
 *           id: 'c1',
 *           label: 'Name the row class',
 *         },
 *       ],
 *     },
 *     {
 *       id: 'done',
 *       label: 'Done',
 *       statusType: 'done',
 *       items: [
 *         {
 *           id: 'c2',
 *           label: 'Stamp the cells',
 *         },
 *       ],
 *     },
 *   ],
 *   folded: '',
 * };
 * handleToggle(domEvent) {
 *   this.state.folded = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * task-swimlane:toggle { id:string }
 * task-swimlane:edit { id:string, field:string, value:string, prior:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-task-scheduler
 * ui-task-swimlane
 * ui-task-board
 * ui-task-column
 * ui-progress-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar-group/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-menu/index.js';
import 'uwc/progress/index.js';
import { lanesProgress } from 'uwc/core/board/progress.js';
import { stableAria } from 'uwc/core/dom/aria.js';
import { fillText, mergeWords } from 'uwc/core/format/text.js';
import {
	assigneeItems,
	CARD_WORDS,
	PRIORITY_NONE,
	priorityGlyph,
	priorityName,
	priorityPick,
	priorityPickerItems,
	priorityWord,
	settlePriorityMenu,
} from 'uwc/task-card/index.js';
import { SWIMLANE_WORDS, UITaskSwimlane } from 'uwc/task-swimlane/index.js';
/* The words a task row paints: the row's tools, and the card words its priority is named in. */
export const ROW_WORDS = Object.freeze({
	...SWIMLANE_WORDS,
	...CARD_WORDS,
	rowProgress: 'Task progress',
	doneOfTotal: '{0} of {1} done',
});
/*
 * One task as a row of a task board. Its cells are the task's cards, one
 * cell per status column. The fold button names the task by its reference
 * and its title, and beside it the row shows the task's priority, its people
 * and how much of it is done. The cells are the swimlane's.
 */
export class UITaskRow extends UITaskSwimlane {
	static url = import.meta.url;
	static styles = {
		taskRow: './index.css',
	};
	static state = {
		priority: '',
		assignee: [],
		/*
		 * The row's rollup over its cells, { percent, done, total, completed }
		 * (core/board/progress.js). The row derives it; a page does not set it.
		 */
		rollup: null,
		/* The swimlane's strings, read over ROW_WORDS. */
		get words() {
			return mergeWords(ROW_WORDS, this.state.strings);
		},
	};
	/* The progress bar's aria, kept while its label holds so the binding sees no new value. */
	progressAria = null;
	onConnect() {
		super.onConnect();
		this.observe('lanes', this.syncRollup, {
			immediate: true,
		});
	}
	syncRollup() {
		this.state.rollup = lanesProgress(this.state.lanes);
	}
	hideRef() {
		return String(this.state.id ?? '') === '';
	}
	// The progress beside the fold counts the cards, so the count badge shows only under a cap, as count/limit.
	hideCount() {
		const limit = this.state.wipLimit;
		return !(typeof limit === 'number' && limit >= 0);
	}
	hidePriority() {
		const priority = this.state.priority;
		return !priority || priority === PRIORITY_NONE;
	}
	priorityText() {
		return priorityWord(this.state.priority, this.state.words);
	}
	priorityName() {
		return priorityName(this.state.priority, this.state.words);
	}
	priorityIcon() {
		return priorityGlyph(this.state.priority).icon;
	}
	priorityIconTone() {
		return priorityGlyph(this.state.priority).tone;
	}
	priorityPickerRows() {
		return priorityPickerItems(this.state.words);
	}
	// A viewer's row and a locked row take no edit, so their priority is the bare glyph.
	priorityRefused() {
		return this.rowEditsRefused();
	}
	/**
	 * The task's priority, built only while it has one, as on a card and a
	 * lane. With edits it is the card's icon menu, whose tooltip is the rank's
	 * word; a row that refuses edits paints the bare glyph with the same tooltip.
	 * @returns {Element|string} The menu, the bare glyph, or an empty string.
	 */
	priorityControl() {
		if (this.hidePriority()) {
			return '';
		}
		if (this.priorityRefused()) {
			return this.htmlElement`<ui-icon class="task-row-priority" role="img" data-column-start="1"
				aria-label=${this.priorityName}
				tooltip=${this.priorityText}
				.state.name=${this.priorityIcon}
				.state.tone=${this.priorityIconTone}
				.state.size=${'sm'}></ui-icon>`;
		}
		return this.htmlElement`<ui-icon-menu class="task-row-priority-menu" data-column-start="1"
			.state.text=${this.state.words.priorityMenu}
			.state.icon=${this.priorityIcon}
			.state.placeholder=${this.priorityText}
			.state.value=${this.state.priority}
			.state.items=${this.priorityPickerRows}
			.state.size=${'xs'}
			.state.align=${'start'}
			.state.checkPosition=${'end'}
			@icon-menu:change=${this.handlePriorityChange}></ui-icon-menu>`;
	}
	/*
	 * A pick asks the board for the edit. The menu has already shown the pick,
	 * so a refused edit puts the menu back on the row's own priority.
	 */
	handlePriorityChange(domEvent) {
		domEvent.stopPropagation();
		const value = priorityPick(domEvent, this.state.priority);
		if (value !== null && !this.priorityRefused()) {
			this.emit('task-swimlane:edit', {
				id: this.rowId(),
				field: 'priority',
				value,
				prior: this.state.priority,
			});
		}
		settlePriorityMenu(domEvent, this.state.priority);
	}
	currentAssignees() {
		return assigneeItems(this.state.assignee);
	}
	hideAssignee() {
		return assigneeItems(this.state.assignee).length === 0;
	}
	hideProgress() {
		return (this.state.rollup?.total ?? 0) === 0;
	}
	hideDoneMark() {
		return this.state.rollup?.completed !== true;
	}
	rowPercent() {
		return this.state.rollup?.percent ?? 0;
	}
	rowTone() {
		return this.state.rollup?.completed === true ? 'success' : 'accent';
	}
	doneCountText() {
		const rollup = this.state.rollup;
		return `${rollup?.done ?? 0}/${rollup?.total ?? 0}`;
	}
	doneSpoken() {
		const rollup = this.state.rollup;
		return fillText(this.state.words.doneOfTotal, rollup?.done ?? 0, rollup?.total ?? 0);
	}
	rowProgressAria() {
		this.progressAria = stableAria(this.progressAria, this.state.words.rowProgress);
		return this.progressAria;
	}
	refPart() {
		if (this.hideRef()) {
			return '';
		}
		return this.htmlElement`<span class="task-row-ref">${this.state.id}</span>`;
	}
	assigneePart() {
		if (this.hideAssignee()) {
			return '';
		}
		return this.htmlElement`<ui-avatar-group class="task-row-assignee" data-column-start="2"
			.state.items=${this.currentAssignees}
			.state.size=${'xs'}
			.state.max=${3}></ui-avatar-group>`;
	}
	doneMarkPart() {
		if (this.hideDoneMark()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="task-row-done"
			.state.name=${'circle-check'}
			.state.size=${'sm'}></ui-icon>`;
	}
	progressPart() {
		if (this.hideProgress()) {
			return '';
		}
		return this.htmlElement`<div class="task-row-progress" data-column-start="3" data-direction="row" data-align="center" data-gap="xs">
			${this.doneMarkPart}
			<ui-progress-bar class="task-row-bar"
				.state.value=${this.rowPercent}
				.state.tone=${this.rowTone}
				.state.size=${'sm'}
				.state.trackFit=${'fill'}
				.state.showValue=${false}
				.state.aria=${this.rowProgressAria}></ui-progress-bar>
			<span class="task-row-count" aria-hidden="true">${this.doneCountText}</span>
			<span class="visually-hidden">${this.doneSpoken}</span>
		</div>`;
	}
	// The task's reference before its title, in the fold button.
	rowTitle() {
		return this.htmlElement`<span class="task-row-title" data-direction="row" data-align="baseline" data-gap="xs">
			${this.refPart}
			<span class="task-swimlane-label task-row-name truncate">${this.state.label}</span>
		</span>`;
	}
	/*
	 * Beside the fold button: the priority, the people and the progress, each
	 * in its own track, so they stand in the same columns on every row even
	 * when a row has no priority or no people.
	 */
	rowMeta() {
		return this.htmlElement`<div class="task-row-meta" data-grid data-inline data-align="center" data-gap="md">
			${this.priorityControl}
			${this.assigneePart}
			${this.progressPart}
		</div>`;
	}
}
customElements.define('ui-task-row', UITaskRow);
