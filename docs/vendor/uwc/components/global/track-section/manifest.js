/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `track-section`,
	tag: `ui-track-section`,
	className: `UITrackSection`,
	dirName: `track-section`,
	version: `1.0.3`,
	description: `ui-track-section — the tracks of an album or a playlist with the player that plays them: press a track to play it, and the next one plays when it ends.`,
	category: `library>sections`,
	tags: [
		`tracks`,
		`album`,
		`playlist`,
		`songs`,
		`player`,
		`music`,
		`library`,
		`media`,
	],
	examples: [
		{
			title: `An album`,
			html: `<ui-track-section
  .state.tracks=\${this.state.tracks}
  .state.active=\${this.state.active}
  .state.artist=\${'The Helmets'}
  @track-section:select=\${this.handleTrack}></ui-track-section>`,
			js: `// track-section:select detail.data is id, index and item. play and pause carry the same.
static state = {
  active: 'launch',
  tracks: [
    {
      id: 'launch',
      heading: 'Launch Window',
      duration: '3:12',
      src: '/audio/launch-window.mp3',
    },
    {
      id: 'gravity',
      heading: 'Low Gravity',
      duration: '4:01',
      src: '/audio/low-gravity.mp3',
    },
  ],
};
handleTrack(domEvent) {
  this.state.active = domEvent.detail.data.id;
}`,
		},
		{
			title: `A playlist with its cover`,
			html: `<ui-track-section
  .state.heading=\${'Up next'}
  .state.caption=\${'2 songs'}
  .state.tracks=\${this.state.queue}
  .state.artwork=\${'cover'}
  .state.artworkSrc=\${'/images/low-gravity.jpg'}
  .state.continuous=\${false}></ui-track-section>`,
			js: `static state = {
  queue: [
    {
      id: 'orbits',
      heading: 'Nine Orbits',
      subheading: 'The Helmets, Ada Lovelace',
      duration: '2:48',
      src: '/audio/nine-orbits.mp3',
      badge: 'E',
    },
    {
      id: 'splashdown',
      heading: 'Splashdown',
      subheading: 'The Helmets',
      duration: '5:20',
      src: '/audio/splashdown.mp3',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The section's title. With no heading and no caption the head takes no room, as under an album's hero.`,
			sample: `Symphony No. 9`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `A muted line beside the heading: the track count, the running time.`,
			sample: `3 movements`,
		},
		{
			name: `tracks`,
			type: `Array<object>`,
			default: `[]`,
			description: `{ id, number?, heading, subheading?, duration?, src, badge?, progress? }. src is the audio file. number is the track's number; without one it is the row's place. subheading is the track's artist, shown on the row and under the player's title.`,
			sample: [
				{
					id: `allegro`,
					heading: `Allegro ma non troppo, un poco maestoso`,
					duration: `15:17`,
					src: `/assets/audio/beethoven-symphony-9-molto-vivace-horenstein-1956.mp3`,
				},
				{
					id: `vivace`,
					heading: `Molto vivace`,
					duration: `11:25`,
					src: `/assets/audio/beethoven-symphony-9-molto-vivace-horenstein-1956.mp3`,
				},
				{
					id: `adagio`,
					heading: `Adagio molto e cantabile`,
					duration: `14:58`,
					src: `/assets/audio/beethoven-symphony-9-molto-vivace-horenstein-1956.mp3`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The track id. Empty keeps the row's place.`,
				},
				{
					name: `number`,
					type: `string|number`,
					optional: true,
					description: `The track number. Empty keeps the row's place.`,
				},
				{
					name: `heading`,
					type: `string`,
					description: `The track title, on the row and in the player.`,
				},
				{
					name: `subheading`,
					type: `string`,
					optional: true,
					description: `The artist, on the row and under the player's title.`,
				},
				{
					name: `duration`,
					type: `string`,
					optional: true,
					description: `The length, painted on the row.`,
				},
				{
					name: `src`,
					type: `string`,
					description: `The audio file.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A badge on the row.`,
				},
				{
					name: `progress`,
					type: `number`,
					optional: true,
					description: `How far the row's bar is filled. A value that is not a number counts as 0.`,
				},
			],
		},
		{
			name: `active`,
			type: `string`,
			default: `''`,
			description: `The id of the track in the player. Empty, or an id no track has, is the first. A press writes it.`,
		},
		{
			name: `artist`,
			type: `string`,
			default: `''`,
			description: `The player's second line for a track with no subheading: the album's artist.`,
			sample: `Ludwig van Beethoven`,
		},
		{
			name: `artwork`,
			type: `string`,
			default: `'hidden'`,
			values: [
				`cover`,
				`disc`,
				`banner`,
				`hidden`,
			],
			description: `The player's art: cover, disc, banner or hidden. Any other word is cover. hidden suits a page whose hero already shows the cover.`,
			sample: `cover`,
		},
		{
			name: `artworkSrc`,
			type: `string`,
			default: `''`,
			description: `The picture the player's art shows.`,
			sample: `/images/mino-viat-gundum.jpg`,
		},
		{
			name: `continuous`,
			type: `boolean`,
			default: `true`,
			description: `When a track ends, the next one plays. The last track ends the run. false leaves the player on the track that ended.`,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'No tracks yet.'`,
			description: `Shown in place of the player and the rows while there are no tracks.`,
		},
		{
			name: `surface`,
			type: `string`,
			default: `''`,
			values: [
				``,
				`glass`,
				`solid`,
			],
			description: `The section's own frame, so the track list reads over a picture or a tinted page. glass is the popup frost, solid the panel colour; either pads the head, the player and the rows inside a hairline. Empty, and any other word, draw none. A track's words always take the legible drop.`,
		},
		{
			name: `rows`,
			type: `Array<object>`,
			default: `[]`,
			description: `One plain row per track, written by the section. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `key`,
					type: `string|number`,
					description: `The track id, or the row's place.`,
				},
				{
					name: `id`,
					type: `string`,
					description: `The same key, as text.`,
				},
				{
					name: `position`,
					type: `number`,
					description: `The row's place, from 0.`,
				},
				{
					name: `number`,
					type: `string`,
					description: `The track number, padded. Empty on the track keeps the place.`,
				},
				{
					name: `heading`,
					type: `string`,
					description: `The track title.`,
				},
				{
					name: `subheading`,
					type: `string`,
					optional: true,
					description: `The artist.`,
				},
				{
					name: `duration`,
					type: `string`,
					optional: true,
					description: `The length.`,
				},
				{
					name: `progress`,
					type: `number`,
					description: `How far the bar is filled.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `The badge.`,
				},
				{
					name: `active`,
					type: `boolean`,
					description: `True on the track the player is on.`,
				},
			],
		},
	],
	slots: [
		{
			name: `actions`,
			description: `Controls at the end of the head: Shuffle, Add to library.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `track-section:select`,
			data: {
				id: `string or number`,
				index: `number`,
				item: `object`,
			},
		},
		{
			name: `track-section:play`,
			data: {
				id: `string or number`,
				index: `number`,
				item: `object`,
			},
		},
		{
			name: `track-section:pause`,
			data: {
				id: `string or number`,
				index: `number`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `Press to play`,
			body: `Pressing a track moves it into the player and plays it; pressing the track that is in the player plays or pauses it. When a track ends the next one plays, unless continuous is off. Every change of the track in the player fires track-section:select with the source item, and the player's play and pause come out as track-section:play and track-section:pause with the same detail. The player's change (a seek) and error events pass through as ui-audio-player's own.`,
		},
		{
			title: `Rows and player`,
			body: `Each track is a ui-media-row that leads with its two-digit number, which gives way to the play glyph under the pointer; the track in the player shows the playing glyph and the selected fill. The player is one ui-audio-player bound to the active track, with no art by default because an album's hero already shows the cover. The section hands the player its new track at the press, before its bindings patch, so playback always starts on the file that was pressed.`,
		},
		{
			title: `From a page`,
			body: `playTrack(index) does what a press does, so a hero's Play can start the album: find the section and call it with the track's index in tracks.`,
		},
	],
	related: [
		`ui-audio-player`,
		`ui-media-row`,
		`ui-section-header`,
		`ui-hero-album`,
		`ui-media-shelf`,
		`ui-episode-section`,
		`ui-review-section`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5d471c63f4cdea2e1659dde582b96c49db87c904b698582c0746a8f2e3981730`,
			'index.css': `646c8e11e89d0c11df6e81f21899aa3686769f28d6a5e8e960a73f5c7fbf2892`,
			'index.js': `c276a389c6655f005681e78a367f15cfa361599525dea4573f2e1630b37c7176`,
			'manifest.js': `cad31b4d1b29661bd3d15a6dd52485e6fc46ccc77cd5f3ca02e0459f763e0b1a`,
		},
	},
};
export default manifest;
