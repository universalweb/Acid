/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `audio-player`,
	tag: `ui-audio-player`,
	className: `UIAudioPlayer`,
	dirName: `audio-player`,
	version: `1.2.6`,
	description: `ui-audio-player — a player for music and recordings: artwork, a title and an artist, a seek bar with the clock, play and pause, 10 second skips, mute, volume and speed. The cover and the banner are ui-gallery parts: a set slides under a drag, and a press opens the art in a lightbox unless the page takes the press. It extends the shared media player transport, so its keys and its events match ui-video-player.`,
	examples: [
		{
			title: `Track`,
			html: `<ui-audio-player
  .state.src=\${this.state.src}
  .state.heading=\${'Low Gravity'}
  .state.artist=\${'The Helmets'}
  .state.artworkSrc=\${this.state.artworkSrc}
  @audio-player:complete=\${this.handleNextTrack}></ui-audio-player>`,
			js: `// audio-player:complete detail.data is src. play, pause, change and error carry src too. error also carries message.
static state = {
  src: '/audio/low-gravity.mp3',
  artworkSrc: '/images/cover.jpg',
  played: '',
};
handleNextTrack(domEvent) {
  this.state.played = domEvent.detail.data.src;
}`,
		},
	],
	attributes: [
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `The audio file. Empty shows the No audio source block in place of the transport.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The track title. It also names the player region; with none the region is Audio player.`,
		},
		{
			name: `artist`,
			type: `string`,
			default: `''`,
			description: `A second line under the title. Empty hides it.`,
		},
		{
			name: `artworkSrc`,
			type: `string`,
			default: `''`,
			description: `The cover image. Empty, with no artworkGallery, shows a music glyph in its place.`,
		},
		{
			name: `artworkGallery`,
			type: `Array<string|{src, alt?}>`,
			default: `[]`,
			description: `Two or more covers are a set: they slide under a drag, a dot per cover steps them, and the band takes the colour of the cover in view. One is the cover. disc art shows a set's first.`,
			fields: [
				{
					name: `src`,
					type: `string`,
					description: `The picture address. A string row is this address. An object with no src is dropped.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `The picture name. Empty is decorative.`,
				},
			],
		},
		{
			name: `artwork`,
			type: `string`,
			default: `'cover'`,
			description: `cover, disc, banner or hidden. Empty and any other word are cover.`,
			values: [
				`cover`,
				`disc`,
				`banner`,
				`hidden`,
			],
		},
		{
			name: `bannerSrc`,
			type: `string`,
			default: `''`,
			description: `The band behind the cover. With no banner the band takes the cover's own colour; banner art with no banner lays the covers across the band.`,
		},
		{
			name: `banners`,
			type: `Array<string|{src, alt?}>`,
			default: `[]`,
			description: `Two or more banners are a set that slides under a drag behind the cover, with its own dots.`,
			fields: [
				{
					name: `src`,
					type: `string`,
					description: `The picture address. A string row is this address. An object with no src is dropped.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `The picture name. Empty is decorative.`,
				},
			],
		},
		{
			name: `lightbox`,
			type: `boolean`,
			default: `true`,
			description: `A press on the cover or the banner opens that picture, or its set, in a fullscreen lightbox. false leaves the press to the page, which hears audio-player:artwork.`,
		},
		{
			name: `layout`,
			type: `string`,
			default: `'card'`,
			description: `card stacks the band over the controls. compact sets the band beside them. Any other word is card.`,
			values: [`card`, `compact`],
		},
		{
			name: `likeLabel`,
			type: `string`,
			default: `''`,
			description: `Names the like toggle, a ui-heart-button. An empty label leaves that button out, and with none of the action labels the row is not rendered.`,
		},
		{
			name: `favoriteLabel`,
			type: `string`,
			default: `''`,
			description: `Names the favorite toggle. Empty leaves that button out.`,
		},
		{
			name: `bookmarkLabel`,
			type: `string`,
			default: `''`,
			description: `Names the bookmark toggle. Empty leaves that button out.`,
		},
		{
			name: `shareLabel`,
			type: `string`,
			default: `''`,
			description: `Names the share button. Empty leaves that button out.`,
		},
		{
			name: `liked`,
			type: `boolean`,
			default: `false`,
			description: `The like toggle is pressed. The owner writes it back from the event, so a refused change never shows.`,
		},
		{
			name: `favorite`,
			type: `boolean`,
			default: `false`,
			description: `The favorite toggle is pressed. The owner writes it back from the event.`,
		},
		{
			name: `bookmarked`,
			type: `boolean`,
			default: `false`,
			description: `The bookmark toggle is pressed. The owner writes it back from the event.`,
		},
		{
			name: `rateItems`,
			type: `array`,
			default: `PLAYBACK_RATE_ITEMS`,
			description: `The speed menu's rows, from the shared media transport.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The words in the speed menu.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The rate as text, such as 1 or 1.25.`,
				},
			],
		},
		{
			name: `loop`,
			type: `boolean`,
			default: `false`,
			description: `Plays the track again when it ends.`,
		},
		{
			name: `muted`,
			type: `boolean`,
			default: `false`,
			description: `Silences the track. The mute button and M write it.`,
		},
		{
			name: `volume`,
			type: `number`,
			default: `1`,
			description: `0 to 1. The volume slider and the Up and Down keys write it.`,
		},
		{
			name: `playbackRate`,
			type: `number`,
			default: `1`,
			description: `The playback speed. The menu offers 0.5, 0.75, 1, 1.25, 1.5 and 2. Any other number works.`,
		},
		{
			name: `playing`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `Recomputed from the audio element: its play and pause events write it.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `Recomputed from the audio element: true while the track loads or waits for data.`,
		},
		{
			name: `failed`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `Recomputed from the audio element: true when the src could not be loaded. failMessage holds the reason shown beside Retry.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `audio-player:play`,
		},
		{
			name: `audio-player:pause`,
		},
		{
			name: `audio-player:change`,
		},
		{
			name: `audio-player:complete`,
		},
		{
			name: `audio-player:error`,
		},
		{
			name: `audio-player:artwork`,
			data: {
				src: `string`,
				part: `string`,
				index: `number`,
				image: `string`,
			},
		},
		{
			name: `audio-player:like`,
			data: {
				src: `string`,
				liked: `boolean`,
			},
		},
		{
			name: `audio-player:favorite`,
			data: {
				src: `string`,
				favorite: `boolean`,
			},
		},
		{
			name: `audio-player:bookmark`,
			data: {
				src: `string`,
				bookmarked: `boolean`,
			},
		},
		{
			name: `audio-player:share`,
			data: {
				src: `string`,
			},
		},
	],
	sections: [
		{
			title: `Artwork`,
			body: `cover sets square art beside the transport. Its 1px border is the art edge's dark line, so the picture stops inside it and none of it shows past a curved corner. disc is the same art as a disc that turns while the track plays and stops under reduced motion. banner sets the art across the top. hidden leaves the art out, for a page that already shows the cover: beside a ui-hero-section the hero's cover is the one cover. In a narrow container cover and disc move the art above the transport.

Each part of the art is a ui-gallery that fills its box and is cut to it, with no thumbs, toolbar or arrows. A set slides under a drag, the picture beside coming in with the one in view, and steps by its dots. A press opens a lightbox on that picture and its set. With lightbox false the press is the page's: audio-player:artwork { src, part, index, image } names the part (cover or banner), the picture's place and its address, beside the track's src. The gallery's own events stop inside the player.`,
		},
		{
			title: `Volume`,
			body: `The volume slider keeps half a thumb, and its hover ring, of room at each end, so the thumb at full volume clears the speed menu beside it.`,
		},
		{
			title: `Actions`,
			body: `likeLabel, favoriteLabel, bookmarkLabel and shareLabel each add a button to the action row. Like, favorite and bookmark are toggles: a press asks for the other state through audio-player:like { liked }, audio-player:favorite { favorite } or audio-player:bookmark { bookmarked }, each with the track's src, and the owner writes the key back. Share sends audio-player:share { src }.`,
		},
		{
			title: `Playing`,
			body: `The play button is the control. playing follows the audio element, so writing it does not start the track, and there is no play method to call from outside. To change the track, write src and heading: a row that picks a track writes them and the listener presses play. Every event carries { src }. error adds { message }.`,
		},
		{
			title: `Phases`,
			body: `With no src the body is a No audio source note. A src that fails shows the reason and a Retry button. While a track loads the play button shows its spinner. Each phase is written to the shell as data-phase: empty, error, loading or ready.`,
		},
		{
			title: `Keyboard`,
			body: `With focus in the player, Space or K plays and pauses. Left and Right seek 5 seconds, or 10 with Shift. Up and Down change the volume. Home and End jump to the start and the end. M mutes. A polite live region speaks the state changes.`,
		},
	],
	related: [
		`ui-video-player`,
		`ui-hero-section`,
		`ui-media-row`,
		`ui-track-section`,
		`ui-gallery`,
		`ui-media-lightbox`,
		`ui-heart-button`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `844dde21ac23a46d832b2166d92292af7aed75004f52aaed3c59d45a4e53ebf9`,
			'index.css': `cc0adc8afc23f36a8e90d08640c94c6eeb86ca87a199770c1c2634f53fb79f08`,
			'index.js': `5ab23a8e8aff0d442a7eed0c84bd302775492cd977afe8d64b4db3ad4c271d55`,
			'manifest.js': `d264beb1686955aa1c918086c9359d14aebd79a809a9cce165efc9d2e402688a`,
		},
	},
};
export default manifest;
