/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `alert`,
	tag: `ui-alert`,
	className: `UIAlert`,
	dirName: `alert`,
	version: `2.3.6`,
	description: `A callout: the tone's glyph, a heading, the message and any actions, with close as the last control. The tone sets the tint, the hairline, the glyph and a tone edge along the start or the top, the bar ui-ai-worker draws along its card. The glyph stands bare on the first line, so the alert is only as tall as its words. The alert folds into and out of the page, and a closed alert in a flex column gives its gap back, so the rows below close up with it.`,
	category: `base>feedback>alerts`,
	tags: [
		`callout`,
		`notice`,
		`banner`,
		`status`,
		`dismiss`,
		`tone`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-alert .state.heading=\${'Saved'} .state.tone=\${'success'}>
  <p>The draft is stored.</p>
</ui-alert>`,
			js: ``,
		},
		{
			title: `Actions`,
			html: `<ui-alert .state.tone=\${'info'} .state.heading=\${'Update ready'}>
  <p>Version 4.2 adds batched transfers. Restart to finish installing it.</p>
  <ui-button slot="actions" .state.text=\${'Restart now'} .state.size=\${'sm'} .state.variant=\${'solid'} .state.tone=\${'primary'}></ui-button>
  <ui-button slot="actions" .state.text=\${'Later'} .state.size=\${'sm'} .state.variant=\${'ghost'}></ui-button>
</ui-alert>`,
			js: ``,
		},
		{
			title: `Inline actions`,
			html: `<ui-alert .state.tone=\${'warning'} .state.layout=\${'inline'}>
  <p>Three transfers are waiting to sync.</p>
  <ui-button slot="actions" .state.text=\${'Sync now'} .state.size=\${'sm'} .state.variant=\${'outline'}></ui-button>
</ui-alert>`,
			js: ``,
		},
		{
			title: `Variant and edge`,
			html: `<ui-alert .state.tone=\${'success'} .state.variant=\${'outline'} .state.edge=\${'top'} .state.heading=\${'Peers connected'}>
  <p>All eight peers answer.</p>
</ui-alert>`,
			js: ``,
		},
		{
			title: `Dismiss`,
			html: `<ui-alert
  .state.heading=\${'Heads up'}
  .state.dismissible=\${true}
  .state.open=\${this.state.open}
  @alert:dismiss=\${this.handleDismiss}>
  <p>You can close this.</p>
</ui-alert>`,
			js: `// alert:dismiss detail.data is { tone }. The alert folds itself away; the parent records it.
static state = {
  open: true,
};
handleDismiss(domEvent) {
  this.state.open = false;
}`,
		},
		{
			title: `Plain`,
			html: `<ui-alert .state.tone=\${'success'} .state.variant=\${'plain'} .state.heading=\${'Synced'}>
	The ledger matches the network.
</ui-alert>`,
			js: ``,
		},
		{
			title: `Icon alignment`,
			html: `<ui-alert .state.tone=\${'info'} .state.heading=\${'Centred'} .state.dismissible=\${true}>
	The glyph and close sit level with both lines.
</ui-alert>
<ui-alert .state.tone=\${'info'} .state.iconAlign=\${'start'} .state.heading=\${'On the first line'} .state.dismissible=\${true}>
	The glyph and close sit beside the heading.
</ui-alert>
<!-- iconAlign: center · start -->`,
			js: ``,
		},
		{
			title: `Custom colours`,
			html: `<ui-alert style="--alert-color: var(--metro-orchid)" .state.icon=\${'sparkles'} .state.heading=\${'Early access'}>
	Agents can now share one board.
</ui-alert>
<ui-alert style="--alert-color: var(--metro-teal); --alert-background: color-mix(in oklab, var(--metro-teal) 16%, var(--background-panel)); --alert-border-color: var(--metro-teal)"
	.state.icon=\${'flask-conical'} .state.heading=\${'Preview build'}>
	This page runs on the nightly framework.
</ui-alert>`,
			js: ``,
		},
		{
			title: `Right to left`,
			html: `<ui-alert .state.tone=\${'success'} .state.heading=\${'تم تحديث الحساب'}>
	تم حفظ التغييرات بنجاح.
</ui-alert>
<ui-alert .state.tone=\${'warning'} .state.heading=\${'الاشتراك ينتهي قريبًا'} .state.dismissible=\${true}>
	ينتهي اشتراكك خلال ثلاثة أيام.
</ui-alert>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `tone`,
			type: `string`,
			default: `'info'`,
			description: `info, success, warning, danger, neutral or accent. A warning or a danger is role alert and is announced at once. The others are role status. accent uses the accent fill and info's glyph. Any other word, including empty, reads as info.`,
			values: [
				`info`,
				`success`,
				`warning`,
				`danger`,
				`neutral`,
				`accent`,
			],
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The heading. Bind heading. The native title attribute is a tooltip and does not reach this key.`,
		},
		{
			name: `dismissible`,
			type: `boolean`,
			default: `false`,
			description: `Adds close as the last control: a bare cross on the glyph's centre line, whose disc shows under the pointer. A press sets open false, which folds the alert away, and emits alert:dismiss.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name for the glyph. Empty takes the tone's glyph (toneIcon). none draws no glyph.`,
		},
		{
			name: `iconAlign`,
			type: `string`,
			default: `'center'`,
			description: `center sets the glyph and close level with a heading and the first line of the message, so a heading over one line sits centred between them. start keeps them on the first line. A message with no heading always takes its first line. Any other word is center.`,
			values: [`center`, `start`],
		},
		{
			name: `open`,
			type: `boolean`,
			default: `true`,
			description: `The alert is in the page. false folds it away on the collapse grid and makes it inert; true folds it back in. The parent owns this key and sets it false from alert:dismiss.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'soft'`,
			description: `soft tints the panel with the tone. outline keeps only the tone's hairline, over the slight glass. solid fills the alert with the tone and writes on it in the house ink, and draws no edge. plain keeps the panel and its own hairline, and only the glyph and the edge wear the tone. Any other word is soft.`,
			values: [
				`soft`,
				`outline`,
				`solid`,
				`plain`,
			],
		},
		{
			name: `density`,
			type: `string`,
			default: `'compact'`,
			description: `compact pads the alert like a header strip: a header's block padding by a surface's inline padding. comfortable takes a surface's block padding. Any other word is compact.`,
			values: [`compact`, `comfortable`],
		},
		{
			name: `edge`,
			type: `string`,
			default: `'start'`,
			description: `The side the tone edge runs along. none draws no edge. Any other word is start.`,
			values: [
				`start`,
				`top`,
				`none`,
			],
		},
		{
			name: `layout`,
			type: `string`,
			default: `'stack'`,
			description: `stack puts the actions under the message, on its text edge. inline puts them at the end of the message's row and wraps them under it when the row runs out of room. Any other word is stack.`,
			values: [`stack`, `inline`],
		},
	],
	slots: [
		{
			name: `default`,
			description: `The message. Under a heading it reads as the description, in the muted ink; alone it reads at full strength. Its row is not rendered while the slot is empty.`,
		},
		{
			name: `actions`,
			description: `Buttons or links for the alert, after the message. The row is not rendered while the slot is empty.`,
		},
	],
	cssVars: [
		{
			name: `--alert-mark-size`,
			default: `unset`,
			description: `The height of the band the glyph and close centre on. Unset, it is the heading and the message's first line when both show (iconAlign center), else one line of the words. That line is 1lh, the words' size and leading on the frame. An inline alert that holds actions takes at least a small control's height (--control-size-sm).`,
		},
		{
			name: `--alert-color`,
			default: `the tone`,
			description: `The colour the tint, the hairline, the edge and the glyph are drawn from.`,
		},
		{
			name: `--alert-background`,
			default: `the variant's fill`,
			description: `The fill, set outright over any variant.`,
		},
		{
			name: `--alert-border-color`,
			default: `the variant's hairline`,
			description: `The hairline, set outright over any variant. It holds under the pointer.`,
		},
		{
			name: `--alert-edge-size`,
			default: `3px`,
			description: `Thickness of the tone edge.`,
		},
	],
	events: [
		{
			name: `alert:dismiss`,
			data: {
				tone: `string`,
			},
		},
	],
	sections: [
		{
			title: `Structure`,
			body: `One row: the glyph, the words and close. The words are the heading over the message, then the actions. The glyph stands bare in the tone, and close is a bare cross whose disc shows under the pointer. Both centre on one band: a heading and the message's first line, or the first line alone (iconAlign start, or a message with no heading). The frame pads like a header strip, a header's block padding by a surface's inline padding, and density comfortable takes a surface's block padding. With close the end pads one step less, so the cross sits as far in from the end as the glyph from the start. The tone edge is a ui-surface-edge inside the frame's hairline, as on the ui-ai-worker card.`,
		},
		{
			title: `Colours`,
			body: `--alert-color recolours the whole alert from one colour: the tint, the hairline, the edge and the glyph. --alert-background and --alert-border-color set the fill and the hairline outright, over any variant, and a set hairline holds under the pointer.`,
		},
		{
			title: `Right to left`,
			body: `Arabic or Hebrew words read right to left with no option: the heading and the message each take their direction from their first letter and sit at the right of their line, punctuation included. The layout does not turn: the glyph stays at the start and close at the end.`,
		},
		{
			title: `Motion`,
			body: `A new alert settles in: the frame eases up from a step back, the edge draws out from its middle and the glyph springs up. A tone change eases the tint, the hairline and the edge to the new colour while the glyph cross-fades. open false folds the alert out of the page on the collapse grid while the frame steps back and its marks gather in; open true folds it back in with a small spring.`,
		},
		{
			title: `In a column`,
			body: `A closed alert in a flex column gives its gap back. The alert reads the gap of its column on connect, again once it has painted (a column's own sheet can land later), and on every open change; it carries the gap under the frame inside the fold (--alert-fold-gap) and takes the same off its host as an inline negative margin. An open alert sits where it always did, and the rows below a dismissed one close up with the fold, gap and all. Outside a gap column the alert sets neither, so a component that wraps a ui-alert hands its own column's gap down instead: it calls applyFoldGap(this) on its host, exported from this module with stackGap, as ui-ai-error does.`,
		},
		{
			title: `Dismiss`,
			body: `dismissible shows a ui-close-button named Dismiss as the last control. Pressing it sets open false and emits alert:dismiss { tone }. Setting open true brings the alert back.`,
		},
	],
	related: [
		`ui-surface-edge`,
		`ui-ai-worker`,
		`ui-ai-error`,
		`ui-validity-note`,
		`ui-close-button`,
		`ui-alert-dialog`,
		`ui-notification`,
	],
	author: `Universal Web`,
	date: `2026-12-01`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a1ae88bc36ac623f234482dc84f2710057558926393422be30d677269acf43a6`,
			'index.css': `ca7f034255d31db32a51b45fe2995baa6760ab57a4b82de1d590a9b7e4d160f2`,
			'index.js': `57fb69e9e1c8b4b9bf9d6b0865d6f2e3e94894144dd42771c7b3c35b827901cd`,
			'manifest.js': `31dbf51ff312041cdaac23619d02f0775687bb52545283f0c216488b4b608ae3`,
		},
	},
};
export default manifest;
