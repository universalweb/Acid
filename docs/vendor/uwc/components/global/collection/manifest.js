/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `collection`,
	tag: `ui-collection`,
	className: `UICollection`,
	dirName: `collection`,
	version: `2.4.0`,
	description: `Async paged virtual collection. Default rows are ui-item, and layout tiles uses ui-tile-cell. selectable and reorder are independent owner flags. Rows can move on the list motion, and listbox mode points at an active row with one gliding pill. The bar is built only while showBar is on. The paging-style toggle, Refresh, the pager and the load-more foot are each built only while that one shows.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-collection .state=\${this.state.collectionState}></ui-collection>`,
			js: `// reset true is the first page. The next call receives nextCursor.
// pagingStyle button appends that page when Load more is clicked.
// loadPage is the app's own loader.
static state = {
  collectionState: {
    pagingStyle: 'button',
  },
};
onConnect() {
  super.onConnect();
  this.state.collectionState.loader = this.loadPage;
}
loadPage(request) {
  if (request.reset === true) {
    return {
      items: [
        {
          id: 'a',
          label: 'One',
        },
        {
          id: 'b',
          label: 'Two',
        },
      ],
      nextCursor: 2,
      hasMore: true,
    };
  }
  return {
    items: [
      {
        id: 'c',
        label: 'Three',
      },
      {
        id: 'd',
        label: 'Four',
      },
    ],
    nextCursor: null,
    hasMore: false,
  };
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The rows. A local list shows these. A loader replaces them as pages arrive.`,
			sample: [
				{
					id: `a`,
					label: `One`,
				},
				{
					id: `b`,
					label: `Two`,
				},
			],
		},
		{
			name: `loader`,
			type: `function`,
			default: `null`,
			description: `Loads a page. It receives the request and returns items, nextCursor and hasMore. Null is a local list of items.`,
		},
		{
			name: `renderRow`,
			type: `function`,
			default: `null`,
			description: `Paints a row. Null uses ui-item, or ui-tile-cell when layout is tiles. Read when the list is installed.`,
		},
		{
			name: `keyFn`,
			type: `function`,
			default: `null`,
			description: `The row key. Null keys a row by its id, else its place.`,
		},
		{
			name: `rowFlags`,
			type: `function`,
			default: `null`,
			description: `Flags merged into a custom row, called as the host. Null keeps the ui-item flags.`,
		},
		{
			name: `pageHref`,
			type: `function`,
			default: `null`,
			description: `Builds the page address as the window moves. Null leaves the address alone.`,
		},
		{
			name: `startPage`,
			type: `number`,
			default: `1`,
			description: `The first page a loader asks for.`,
		},
		{
			name: `pageSize`,
			type: `number`,
			default: `0`,
			description: `Rows in a page. Above 0, with pageHref, the address follows the visible page.`,
		},
		{
			name: `itemNoun`,
			type: `string`,
			default: `'items'`,
			description: `The word after the count.`,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'Nothing here yet.'`,
			description: `Shown when no row is visible.`,
		},
		{
			name: `loadingMessage`,
			type: `string`,
			default: `'Loading…'`,
			description: `Shown while the first page loads.`,
		},
		{
			name: `pagingStyle`,
			type: `string`,
			default: `'loadmore'`,
			description: `paged replaces the page. button loads only from Load more. loadmore and any other word, including an empty one, scroll and show the button. The paging toggle writes paged or loadmore.`,
			values: [
				`paged`,
				`button`,
				`loadmore`,
			],
		},
		{
			name: `anchor`,
			type: `string`,
			default: `'start'`,
			description: `start appends later pages and keeps Load more at the end. end is a log: the first page is the newest rows and Load more sits at the top. Empty and any other word are start.`,
			values: [`start`, `end`],
		},
		{
			name: `filter`,
			type: `function`,
			default: `null`,
			description: `Keeps a row: (item, filterArg) => boolean. Null shows every row.`,
		},
		{
			name: `filterArg`,
			type: `string | object | null`,
			default: `null`,
			description: `The filter's second argument. A write re-filters the rows already loaded. The built-in bar writes it too. The last write stands.`,
		},
		{
			name: `filters`,
			type: `array`,
			default: `[]`,
			description: `ui-filter-bar descriptors. Empty mounts no bar.`,
		},
		{
			name: `collapsible`,
			type: `boolean`,
			default: `false`,
			description: `Forwards to the built-in filter bar.`,
		},
		{
			name: `showCount`,
			type: `boolean | null`,
			default: `null`,
			description: `The count in the bar. true shows it and false hides it. null shows it for a local list and whenever a loader is set.`,
		},
		{
			name: `showPagingToggle`,
			type: `boolean | null`,
			default: `null`,
			description: `The paging-style toggle. true shows it and false hides it. null shows it only while a loader is set.`,
		},
		{
			name: `showRefresh`,
			type: `boolean | null`,
			default: `null`,
			description: `Refresh. true shows it and false hides it. null shows it only while a loader is set.`,
		},
		{
			name: `showPager`,
			type: `boolean | null`,
			default: `null`,
			description: `The prev and next controls. true allows them and false hides them. null allows them only while a loader is set. They also stay hidden unless pagingStyle is paged.`,
		},
		{
			name: `showLoadMore`,
			type: `boolean | null`,
			default: `null`,
			description: `The load-more foot. true allows it and false hides it. null allows it only while a loader is set. It stays hidden while pagingStyle is paged.`,
		},
		{
			name: `scrollFade`,
			type: `boolean | string`,
			default: `false`,
			description: `true fades both edges of the scroll box. start, end and x fade one edge. false and any other word fade none.`,
		},
		{
			name: `selectable`,
			type: `boolean`,
			default: `false`,
			description: `Default rows show a checkbox. A row's own selectable wins.`,
		},
		{
			name: `checkboxPosition`,
			type: `string`,
			default: `'start'`,
			description: `Which edge the checkbox sits on. Empty and any other word are start.`,
			values: [`start`, `end`],
		},
		{
			name: `overscan`,
			type: `number`,
			default: `4`,
			description: `Extra rows the virtual window keeps outside the scroll box. Below 0 uses 4.`,
		},
		{
			name: `virtual`,
			type: `boolean`,
			default: `true`,
			description: `Virtual list windowing ON by default (virtual: true). estimatedHeight seeds unmeasured rows; overscan; optional tableMaxHeight bounds the scroll box. Opt out with virtual: false. List, grid, tiles and masonry all use it. A grid or tiles face windows whole rows.`,
		},
		{
			name: `layout`,
			type: `string`,
			default: `'list'`,
			description: `list is one column. grid and tiles are equal-height auto-fill tracks, windowed by the row. tiles draws the ruled grid and its cells meet with no gap, and its default row is ui-tile-cell. masonry packs cards of different heights. Empty and any other word are list. Read once, when the list is installed: a different layout needs a new collection.`,
			values: [
				`list`,
				`grid`,
				`tiles`,
				`masonry`,
			],
		},
		{
			name: `motion`,
			type: `boolean | object | null`,
			default: `null`,
			description: `Row motion on the core list motion (docs/library/templates/list-motion.md): true, or { enter, leave, move, duration, stagger, when }, where enter and leave name an animations.css class without its animation- prefix. A row that drops out plays its outro, the rows that stay slide to their new places, and a row that arrives plays a staggered intro, so a sort, a filter and a new page all move. null moves every layout, except anchor end (a log), whose prepend stays put, and a reorder list, whose drag moves its own rows. false keeps every layout still. A scroll between capture and play is not a move. Read at first paint. when runs as this collection.`,
			fields: [
				{
					name: `enter`,
					type: `string`,
					optional: true,
					description: `Intro class from animations.css, without the animation- prefix. False plays none.`,
				},
				{
					name: `leave`,
					type: `string`,
					optional: true,
					description: `Outro class, without the animation- prefix. False plays none.`,
				},
				{
					name: `move`,
					type: `boolean`,
					optional: true,
					description: `False keeps a row that stays from sliding to its new place.`,
				},
				{
					name: `duration`,
					type: `number`,
					optional: true,
					description: `How long a move runs, in milliseconds. Greater than 0.`,
				},
				{
					name: `stagger`,
					type: `number`,
					optional: true,
					description: `Delay between rows, in milliseconds. 0 runs them together.`,
				},
				{
					name: `when`,
					type: `function`,
					optional: true,
					description: `A function that returns false to skip one row.`,
				},
			],
		},
		{
			name: `tableMaxHeight`,
			type: `string | null`,
			default: `null`,
			description: `A CSS length that bounds the table, so the rows scroll inside the collection and the table is the virtual window's scroll root. null grows with the rows, and the page or an ancestor scrolls them. With motion on, a bounded table glides to its new height with its rows.`,
		},
		{
			name: `prefetch`,
			type: `string | number`,
			default: `'100%'`,
			description: `How far ahead of the end a page starts loading, in pixels or a percent of the scroller's height. 100% is one screen. Read when the sentinel arms.`,
		},
		{
			name: `scrollChain`,
			type: `boolean`,
			default: `false`,
			description: `At either end of a bounded table the block wheel goes on to the page, for a list that sits in a page rather than a panel. It marks the table data-scroll-chain, the core wheel hand-off. false keeps the wheel in the table.`,
		},
		{
			name: `estimatedHeight`,
			type: `number`,
			default: `40`,
			description: `The height in pixels of a row that has not been measured. Left at 40, masonry uses 240, since a card is several list rows tall.`,
		},
		{
			name: `estimateHeight`,
			type: `function`,
			default: `null`,
			description: `Masonry size hint: estimateHeight(item, columnWidth) returns a card's height before it is measured, for a card whose height follows from its data (an image ratio times the column width, plus its caption). With it the layout is right before a card mounts. Pass it in the .state bag, as loader is.`,
		},
		{
			name: `reorder`,
			type: `boolean`,
			default: `false`,
			description: `Opt-in SOURCE-array drag via DragReorder (reorder: true). For the list layout only. The dragged row keeps its slot until its centre crosses the next row's centre; the passed row then rests the dragged row's height nearer, so a pointer held at a crossing keeps one order.`,
		},
		{
			name: `showBar`,
			type: `boolean`,
			default: `true`,
			description: `Master switch for the bar. Off, the bar is not built. The paging-style toggle, Refresh, the pager and the load-more foot are each built only while that one shows.`,
		},
		{
			name: `listbox`,
			type: `boolean`,
			default: `false`,
			description: `Listbox semantics for a palette or a picker. The rows box takes role listbox and points aria-activedescendant at the row whose id is activeId.`,
		},
		{
			name: `listboxLabel`,
			type: `string`,
			default: `''`,
			description: `The listbox's accessible name. Empty writes none.`,
		},
		{
			name: `activeId`,
			type: `string`,
			default: `''`,
			description: `With listbox on, the host id of the active option row. The listbox points at it and the active pill lights it. Empty points at none.`,
		},
		{
			name: `activePill`,
			type: `boolean`,
			default: `false`,
			description: `With listbox on, one glide pill sits on the active option and glides to the next, in place of a fill on each row.`,
		},
		{
			name: `sortable`,
			type: `boolean`,
			default: `false`,
			description: `Every column title sorts the rows. A column's own sortable wins.`,
		},
		{
			name: `sortKey`,
			type: `string`,
			default: `''`,
			description: `The column the items are sorted by. Empty keeps the order the items came in.`,
		},
		{
			name: `sortDirection`,
			type: `string`,
			default: `'asc'`,
			description: `desc only when the word is desc. Empty and any other word are asc.`,
			values: [`asc`, `desc`],
		},
		{
			name: `serverSort`,
			type: `boolean`,
			default: `false`,
			description: `The items come in sorted. A local collection sorts the items it holds unless this is set.`,
		},
		{
			name: `renderHead`,
			type: `function`,
			default: `null`,
			description: `Paints the head. It receives { key, direction }, so its ui-sort-buttons can show the sort. The head's sort-button:change becomes collection:sort.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--collection-column`,
			default: `16rem`,
			description: `Grid and masonry: the narrowest a column may be. The columns share the width evenly, so they are at least this wide.`,
		},
		{
			name: `--collection-gap`,
			default: `0 in a list, var(--space-4) in a grid or masonry`,
			description: `The space between rows, and between columns in a grid or masonry.`,
		},
		{
			name: `--collection-pill-fill`,
			default: `var(--surface-tint, rgb(255 255 255 / 0.08))`,
			description: `The active pill's tint.`,
		},
		{
			name: `--collection-pill-radius`,
			default: `var(--radius-sm, 0.25rem)`,
			description: `The active pill's corners.`,
		},
	],
	events: [
		{
			name: `collection:input`,
			data: {
				items: `array`,
				from: `number`,
				to: `number`,
			},
		},
		{
			name: `collection:change`,
			data: {
				items: `array`,
				from: `number`,
				to: `number`,
			},
		},
		{
			name: `collection:select`,
			data: {
				id: `string`,
				checked: `boolean`,
				item: `object`,
			},
		},
		{
			name: `collection-item:change`,
			data: {
				id: `string`,
				checked: `boolean`,
				item: `object`,
			},
		},
		{
			name: `collection-item:drag`,
			data: {
				id: `string`,
				clientX: `number`,
				clientY: `number`,
				pointerId: `number`,
			},
		},
		{
			name: `collection:sort`,
			data: {
				value: `string`,
				direction: `string`,
			},
		},
	],
	methods: [
		{
			name: `sortBy`,
			params: [
				{
					name: `key`,
					type: `string`,
					description: `The column key. An empty key keeps the order the items came in.`,
				},
				{
					name: `direction`,
					type: `string`,
					optional: true,
					description: `asc or desc. With none, the sorted column turns and any other sorts ascending.`,
				},
			],
			returns: `string`,
			description: `Sorts the items a local collection holds, or with a loader reloads from the first page. With serverSort it marks the column. Returns the direction it set and emits nothing.`,
		},
		{
			name: `scrollEl`,
			returns: `Element|null`,
			description: `The box that scrolls. A bounded list scrolls inside the table. Otherwise it is the nearest overflow ancestor, or the page.`,
		},
		{
			name: `reapplyRows`,
			returns: `void`,
			description: `Paint the rows again after selectable, the checkbox side, or reorder changes. The items stay as they are.`,
		},
		{
			name: `virtualWindow`,
			returns: `object`,
			description: `The mounted window, windowStart and windowEnd. A lane that measures its cards reads it.`,
		},
		{
			name: `scrollToIndex`,
			params: [
				{
					name: `index`,
					type: `number`,
					description: `The row index among the items.`,
				},
			],
			returns: `void`,
			description: `Scroll that row to the top of the list. A window that has not reached it draws it on the way.`,
		},
		{
			name: `tableScroller`,
			returns: `Element|true`,
			description: `The table when the list bounds its own scroll. True asks for the nearest scroller instead.`,
		},
		{
			name: `restSlotMids`,
			params: [
				{
					name: `windowStart`,
					type: `number`,
					description: `The first mounted source index.`,
				},
				{
					name: `windowEnd`,
					type: `number`,
					description: `The end of the mounted window, exclusive.`,
				},
				{
					name: `space`,
					type: `object`,
					description: `The scroll box of the scroller the centres are measured in.`,
				},
			],
			returns: `array`,
			description: `Where each mounted row centre rests, in that scroll box. A drag uses the centres to choose a slot. A row that is still moving gives its size, not its place.`,
		},
	],
	sections: [
		{
			title: `Default rows`,
			body: `When renderRow is omitted, each row is ui-item. label paints as heading and id as value. selectable shows a checkbox (checkboxPosition start or end). reorder shows the grip. Those three flags ride rowState and are not copied onto caller items. checked stays on the item. The row emits item:change and item:grab; the collection re-emits collection-item:change and collection-item:drag so existing hosts keep their events. A custom renderRow emits collection-item:drag to join reorder. renderRow is read when the list is installed: a later write changes neither the rows nor their flags, so a different row needs a new collection, as a different layout does.`,
		},
		{
			title: `Focus in a virtual list`,
			body: `A row that holds focus stays mounted while the window scrolls past it, so a reader who scrolls the list with a row focused keeps focus there, and the keys keep working from that row. The collection pins the row's key on the list window (pinKey, docs/library/templates/list-virtual.md), so the pin follows the row when rows are added or moved above it. While the window has left it, the row sits out of flow at its own slot, a scroll away from the view (class is-focus-pin, its block start written inline), so a reveal or a focus() on it scrolls to where it belongs. Focus that moves to another row pins that row, and focus that leaves the rows lets the pin go. A reorder drag pins the dragged row instead while it runs. Masonry places a pinned card in its column. A grid or tiles face does not keep a focused cell mounted.`,
		},
		{
			title: `Listbox and active pill`,
			body: `listbox makes the rows one listbox, for a palette or a picker whose focus stays in a field of its own. The rows box, not the host, owns role, aria-label and aria-activedescendant: the rows share its shadow, so the reference resolves, and a host cannot point into a tree it hosts. activePill draws one glide pill (docs/library/indicator/glide-pill.md) on the row whose id is activeId, in place of a fill on each row. A row sheet adopted into the collection clears the rows' own fill under .collection-rules[data-pill]. The pill lands on the row's controlElement() when the row has one. It runs on the fast pace, takes each row's layout box, so it meets a row the list motion is flying where the row lands, follows a filter that moves its row, and presses in with a row a pointer holds. A row the window has not mounted hides it until the row mounts. ui-command-palette and ui-search-palette are the consumers.`,
		},
		{
			title: `Masonry`,
			body: `layout masonry packs cards of different heights in columns and still mounts only the cards near the view, so thousands of cards cost what a screenful does. Each card goes to the shortest column, and a tie goes to the column at the inline start, so cards keep reading order across the columns. --collection-column is the narrowest column and --collection-gap the space between columns and under each card; both take any length. The collection is as tall as its tallest column. A card is measured at its column's width once it mounts; until then it is placed by estimateHeight, or by the seed. Give estimateHeight when you can: the scroll bar is then true from the start and scrolling back over cards never measured at this width moves nothing on screen. Each card is placed with logical insets, so right-to-left needs nothing more. The collection writes position, inline-size and the insets on each card; a transition on those in a card's own sheet eases a reflow. It works with paging, load more, filters and selection. reorder is for the list layout. virtual false keeps a dense CSS grid that renders every card. The mechanic is the core masonry list window (docs/library/templates/list-masonry.md). ui-masonry is the other tool: CSS columns for a few slotted children.`,
		},
		{
			title: `Filters`,
			body: `A non-empty filters array mounts ui-filter-bar and writes its criteria to filterArg; the keep-predicate filter(item, filterArg) stays the caller's. A multi-value filter reports { values, match }, so one line keeps a row by any or all of the picked values: matchSelection(item.tags, arg?.tags), imported from webcomponent. The descriptor's match sets the default; matchToggle lets the user switch between Any and All.`,
		},
		{
			title: `Engine`,
			body: `Paging chrome, loadmore/prev-next, sentinel auto-load, optional filter. Host supplies loader / renderRow / keyFn / filter / filterArg via .state=. Rows paint inside a sole-content \`.collection-rows\` host (\`#pl_rows\`) — no whitespace around the \`filter()\` expr, otherwise the parser anchors and virtual throws. \`config.loader({ reset, cursor, signal })\` → \`{ items, nextCursor, hasMore }\`. The engine calls \`loader\` with \`this\` = the ui-collection, not the page — read host state through \`this.parentComponent\`, or keep the loader pure. Host drives without a ref by emitting \`COLLECTION_EVENT.REFRESH\` / \`GO_TO_PAGE\` on itself. A refresh replaces the window in one write. The keyed list keeps every row whose key is still in the result, and creates only the rows that enter. A filterArg write retouches that window and does not reload. Sticky \`renderHead\` needs an opaque background (\`--background-panel\`). \`itemsConfig\` holds engine fields off state; \`statusChrome()\` is the derived loading/error/page bag. Reference consumer: \`docs/categories/data/explorer-demo.js\`.`,
		},
		{
			title: `Load more`,
			body: `In loadmore paging the sentinel at the end of the list loads the next page as the reader scrolls to it, and the Load more button loads one on a press. In a bounded list (tableMaxHeight) the press then scrolls the list to the rows that arrived, from wherever the reader was: the first new row lands a row below the top, so the last old row stays as an anchor. It stops a row short of where the sentinel would show, because the sentinel would load page after page from that one press. A short page shows whole; a long one shows its first rows. An unbounded list stays where it is, because the new rows appear above the button. Scroll anchoring is off on the shell and on a bounded table (overflow-anchor: none on .collection-shell and .collection-table). A bounded table keeps the reader's place when a page arrives. The virtual rows opt out, and an anchor on the sentinel or the end chrome under them would pull the scroll down with every page that arrives, so one reach of the end loads one page, not page after page. The foot holds one thing at a time, and only that one is in the DOM: the Load more button while a next page waits, a spinner and Loading while a page loads, and a short end marker (End of results, or Start of results under anchor 'end') once the list is exhausted. The spinner and the marker are silent. One visually hidden polite live region, always in the shell, says their words, and it stays empty for a list with no foot (the paged style, a static list, or showLoadMore false).`,
		},
		{
			title: `Prior posts`,
			body: `anchor: 'end' is a log, the way a prior session opens. The loader's first page (reset) is the newest rows only, in reading order, newest last. The list scrolls to the bottom. Load earlier sits at the top. The sentinel stays quiet until the reader scrolls up off those newest rows, and that first scroll up leaves them at once. From then on older pages load as the reader nears the top, prefetch ahead (one screen by default), and wait while the reader scrolls down. Each page is prepended, and the reader keeps their place. That scroll is the list's own, not the reader's, so it never holds back the next page. In a bounded list a press glides up into that prior page until the first row that was already there sits one row above the bottom. A page shorter than the box shows whole, from its top. Loads wait for the glide, so prefetch loads the page above only after it lands, out of view. Give the rows a real estimatedHeight. The window is still computed from scroll position, and a short seed makes the bar lie until the rows are measured.`,
		},
		{
			title: `Sort`,
			body: `renderHead(sort) receives { key, direction } so its ui-sort-buttons can show the sort. The head's sort-button:change becomes collection:sort { value, direction }, which is cancelable and fires before anything changes. A local collection sorts the items it holds unless serverSort is set. With a loader, a sort reloads from the first page, and the loader reads sortKey and sortDirection off its this (the collection).`,
		},
		{
			title: `Parts`,
			body: `part="table" is the scroll box (\`.collection-table\`). It has no fill and no border, and it owns the scroll bounds. A bounded list (tableMaxHeight) scrolls inside it. While a lane holds cards, the lane's drop gap pads this part, so the gap opens in the card scroller and the lane keeps its height.`,
		},
	],
	related: [
		`ui-item`,
		`ui-tile-cell`,
		`ui-masonry`,
		`ui-sort-button`,
	],
	author: `Thomas Marchi`,
	date: `2026-12-02`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `cbcdf392d91d2bf3363081894bb6c4dd7fd45129a1714a6cb26ef2bc64de7e6d`,
			'index.css': `d9078c5f71cbaea86236c3daf4d237a11379007ed6d649cbb766fb8c56542364`,
			'index.js': `21dff6b8cc4a23354081dfe7a7a0bcebcb858b9ff39075e28e34ee12fd23a9d5`,
			'manifest.js': `17abc237ed08347618c38da31548112000bdc6e21b9d6393bbc91707906342f2`,
		},
	},
};
export default manifest;
