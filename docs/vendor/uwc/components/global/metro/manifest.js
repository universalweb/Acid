/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `metro`,
	tag: `ui-metro`,
	className: `UIMetro`,
	dirName: `metro`,
	version: `3.7.1`,
	description: `A dashboard hub in the Metro look. A row of pivots runs across the top and one pivot of tiles shows under it, packed by column into rows of square cells that scroll sideways. Fill is on, so a tile grows over the empty cells beside it and the grid closes its holes. One ring glides to the tile under the pointer or the keys, and the arrows walk by where the tiles sit. Live tiles turn their faces one a beat, and a customize mode pins, removes, resizes and moves tiles, writing each change into tiles and reporting it. A drag on a tile's edge sizes it like a window and snaps to cells on release, and the box a page gave a tile stays one of its steps. A pinned tile holds its place while the others move around it. A tile can take any box of cells, open on its press into a panel that pushes the others aside, hold a component that takes its own presses at the size that component declares, draw a live trend behind its face, and carry small actions in its corner. The hub can fill a screen as a dashboard or a game. Its options set the tiles' corners, a large gap or none, the cell size, a press that tilts, pivots that mark the one on show by its word, a mosaic of square tiles, rounded outer corners, the scrim under the words on a picture, the turn live tiles play, a wallpaper that drifts behind them, and a flowing border on the ring or on a tile that is featured or busy.`,
	category: `base>shell>navigation`,
	tags: [
		`metro`,
		`dashboard`,
		`hub`,
		`tiles`,
		`pivot`,
		`live-tiles`,
		`customize`,
		`drag`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-metro
  .state.heading=\${'Installation0'}
  .state.subheading=\${'Your projects, agents and services'}
  .state.pivots=\${this.state.pivots}
  .state.tiles=\${this.state.tiles}
  .state.current=\${this.state.pivot}
  @metro:pivot=\${this.handlePivot}
  @metro:select=\${this.handleSelect}></ui-metro>`,
			js: `// metro:pivot detail.data is id and index. metro:select detail.data is id, pivot, action, href and item.
static state = {
  pivot: 'projects',
  pivots: [
    { id: 'projects', label: 'Projects' },
    { id: 'agents', label: 'Agents' },
  ],
  tiles: [
    { id: 'installation0', pivot: 'projects', label: 'installation0', size: 'large', variant: 'art', image: '/images/mino-wizard-uwc.png', href: '/projects/installation0' },
    { id: 'uwc', pivot: 'projects', label: 'uwc', icon: 'component', figure: '12', caption: 'open tasks', href: '/projects/uwc' },
    { id: 'new-project', pivot: 'projects', label: 'New project', icon: 'plus', variant: 'solid', hue: 'emerald', action: 'spawn' },
    { id: 'grok-coder', pivot: 'agents', label: 'Grok coder', size: 'wide', icon: 'bot', status: { tone: 'success', label: 'Working' } },
  ],
};
handlePivot(domEvent) {
  this.state.pivot = domEvent.detail.data.id;
}
handleSelect(domEvent) {
  const data = domEvent.detail.data;
  if (data.action === 'spawn') {
    this.openNewProject(data.id);
  }
}`,
		},
		{
			title: `Customize`,
			html: `<ui-metro
  .state.editable=\${true}
  .state.pivots=\${this.state.pivots}
  .state.tiles=\${this.state.tiles}
  @metro:move=\${this.handleMove}
  @metro:layout=\${this.handleLayout}></ui-metro>`,
			js: `// metro:move detail.data is id, pivot, index, fromPivot, fromIndex and item. metro:layout detail.data.tiles is every tile's id, pivot, size and pinned, in order.
static state = {
  note: '',
  pivots: [
    { id: 'work', label: 'Work' },
    { id: 'play', label: 'Play' },
  ],
  tiles: [
    { id: 'tasks', pivot: 'work', label: 'Tasks', icon: 'list-checks', figure: '12', caption: 'open' },
    // Pinned: Reviews holds its place while the others move around it.
    { id: 'reviews', pivot: 'work', label: 'Reviews', icon: 'git-pull-request', sizes: ['medium', 'wide'], pinned: true },
    { id: 'music', pivot: 'play', label: 'Music', size: 'wide', variant: 'art', image: '/images/tile2.jpg' },
  ],
};
handleMove(domEvent) {
  const data = domEvent.detail.data;
  this.state.note = \`\${data.item.label} moved to \${data.pivot}\`;
}
handleLayout(domEvent) {
  this.saveLayout(domEvent.detail.data.tiles);
}`,
		},
		{
			title: `Live tiles`,
			html: `<ui-metro .state.tiles=\${this.state.tiles} .state.live=\${this.state.live} .state.liveInterval=\${2400}></ui-metro>`,
			js: `static state = {
  live: true,
  tiles: [
    { id: 'build', label: 'Build', size: 'wide', icon: 'hammer', figure: '42', unit: 's', caption: 'the last build', faces: [
      { icon: 'flask-conical', figure: '128', unit: 'tests', caption: 'all passing' },
    ] },
    { id: 'gallery', label: 'Gallery', size: 'wide', variant: 'art', image: '/images/tile1.jpg', faces: [
      { image: '/images/tile2.jpg' },
    ] },
  ],
};`,
		},
		{
			title: `Fill`,
			html: `<ui-metro .state.fill=\${true} .state.tiles=\${this.state.tiles}></ui-metro>`,
			js: `// Large needs all four rows, so it starts a column past Wide and leaves the two cells under Wide's last column empty. Wide art grows a column into them.
static state = {
  tiles: [
    { id: 'a', label: 'Small', icon: 'sparkles', size: 'small' },
    { id: 'b', label: 'Small solid', icon: 'zap', size: 'small', variant: 'solid', hue: 'amber' },
    { id: 'c', label: 'Medium', icon: 'layers' },
    { id: 'd', label: 'Medium solid', icon: 'flame', variant: 'solid', hue: 'rose' },
    { id: 'e', label: 'Wide art', size: 'wide', variant: 'art', image: '/images/uwc-cats.jpg' },
    { id: 'f', label: 'Wide', size: 'wide', icon: 'trending-up', figure: '2.4', unit: 'k' },
    { id: 'g', label: 'Large', size: 'large', variant: 'art', image: '/images/robot-frien.jpg' },
  ],
};`,
		},
		{
			title: `Icon pivots`,
			html: `<ui-metro .state.heading=\${'Workspace'} .state.tabsState=\${this.state.tabsState} .state.pivots=\${this.state.pivots} .state.tiles=\${this.state.tiles}></ui-metro>`,
			js: `// A pivot with display icon shows its glyph alone, and its label still names it to a reader and in its tooltip. tabsState hands the strip any ui-tabs state: variant pill draws each icon pivot as a circle.
static state = {
  tabsState: { variant: 'pill' },
  pivots: [
    { id: 'projects', label: 'Projects', icon: 'folder-kanban', display: 'icon' },
    { id: 'agents', label: 'Agents', icon: 'bot', display: 'icon' },
  ],
  tiles: [
    { id: 'uwc', pivot: 'projects', label: 'uwc', icon: 'component', figure: '12', caption: 'open tasks' },
    { id: 'coder', pivot: 'agents', label: 'Coder', icon: 'bot', caption: 'working' },
  ],
};`,
		},
		{
			title: `Flowing borders`,
			html: `<ui-metro .state.flowBorder=\${'lit'} .state.tiles=\${this.state.tiles}></ui-metro>`,
			js: `// lit flows the ring on the tile under the pointer or the keys. A tile's own flowBorder wins: always turns all the time, busy runs one bright tail round it, off fades it out, and empty keeps the plain ring.
static state = {
  tiles: [
    { id: 'release', label: 'Release', icon: 'rocket', size: 'wide', figure: '0.25', caption: 'ships today', flowBorder: 'always' },
    { id: 'build', label: 'Build', icon: 'hammer', caption: 'building', flowBorder: 'busy' },
    { id: 'inbox', label: 'Inbox', icon: 'inbox', figure: '7', caption: 'unread' },
    { id: 'settings', label: 'Settings', icon: 'settings', flowBorder: '' },
  ],
};`,
		},
		{
			title: `Dashboard`,
			html: `<div class="screen">
  <ui-metro .state.mode=\${'dashboard'} .state.fill=\${true} .state.wheel=\${true} .state.fullscreen=\${true}
    .state.heading=\${'Good evening'} .state.pivots=\${this.state.pivots} .state.tiles=\${this.state.tiles}></ui-metro>
</div>`,
			js: `// dashboard fills the box it is placed in, so the page gives that box its size: .screen { aspect-ratio: 16 / 9; min-block-size: 28rem; overflow: clip; }
static state = {
  pivots: [
    { id: 'today', label: 'Today' },
    { id: 'team', label: 'Team' },
  ],
  tiles: [
    { id: 'inbox', pivot: 'today', label: 'Inbox', icon: 'inbox', figure: '5', caption: 'unread' },
    { id: 'standup', pivot: 'team', label: 'Standup', size: 'wide', icon: 'users', caption: 'at 10:00' },
  ],
};`,
		},
		{
			title: `Stretch on a screen`,
			html: `<div class="screen">
  <ui-metro .state.mode=\${'dashboard'} .state.cellSize=\${'stretch'} .state.fullscreen=\${true}
    .state.heading=\${'Good evening'} .state.pivots=\${this.state.pivots} .state.tiles=\${this.state.tiles}></ui-metro>
</div>`,
			js: `// A dashboard or game centres its head and its tiles at the cellSize scale. stretch is the console look: the cells grow until the rows fill the screen's height, and the tiles run on from the heading's edge.
static state = {
  pivots: [
    { id: 'today', label: 'Today' },
  ],
  tiles: [
    { id: 'inbox', pivot: 'today', label: 'Inbox', icon: 'inbox', figure: '5', caption: 'unread' },
    { id: 'standup', pivot: 'today', label: 'Standup', size: 'wide', icon: 'users', caption: 'at 10:00' },
  ],
};`,
		},
		{
			title: `Wallpaper and glass`,
			html: `<ui-metro .state.wallpaper=\${'/images/mino-viat-gundum.jpg'} .state.heading=\${'Home'} .state.tiles=\${this.state.tiles}></ui-metro>`,
			js: `// The wallpaper drifts a step behind the stage as it scrolls. glass tiles frost it, and tint tiles wear their hue at rest.
static state = {
  tiles: [
    { id: 'weather', label: 'Weather', size: 'wide', style: 'glass', icon: 'cloud-sun', figure: '18', unit: '°C', caption: 'Clear until nine' },
    { id: 'mail', label: 'Mail', variant: 'tint', hue: 'sky', icon: 'mail', figure: '4', caption: 'unread' },
    { id: 'photos', label: 'Photos', size: 'large', variant: 'art', image: '/images/robot-frien.jpg' },
  ],
};`,
		},
		{
			title: `Square, dense and tilted`,
			html: `<ui-metro .state.shape=\${'square'} .state.gap=\${'sm'} .state.cellSize=\${'sm'} .state.press=\${'tilt'} .state.turnTransition=\${'flip'} .state.tiles=\${this.state.tiles}></ui-metro>`,
			js: `// shape, gap, cellSize, press and turnTransition each change one thing, so any of them can be set alone.
static state = {
  tiles: [
    { id: 'build', label: 'Build', size: 'wide', icon: 'hammer', figure: '42', unit: 's', faces: [
      { icon: 'flask-conical', figure: '128', unit: 'tests' },
    ] },
    { id: 'deploys', label: 'Deploys', icon: 'rocket', variant: 'solid', hue: 'sky', figure: '3', turnTransition: 'zoom' },
  ],
};`,
		},
		{
			title: `Content`,
			html: `<ui-metro .state.tiles=\${this.state.tiles}>
  <ui-sparkline slot="tile-traffic" .state.values=\${this.state.traffic} .state.variant=\${'area'}></ui-sparkline>
</ui-metro>`,
			js: `static state = {
  traffic: [12, 18, 15, 26, 22, 31, 28, 36],
  tiles: [
    { id: 'traffic', label: 'Traffic', size: 'wide' },
  ],
};`,
		},
		{
			title: `Components, trends and actions`,
			html: `<ui-metro .state.fill=\${true} .state.tiles=\${this.state.tiles} @metro:action=\${this.handleAction}></ui-metro>`,
			js: `// app owns WorkerCard. A class with controls of its own; ui-ai-worker declares its tile itself, so its item needs no more fields.
// metro:action detail.data is id, pivot, item and action. A new tiles array with new trend arrays redraws each chart in place.
static state = {
  tiles: [
    { id: 'nx-coder', label: 'Coder', size: 'large', content: WorkerCard, contentState: { phase: 'working' }, pressable: false },
    { id: 'gateway', label: 'Gateway', icon: 'radio-tower', figure: '42', unit: 'req/s', trend: [31, 36, 33, 41, 38, 47, 42], actions: [
      { id: 'restart', icon: 'rotate-ccw', label: 'Restart' },
    ] },
    // A box of its own: three cells by two.
    { id: 'build', label: 'Build', icon: 'hammer', figure: '42', unit: 's', span: { columns: 3, rows: 2 } },
  ],
};
handleAction(domEvent) {
  const data = domEvent.detail.data;
  this.runServiceAction(data.id, data.action);
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The display heading over the pivots, and the hub's region name. It reads in the chrome's case, --text-header-transform (uppercase by default). With no heading and no subheading the pivots take the titles' row.`,
		},
		{
			name: `subheading`,
			type: `string`,
			default: `''`,
			description: `A muted line under the heading.`,
		},
		{
			name: `pivots`,
			type: `array`,
			default: `[]`,
			description: `The pivots in order, each { id, label, icon? }. Fewer than two hides the strip, and every tile shows in one grid.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The pivot id.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The pivot name.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph.`,
				},
			],
		},
		{
			name: `tiles`,
			type: `array`,
			default: `[]`,
			description: `Every tile, flat. Each is { id, pivot?, label, size?, span?, sizes?, variant?, style?, hue?, icon?, image?, scrim?, figure?, unit?, caption?, description?, badge?, status?, meter?, faces?, turnTransition?, scroll?, bleed?, pinned?, href?, target?, action?, disabled?, busy?, pressable?, actions?, content?, contentState?, expand?, backdrop?, backdropState?, trend?, backdropFade?, tile? } (the fields are ui-metro-tile's). look is part, solid, tint, glass, art or none. span { columns, rows } is a box of its own in cells, and wins over size. scrim is gradient, blur or none under the words of a picture, and it wins over the hub's. expand is { span, content, contentState, bar }: a press opens the tile into a panel, span is the box it takes, content is a WebComponent class the panel mounts with contentState and the tile's id, and bar is the title bar { heading, place, side, fullscreen, close }, or false to leave it out. A tile whose pivot the pivots do not name shows in the first. sizes limits what Resize steps through, by name or by span. pinned holds the tile's place in its pivot. disabled takes a tile out of the keys' walk; busy keeps a tile at work in it, with its actions, while its own press waits. The hub lays its own flags over each tile and never writes them onto the item, and a customize change is written into this array in place. content and tile let an item bring its own internals, and a class can declare its tile (Custom tiles). To change a field nested in an item, such as its actions or its trend, hand the hub a new array or object: the tile takes the new one.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The tile id.`,
				},
				{
					name: `pivot`,
					type: `string`,
					optional: true,
					description: `The pivot the tile belongs to. A missing pivot shows in the first.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The tile name.`,
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `A named size. span wins over it.`,
				},
				{
					name: `span`,
					type: `object`,
					optional: true,
					description: `A box in cells, { columns, rows }.`,
				},
				{
					name: `sizes`,
					type: `array`,
					optional: true,
					description: `What a resize steps through, by name or by span.`,
				},
				{
					name: `variant`,
					type: `string`,
					optional: true,
					description: `part, solid, tint, glass, art, or none.`,
				},
				{
					name: `style`,
					type: `string`,
					optional: true,
					description: `glass or the default face.`,
				},
				{
					name: `hue`,
					type: `string`,
					optional: true,
					description: `A named hue. Empty hashes the id.`,
				},
				{
					name: `labelColor`,
					type: `string`,
					optional: true,
					description: `A #rrggbb for the label alone.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph.`,
				},
				{
					name: `image`,
					type: `string`,
					optional: true,
					description: `A picture address.`,
				},
				{
					name: `scrim`,
					type: `string`,
					optional: true,
					description: `gradient, blur, or none under the words of a picture.`,
				},
				{
					name: `figure`,
					type: `string`,
					optional: true,
					description: `A big figure.`,
				},
				{
					name: `unit`,
					type: `string`,
					optional: true,
					description: `The unit beside the figure.`,
				},
				{
					name: `caption`,
					type: `string`,
					optional: true,
					description: `The line under the figure.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A line of words.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A short count or word in the corner.`,
				},
				{
					name: `status`,
					type: `object`,
					optional: true,
					description: `A { tone, label } at the foot.`,
				},
				{
					name: `meter`,
					type: `number`,
					optional: true,
					description: `0 to 1 draws a meter. Below 0 draws none.`,
				},
				{
					name: `faces`,
					type: `array`,
					optional: true,
					description: `More faces, each { icon, figure, unit, caption, description, image }.`,
				},
				{
					name: `turnTransition`,
					type: `string`,
					optional: true,
					description: `The swap a turn plays. Empty is slide.`,
				},
				{
					name: `scroll`,
					type: `boolean|null`,
					optional: true,
					description: `True scrolls tall content. Null takes what the content declares.`,
				},
				{
					name: `bleed`,
					type: `boolean|null`,
					optional: true,
					description: `True covers the tile with the content. Null takes what the content declares.`,
				},
				{
					name: `pinned`,
					type: `boolean`,
					optional: true,
					description: `Holds the tile place in its pivot.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `An address a press opens.`,
				},
				{
					name: `target`,
					type: `string`,
					optional: true,
					description: `The browsing context for href.`,
				},
				{
					name: `action`,
					type: `string`,
					optional: true,
					description: `navigate or spawn. Empty navigates with a safe href.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `Leaves the tile out of the key walk.`,
				},
				{
					name: `busy`,
					type: `boolean`,
					optional: true,
					description: `The tile is at work. Its press waits.`,
				},
				{
					name: `pressable`,
					type: `boolean|null`,
					optional: true,
					description: `False draws no button. Null takes what the content declares, else true.`,
				},
				{
					name: `actions`,
					type: `array`,
					optional: true,
					description: `Corner buttons, each { id, icon, label, disabled, hidden }.`,
				},
				{
					name: `content`,
					type: `Function`,
					optional: true,
					description: `A component class the face mounts.`,
				},
				{
					name: `contentState`,
					type: `object`,
					optional: true,
					description: `The state that content mounts with. The tile adds id.`,
				},
				{
					name: `expand`,
					type: `object`,
					optional: true,
					description: `A panel, { span, content, contentState, bar }.`,
				},
				{
					name: `backdrop`,
					type: `Function`,
					optional: true,
					description: `A component class behind the face.`,
				},
				{
					name: `backdropState`,
					type: `object`,
					optional: true,
					description: `The state that backdrop mounts with.`,
				},
				{
					name: `trend`,
					type: `array`,
					optional: true,
					description: `Numbers for a sparkline behind the face, newest last.`,
				},
				{
					name: `backdropFade`,
					type: `string`,
					optional: true,
					description: `How the backdrop fades. Empty is soft.`,
				},
				{
					name: `tile`,
					type: `Function`,
					optional: true,
					description: `A class that declares this tile.`,
				},
			],
		},
		{
			name: `current`,
			type: `string`,
			default: `''`,
			description: `The picked pivot's id. Empty is the first. A pick writes it and emits metro:pivot, and the tiles sweep over by column.`,
		},
		{
			name: `pivotStyle`,
			type: `string`,
			default: `'text'`,
			values: [
				`text`,
				`line`,
				`pill`,
				`tile`,
			],
			description: `text, line, pill or tile: how the pivot words mark the one on show. text, the default, only brightens the word, and the bar comes in under it only while the keys are on the pivots. line draws a bar as wide as the word, set off below it. pill lays a glass pill behind the word, and tile a tile tinted with --metro-pivot-hue. Anything else is text. Every style keeps the same box, so a change moves nothing.`,
		},
		{
			name: `pivotCase`,
			type: `string`,
			default: `'upper'`,
			values: [
				`upper`,
				`first`,
				`lower`,
				`none`,
			],
			description: `upper, first, lower or none: the case the pivot words read in. first capitalizes each word, and none keeps them as written.`,
		},
		{
			name: `tabsState`,
			type: `Record<string, unknown>`,
			default: `{}`,
			description: `Any ui-tabs state the pivot strip takes, passed on to it: size, bar, navStyle, navigators, scrollAlign and the rest. Its variant, frame and indicatorMotion win over the look pivotStyle picks, so a pill strip of pivots that show display: 'icon' draws each one as a round icon tab. { variant: 'pill', frame: true } draws every pivot in one dark frosted track, which --metro-pivot-track-alpha darkens. The hub keeps items, activeIndex, contentMode and wheel.`,
		},
		{
			name: `showPivots`,
			type: `boolean`,
			default: `true`,
			description: `False keeps the pivot strip out of the hub with any number of pivots. A swipe, PageUp and PageDown and a crossing at an edge still change the pivot. The strip, the titles, the heading and the subheading are in the DOM only while they show.`,
		},
		{
			name: `mode`,
			type: `string`,
			default: `'hub'`,
			values: [
				`hub`,
				`dashboard`,
				`game`,
			],
			description: `hub sits in a page. dashboard and game fill the box they are placed in, a screen or a frame, and centre the head and the tiles in it at the cellSize scale. game also wears the lit tile's picture behind the tiles, tints the ground with its hue, keeps a tile the keys reach in the middle of the stage, and makes the hub a picture ground, as a wallpaper does. Anything else is hub.`,
		},
		{
			name: `rows`,
			type: `number`,
			default: `4`,
			description: `Rows of cells, from 2 to 6. A large tile needs four, so a shorter grid draws it wide.`,
		},
		{
			name: `fill`,
			type: `boolean`,
			default: `true`,
			description: `True, the default, grows a tile over the empty cells beside it, so the grid closes the holes its sizes leave. A tile whose end edge borders empty cells along its whole length grows a column or a row over them, and its face follows the box it draws. While the hub customizes, every tile shows its own size. False keeps every tile at its own size.`,
		},
		{
			name: `shape`,
			type: `string`,
			default: `'rounded'`,
			values: [`rounded`, `square`],
			description: `rounded takes the theme's large radius. square gives the tiles and the ring right-angled corners. The customize tools keep their round discs.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `''`,
			values: [`mosaic`],
			description: `mosaic: square tiles with no gap, so the set reads as one sheet. It wins over shape and gap. Empty is the hub's own look.`,
		},
		{
			name: `roundEdges`,
			type: `boolean`,
			default: `false`,
			description: `True rounds the set's outer corners (--metro-edge-radius). A tile rounds only the corners it shares with the set's edge, where the cells beside that corner on both sides are empty, so a set that ends short of its last row steps down on soft corners. The ring takes the lit tile's.`,
		},
		{
			name: `gap`,
			type: `string`,
			default: `'lg'`,
			values: [
				`sm`,
				`md`,
				`lg`,
				`masonry`,
			],
			description: `sm, md, lg or masonry: the room between two tiles. lg, the default, is the largest and grows a little with the hub. md and sm are tighter. masonry is none, so the tiles meet edge to edge and cast no drop on each other. Anything else is lg.`,
		},
		{
			name: `cellSize`,
			type: `string`,
			default: `'md'`,
			values: [
				`sm`,
				`md`,
				`lg`,
				`stretch`,
			],
			description: `sm, md or lg: how big a cell grows (3.5rem to 5rem, 4.25rem to 6.5rem, 5rem to 8.5rem). A hub's cells grow with its width between those ends, and a phone's still give way so the widest tile fits the view whole. A dashboard or game keeps its cells at the largest and centres the set, so a wide screen shows a set of tiles rather than a few giant ones; they shrink, to the smallest, where the shown pivot's columns would run past the screen, so most of a long pivot shows and the rest scrolls, and further where the rows would run past its height. stretch: a dashboard or game grows its cells until the rows fill its height, and the tiles run on from the head's edge, as a console's do; a hub takes it as md. Anything else is md.`,
		},
		{
			name: `press`,
			type: `string`,
			default: `'sink'`,
			description: `sink: a pressed tile sinks to the house press depth. tilt: it also leans toward the point the pointer went down on, up to 6 degrees at its edge, and the ring leans with it. A press that becomes a pan, a disabled tile, a hub that customizes and reduced motion keep the plain sink.`,
		},
		{
			name: `intro`,
			type: `string`,
			default: `'rise'`,
			values: [
				`rise`,
				`expand`,
				`none`,
			],
			description: `How the tiles arrive the first time the hub shows: rise, expand or none.`,
		},
		{
			name: `live`,
			type: `boolean`,
			default: `true`,
			description: `Tiles with faces turn, one a beat, round the hub. The hub holds still while the pointer is over it or focus is inside it, while it is off screen or the page is hidden, while it customizes, while a tile is open, and under reduced motion. False holds every tile on its own face.`,
		},
		{
			name: `liveInterval`,
			type: `number`,
			default: `3200`,
			description: `Milliseconds between two turns, 1200 at the fewest.`,
		},
		{
			name: `turnTransition`,
			type: `string`,
			default: `'slide'`,
			description: `The swap a live tile plays when it turns: a ui-tabs transition name (slide, flip, push, zoom, dissolve and the rest). A tile's own turnTransition wins, and a name the panel switch does not know is slide.`,
		},
		{
			name: `flowBorder`,
			type: `string`,
			default: `''`,
			values: [
				`lit`,
				`always`,
				`busy`,
				`off`,
			],
			description: `The flowing border every tile takes (ui-metro-tile flowBorder). lit: the ring that marks the tile under the pointer or the keys flows, in that tile's hue, wherever it glides. always, busy or off: each tile's own ring. An item's own flowBorder wins, and an empty one keeps that tile out of it. Empty draws none.`,
		},
		{
			name: `ringRim`,
			type: `string`,
			default: `''`,
			values: [`hue`, `accent`],
			description: `What the rim of the ring that marks the tile under the pointer or the keys takes: hue, that tile's hue; accent, the theme's accent. Empty follows the theme (--metro-ring-hue): the light theme takes the hue, and the dark themes the accent. Game mode draws its own white rim.`,
		},
		{
			name: `scrim`,
			type: `string`,
			default: `'gradient'`,
			values: [
				`gradient`,
				`blur`,
				`none`,
			],
			description: `What lies under the words of every tile, so light words read on a picture, a wallpaper or a fill: gradient, dark under the words, fading to clear on an eased curve over a reach above them that grows with the tile, and softer on a face with no picture; blur, a dark band with a slight glass blur; or none. Words in dark ink on a light ground take no shade. A tile's own scrim wins. Anything else is gradient. A small tile, content that bleeds, and a solid or none face with no picture draw none.`,
		},
		{
			name: `scrollShadow`,
			type: `boolean`,
			default: `false`,
			description: `True: each end of the stage that tiles run past shades while there is more that way (ui-scroll-area shadow), across the band the tiles fill and clear of the page's chrome, and every tile whose content scrolls shades its top and bottom the same way (ui-metro-tile scrollShadow). A shade is a layer, not a mask, so glass tiles keep their frost over a wallpaper and a synthetic stage keeps its lift and glow: it marks the ends of the stages the fade cannot. The stage's shade is deeper and wider than a list's, so tiles cut at an end sink into it on a dark ground too. A shaded stage draws no fade. A tile's own scrollShadow wins.`,
		},
		{
			name: `pictureGround`,
			type: `boolean`,
			default: `false`,
			description: `True: the page paints a picture under the hub, so the hub reads as it does over a wallpaper of its own. It is a picture ground (data-picture-ground): in every theme the words take light ink, the status tones their picture steps, and a part tile dark glass, and the stage draws no fade. The hub draws no picture and no frame for it. A wallpaper and game mode are picture grounds already.`,
		},
		{
			name: `wallpaper`,
			type: `string`,
			default: `''`,
			description: `A picture's address. It lies under the whole hub behind a scrim, in a rounded frame that keeps the head and the stage off its edges, and drifts a step behind the stage as the stage scrolls. The hub is a picture ground (data-picture-ground): in every theme the words take light ink, the status tones their picture steps, and a part tile dark glass. Reduced motion holds it still. Empty draws none.`,
		},
		{
			name: `wheel`,
			type: `boolean`,
			default: `false`,
			description: `True: a horizontal wheel or a trackpad swipe that starts at the stage's end steps to the next pivot, and one at its start to the pivot before, which opens at its end. The stage scrolls first, and a fling that reaches an end stops there. The pivot words take the same swipe. While the hub customizes, a swipe only scrolls.`,
		},
		{
			name: `grabPan`,
			type: `boolean`,
			default: `true`,
			description: `True: a mouse drag across the stage scrolls it, from a tile or from the room around the tiles. A press that does not travel stays the tile's press, and the drag a tile takes while the hub customizes stays the tile's.`,
		},
		{
			name: `edgePan`,
			type: `boolean|number`,
			default: `false`,
			description: `False, the default, leaves the stage still under a resting pointer. True scrolls it while the pointer rests near its start or its end, faster the nearer it is, in a band 40px deep. A number is the band in pixels. It answers a pointer at rest only, never one that drags.`,
		},
		{
			name: `scroll`,
			type: `'native'|'synthetic'`,
			default: `'native'`,
			description: `native leaves the stage to the browser. synthetic scrolls it in script (ui-scroll-area synthetic): the stage draws its own rail unless scrollbar is none, nothing above or below the tiles is cut, so a lift, a glow and the ring's shadow reach past the stage, and on a page the foot keeps the same room as the top, so the rail lies just under the tiles. A native stage, and a hub that fills a screen, keep the deeper foot the drop needs. The tiles still end at the stage's sides. The wheel, a finger, the keys, the arrows and both pans move it as before.`,
		},
		{
			name: `scrollbar`,
			type: `'rail'|'thin'|'none'`,
			default: `'rail'`,
			description: `rail, the default: the stage's own thin rail just under the tiles, over the room their drops paint in. It shows while the tiles move or the pointer is on it, in every mode. thin: the platform's bar at the stage's foot, in a page; a full screen draws none. none: no bar. The arrows, the keys, the wheel and a finger still move the stage. A synthetic stage draws its rail unless none.`,
		},
		{
			name: `editable`,
			type: `boolean`,
			default: `false`,
			description: `Shows the Customize button, which turns editing on and off.`,
		},
		{
			name: `fullscreen`,
			type: `boolean`,
			default: `false`,
			description: `Shows a full screen button in the head: the hub takes the whole screen and gives it back. Where the browser gives an element no full screen (Safari on iPhone), the hub covers the page's window instead, the page under it holds still, and the button or Escape gives it back. A request the browser refuses changes nothing.`,
		},
		{
			name: `editing`,
			type: `boolean`,
			default: `false`,
			description: `While the reader arranges the tiles: a press goes nowhere, each tile steps back and shows Pin, Remove and Resize, and a drag or the keys move a tile. The button writes it and emits metro:edit. Turning it off cancels a move in progress. Turning it on closes an open tile.`,
		},
		{
			name: `dragResize`,
			type: `boolean`,
			default: `true`,
			description: `True: while the hub customizes, a drag on a tile's edge sizes it like a window and snaps to cells on release. Resize, at the corner, sizes both ways; a grip on an edge sizes that axis and keeps the other. The edges follow the pointer, held to the cells the drag can give, and an outline shows the cells it will take. A tile that names its sizes snaps by the axis the drag moves. The arrow keys on Resize add or take a cell. The press on Resize still steps through the sizes. False keeps Resize to its press and draws no grips.`,
		},
		{
			name: `resizeGhost`,
			type: `object`,
			default: `null`,
			description: `Set by the hub while a drag sizes a tile: the outline's box in the plane, its hue and its cells, else null. A tile with no box on screen leaves it null.`,
			fields: [
				{
					name: `left`,
					type: `number`,
					description: `The outline start, in px, inside the plane.`,
				},
				{
					name: `top`,
					type: `number`,
					description: `The outline top, in px, inside the plane.`,
				},
				{
					name: `width`,
					type: `number`,
					description: `The outline width in px.`,
				},
				{
					name: `height`,
					type: `number`,
					description: `The outline height in px.`,
				},
				{
					name: `columns`,
					type: `number`,
					description: `The cells across.`,
				},
				{
					name: `rows`,
					type: `number`,
					description: `The cells down.`,
				},
				{
					name: `hue`,
					type: `string`,
					description: `The outline colour.`,
				},
			],
		},
		{
			name: `expanded`,
			type: `string`,
			default: `''`,
			description: `Set by the hub: the id of the tile open as a panel, else ''. A press on a tile whose item names expand opens it. openTile and closeTile do it from a script.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `The hub's words over its own: customize, done, grabbed, aimed, dropped, cancelled, resized, pinned, released, removed, tiles, and the size names small, medium, wide and large; {0} and on are filled in order. The tiles take the same object for resize, pin, unpin and remove.`,
			fields: [
				{
					name: `customize`,
					type: `string`,
					optional: true,
					description: `The customize control.`,
				},
				{
					name: `done`,
					type: `string`,
					optional: true,
					description: `The control that leaves customize.`,
				},
				{
					name: `grabbed`,
					type: `string`,
					optional: true,
					description: `Said when a tile is grabbed. {0} is the tile.`,
				},
				{
					name: `aimed`,
					type: `string`,
					optional: true,
					description: `Said while a grabbed tile aims. {0} is the place, {1} the count, {2} the pivot.`,
				},
				{
					name: `dropped`,
					type: `string`,
					optional: true,
					description: `Said when a tile is dropped.`,
				},
				{
					name: `cancelled`,
					type: `string`,
					optional: true,
					description: `Said when a move is cancelled.`,
				},
				{
					name: `resized`,
					type: `string`,
					optional: true,
					description: `Said when a tile is resized.`,
				},
				{
					name: `pinned`,
					type: `string`,
					optional: true,
					description: `Said when a tile is pinned.`,
				},
				{
					name: `released`,
					type: `string`,
					optional: true,
					description: `Said when a tile can move again.`,
				},
				{
					name: `removed`,
					type: `string`,
					optional: true,
					description: `Said when a tile is removed.`,
				},
				{
					name: `tiles`,
					type: `string`,
					optional: true,
					description: `The grid name when the pivot has no label.`,
				},
				{
					name: `small`,
					type: `string`,
					optional: true,
					description: `The small size name.`,
				},
				{
					name: `medium`,
					type: `string`,
					optional: true,
					description: `The medium size name.`,
				},
				{
					name: `wide`,
					type: `string`,
					optional: true,
					description: `The wide size name.`,
				},
				{
					name: `large`,
					type: `string`,
					optional: true,
					description: `The large size name.`,
				},
				{
					name: `span`,
					type: `string`,
					optional: true,
					description: `A span size. {0} is the columns and {1} the rows.`,
				},
				{
					name: `resizing`,
					type: `string`,
					optional: true,
					description: `The outline size. {0} is the columns and {1} the rows.`,
				},
				{
					name: `resize`,
					type: `string`,
					optional: true,
					description: `The tile resize tool.`,
				},
				{
					name: `pin`,
					type: `string`,
					optional: true,
					description: `The tile pin tool.`,
				},
				{
					name: `unpin`,
					type: `string`,
					optional: true,
					description: `The tile unpin tool.`,
				},
				{
					name: `remove`,
					type: `string`,
					optional: true,
					description: `The tile remove tool.`,
				},
			],
		},
	],
	slots: [
		{
			name: `actions`,
			description: `Controls after Customize at the end of the head: on the titles' row, or on the pivot row when the hub has no titles. A filled slot shows the head on a hub with no heading.`,
		},
		{
			name: `tile-<id>`,
			description: `Content for the tile with that id, a chart or a list. It takes the face's place above the label. With the item's scroll on, content taller than the face scrolls down it.`,
		},
	],
	cssVars: [
		{
			name: `--metro-pivot-hue`,
			default: `var(--chart-series-1)`,
			description: `The hue the tile pivot style tints its mark with.`,
		},
		{
			name: `--metro-glass-alpha`,
			default: `0.82`,
			description: `How opaque a picture hub's panel is. The hub's own words and the glass tiles sit on it, so a high value keeps a busy wallpaper from showing through them. Lower it to let more of the picture in.`,
		},
		{
			name: `--metro-pivot-ink-idle`,
			default: `80%`,
			description: `How much of the text ink a pivot that is not on show keeps. The pivot on show keeps all of it.`,
		},
		{
			name: `--metro-pivot-weight`,
			default: `var(--weight-semibold, 600)`,
			description: `The font weight of the pivot words.`,
		},
		{
			name: `--metro-pivot-shadow`,
			default: `var(--text-shadow-crisp)`,
			description: `The shadow under the pivot words, a tight dark one that keeps them readable over a picture. none drops it.`,
		},
		{
			name: `--metro-pivot-track-alpha`,
			default: `0.6`,
			description: `How dark the pill track is when tabsState sets variant pill and frame true. Higher is darker.`,
		},
		{
			name: `--metro-gap`,
			default: `clamp(var(--space-3), 1.4cqi, var(--space-5))`,
			description: `The room between two tiles. A page sets it on the hub. md and sm are tighter steps, and masonry is none.`,
		},
		{
			name: `--metro-edge-radius`,
			default: `var(--radius-xl)`,
			description: `The radius of the set's outer corners while roundEdges is on.`,
		},
		{
			name: `--metro-cell-floor`,
			default: `4.25rem`,
			description: `The smallest a cell gets before a narrow hub's cells give way, and the smallest a dashboard or game shrinks its cells to fit a long pivot. A page sets it and the next two on the hub, and cellSize sm and lg set all three over the page's values.`,
		},
		{
			name: `--metro-cell-fluid`,
			default: `7cqi`,
			description: `The share of the hub's width a cell grows with in a page. A dashboard or game sizes its cells from the screen instead.`,
		},
		{
			name: `--metro-cell-ceiling`,
			default: `6.5rem`,
			description: `The largest a cell grows, and the size a dashboard or game keeps while its pivot fits the screen.`,
		},
		{
			name: `--metro-bleed`,
			default: `0px`,
			description: `How far into the page's gutter the hub's room may reach, never more than the room itself. Set it on the hub to the gutter beside it, and the heading, the pivots and the first tile start on the hub's edge. A dashboard, a game and a hub on the whole screen ignore it.`,
		},
		{
			name: `--metro-inset-start`,
			default: `0px`,
			description: `How much of the hub's start edge the page's floating chrome covers, a dock or a rail, counted from the stage's edge. The stage still runs under it, so the tiles pass beneath the chrome as they scroll, while the heading, the pivots, the first tile at rest, a tile the keys reach, the rail and the start arrow keep clear of it. The stage's room is still the least that side keeps. A hub on the whole screen ignores it.`,
		},
		{
			name: `--metro-inset-end`,
			default: `0px`,
			description: `The same for the hub's end edge: the last tile, the rail and the end arrow keep clear of chrome that floats there.`,
		},
		{
			name: `--metro-tile-radius`,
			default: `var(--radius-lg)`,
			description: `The corners of the tiles and the ring. shape square sets 0.`,
		},
		{
			name: `--metro-wallpaper-drift`,
			default: `6cqi`,
			description: `How far the wallpaper drifts between the stage's start and its end. The picture overhangs the frame by as much at its inline end.`,
		},
	],
	events: [
		{
			name: `metro:select`,
			data: {
				id: `string`,
				pivot: `string`,
				action: `string`,
				href: `string`,
				item: `object`,
			},
		},
		{
			name: `metro:pivot`,
			data: {
				id: `string`,
				index: `number`,
			},
		},
		{
			name: `metro:edit`,
			data: {
				editing: `boolean`,
			},
		},
		{
			name: `metro:move`,
			data: {
				id: `string`,
				pivot: `string`,
				index: `number`,
				fromPivot: `string`,
				fromIndex: `number`,
				item: `object`,
			},
		},
		{
			name: `metro:resize`,
			data: {
				id: `string`,
				size: `string`,
				span: `object`,
				prior: `string`,
				item: `object`,
			},
		},
		{
			name: `metro:pin`,
			data: {
				id: `string`,
				pinned: `boolean`,
				item: `object`,
			},
		},
		{
			name: `metro:remove`,
			data: {
				id: `string`,
				pivot: `string`,
				index: `number`,
				item: `object`,
			},
		},
		{
			name: `metro:layout`,
			data: {
				tiles: `array`,
			},
		},
		{
			name: `metro:action`,
			data: {
				id: `string`,
				pivot: `string`,
				item: `object`,
				action: `string`,
			},
		},
		{
			name: `metro:enter`,
			data: {
				id: `string`,
				pivot: `string`,
				item: `object`,
			},
		},
		{
			name: `metro:leave`,
			data: {
				id: `string`,
				pivot: `string`,
				item: `object`,
			},
		},
		{
			name: `metro:expand`,
			data: {
				id: `string`,
				pivot: `string`,
				item: `object`,
				expanded: `boolean`,
			},
		},
	],
	methods: [
		{
			name: `openTile`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `The tile id.`,
				},
			],
			returns: `boolean`,
			description: `Open a tile whose item names expand into its panel, closing the one that is open. The tile grows to its panel's box around its own middle, the tiles on both sides glide aside (those before it as far as the stage can scroll), and the panel's content takes focus. Reported as metro:expand. Nothing opens while the hub customizes, nor a tile that is disabled, leaving or off the pivot on show.`,
		},
		{
			name: `closeTile`,
			returns: `boolean`,
			description: `Close the open tile. It shrinks back to its own box, the tiles glide back, and focus inside its panel returns to its face. Reported as metro:expand. False when none is open.`,
		},
	],
	sections: [
		{
			title: `Pill track`,
			body: `tabsState { variant: 'pill', frame: true } draws every pivot inside one rounded track. On a hub over a picture the track is dark see-through glass with a frost, the way its tiles are, so the words read over the wallpaper. --metro-pivot-track-alpha sets how dark it is. A hub on paper keeps a light veil. The pivot on show rides on a lighter pill inside the track. The pivot words are semibold, a pivot that is not on show keeps 80% of the ink (--metro-pivot-ink-idle), and a tight dark shadow (--metro-pivot-shadow) holds them over the picture.`,
		},
		{
			title: `Pivots`,
			body: `A pick sweeps the tiles on show out by column and the new pivot's tiles in from the other side, the leading column first (the sweep kinds of core/metro/tileMotion.js). A pivot further along comes in from the end, as if the hub turned to it, and under rtl the sweep runs the other way. The tabs mark the pick at once. A pick made while tiles sweep out swaps at once, and keys pressed during a sweep land after the swap. The strip is a ui-tabs: tabsState hands it any tabs state, so pivots with display icon on a pill strip are round icon tabs, and showPivots false leaves it out while the pivots still change.`,
		},
		{
			title: `Keyboard`,
			body: `One tile holds the Tab stop. The arrows walk by where the tiles sit in the hub's pack, the cells each shown tile takes, so a walk reads no layout, and cross into the pivot beside at an edge. An arrow with nothing that way is still the hub's: the focus stays and the page never scrolls. PageUp and PageDown change the pivot, Home and End reach the first and last tile, and Enter presses the tile. A tile that is not pressable selects on Enter or Space as any tile does (metro:select); F2 or Tab steps into its content and Escape steps back to the tile, so the arrows walk the hub again. The actions and the content of the tile that holds the Tab stop follow it in the Tab order. ArrowUp from the top row goes to the pivot words, and ArrowDown on the words goes back into the tiles, to the tile that holds the Tab stop. On the words the arrows move between pivots, and Home and PageUp reach the first and End and PageDown the last, as on ui-tabs. While the keys are on the words, the words they can move to brighten, and the text style shows its bar.`,
		},
		{
			title: `Custom tiles`,
			body: `An item's content is a WebComponent class. Its tile mounts one in the face, with contentState as its state and the tile's id as id, and it takes the face's place as forwarded content does, winning over the tile-<id> slot. A new contentState object reaches the mounted content; a field written inside the old object does not. An item's tile is a class that extends UIMetroTile and is registered with customElements.define. The hub draws one of that class in place of ui-metro-tile, keyed by the item's id and the class's tag, so a change of class builds the new tile, and it takes the hub's flags as the hub's own tile does: it lights, walks with the keys, customizes and turns. The hub cannot forward a tile-<id> slot into a tile it builds, so a tile of an item's class takes its content from content. A content or tile class can declare the tile it wants as static metroTile (size or span, sizes, pressable, look, scroll, bleed, contentState), and the item's own fields win, so an item that names ui-ai-worker as its content gets a large tile that leaves every press to the card, covers the tile and drops the card's own frame, with no other field set. trend draws an item's readings behind its face, and backdrop any component there; a new array or object updates the same chart in place, so readings that arrive every second never replay it.`,
		},
		{
			title: `Ring`,
			body: `One ring (.metro-ring on a glide pill) glides to the tile under the pointer or the keys and takes the tile's lift while it shows; a press sinks both. While tiles move the ring waits, and it lands where the pointer or the keys are once they settle. The stage scrolls, so it clips what reaches past it: it keeps room on every side for the ring's reach and a lit tile's lift (--metro-lift-room, half the lift of a four-cell tile at the cell ceiling), so neither a lift nor the ring's shadow is ever cut at its edge. The ring's rim is the theme's: the accent in the dark themes, and in the light theme the lit tile's hue, which the hub sets as --metro-lit-hue in every mode. ringRim picks one over the theme. The ring's depth reads the ground: a faint wash and a deep drop on a dark ground, no wash and a soft cool drop on paper. Over a wallpaper and in game mode the hub's color-scheme is dark, so the tiles and the ring keep a dark ground's depth in every theme. Under press tilt the hub writes the pressed tile's lean on its section as --metro-tilt-x and --metro-tilt-y, the section resolves one --metro-press-tilt transform from them, and the tile and the ring both read it, so they keep one edge as they lean. A ring whose tile flows when lit turns a flowing band where its rim lies and lets the rim go (Flowing borders).`,
		},
		{
			title: `One history`,
			body: `The keys and the pointer share one place. A pointer that moves onto a tile takes the ring and the Tab stop, and the focus too while the keys are on a tile's face, without scrolling, so the next arrow walks from the tile under the pointer and the ring stays there when the pointer leaves the hub. A pointer that has not moved never takes the ring from the keys (GlideFollow's still pointer), so a key walk that scrolls the stage under a resting pointer holds, and the next real move takes the tile under it. The pointer leaves the keys where they are while they are inside a tile's content, while a tile is held or dragged, and while a layer opened in the key tile is open. While a tile is open as a panel the pointer takes nothing, so it never draws focus out of the panel, and the ring stays off.`,
		},
		{
			title: `Entering and leaving`,
			body: `The keys move through one step: the tile they leave runs leave() before the next takes focus, then the next runs enter() (ui-metro-tile). The arrows, a focus that lands on a tile, the pointer and a pivot change all take that step. A tile's leave closes every overlay its content opened on the layer stack, so an arrow off a tile closes its popover, and calls its content's onTileLeave(). The hub re-emits each tile's metro-tile:enter and metro-tile:leave as metro:enter and metro:leave with the tile's report (id, pivot, item), for the page and for content forwarded through a tile-<id> slot.`,
		},
		{
			title: `Flowing borders`,
			body: `flowBorder lays the library's flowing border (data-flow-border, core/styles/modules/effects.css) on the hub. lit flows the ring itself: while it marks a tile that takes lit, it turns a band where its rim lies, at the rim's width, from the lit tile's hue into the accent, and the rim (--metro-ring-rim) fades away, so the edge is drawn once and the flow glides, lifts and leans with the ring. On any other tile the band stays drawn but hidden, so the flow fades as the ring glides off. always, busy and off are each tile's own ring, inside its rim. A busy tile that the ring marks keeps its tail turning inside the ring.`,
		},
		{
			title: `Live tiles`,
			body: `One hub clock calls turn() on one tile with faces each beat, round the hub, so the face changes travel and never flicker all at once.`,
		},
		{
			title: `Customize`,
			body: `Resize steps a tile through its sizes from the smallest box to the largest: those its sizes lists, by name or by span, else those its class declares, else all four. The box a page gave a tile when the hub first packed it is always one of those steps, so Resize can bring it back. Large is a step only on a grid of four rows or more, and a span is cut to the grid. A name step clears the item's span, and a span step writes it. A tile with one size to take shows no Resize. With dragResize on, a drag on a tile's edge sizes it like a window and snaps to cells on release. Resize, at the corner, sizes both ways; a grip on an edge sizes that axis and keeps the other. The edges follow the pointer and an outline shows the cells the release will take. A tile that names its sizes snaps by the axis the drag moves. The arrow keys on Resize add or take a cell. A drag on a tile with no box on screen sizes nothing. Escape and a cancelled drag put the tile back, and the release reports metro:resize. The press on Resize still steps through the sizes. Pin holds a tile's place in its pivot: it is never the tile that moves, and a tile aimed at its place lands in the next free one (orderAroundHeld in core/board/heldOrder.js, which the task board shares). A pinned tile still resizes and removes. Remove shrinks the tile away and takes it out of tiles; focus moves to the tile beside it, else to Done. A press that travels picks a tile up and moves it among its pivot's tiles, and the stage scrolls at its ends; a cancelled drag puts it back. Space or Enter grabs the focused tile; the arrows move it a place, and past the first or last place into the pivot beside; Home and End reach the ends and PageUp and PageDown cross pivots; Space or Enter drops it and Escape puts it back. A live region says each step. Every change is written into tiles in place, then reported: metro:move, metro:resize, metro:pin or metro:remove, then metro:layout. The layout reports each tile's own size and span, never the box an open panel takes.`,
		},
		{
			title: `Sizes`,
			body: `Cells are square: small 1×1, medium 2×2, wide 4×2 and large 4×4. An item's span { columns, rows } takes any other box, kept inside the hub's rows and eight columns, and the face draws as the largest of the four sizes that fits it, so a box three by two has a medium face. In a page they grow with the hub between 4.25rem and 6.5rem (cellSize sm and lg move both ends), and on a hub too narrow for its widest tile at the floor they give way, so every tile, a wide or a large one or one that fill grew wider, fits the view whole.`,
		},
		{
			title: `Page gutter`,
			body: `The stage keeps room on every side for the ring's reach and a lit tile's lift, so in a page the heading, the pivots and the tiles start that far inside the hub's edge, and other content above or below the hub starts further out. A page with a gutter beside the hub lends it through --metro-bleed: the room lies outside the hub's box by that much, never more than the room, so the hub's line moves out to its edge when the gutter holds the whole room. The cells still size from the hub's own width, so a set that ran just past the stage gains the room the bleed frees. Lend no more than the gutter has: the room reaches into it, and a page that clips at its edge would cut the ring there. A dashboard, a game and a hub on the whole screen fill their box and ignore it. A page that floats chrome over the hub, a dock beside it, gives the hub its full width and sets --metro-inset-start and --metro-inset-end to what the chrome covers: the tiles scroll under the chrome and come to rest clear of it.`,
		},
		{
			title: `Modes`,
			body: `dashboard and game fill the box they are placed in, a screen or a frame. Make a frame sized only by aspect-ratio and a min-block-size a grid of one cell, so the hub takes the height the frame does: WebKit resolves a child's percentage height against the aspect's height and not the minimum. The stage takes the height the head leaves and is a size container. The head and the tiles centre in it, sharing one centre line: a cell is the cellSize ceiling, or smaller where the shown pivot's columns would run past the stage (down to the floor, so most of a long pivot shows and the rest scrolls), where the rows would run past its height, or where the widest tile would not fit. The hub writes --metro-columns on the grid from its pack, the columns the shown tiles take, and holds it while the reader customizes, so the set keeps its place under a drag; Done glides the tiles to the new centre. A set wider than the stage starts at its edge and scrolls. cellSize stretch is the console look: a cell is one row of the stage, so the rows fill the screen, and the tiles run on from the head's edge; a screen too narrow for the widest tile sizes the cells by its width instead. dashboard paints a ground lit from two corners by the palette's hues. game lays the lit tile's picture behind everything, blurred under a scrim, once the ring has rested on it, over a ground tinted with its hue; the words and the tiles take light ink in every theme. fullscreen shows a button that takes the hub to the whole screen, or to the page's whole window where the browser has no full screen for an element (core/dom/fullscreen.js).`,
		},
		{
			title: `Panning and swiping`,
			body: `grabPan, on by default, lets a mouse reach every tile of a stage wider than the hub. A press that travels pans the stage, and one that does not stays the tile's press, so a drag never opens a tile; a tile's grid carries data-pan-through so its tiles let a pan through. edgePan is off unless a page sets it. It answers a pointer at rest near either end, never one that drags. wheel steps the pivot with a horizontal swipe through WheelTrack's yieldWheel: a swipe that starts where the stage can still scroll that way is the stage's, so a fling that reaches an end stops there, and the next swipe changes the pivot.`,
		},
		{
			title: `Wallpaper`,
			body: `The wallpaper is a layer under the section, wider than it by --metro-wallpaper-drift at the inline end. The hub hears the stage's own scroller (ui-scroll-area's scrollingElement), reads how far it has scrolled once a frame, and the layer translates by that share of the drift, so the picture moves slower than the tiles. The share is written on the wallpaper alone, never on the section every tile inherits from, and the wallpaper keeps a compositor layer of its own with no transition, so a scroll frame restyles no tile. Core Parallax shifts an element by its own place in a scroller, so it cannot move a layer that sits beside the stage. Glass tiles blur the picture through their veil. A masked element stops a backdrop blur from reaching what lies behind it, so over a wallpaper, and in game mode, the stage draws no edge fade, and the wallpaper's rounded frame clips the tiles instead. scrollShadow shades the stage's ends there: the shade is a layer over the stage, so the glass keeps its frost.`,
		},
		{
			title: `Open a tile`,
			body: `A tile whose item names expand opens on its press into a panel. expand.span is the box it takes, or four columns by every row when it names none, cut to the grid. The item's own size and span stay as the page wrote them, and metro:layout never reports the open box. The tile grows around its own middle: the stage moves under it by as much as its middle moved, as far as the stage can scroll, so the tiles before it glide back while the tiles after it glide on, in one motion, and the tile stays in view. The panel shows its component under a title bar with fullscreen and close. The panel's content takes focus. The press emits metro:expand { id, pivot, item, expanded } and no metro:select. A press on another tile closes it and then selects that tile. It also closes from the panel's close disc or Escape (metro-tile:close), from Customize, from a pivot change, and from a tiles write that drops it or moves it to another pivot. Opening another tile closes the one that is open. While it is open the live clock holds, the pointer leaves the keys where they are, and the ring stays off.`,
		},
		{
			title: `Actions`,
			body: `An item's actions are small buttons in its tile's top corner, beside the press. A press on one emits metro:action with the tile's report (id, pivot, item) and the action's id, and never also metro:select. While the hub customizes they give their corner to the tools. A tile's flags reach its actions without touching the items, so a page changes one by handing the hub a new actions array.`,
		},
		{
			title: `Fill`,
			body: `Fill is on unless a page turns it off. The hub packs the shown tiles by column from their own sizes, the way the grid places them (placeByColumn in core/layout/gridPack.js), and writes each tile's span on its host as --metro-span-columns and --metro-span-rows. growIntoHoles grows a tile over the empty cells beside it, toward the end of its row or down its column, along its whole edge: the step that covers the most cells goes first, a column before a row, then the earlier tile. An open tile asks for its panel's box and then grows with the rest, so it keeps its columns and grows down into the empty rows under it. A tile keeps its first cell, so no other tile moves, and a cell that no tile borders along a whole edge stays empty. A tile draws the face its box has room for, so a medium that reaches four columns shows a wide face. While the hub customizes, every tile shows its own size, so Resize steps its own sizes and a carried tile keeps its box. Turning fill or Customize on or off grows or shrinks the tiles from their old boxes, and the rest glide. roundEdges names each tile's convex outer corners (outerCorners in core/layout/gridPack.js) and rounds only those.`,
		},
	],
	related: [
		`ui-metro-tile`,
		`ui-control-center`,
		`ui-launcher`,
		`ui-tabs`,
		`ui-scroll-area`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a47317aae8c10108fcecf1594d937f14378384e2a79998c1788caafaf1174b92`,
			'index.css': `51b46ef89bcd555648c61ded533fc1eacc605c25ee7b5e185f10bd8b149f7586`,
			'index.js': `ef34989efb8ef1a179000def4c77f290524ca56a60e63492c4228ded0a86c2ea`,
			'manifest.js': `83592a692844391c91a805c732387916a75e4bbd2694123305f70908926b63b6`,
		},
	},
};
export default manifest;
