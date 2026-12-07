/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `episode-section`,
	tag: `ui-episode-section`,
	className: `UIEpisodeSection`,
	dirName: `episode-section`,
	version: `1.0.4`,
	description: `ui-episode-section — the episodes of a series, a season at a time: season tabs over rows that lead with a still and carry the watch progress.`,
	category: `library>sections`,
	tags: [
		`episodes`,
		`seasons`,
		`series`,
		`tv`,
		`library`,
		`media`,
		`plex`,
	],
	examples: [
		{
			title: `Seasons`,
			html: `<ui-episode-section
  .state.seasons=\${this.state.seasons}
  .state.season=\${this.state.season}
  .state.episodes=\${this.state.episodes}
  .state.current=\${'cape'}
  @episode-section:season=\${this.handleSeason}></ui-episode-section>`,
			js: `// episode-section:season detail.data is id, the season pressed, and previousId.
static state = {
  season: 's2',
  seasons: [
    {
      id: 's1',
      label: 'Season 1',
    },
    {
      id: 's2',
      label: 'Season 2',
    },
  ],
  episodes: [
    {
      id: 'ferryman',
      season: 's1',
      heading: 'A Coin for the Ferryman',
      src: '/images/ferryman.jpg',
      duration: '44m',
      progress: 100,
      href: '/coin-runners/s1/e1',
    },
    {
      id: 'cape',
      season: 's2',
      number: 4,
      heading: 'The Borrowed Cape',
      src: '/images/borrowed-cape.jpg',
      duration: '42m',
      progress: 60,
      badge: '4K',
      href: '/coin-runners/s2/e4',
    },
  ],
};
handleSeason(domEvent) {
  this.state.season = domEvent.detail.data.id;
}`,
		},
		{
			title: `Played in place`,
			html: `<ui-episode-section
  .state.heading=\${'Extras'}
  .state.episodes=\${this.state.extras}
  .state.current=\${this.state.playing}
  @episode-section:select=\${this.handlePlay}></ui-episode-section>`,
			js: `// episode-section:select detail.data is id, index and item, the episode as it was given.
static state = {
  playing: '',
  extras: [
    {
      id: 'making',
      heading: 'Making the Cape',
      subheading: 'Behind the scenes',
      src: '/images/making-of.jpg',
      duration: '12m',
    },
  ],
};
handlePlay(domEvent) {
  this.state.playing = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `'Episodes'`,
			description: `The section's title. With no heading and no caption the head takes no room.`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `A muted line beside the heading: a count, the next air date.`,
		},
		{
			name: `seasons`,
			type: `Array<object>`,
			default: `[]`,
			description: `{ id, label }. ids are strings. Two or more show as tabs over the rows. With none, every episode shows in one list.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The season. An episode season matches it.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The tab words.`,
				},
			],
		},
		{
			name: `season`,
			type: `string`,
			default: `''`,
			description: `The id of the season shown. Empty, or an id no season has, shows the first. A tab press writes it and fires episode-section:season.`,
		},
		{
			name: `episodes`,
			type: `Array<object>`,
			default: `[]`,
			description: `{ id, season, number?, heading, subheading?, src?, duration?, progress?, badge?, href? }. season is the id of the season it belongs to. src is the still. number is the episode's number in its season; without one it is the row's place. A blank subheading reads Episode and the number.`,
			sample: [
				{
					id: `ferryman`,
					heading: `A Coin for the Ferryman`,
					src: `/images/mino-viat-gundum.jpg`,
					duration: `44m`,
					progress: 100,
				},
				{
					id: `first-orbit`,
					heading: `First Orbit`,
					src: `/images/robot-frien.jpg`,
					duration: `39m`,
					progress: 100,
				},
				{
					id: `dagger`,
					heading: `Cape and Dagger`,
					src: `/images/min-gundum.jpg`,
					duration: `47m`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The episode.`,
				},
				{
					name: `season`,
					type: `string`,
					description: `The season id it belongs to. With no seasons, every episode shows.`,
				},
				{
					name: `number`,
					type: `string`,
					optional: true,
					description: `Its number in the season. Empty uses its place in the shown list.`,
				},
				{
					name: `heading`,
					type: `string`,
					description: `The episode name.`,
				},
				{
					name: `subheading`,
					type: `string`,
					optional: true,
					description: `A line under the name. Empty says Episode and the number.`,
				},
				{
					name: `src`,
					type: `string`,
					optional: true,
					description: `The still.`,
				},
				{
					name: `duration`,
					type: `string`,
					optional: true,
					description: `The length, as text.`,
				},
				{
					name: `progress`,
					type: `number`,
					optional: true,
					description: `How far the watch has gone, from 0 to 100.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A short mark, such as 4K.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The row is a link.`,
				},
			],
		},
		{
			name: `current`,
			type: `string`,
			default: `''`,
			description: `The id of the episode in progress or up next. Its row is marked.`,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'No episodes yet.'`,
			description: `Shown in place of the rows while the season has no episodes.`,
		},
		{
			name: `rows`,
			type: `Array<object>`,
			default: `[]`,
			description: `The shown season's episodes as plain rows, written by the section. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The episode id. The section writes it.`,
				},
				{
					name: `key`,
					type: `string`,
					description: `The same id, used as the row key.`,
				},
				{
					name: `position`,
					type: `number`,
					description: `The index in episodes.`,
				},
				{
					name: `number`,
					type: `string`,
					description: `The number shown on the row.`,
				},
				{
					name: `heading`,
					type: `string`,
					description: `The episode name.`,
				},
				{
					name: `subheading`,
					type: `string`,
					description: `The line under the name.`,
				},
				{
					name: `src`,
					type: `string`,
					description: `The still.`,
				},
				{
					name: `duration`,
					type: `string`,
					description: `The length.`,
				},
				{
					name: `progress`,
					type: `number`,
					description: `How far the watch has gone.`,
				},
				{
					name: `badge`,
					type: `string`,
					description: `The short mark.`,
				},
				{
					name: `href`,
					type: `string`,
					description: `The row link.`,
				},
				{
					name: `current`,
					type: `boolean`,
					description: `True on the episode in progress.`,
				},
			],
		},
	],
	slots: [
		{
			name: `actions`,
			description: `Controls at the end of the head: a Mark watched button, a sort menu.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `episode-section:season`,
			data: {
				id: `string`,
				previousId: `string`,
			},
		},
		{
			name: `episode-section:select`,
			data: {
				id: `string or number`,
				index: `number`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `A season at a time`,
			body: `seasons become ui-tabs over the list, and season picks the one shown; an episode belongs to the season whose id its season names. The section writes season when a tab is pressed and fires episode-section:season, so it works on its own, and a page that keeps the season binds it and writes it back. Under two seasons there are no tabs, and with no seasons at all every episode shows in one list, which suits a miniseries or a set of extras.`,
		},
		{
			title: `Rows`,
			body: `Each episode is a ui-media-row: the 16/9 still leads with the watch progress along its foot, the badge and the duration trail, and the row marked current takes the selected fill. An episode with no still leads with its number. A row with an href is a link. A row without one fires episode-section:select with the source item, for a page that plays in place. The section folds the season, the current mark and the fallback subheading into plain rows, so a change to any of them repaints the list.`,
		},
		{
			title: `Head`,
			body: `The head is ui-section-header. The actions slot puts the page's own controls at its end.`,
		},
	],
	related: [
		`ui-media-row`,
		`ui-tabs`,
		`ui-section-header`,
		`ui-hero-show`,
		`ui-hero-episode`,
		`ui-media-shelf`,
		`ui-track-section`,
		`ui-review-section`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `169d7a7f770c904d6e33172f2f186be9959705e728a9c8c1283a31838bad4727`,
			'index.css': `14064bcb0cc38ededf971c3cbe1be01a866e70c2f552ffd4e1ce97ff71ef4851`,
			'index.js': `948a852624f42668e9e799dceb93cf87fc700d566aea4ba0e61d9aa8c9129a8a`,
			'manifest.js': `0b5d42f0a32c828723af5c82aa193eabdc4368bb6d800e14e9d0b14d755ca7d1`,
		},
	},
};
export default manifest;
