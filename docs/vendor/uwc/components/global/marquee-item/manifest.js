/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `marquee-item`,
	tag: `ui-marquee-item`,
	className: `UIMarqueeItem`,
	dirName: `marquee-item`,
	version: `1.0.3`,
	description: `One item of a marquee strip: a logo, a glyph, a label, words, a figure and its change, or a link. Each part is in the DOM only when its field is set, and a number shows as written. A change is drawn by ui-metric-delta in its text form, and a time by ui-time-ago in its short form. A clone is aria-hidden and its link's tabindex is -1, and it is inert only when it holds component content. The marquee writes item, id, clone and component.`,
	category: `base>media>carousels`,
	tags: [
		`marquee`,
		`ticker`,
		`item`,
	],
	examples: [
		{
			title: `Fields`,
			html: `<ui-marquee-item .state.item=\${{ label: 'NVDA', value: '138.92', delta: 3.81 }}></ui-marquee-item>
<ui-marquee-item .state.item=\${{ label: 'Latency', value: '84 ms', delta: -12, invert: true }}></ui-marquee-item>
<ui-marquee-item .state.item=\${{ badge: 'Live', tone: 'danger', text: 'Release 4.2 ships today', time: Date.now(), href: '/news' }}></ui-marquee-item>`,
			js: `// The marquee writes item, id, clone and component on each of its rows.
// A row shows only the parts whose fields are set:
// src + alt (a picture), icon, label, badge + tone, text,
// value, delta + suffix + invert, time, and href (a link).`,
		},
	],
	attributes: [
		{
			name: `item`,
			type: `object`,
			default: `{}`,
			description: `The row. src and alt are a picture, icon a glyph, label a name, badge and tone a flag, text the words, value a figure (a number shows as written), delta, suffix and invert its change, time a moment, and href a link. Each part shows only when its field is set.`,
			sample: {
				id: `ada`,
				label: `Ada`,
				text: `Ships the glyph`,
			},
			fields: [
				{
					name: `src`,
					type: `string`,
					optional: true,
					description: `A picture address.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `The picture text.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `A name.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A flag.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The flag tone. Unset is neutral.`,
					values: [
						`neutral`,
						`success`,
						`warning`,
						`danger`,
						`info`,
						`accent`,
					],
				},
				{
					name: `text`,
					type: `string`,
					optional: true,
					description: `The words.`,
				},
				{
					name: `value`,
					type: `string|number`,
					optional: true,
					description: `A figure. A number is shown as written.`,
				},
				{
					name: `delta`,
					type: `number`,
					optional: true,
					description: `A signed change. Empty, or not a number, draws none.`,
				},
				{
					name: `suffix`,
					type: `string`,
					optional: true,
					description: `Words after the change.`,
				},
				{
					name: `invert`,
					type: `boolean`,
					optional: true,
					description: `The change reads the other way.`,
				},
				{
					name: `time`,
					type: `string|number`,
					optional: true,
					description: `A moment.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `A link.`,
				},
			],
		},
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The item's id. The marquee keys every copy of the row by it.`,
		},
		{
			name: `clone`,
			type: `boolean`,
			default: `false`,
			description: `A copy that only fills the loop. It is aria-hidden, its link's tabindex is -1, and it is inert only when it holds component content.`,
		},
		{
			name: `component`,
			type: `Function`,
			default: `null`,
			description: `An app's element class, drawn in place of the face with the item as its state. The marquee writes it from itemComponent.`,
		},
		{
			name: `contentRows`,
			type: `array`,
			default: `[]`,
			description: `The app content drawn in place of the face. The item writes it from component and the row.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	related: [`ui-marquee`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `35fa37318d8fcb01bdcae280df6bf2b6624a9f85653c4593002937afbf708cc4`,
			'index.css': `b88c48af730e3bcc8478fa91c0f5ba366dac68954c2a455ec9cc40da615e4bc7`,
			'index.js': `aa0e205661b6fded6daf3206091a4dadcb969f28cbfb186a6b6869d25fa2900e`,
			'manifest.js': `908d3ff144d81df38cd4090f9061a8572181b98efbd828eff40291b200f15162`,
		},
	},
};
export default manifest;
