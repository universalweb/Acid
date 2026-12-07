/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `detail-list`,
	tag: `ui-detail-list`,
	className: `UIDetailList`,
	dirName: `detail-list`,
	version: `1.3.9`,
	description: `Compact labelled key/value grid. A copyable row is a ui-copy-button: the value is the click target and the glyph trails it. A value cuts at its cell's edge and, while cut, carries its full text as a tooltip, shown as written (tooltipVerbatim), or wraps onto the lines it needs when wrap is set. Every row keeps room on each side, so a list set straight into a panel or a drawer does not run into its edge.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-detail-list .state.columns=\${2} .state.items=\${[
    { label: 'Hash', value: '0x9f3a', mono: true, copy: true },
    { label: 'Status', value: 'Confirmed' },
  ]}></ui-detail-list>`,
			js: `  import { UIDetailList } from './index.js';
  const host = new UIDetailList({
    columns: 2,
    items: [
      { label: 'Hash', value: '0x9f3a', mono: true, copy: true },
      { label: 'Status', value: 'Confirmed' },
    ],
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Pairs of { label, value, mono?, copy? }. copy:true wraps the value in ui-copy-button. copied is not a row field: the button owns that flash. Each value's cell carries the full value as a tooltip.`,
			sample: [
				{
					label: `Host`,
					value: `api.example`,
				},
				{
					label: `Region`,
					value: `us-east`,
				},
				{
					label: `Plan`,
					value: `Pro`,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The term. The row is keyed by it.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The definition. The cell tooltip is the full value.`,
				},
				{
					name: `mono`,
					type: `boolean`,
					optional: true,
					description: `True sets the value in a mono face.`,
				},
				{
					name: `copy`,
					type: `boolean`,
					optional: true,
					description: `True wraps the value in a copy button.`,
				},
			],
		},
		{
			name: `columns`,
			type: `number`,
			default: `1`,
			description: `Column count, clamped to 1–4 (open-ended input, bounded CSS). Reflected as data-columns on the host so last-row borders can be selected per count.`,
		},
		{
			name: `toast`,
			type: `boolean`,
			default: `false`,
			description: `When true, a successful copy also publishes toast:notify { message, itemType:'success' } on the document bus. AppShell provides the listening host; mount your own listen:true ui-toast only outside an AppShell — the list never renders its own stack.`,
		},
		{
			name: `wrap`,
			type: `boolean`,
			default: `false`,
			description: `When true, a value takes as many lines as it needs and is never cut; one with no space in it breaks where its line ends. Use it where the values are sentences, names or addresses and the list has the height to give. With more than one column, a pair beside a taller one keeps its value under its label. False keeps every value on one line.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--detail-list-pair-padding-block`,
			default: `var(--space-3)`,
			description: `Room above and below each row's words.`,
		},
		{
			name: `--detail-list-pair-padding-inline`,
			default: `var(--space-3)`,
			description: `Room between each row's words and the list's edges. 0 lines a list up with the text around it.`,
		},
	],
	events: [
		{
			name: `detail-list:copy`,
			data: {
				label: `string`,
				value: `string`,
			},
		},
		{
			name: `toast:notify`,
			data: {
				message: `string`,
				itemType: `string`,
			},
		},
	],
	sections: [
		{
			title: `Copy affordance`,
			body: `A copyable row mounts ui-copy-button in icon mode. The row value is the default slot, so the whole value is the click target and the glyph trails it. The button's text is "Copy {label}" (the accessible name). The flash, the check, and the revert live on the button — the list does not write copied onto the caller's item. Non-copyable rows have no control.`,
		},
		{
			title: `Copy events`,
			body: `Every successful copy emits detail-list:copy { label, value }. A rejected copy emits nothing. toast:true publishes toast:notify from that same success, read at event time (message "Copied {label}"). The button does not carry the list's toast flag: an unchanged row is not rebuilt, so a flag baked in at first paint would go stale. The notice is inbound to AppShell's listening ui-toast.`,
		},
		{
			title: `Full values`,
			body: `A value sits on one line and cuts with an ellipsis at its cell's edge. While it is cut, its cell carries the full value as a text tooltip, on copyable and plain rows alike; a value that fits has none. Inside a rich tooltip card the card stays open: an enter on a value is an enter on the card. wrap:true shows the label and the value whole, so no tooltip shows. Each pair lays out itself, so a long label cannot stretch the row. At 32rem or narrower the label sits above the value, and a cut value there still carries its tooltip.`,
		},
		{
			title: `Layout`,
			body: `The list is a grid of \`minmax(0,max-content) minmax(0,1fr)\` pairs, repeated \`columns\` times. The 0 minimum keeps a long label inside the panel. Each .detail-list-pair is a subgrid spanning two columns so labels and values line up down a column. wrap drops the subgrid and stacks the label over the value, so the pair cannot leave its box. A wrapped value starts its line, copyable or not: the copy control is only as wide as its value there, since filling the cell would set its words at the far end. Bottom rules are stripped from the last ROW via \`:host([data-columns=N]) .detail-list-pair:nth-last-child(-n+N)\` — \`:not(:last-child)\` is wrong once pairs auto-place across columns.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e2404b945a0f5731f876d911bc5e66584ad25a316817c29d7a2bc2edb2f79f0e`,
			'index.css': `92af7cfbf8d2406bca94a51c07d2bb3ef22a54ffcdec90aa22bb7f587186b027`,
			'index.js': `bc40a7a717381d9b4be435f739c95ad4a813b0453c1b893b85496e7b3cb92072`,
			'manifest.js': `d0d5af838b08159ff12118468b748f3bada1e5582bcf5e44b032b193b76d7b80`,
		},
	},
};
export default manifest;
