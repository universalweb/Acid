/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `speed-dial`,
	tag: `ui-speed-dial`,
	className: `UISpeedDial`,
	dirName: `speed-dial`,
	version: `1.2.4`,
	description: `A button that fans out actions. The dial draws one ui-speed-dial-action per item and opens them toward the room around it. A press emits speed-dial:action.`,
	examples: [
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open</button>
<ui-speed-dial
  .state.open=\${this.state.open}
  .state.items=\${this.state.actions}
  @speed-dial:action=\${this.handleAction}></ui-speed-dial>`,
			js: `// speed-dial:action detail.data is value.
// The trigger toggles the dial's own open and does not emit. This key is not written back.
static state = {
  open: false,
  picked: '',
  actions: [
    {
      icon: 'pencil',
      label: 'Edit',
      value: 'edit',
    },
  ],
};
handleOpen(domEvent) {
  this.state.open = true;
}
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.value;
  this.state.open = false;
}`,
		},
		{
			title: `Hover`,
			html: `<ui-speed-dial
  .state.trigger=\${'hover'}
  .state.direction=\${'left'}
  .state.items=\${this.state.actions}
  @speed-dial:action=\${this.handleAction}></ui-speed-dial>`,
			js: `// speed-dial:action detail.data is value.
static state = {
  picked: '',
  actions: [
    {
      icon: 'share',
      label: 'Share',
      value: 'share',
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `icon`,
			type: `string`,
			default: `'plus'`,
			description: `The trigger glyph.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'primary'`,
			description: `The trigger tone, passed to ui-button. Empty is neutral. Any other word is set on the face.`,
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
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Actions. Each is a ui-speed-dial-action: { icon, label, value, tone?, tooltip? }. value is the row key.`,
			sample: [
				{
					icon: `share`,
					label: `Share`,
					value: `share`,
				},
				{
					icon: `edit`,
					label: `Edit`,
					value: `edit`,
				},
			],
			fields: [
				{
					name: `icon`,
					type: `string`,
					description: `The action glyph. Empty is a text-only action.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The action name.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The row key a press reports.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The action tone. Empty keeps neutral.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `Hover text. Empty keeps the label.`,
				},
			],
		},
		{
			name: `direction`,
			type: `string`,
			default: `'up'`,
			description: `The side the fan opens toward. A fan that would cross the edge of the view opens the other way when that side has room. Any other word is kept and does not flip.`,
			values: [
				`up`,
				`down`,
				`left`,
				`right`,
			],
		},
		{
			name: `resolvedDirection`,
			type: `string`,
			default: `'up'`,
			description: `The side the open fan took. Written by the dial. A page does not bind it.`,
			derived: true,
		},
		{
			name: `labelSide`,
			type: `string`,
			default: `'auto'`,
			description: `Where an up or down fan hangs its labels. auto takes the left when the widest label fits there, else the right. left or right moves across only when it would be cut off and the other side has room. Any other word is auto.`,
			values: [
				`auto`,
				`left`,
				`right`,
			],
		},
		{
			name: `resolvedLabelSide`,
			type: `string`,
			default: `'left'`,
			description: `The side the labels took. Written by the dial. A page does not bind it.`,
			derived: true,
		},
		{
			name: `trigger`,
			type: `string`,
			default: `'click'`,
			description: `click toggles on a press. hover opens on enter and closes on leave. On a touch the press alone opens and closes it. Any other word is click.`,
			values: [`click`, `hover`],
		},
		{
			name: `position`,
			type: `string`,
			default: `'bottom-end'`,
			description: `A corner pins the dial to the view at the --floating-inset-* seat. static keeps it in the page flow. Any other word leaves it unpinned.`,
			values: [
				`bottom-end`,
				`bottom-start`,
				`top-end`,
				`top-start`,
				`static`,
			],
			sample: `static`,
		},
		{
			name: `rotateTrigger`,
			type: `boolean`,
			default: `true`,
			description: `Spins the trigger glyph while the fan is open.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `The fan is open. The trigger writes the dial's own copy and does not emit. A parent bind is not written back.`,
		},
		{
			name: `layout`,
			type: `string`,
			default: `'linear'`,
			description: `linear is a column or a row with each disc on the trigger's axis. radial rings the trigger. semi spreads over the half that faces direction. quarter spreads over a quarter: up is the upper left, right the upper right, down the lower right, left the lower left. Any other word draws no fan layout.`,
			values: [
				`linear`,
				`radial`,
				`semi`,
				`quarter`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `'5.5rem'`,
			description: `How far a radial, semi or quarter fan sits from the trigger. Any CSS length; a number is px.`,
		},
		{
			name: `mask`,
			type: `boolean`,
			default: `false`,
			description: `A dim layer behind an open fan.`,
		},
		{
			name: `hideOnClick`,
			type: `boolean`,
			default: `true`,
			description: `An action press closes the fan.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes for the trigger. The name defaults to Actions. aria.label replaces it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The trigger name. Empty keeps Actions.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--speed-dial-gap`,
			default: `var(--space-3)`,
			description: `The one spacing step: between actions, from the trigger to the fan, and from a disc to its label.`,
		},
		{
			name: `--floating-inset-block-end`,
			default: `--floating-inset plus the bottom safe area`,
			description: `:root. The seat from the bottom edge for a bottom corner. Shared with ui-floating-button. An app whose dock or status bar sits there sets it to clear that bar.`,
		},
		{
			name: `--floating-inset-block-start`,
			default: `--floating-inset plus the top safe area`,
			description: `:root. The seat from the top edge for a top corner. An app with a top bar sets it to --top-bar-clearance.`,
		},
		{
			name: `--floating-inset-inline-start`,
			default: `--floating-inset plus the left safe area`,
			description: `:root. The seat from the start edge for a start corner.`,
		},
		{
			name: `--floating-inset-inline-end`,
			default: `--floating-inset plus the right safe area`,
			description: `:root. The seat from the end edge for an end corner.`,
		},
	],
	events: [
		{
			name: `speed-dial:action`,
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `\`direction\` and \`labelSide\` are the caller's requests and are never overwritten; the dial writes what it painted to \`resolvedDirection\` and \`resolvedLabelSide\`. Trigger by click (toggle) or hover. Each item is a real \`ui-speed-dial-action\` drawn with \`list()\`. The reveal animates transform and opacity only, staggered from the trigger outward.`,
		},
		{
			title: `Room`,
			body: `Each time the fan opens, and when the view resizes while it is open, the dial measures the trigger, the fan and every label against the view, keeping 8px clear. A linear fan keeps its side or flips to the opposite one. A semi or quarter fan also tries the two sides across, so a quarter dial in any corner opens into the view. A radial fan has no side. When no side fits, the request stays. An up or down fan then puts its labels on the side \`labelSide\` asks for or on the side with room. A pinned dial treats the two edges of its corner as walls and never opens or hangs labels into them: a top corner opens down, a start corner hangs its labels on the right, and a quarter fan takes the quarter facing out of its corner. The room past a seat is often an app bar or a rail, which the view cannot tell apart from free space. A close keeps the resolved sides, so the fan does not jump while it fades.`,
		},
		{
			title: `Naming`,
			body: `The trigger is an icon button named Actions. \`aria.label\` replaces that name. The trigger reports the open fan with \`aria-expanded\`.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `95386a73b3685822bbd0ae50ef14729830a57bee3f83375a55d35c16f7bc7915`,
			'index.css': `471d116765559f9781973874091ad3d09ac4572701dc34cb50192bd475939933`,
			'index.js': `982a4aa2add33ef8e6cd17bea2f57fb25fe998326035d8a90ae8a2179ad15a62`,
			'manifest.js': `d2a6d92502d63b8b1620267d2409978feb8e52ea3d60ecfea947ad913346a315`,
		},
	},
};
export default manifest;
