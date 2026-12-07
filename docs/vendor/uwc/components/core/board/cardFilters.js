/*
 * The card search and the tag filter that a lane and a row of a task board
 * share. No DOM. An empty search and an empty pick keep every card.
 */
import { isArray } from '../utilities.js';
/*
 * The card's own words a search reads, from its row: its title, its line, its
 * badge and its ref. A board that names its cards by number, such as a task
 * number, keeps that number in the badge or the ref, so the search finds it.
 */
const CARD_TEXT_KEYS = Object.freeze([
	'label',
	'description',
	'badge',
	'ref',
]);
/**
 * Whether a card's words hold a search: its title, its description, its
 * badge, its ref or one of its tags, in any case. An empty search matches
 * every card. It reads the row only, never the painted card.
 * @param {object} item - The card's row.
 * @param {string} query - The search.
 * @returns {boolean} Whether the card matches.
 */
export function cardHasText(item, query) {
	const needle = String(query || '').trim().toLowerCase();
	if (needle === '') {
		return true;
	}
	const keyCount = CARD_TEXT_KEYS.length;
	for (let index = 0; index < keyCount; index += 1) {
		if (String(item?.[CARD_TEXT_KEYS[index]] ?? '').toLowerCase().includes(needle)) {
			return true;
		}
	}
	const tags = item?.tags;
	if (!isArray(tags)) {
		return false;
	}
	const tagCount = tags.length;
	for (let index = 0; index < tagCount; index += 1) {
		if (String(tags[index] ?? '').toLowerCase().includes(needle)) {
			return true;
		}
	}
	return false;
}
/**
 * Whether a card carries one of the picked tags. No pick keeps every card.
 * @param {object} item - The card's row.
 * @param {Array<string>} picks - The tags a filter has picked.
 * @returns {boolean} Whether the filter keeps the card.
 */
export function cardHasAnyTag(item, picks) {
	if (!isArray(picks) || picks.length === 0) {
		return true;
	}
	const tags = item?.tags;
	if (!isArray(tags)) {
		return false;
	}
	const pickCount = picks.length;
	const tagCount = tags.length;
	for (let index = 0; index < pickCount; index += 1) {
		const needle = String(picks[index]);
		for (let tagIndex = 0; tagIndex < tagCount; tagIndex += 1) {
			if (String(tags[tagIndex]) === needle) {
				return true;
			}
		}
	}
	return false;
}
/**
 * Whether the card passes every search and both tag picks. An empty search
 * and an empty pick keep the card. The checks run in order and stop at the
 * first miss: the board query, the row query, the lane query, the lane's
 * tags, then the row's tags.
 * @param {object} item - The card's row.
 * @param {object} filters - `query`, `rowQuery`, `cardQuery`, `filterValues`, `rowTags`.
 * @returns {boolean} Whether the card stays visible.
 */
export function cardShown(item, filters) {
	if (cardHasText(item, filters?.query) !== true) {
		return false;
	}
	if (cardHasText(item, filters?.rowQuery) !== true) {
		return false;
	}
	if (cardHasText(item, filters?.cardQuery) !== true) {
		return false;
	}
	if (cardHasAnyTag(item, filters?.filterValues) !== true) {
		return false;
	}
	return cardHasAnyTag(item, filters?.rowTags);
}
/**
 * The cards that stay visible, in their own order. A non-array gives none.
 * The five filter keys are read once: a lane passes its reactive state, and
 * reading it again for every card would observe the same keys once per card.
 * @param {Array<object>} items - Cards.
 * @param {object} filters - `query`, `rowQuery`, `cardQuery`, `filterValues`, `rowTags`.
 * @returns {Array<object>} The cards `cardShown` keeps.
 */
export function visibleCards(items, filters) {
	if (!isArray(items)) {
		return [];
	}
	const shownFilters = {
		query: filters?.query,
		rowQuery: filters?.rowQuery,
		cardQuery: filters?.cardQuery,
		filterValues: filters?.filterValues,
		rowTags: filters?.rowTags,
	};
	const shown = [];
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		if (cardShown(items[index], shownFilters) === true) {
			shown.push(items[index]);
		}
	}
	return shown;
}
/**
 * The tags the cards carry, each once in the order first met, as the rows of
 * a tag filter.
 * @param {Array<object>} items - Cards.
 * @returns {Array<{value: string, label: string}>} The filter's rows.
 */
export function cardTagChoices(items) {
	const choices = [];
	if (!isArray(items)) {
		return choices;
	}
	const seen = new Set();
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const tags = items[index]?.tags;
		if (!isArray(tags)) {
			continue;
		}
		const tagCount = tags.length;
		for (let tagIndex = 0; tagIndex < tagCount; tagIndex += 1) {
			const value = String(tags[tagIndex] ?? '');
			if (value === '' || seen.has(value)) {
				continue;
			}
			seen.add(value);
			choices.push({
				value,
				label: value,
			});
		}
	}
	return choices;
}
/**
 * The picks a filter keeps once its rows change. A pick whose tag no card
 * carries any more leaves: the filter hides once nothing is left to pick, and
 * a pick it kept would hide every card behind a control that is gone.
 * @param {Array<string>} picks - The picked tags.
 * @param {Array<{value: string}>} choices - The filter's rows.
 * @returns {Array<string>} The picks still offered: `picks` itself when every pick stays.
 */
export function keptTagPicks(picks, choices) {
	if (!isArray(picks) || picks.length === 0) {
		return picks;
	}
	const offered = new Set();
	const choiceCount = isArray(choices) ? choices.length : 0;
	for (let index = 0; index < choiceCount; index += 1) {
		offered.add(String(choices[index]?.value));
	}
	const kept = [];
	const count = picks.length;
	for (let index = 0; index < count; index += 1) {
		if (offered.has(String(picks[index]))) {
			kept.push(picks[index]);
		}
	}
	if (kept.length === count) {
		return picks;
	}
	return kept;
}
