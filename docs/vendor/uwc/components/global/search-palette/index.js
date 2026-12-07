/**
 * <i0-component name="search-palette" tag="ui-search-palette" version="1.1.1">
 *
 * NAME: search-palette
 * TAG: ui-search-palette
 * CATEGORY: base>overlays>dialogs
 * TAGS: search, async, query, results, palette, typeahead, autocomplete
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-search-palette — a palette over data it does not hold. Each query
 * goes to search(query, { signal }), and the rows it answers fill the
 * list: a newer query aborts the search still running, and an older
 * answer never shows. It is ui-command-palette's shell (UIModal glass,
 * UISearchInput, a virtual UICollection of ui-command-item rows, the
 * gliding active pill), with the collection's loader driven by the
 * query instead of a filter over fixed commands.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-button @button:click=${this.handleOpen}>Search people</ui-button>
 * <ui-search-palette
 *   .state=${this.state.people}
 *   .state.open=${this.state.open}
 *   @search-palette:select=${this.handleSelect}
 *   @search-palette:close=${this.handleClose}></ui-search-palette>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // search-palette:select detail.data is item, the row picked.
 * // search-palette:close carries no detail.data. The parent sets open false too.
 * static state = {
 *   open: false,
 *   picked: '',
 *   // search rides inside a .state object: a bare .state.search binding would call it.
 *   people: {
 *     search: null,
 *     placeholder: 'Find a person…',
 *   },
 * };
 * onConnect() {
 *   super.onConnect();
 *   // search is called with no receiver, so one stored forwarder carries it to findPeople.
 *   this.state.people.search = (query, options) => {
 *     return this.findPeople(query, options);
 *   };
 * }
 * // The API answers rows: { label, description, value }, value being the person's id.
 * async findPeople(query, { signal }) {
 *   const response = await fetch(`/api/people?q=${encodeURIComponent(query)}`, { signal });
 *   return response.json();
 * }
 * handleOpen() {
 *   this.state.open = true;
 * }
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.item.value;
 * }
 * handleClose() {
 *   this.state.open = false;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * search-palette:select { item:object }
 * search-palette:open
 * search-palette:close
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-command-palette
 * ui-command-item
 * ui-search-input
 * ui-collection
 * ui-modal
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { isArray, isFunction } from 'uwc';
import { UICommandPalette } from 'uwc/command-palette/index.js';
/**
 * The rows a search answered: an array of rows, or an object that holds them
 * in items. Anything else answers no rows.
 * @param {Array|{items: Array}|*} found - What the search resolved to.
 * @returns {Array} The rows.
 */
export function searchResultRows(found) {
	if (isArray(found)) {
		return found;
	}
	return isArray(found?.items) ? found.items : [];
}
// One page holds every row a search answered: nothing more is paged in.
function resultsPage(rows) {
	return {
		items: rows,
		nextCursor: null,
		hasMore: false,
		totalCount: rows.length,
	};
}
/**
 * ui-search-palette — the palette shell over data it does not hold. Each
 * query goes to `search`, and the rows it answers fill the list. The command
 * palette filters a fixed set of commands instead.
 */
