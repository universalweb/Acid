/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `item`,
	tag: `ui-item`,
	className: `UIItem`,
	dirName: `item`,
	version: `1.1.10`,
	description: `Versatile media / title / description / actions row. Slots are media, title, description, and actions; enumerated dims ride as data-* attributes. Opt-in grip, in-place edit, and a check or switch choice card. Reorder stays on the owner. checked and edited text are item data; dragHandle, dragHandleOnly, control, and controlPosition are presentation. current is the selected row in a set. A click, a double-click or a drag does not select the words of an interactive or linked row's main face, or of a choice card anywhere; an interactive row's header, actions and footer text still selects, and so does an open editor's field. Padding reads --item-padding-block and --item-padding-inline, with each size as the fallback, so the host may set either property, including 0. Gap stays on data-gap. --item-border-width defaults to 1px; set 0 when the card already has a border. --item-copy-gap defaults to --space-2.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-item .state.heading=\${'Inbox'} .state.description=\${'No new mail'}
    .state.variant=\${'outline'} .state.icon=\${'inbox'}>
    <ui-button slot="actions" .state.text=\${'Open'}></ui-button>
  </ui-item>`,
			js: `  import { UIItem } from './index.js';
  const host = new UIItem({
    heading: 'Inbox',
    description: 'No new mail',
    variant: 'outline',
    interactive: true,
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Title text. Fallback for the title slot. Not \`title\` — that shadows HTMLElement.title.`,
			sample: `Inbox`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `Supporting copy. Fallback for the description slot.`,
			sample: `No new mail`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'default'`,
			description: `default, outline or muted. Empty is default. Any other word is the plain row.`,
			values: [
				`default`,
				`outline`,
				`muted`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'default'`,
			description: `default, sm or xs. Empty is default. Any other word leaves the row padding unset, sizes the icon like sm, and the choice control like md.`,
			values: [
				`default`,
				`sm`,
				`xs`,
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `'center'`,
			description: `Cross-axis alignment of media and copy. Empty is center. Any other word leaves it unset.`,
			values: [
				`start`,
				`center`,
				`end`,
				`stretch`,
				`baseline`,
			],
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `Opt-in row activation. Sets role=button, tabindex=0, Enter/Space. Trailing actions stay outside the control so nested buttons stay valid.`,
		},
		{
			name: `current`,
			type: `boolean`,
			default: `false`,
			description: `Selected row in a set. Reflects data-current, sets aria-current on the activating element, and omits the wash so the selected fill stays.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks activation and dims the row. Enter and Space are swallowed. Escape is not, so a layer under the row still receives it.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `When set, the media+copy cluster is a real <a>. Actions stay outside the link.`,
		},
		{
			name: `target`,
			type: `string`,
			default: `''`,
			description: `Link target. \`_blank\` adds rel=noopener noreferrer.`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `Payload id for item:select.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Lucide name painted in the media cluster via ui-icon.`,
		},
		{
			name: `mediaVariant`,
			type: `string`,
			default: `'default'`,
			description: `default, icon or image. Empty is default. Any other word is plain media.`,
			values: [
				`default`,
				`icon`,
				`image`,
			],
		},
		{
			name: `dragHandle`,
			type: `boolean`,
			default: `false`,
			description: `Opt-in grip button. pointerdown emits item:grab. The item does not reorder.`,
		},
		{
			name: `dragHandleOnly`,
			type: `boolean`,
			default: `false`,
			description: `Reflects data-drag-handle-only for the owner. Presentation, not stored on the caller's item.`,
		},
		{
			name: `editable`,
			type: `boolean`,
			default: `false`,
			description: `Heading and description edit through ui-inplace unless that slot is filled, at mount or later: a slot filled after mount retires its editor. Save emits item:edit.`,
		},
		{
			name: `control`,
			type: `string`,
			default: `''`,
			description: `check adds a checkbox. switch adds a switch. Empty and any other word add no control.`,
			values: [
				``,
				`check`,
				`switch`,
			],
		},
		{
			name: `controlPosition`,
			type: `string`,
			default: `'end'`,
			description: `start puts the control before the title. end trails it. Any other word is end.`,
			values: [`start`, `end`],
		},
		{
			name: `checked`,
			type: `boolean`,
			default: `false`,
			description: `Choice state. The item writes it so the control paints, then emits item:change.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Author aria. label replaces the name the row's words give its choice control.`,
		},
		{
			name: `titleSlotted`,
			type: `boolean`,
			default: `false`,
			description: `Written once the title slot holds content on an editable item; the slot then replaces the title editor for good. A page does not bind it.`,
		},
		{
			name: `descriptionSlotted`,
			type: `boolean`,
			default: `false`,
			description: `Written once the description slot holds content on an editable item; the slot then replaces the description editor for good. A page does not bind it.`,
		},
	],
	slots: [
		{
			name: `media`,
			description: `Leading media (avatar, image, extra icon).`,
		},
		{
			name: `title`,
			description: `Title. Falls back to state.heading.`,
		},
		{
			name: `description`,
			description: `Description. Falls back to state.description.`,
		},
		{
			name: `actions`,
			description: `Trailing actions. Sibling of the interactive main, never nested inside it.`,
		},
		{
			name: `header`,
			description: `Full-width header above the row.`,
		},
		{
			name: `footer`,
			description: `Full-width footer below the row.`,
		},
		{
			name: `default`,
			description: `Extra content under title + description.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `item:select`,
			data: {
				value: `string`,
				heading: `string`,
			},
		},
		{
			name: `item:grab`,
			data: {
				value: `string`,
				heading: `string`,
				clientX: `number`,
				clientY: `number`,
				pointerId: `number`,
			},
		},
		{
			name: `item:edit`,
			data: {
				field: `string`,
				value: `string`,
				heading: `string`,
			},
		},
		{
			name: `item:change`,
			data: {
				value: `string`,
				heading: `string`,
				checked: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Naming`,
			body: `A check or switch the row renders is named by the heading, or by the description when the heading is empty. \`aria.label\` replaces that name. The painted caption stays on the row, not inside the control.`,
		},
		{
			title: `Styling`,
			body: `Padding reads \`--item-padding-block\` and \`--item-padding-inline\`. Unset, default is \`--space-4\` on both axes, sm is \`--space-3\` / \`--space-4\`, and xs is \`--space-2\` / \`--space-3\`. Set either property on the host to override, including 0. Gap stays on \`data-gap\`. \`--item-border-width\` defaults to 1px; set 0 when the card already has a border. \`--item-copy-gap\` defaults to \`--space-2\`.`,
		},
		{
			title: `Anatomy`,
			body: `variant default | outline | muted, size default | sm | xs, the media / title / description / actions / header / footer anatomy, icon and image media boxes, and link mode via href.

The parts are slots, not child custom elements. Group items with ui-stack and role=list, and separate them with ui-divider. RTL is logical CSS, not a prop.`,
		},
		{
			title: `Row-family convergence`,
			body: `Collection default rows are ui-item. selectable, checkboxPosition, and reorder stay on ui-collection and ride rowState (control, controlPosition, dragHandle). The collection re-emits collection-item:change and collection-item:drag. checked stays item data.

ADOPTED, layout only: ui-notification-item and ui-notification-center-item (title, message, close — the card keeps its role, timers, and chrome), ui-toast-item (type icon, title, description, action, close — role=status stays), ui-file-upload-item (thumb, name, size, close — the row keeps its border, radius, and background), ui-cart-item (the copy column only, at padding 0; the grid, the stepper, and the remove control stay).

DO NOT ADOPT: ui-segment-item (the strip drives geometry through --segment-*, value is a displayed number, and the role switches listitem|button), ui-list-item (a display:list-item glyph row with no events — ui-item padding and the colour reset move the text off the bullet and kill the tone), ui-menu-item (role=menuitem/menuitemcheckbox, checkable, href-or-button, keyboard hint — a menu contract, not a display row), ui-command-item (role=option + aria-activedescendant id + group separators — listbox palette), ui-pick-item (role=option inside a dual-listbox), ui-order-item (drag handle + move buttons + additive/range select — reorder chrome), ui-poll-option (percentage bar + revealed/selected as a ballot), ui-vote-item (count-up + chevron toggle — a tally control).

\`ui-item.pressIsNested\` treats any press inside \`ui-inplace\` as the editor's. \`ui-list\`/\`ui-list-item\` is the static visual list (\`display: list-item\`, no events); \`ui-item\` is the media/title/description/actions row; \`ui-detail-list\` is label/value pairs; \`ui-meta-list\` is an inline separated row. Adding another default row is almost always wrong.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2f1b62069c40a387ab8e1db3ee0929ef34702eb0e7085242e226703b777cea25`,
			'index.css': `02b90a34e104ca641cb525bcb90321b887b62bbe3a803c1c30dbb40cb765842f`,
			'index.js': `1d66540b9c873fe55626a52ba45f2ef7476533d38e696a61aed026aa802b1394`,
			'manifest.js': `32f9edfb7b86627e8193b500c39f95924e035b954a8a777b8d1bb6bdd9c3b1df`,
		},
	},
};
export default manifest;
