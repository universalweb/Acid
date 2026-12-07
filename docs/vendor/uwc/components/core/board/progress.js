/*
	DESCRIPTION: Progress on a lane board. A card holds `progress`, a whole
	percent from 0 to 100, and `completed`, its own done mark. A lane and the
	board roll up from their cards on every change and are never stored, so a
	rollup cannot go stale.
	DONE
	  A card is done when it is marked completed, or when it sits in a lane
	  whose statusType is 'done'. The lane does not write the card's flag. A
	  done card counts as 100; any other card counts its own percent, or 0
	  when it has none. Completing never writes 100 into progress, so taking
	  the mark off gives the stored percent back.
	ROLLUPS
	  A lane: { percent, done, total, completed }. percent is the mean of its
	  cards, and completed is true when it holds a card and every card is
	  done. The board is the same over every card on it, so the board
	  completes when every card is done. A swimlane row is the same over
	  its cells, each counted by its own lane's statusType.
	── USAGE ────────────────────────────────────────────────────────────
	  progressPercent('42');                    // 42; null when absent
	  laneProgress(lane.items, lane.statusType === 'done');
	  lanesProgress(row.lanes);                 // a row over its cells
	  const { board, lanes } = boardProgress(items, 'lane', laneStatus);
	  lanes.get('doing');                       // that lane's rollup
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-10-15
*/
import { isArray } from '../utilities.js';
/* The statusType that makes every card in its lane done. */
export const DONE_STATUS = 'done';
/**
 * A stored progress as a whole percent. A value past either end is held at
 * that end.
 * @param {*} value - Stored progress: a number or a numeric string.
 * @returns {number|null} 0–100, or null when absent or not a number.
 */
export function progressPercent(value) {
	if (value === null || value === undefined || value === '') {
		return null;
	}
	const number = Number(value);
	if (Number.isFinite(number) !== true) {
		return null;
	}
	return Math.min(100, Math.max(0, Math.round(number)));
}
/**
 * Whether a card is done: marked completed, or in a done lane.
 * @param {object} item - Board item.
 * @param {boolean} inDoneLane - Whether its lane's statusType is 'done'.
 * @returns {boolean} Whether the card is done.
 */
export function cardIsDone(item, inDoneLane) {
	return inDoneLane === true || item?.completed === true;
}
/**
 * A card's progress as the board counts it: 100 while done, else its own
 * percent, else 0.
 * @param {object} item - Board item.
 * @param {boolean} inDoneLane - Whether its lane's statusType is 'done'.
 * @returns {number} 0–100.
 */
export function cardProgress(item, inDoneLane) {
	if (cardIsDone(item, inDoneLane)) {
		return 100;
	}
	return progressPercent(item?.progress) ?? 0;
}
function emptyTally() {
	return {
		total: 0,
		done: 0,
		points: 0,
	};
}
function tallyCard(tally, item, inDoneLane) {
	tally.total += 1;
	tally.points += cardProgress(item, inDoneLane);
	if (cardIsDone(item, inDoneLane)) {
		tally.done += 1;
	}
}
function tallyLane(tally, items, inDoneLane) {
	const list = isArray(items) ? items : [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		tallyCard(tally, list[index], inDoneLane);
	}
}
function rollupOf(tally) {
	return {
		percent: tally.total === 0 ? 0 : Math.round(tally.points / tally.total),
		done: tally.done,
		total: tally.total,
		completed: tally.total > 0 && tally.done === tally.total,
	};
}
/**
 * One lane's rollup.
 * @param {Array<object>} items - The lane's cards.
 * @param {boolean} inDoneLane - Whether the lane's statusType is 'done'.
 * @returns {{percent: number, done: number, total: number, completed: boolean}} Rollup.
 */
export function laneProgress(items, inDoneLane) {
	const tally = emptyTally();
	tallyLane(tally, items, inDoneLane);
	return rollupOf(tally);
}
/**
 * One rollup over several lanes, each with its own cards and statusType. A
 * card in a done lane counts done. A swimlane row sums its cells this way.
 * @param {Array<{items?: Array<object>, statusType?: string}>} lanes - The lanes.
 * @returns {{percent: number, done: number, total: number, completed: boolean}} Rollup.
 */
export function lanesProgress(lanes) {
	const list = isArray(lanes) ? lanes : [];
	const tally = emptyTally();
	const laneCount = list.length;
	for (let index = 0; index < laneCount; index += 1) {
		const lane = list[index];
		tallyLane(tally, lane?.items, lane?.statusType === DONE_STATUS);
	}
	return rollupOf(tally);
}
/**
 * The board's rollup and each lane's, from the master list. A card counts
 * once, in the lane its lane field names. A card whose lane is not on the
 * board (hidden, or no such column) is not counted.
 * @param {Array<object>} items - Master list.
 * @param {string} laneField - Item field that names its lane.
 * @param {Map<string, string>} laneStatus - Lane id to its statusType, for every lane on the board.
 * @returns {{board: object, lanes: Map<string, object>}} The board's rollup, and each lane's by id.
 */
export function boardProgress(items, laneField, laneStatus) {
	const list = isArray(items) ? items : [];
	const board = emptyTally();
	const tallies = new Map();
	for (const laneId of laneStatus.keys()) {
		tallies.set(laneId, emptyTally());
	}
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const item = list[index];
		const laneId = String(item?.[laneField] ?? '');
		const tally = tallies.get(laneId);
		if (!tally) {
			continue;
		}
		const inDoneLane = laneStatus.get(laneId) === DONE_STATUS;
		tallyCard(tally, item, inDoneLane);
		tallyCard(board, item, inDoneLane);
	}
	const lanes = new Map();
	for (const [
		laneId,
		tally,
	] of tallies) {
		lanes.set(laneId, rollupOf(tally));
	}
	return {
		board: rollupOf(board),
		lanes,
	};
}