export class UISearchPalette extends UICommandPalette {
	static url = import.meta.url;
	static state = {
		/*
		 * async (query, { signal }) → rows, or { items: rows }. Rows are
		 * ui-command-item rows, and each value is the row's stable id. A newer
		 * query aborts signal, and an answer to an older query is dropped.
		 * Called with no receiver.
		 */
		search: null,
		// The shortest query that searches, after trimming. 0 searches on open.
		minQuery: 1,
		// The rows the last search answered. The palette writes them.
		results: [],
		// The failed search's own message, or '' while none has failed.
		error: '',
		// The heading a failed search shows. Its own message is the line under it.
		errorMessage: 'Search failed.',
		debounce: 200,
		placeholder: 'Search…',
		label: 'Search',
		// Results come and go under the field, so the field holds still near the top.
		placement: 'top',
		// The slash, as on most sites. A bare key never fires while typing in a field.
		hotkey: '/',
	};
	// The command palette's list, in the words a search uses.
	listConfig = {
		...this.listConfig,
		itemNoun: 'results',
		listboxLabel: 'Results',
	};
	/*
	 * Enter came while a search ran. The best match of that search runs once
	 * it lands, not a row of the answer before it.
	 */
	pickOnResults = false;
	/*
	 * The query the last search started for. Enter applies a query at once
	 * and its observer applies it again after: it searches once.
	 */
	searchedQuery = '';
	onConnect() {
		super.onConnect();
		this.observe('open', this.handleOpenSearch);
		this.observe('search', this.handleSearchChange);
		this.on('items:error', this.handleSearchError);
	}
	eventPrefix() {
		return 'search-palette';
	}
	paletteItems() {
		const results = this.state.results;
		return isArray(results) ? results : [];
	}
	searchQuery() {
		return String(this.state.query ?? '').trim();
	}
	/*
	 * Only an open palette searches. The collection loads once as it mounts,
	 * and a close clears the query, which loads again: neither is a search.
	 */
	isSearchable(query) {
		return this.state.open === true && isFunction(this.state.search) && query.length >= this.state.minQuery;
	}
	/**
	 * The collection's loader. A closed palette, or a query too short to
	 * search, answers no rows. The engine aborts the signal when a newer load
	 * starts, so an aborted signal is an older query: its rows never show.
	 * @param {{signal?: AbortSignal}} [request] - The collection engine's request.
	 * @returns {Promise<object|null>} The page of rows, or null for an older query.
	 */
	async loadItems(request) {
		const query = this.searchQuery();
		if (!this.isSearchable(query)) {
			this.showResults([]);
			return resultsPage([]);
		}
		const signal = request?.signal;
		this.assignState({
			loading: true,
			error: '',
		});
		const found = await this.state.search(query, {
			signal,
		});
		if (signal?.aborted) {
			return null;
		}
		const rows = searchResultRows(found);
		this.showResults(rows);
		return resultsPage(rows);
	}
	showResults(rows) {
		this.assignState({
			results: rows,
			loading: false,
			error: '',
		});
		if (this.state.open) {
			this.activateFirst(this.enabledIndexes());
		}
	}
	// The search already chose the rows, so the query hides none of them.
	runFilter() {
		return true;
	}
	/*
	 * A query is a new search. The collection loads it, and its reset aborts
	 * the search still running. The rows start from the top, where its best
	 * match lands.
	 */
	applyQuery(list) {
		if (this.searchedQuery === this.state.query) {
			return;
		}
		this.searchedQuery = this.state.query;
		this.pickOnResults = false;
		this.showResultsFromTop(list);
		this.refreshList();
	}
	/*
	 * Enter runs the first row of the answer it meant: while a search runs, it
	 * waits for it, and after a failure it searches again.
	 */
	pickActive() {
		if (this.state.error) {
			this.pickOnResults = true;
			this.refreshList();
			return;
		}
		if (this.state.loading) {
			this.pickOnResults = true;
			return;
		}
		super.pickActive();
	}
	handleListPainted() {
		super.handleListPainted();
		if (this.pickOnResults && !this.state.loading) {
			this.pickOnResults = false;
			this.pickActive();
		}
	}
	/*
	 * The collection keeps its rows when a load fails. They answer an older
	 * query, so the palette clears them and shows the failure.
	 */
	handleSearchError(domEvent) {
		this.pickOnResults = false;
		this.assignState({
			results: [],
			loading: false,
			error: domEvent.detail?.data?.error || this.state.errorMessage,
		});
		const list = this.listElement();
		if (list) {
			list.state.items = [];
		}
	}
	/*
	 * Opening searches the query on view: an empty one too when minQuery is 0.
	 * Closing loads once more, and a closed palette's load answers no rows, so
	 * the last results leave with the palette and a search still running never
	 * lands. A close does this even when the query on view was already empty,
	 * which clears nothing for the query observer to load.
	 */
	handleOpenSearch(next) {
		if (!next || this.isSearchable(this.searchQuery())) {
			this.refreshList();
		}
	}
	// A new search answers the query on view again.
	handleSearchChange() {
		if (this.isSearchable(this.searchQuery())) {
			this.refreshList();
		}
	}
	/*
	 * Under the field: a failure, else nothing while a search runs (the field
	 * spins) or before the query is long enough, else the empty message when
	 * the search found nothing.
	 */
	emptyHidden() {
		if (this.state.error) {
			return false;
		}
		if (this.state.loading || this.searchQuery().length < this.state.minQuery) {
			return true;
		}
		return this.hasVisibleItems();
	}
	emptyHeading() {
		return this.state.error ? this.state.errorMessage : this.state.emptyMessage;
	}
	emptyHint() {
		return this.state.error;
	}
}
customElements.define('ui-search-palette', UISearchPalette);
