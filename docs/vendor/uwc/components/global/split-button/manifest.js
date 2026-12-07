/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `split-button`,
	tag: `ui-split-button`,
	className: `UISplitButton`,
	dirName: `split-button`,
	version: `2.0.4`,
	description: `Split button: a primary action and a caret menu. variant text is a quiet cluster with no elevation and radius --radius-sm; its halves use the ghost button variant. size is xs, sm, md, or lg. label is the caption beside the cluster; empty renders nothing. text is the button text. Inline text in the default slot is those words and wins when it has words; whitespace-only light DOM does not count. The accessible name is text, or "caption: text" when a caption is set. aria.label overrides that name. Disabled, expanded, haspopup, controls and invalid stay owned. state.icon hides the primary word and makes an icon split: the primary takes the icon-only square of its size, the face of a ui-icon-button, and the caret keeps that height. Inline words name an icon-only primary through aria-labelledby. The caret menu is a ui-menu, so a row with items hosts a nested menu and a pick emits split-button:select with path. A row closeOnSelect false keeps that row, or a list inside it, from closing the menu. The menu closeOnSelect still covers every other row. It is a menu-item field, not a split-button setting. submenuMode auto is a flyout at md and an inline accordion below it. Escape closes one level (WAI-ARIA APG), not the whole submenu chain. command receives the select event or the keydown. Selection mode ignores nested items. Hierarchical picking is ui-cascade-select. nav-section stays a disclosure of nav-link rows. hoverVariant is wash or iris. Each half opens its own circle. A link half keeps the wash.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-split-button>Deploy</ui-split-button>`,
			js: `  import { UISplitButton } from './index.js';
  const host = new UISplitButton();
  document.body.append(host);`,
		},
		{
			title: `Iris`,
			html: `<div data-direction="row" data-wrap data-gap="sm" data-align="center">
  <ui-split-button .state.split=\${true} .state.variant=\${'outline'} .state.tone=\${'neutral'}
    .state.text=\${'Export'} .state.hoverVariant=\${'iris'} .state.items=\${this.state.items}></ui-split-button>
  <ui-split-button .state.split=\${true} .state.variant=\${'solid'} .state.tone=\${'primary'}
    .state.text=\${'Save'} .state.hoverVariant=\${'iris'} .state.items=\${this.state.items}></ui-split-button>
</div>`,
			js: `  static state = {
    items: [
      { label: 'Download PDF', value: 'pdf', icon: 'file-down' },
      { label: 'Copy link', value: 'link', icon: 'link' },
    ],
  };`,
		},
	],
	attributes: [
		{
			name: `variant`,
			type: `string`,
			default: `'solid'`,
			description: `text stamps data-variant text on the cluster and maps each half to ghost, so the button sheet never receives text. The cluster drops its shadow and pill radius. link keeps the wash. Empty is solid. Any other word is set on the halves.`,
			values: [
				`solid`,
				`outline`,
				`ghost`,
				`text`,
				`link`,
			],
		},
		{
			name: `hoverVariant`,
			type: `string`,
			default: `'wash'`,
			description: `iris opens a circle on each half, the primary and the caret. A link half keeps the wash. Any other word is wash.`,
			values: [`wash`, `iris`],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Forwarded to the halves. xs is the prompt's send size. Empty is md. Any other word is set on the face, and an icon split draws its glyph at sm.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'primary'`,
			description: `The face colour, on both halves. Empty is primary. Any other word is set on the face.`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `'end'`,
			description: `Where the panel sits against the cluster. Empty is the menu's auto: start in selection mode, center otherwise. Any other word is that auto.`,
			values: [
				``,
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `When set, the primary is a real link, so a modifier click and a middle click work. Empty keeps a button, and the primary latches the menu while split is false.`,
		},
		{
			name: `target`,
			type: `string`,
			default: `''`,
			description: `The link's target. Empty omits it. _blank also sets rel noopener. Any other word is set as the target.`,
			values: [
				``,
				`_blank`,
				`_self`,
			],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Primary glyph. It hides the word, which still names the primary, and the split becomes an icon split.`,
		},
		{
			name: `split`,
			type: `boolean`,
			default: `false`,
			description: `false is one control: a press on the primary latches the menu. true makes the halves two buttons: the primary emits split-button:click only and the caret owns the menu.`,
		},
		{
			name: `openOnHover`,
			type: `boolean`,
			default: `true`,
			description: `The panel opens when a mouse or a pen enters the cluster, or the caret when split is true. A touch never hover-opens: a finger enters where it lands, so the click opens the panel.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Caption beside the cluster. Empty renders nothing. With button text the accessible name is "caption: text".`,
		},
		{
			name: `text`,
			type: `string`,
			default: `'Action'`,
			description: `Button text. An icon hides the word. With no slotted words this is the accessible name, or "caption: text" when a caption is set.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Primary words. Wins when it has words. An icon-only primary is named from these words through aria-labelledby. Whitespace-only light DOM does not count.`,
		},
	],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Icon split`,
			body: `With icon set, the primary carries data-iconic and the cluster does too. The button sheet then sizes the primary as the icon-only square of its size, and both glyphs follow the face's font size, the way an icon-only ui-button's glyph does. The caret is as wide as its chevron needs. In variant text the cluster takes the button radius, so the split sits in a row of ghost icon buttons as one of them, at the same height, glyph size and radius. With split true as well, each half shows the ghost hover of the button sheet on its own and the cluster has no wash. ui-ai-prompt's busy Send split is this face at size xs.`,
		},
		{
			title: `Presses`,
			body: `A click on a latching half pins a hover-opened panel, opens a closed one, or closes a pinned one, and emits split-button:toggle with open. The caret always latches. The primary latches when split is false and there is no href. A pinned panel stays open when the pointer leaves. A panel a hover opened is not pinned, and it closes when the pointer leaves the cluster and the panel. A caret key that opens the panel pins it.

Each latching half names the panel as its popover target, with the show action. A press on it is then not a press outside the panel, so the panel is never closed and shown again by its own button: one click is one open or one close. The click is cancelled, so the latch is the one toggle and the button's own popover action never runs. A split primary and an href primary are not popover targets, and a press on them dismisses an open panel. Any close clears the latch: a press elsewhere, Escape, a pick, or another panel opening.`,
		},
		{
			title: `Panel`,
			body: `The caret menu is UIMenu's panel. Filter, the empty state, header and footer slots, the live region, and virtual rows are that panel. maxHeight defaults to 14rem and is capped at 60dvh. The popover stays auto. The face is the caption and the cluster.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e95ecbebdf59a6f0560141aea06200574efda01270d3c489ff720092081eb0f9`,
			'index.css': `7c4f8e0840e95b49555c5256b5dd3fdf8fc60849f1480139117c509aa34a1b64`,
			'index.js': `a714f13389b42327c5fb4bb6a85b80f3d4df73cda1962df8cd8f7bc8d0feef03`,
			'manifest.js': `713beba0b470f982ce50a1d037ec1ee806cd4ae668b47ce33457d9a80bb71214`,
		},
	},
};
export default manifest;
