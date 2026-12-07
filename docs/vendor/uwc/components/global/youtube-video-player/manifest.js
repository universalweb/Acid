/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `youtube-video-player`,
	tag: `ui-youtube-video-player`,
	className: `UIYoutubeVideoPlayer`,
	dirName: `youtube-video-player`,
	version: `2.0.7`,
	description: `ui-youtube-video-player — A YouTube video that shows a light preview and loads the full player only when pressed. It is a lite YouTube facade (zero-dep, no build). Shows the thumbnail + a play button and loads ZERO YouTube code until the user clicks; only then does the iframe mount (fast first paint, no tracker until intent). Accepts a bare video id or any youtube.com / youtu.be URL. An age or graphic confirmation is ui-content-gate wrapped around the player.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-youtube-video-player .state.videoId=\${'aqz-KE-bpKQ'} .state.videoTitle=\${'Big Buck Bunny'}></ui-youtube-video-player>
  <ui-content-gate .state.ageConfirm=\${true}>
    <ui-youtube-video-player .state.videoId=\${'aqz-KE-bpKQ'}></ui-youtube-video-player>
  </ui-content-gate>`,
			js: `  import { UIYoutubeVideoPlayer } from './index.js';
  const host = new UIYoutubeVideoPlayer();
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The play control is Play video: title, or Play video. The frame is the title, or YouTube video. aria.label overrides the face that is showing.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The accessible name of the face that is showing. It overrides the title-based name.`,
				},
			],
		},
		{
			name: `videoId`,
			type: `string`,
			default: `''`,
			description: `A bare video id, or a youtube.com or youtu.be address.`,
			sample: `aqz-KE-bpKQ`,
		},
		{
			name: `videoTitle`,
			type: `string`,
			default: `''`,
			description: `The title on the preview. Empty hides the line. The accessible name uses it.`,
			sample: `Big Buck Bunny`,
		},
		{
			name: `thumbnail`,
			type: `string`,
			default: `''`,
			description: `A preview image. Empty uses the poster for videoId.`,
		},
		{
			name: `playing`,
			type: `boolean`,
			default: `false`,
			description: `On, the embed is showing. A press on the preview sets it, and a parent may set it to open the embed.`,
		},
		{
			name: `lazy`,
			type: `boolean`,
			default: `true`,
			description: `The preview waits until the player is on screen.`,
		},
		{
			name: `loaded`,
			type: `boolean`,
			default: `false`,
			description: `The preview has been on screen. The lazy latch sets it, and a parent may set it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Confirmations`,
			body: `The player draws no age or graphic warning of its own. Wrap it in ui-content-gate (ageConfirm, minAge, graphicConfirm), which covers any player or embed the same way: the facade stays blurred and inert until the viewer confirms.`,
		},
	],
	related: [`ui-content-gate`, `ui-video-player`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2fa500ce0cc8cc9cd91e736c0b8fa3ec4d56aa850980d1e567df6a8074667802`,
			'index.css': `8ba20a5430159c73733a85eb444e6766909df43a3a51504b2982b00713913b8d`,
			'index.js': `b67203b4ca2f84ca5968fe8bca7e97f70bebccce337231248b09b2253f8daa7f`,
			'manifest.js': `b2fd5275fb478587cfef622b3e7e58298d159085c1d2a6d6f97c8ec11d64a073`,
		},
	},
};
export default manifest;
