/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `video-player`,
	tag: `ui-video-player`,
	className: `UIVideoPlayer`,
	dirName: `video-player`,
	version: `1.2.7`,
	description: `A video with play, seek, skip, mute, volume, speed, and fullscreen over the picture.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-video-player
  .state.src=\${'/clip.mp4'}
  .state.poster=\${'/images/poster.png'}
  .state.heading=\${'Low gravity'}
  @video-player:complete=\${this.handleEnded}></ui-video-player>`,
			js: `// video-player:complete detail.data is src.
static state = {
  ended: '',
};
handleEnded(domEvent) {
  this.state.ended = domEvent.detail.data.src;
}`,
		},
		{
			title: `With captions`,
			html: `<ui-video-player
  .state.src=\${'/clip.mp4'}
  .state.poster=\${'/images/poster.png'}
  .state.heading=\${'Low gravity'}
  .state.captionsSrc=\${'/captions.vtt'}
  .state.captionsLang=\${'en'}
  .state.muted=\${true}></ui-video-player>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `The video file. Empty shows the No video source block. It is applied once loaded is true.`,
			sample: `/components/global/video-player/sample.mp4`,
		},
		{
			name: `poster`,
			type: `string`,
			default: `''`,
			description: `The image shown before the clip plays.`,
			sample: `/images/mino-viat-gundum.jpg`,
		},
		{
			name: `hoverPlay`,
			type: `boolean`,
			default: `false`,
			description: `At rest the player is a poster card with the clip's length. A pointer resting on it, or keyboard focus, waits hoverDelay, then a muted preview plays. Leaving pauses it. A press commits: the clip continues with sound and the full controls.`,
		},
		{
			name: `hoverDelay`,
			type: `number`,
			default: `350`,
			description: `How long a pointer or focus rests before the muted preview starts, in milliseconds.`,
		},
		{
			name: `hoverScale`,
			type: `number`,
			default: `0`,
			description: `How far the card lifts while it previews, as a scale. 0 keeps the sheet's lift: 1.02, and 1.14 on ui-hover-video-player. A value above 0 sets --video-player-hover-scale.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `A title over the transport. It also names the player region. Empty, the region is Video player.`,
		},
		{
			name: `ratio`,
			type: `string`,
			default: `'16/9'`,
			description: `The frame ratio, passed to the aspect box. Empty uses 16/9.`,
		},
		{
			name: `captionsSrc`,
			type: `string`,
			default: `''`,
			description: `A captions track. Empty shows none.`,
		},
		{
			name: `captionsLang`,
			type: `string`,
			default: `'en'`,
			description: `The language of the captions track.`,
		},
		{
			name: `lazy`,
			type: `boolean`,
			default: `true`,
			description: `True withholds src until the player is on screen.`,
		},
		{
			name: `loaded`,
			type: `boolean`,
			default: `false`,
			description: `True applies src. The player sets it when the host is on screen.`,
			derived: true,
		},
		{
			name: `loop`,
			type: `boolean`,
			default: `false`,
			description: `Plays the clip again when it ends.`,
		},
		{
			name: `muted`,
			type: `boolean`,
			default: `false`,
			description: `Silences the clip. The mute button and M write it.`,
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
			description: `The speed menu offers 0.5, 0.75, 1, 1.25, 1.5 and 2. Any positive number works.`,
		},
		{
			name: `playing`,
			type: `boolean`,
			default: `false`,
			description: `The video element's play and pause write it. Writing it does not start the clip.`,
			derived: true,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `True while the clip loads or waits for data. The player writes it from the media element.`,
			derived: true,
		},
		{
			name: `failed`,
			type: `boolean`,
			default: `false`,
			description: `True when src could not be loaded. The player writes it from the media element.`,
			derived: true,
		},
		{
			name: `failMessage`,
			type: `string`,
			default: `''`,
			description: `The reason shown beside Retry. The player writes it from the media element.`,
			derived: true,
		},
		{
			name: `fullscreen`,
			type: `boolean`,
			default: `false`,
			description: `Whether the player shell is fullscreen: on the platform's full screen, or on the page's own where the browser gives an element none. The fullscreen change writes it. Writing it does not enter fullscreen.`,
			derived: true,
		},
		{
			name: `rateItems`,
			type: `array`,
			default: `[{ label: '0.5×', value: '0.5' }, { label: '0.75×', value: '0.75' }, { label: '1×', value: '1' }, { label: '1.25×', value: '1.25' }, { label: '1.5×', value: '1.5' }, { label: '2×', value: '2' }]`,
			description: `The speed menu's rows, { label, value }. A pick writes playbackRate.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The row words, such as 1×.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The rate the pick writes to playbackRate, as text, such as 1.5.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--video-player-scrim`,
			default: `rgb(0 0 0 / 0.72)`,
			description: `The dark end of the gradient the transport sits on.`,
		},
		{
			name: `--video-player-ink`,
			default: `oklch(0.98 0 0)`,
			description: `The transport's text and icon colour on the scrim.`,
		},
		{
			name: `--video-player-played`,
			default: `0%`,
			description: `Written from the playhead. A page does not bind it.`,
		},
		{
			name: `--video-player-buffered`,
			default: `0%`,
			description: `Written from the buffered range. A page does not bind it.`,
		},
	],
	events: [
		{
			name: `video-player:play`,
			data: {
				src: `string`,
			},
		},
		{
			name: `video-player:pause`,
			data: {
				src: `string`,
			},
		},
		{
			name: `video-player:change`,
			data: {
				src: `string`,
				currentTime: `number`,
			},
		},
		{
			name: `video-player:complete`,
			data: {
				src: `string`,
			},
		},
		{
			name: `video-player:error`,
			data: {
				src: `string`,
				message: `string`,
			},
		},
	],
	sections: [
		{
			title: `Transport`,
			body: `Seek is a native range painted with the buffered and played rails; it thickens and shows its thumb under a pointer or keyboard focus. Back and forward 10 seconds are ghost ui-icon-buttons around the play button, a solid primary ui-icon-button that spins while the first frames load. Mute is a pressed ui-icon-button, volume a 0 to 100 ui-slider with its value bubble, and speed a single-choice ui-menu. Each control's own event stops at the player, which reports video-player:play, pause, change, complete and error from the media element.`,
		},
		{
			title: `Keyboard`,
			body: `On the player region: Space or K plays and pauses, Left and Right seek 5 seconds (10 with Shift), Up and Down set the volume, Home and End jump, M mutes. A key is read where it started, so Space on a focused button presses that button, the volume thumb keeps its arrows, and an open speed menu keeps its letters.`,
		},
		{
			title: `Fullscreen`,
			body: `The fullscreen control is ui-maximize-button with kind fullscreen: the maximize glyph turns into minimize and the name changes from Fullscreen to Exit fullscreen. A press asks the shell to enter or leave fullscreen, and the control's own event stops at the player. Where the browser gives an element no full screen (Safari on iPhone), the shell covers the page's window over a black backdrop instead, and the control or Escape gives it back (core/dom/fullscreen.js). The change writes state.fullscreen back, so a refused request leaves the glyph as it was. The shell sits in the player's shadow tree, where document.fullscreenElement is retargeted to the outermost host, so the player reads its shadow root's fullscreenElement.`,
		},
		{
			title: `Notes`,
			body: `REJECTED: adopting ui-media-stage (img-only figure, in-stage chevrons, no transport); adopting ui-hover-video-player (hover autoplay, no controls); adopting ui-youtube-video-player (embed wrapper); adopting ui-media-toolbar (image chrome); duplicating audio-player transport; extending UIAudioPlayer (artwork/artist chrome is audio policy).`,
		},
	],
	related: [
		`ui-maximize-button`,
		`ui-audio-player`,
		`ui-icon-button`,
		`ui-slider`,
		`ui-menu`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `659b3f4293a9087dc8d60713373aed0c5002a6b9bd03479d457530569aa6981d`,
			'index.css': `689b49f87afddf5b6d6b52c9aea7623ab21fdd1f417406c26b5dafc8b1c9f650`,
			'index.js': `7df6cc2d2db6127c3a3991a677274e127b7e1315673bfa540823ab20bde3ed17`,
			'manifest.js': `5922464a1428be37b2c75c5fb02a187a3d1118d0d78941391e4c0670e9deb48a`,
		},
	},
};
export default manifest;
