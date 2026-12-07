/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hover-video-player`,
	tag: `ui-hover-video-player`,
	className: `UIHoverVideoPlayer`,
	dirName: `hover-video-player`,
	version: `1.0.2`,
	description: `A still that plays a clip while the pointer is over it. The clip stays unloaded until the player is on screen.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-hover-video-player
  .state.src=\${'/clip.mp4'}
  .state.poster=\${'/images/poster.png'}></ui-hover-video-player>`,
			js: ``,
		},
		{
			title: `A larger hover`,
			html: `<ui-hover-video-player
  .state.src=\${'/clip.mp4'}
  .state.hoverScale=\${1.2}></ui-hover-video-player>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `hoverPlay`,
			type: `boolean`,
			default: `true`,
			description: `On. A pointer or keyboard focus plays a muted preview. hoverDelay is 0, so it starts at once. A press commits the clip with sound and the full controls.`,
		},
		{
			name: `hoverDelay`,
			type: `number`,
			default: `0`,
			description: `How long a pointer or focus rests before the muted preview starts, in milliseconds. 0 plays at once.`,
		},
		{
			name: `loop`,
			type: `boolean`,
			default: `true`,
			description: `The clip repeats.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--hover-video-player-hover-scale`,
			default: `1.14`,
			description: `Scale while hovered. hoverScale writes it when it is not 0.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `Muted by default so the browser permits hover-autoplay; loops by default. Reduced-motion drops the fades and the expand. The hover pop size is configurable: set \`hoverScale\` (e.g. 1.2 for a bigger lift). 0 keeps the CSS default (--hover-video-player-hover-scale fallback), so a theme can also retune it globally via that custom property.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `800f33de0fcfae760a6b8e465332c04a2c6bd50d7fd53e66a051907ad26afe1d`,
			'index.css': `08cd388db62c71ee0133ee3c5045dfd22c6576379ecc76483359a60a7be7ab83`,
			'index.js': `1f5e63d67bf5e111fe5c25cbc0f5e75069bfe4fc4629ed849c73210a99021b18`,
			'manifest.js': `f4187a7a39ff1fd29f5147cd78d7519185690c584ba2ff1749cb1273af6a1fe7`,
		},
	},
};
export default manifest;
