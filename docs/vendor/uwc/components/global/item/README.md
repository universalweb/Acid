<i0-component-readme name="item" tag="ui-item" version="1.1.10">

# item — `ui-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-item` |
| **Class** | `UIItem` |
| **Version** | 1.1.10 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

Versatile media / title / description / actions row. Slots are media, title, description, and actions; enumerated dims ride as data-* attributes. Opt-in grip, in-place edit, and a check or switch choice card. Reorder stays on the owner. checked and edited text are item data; dragHandle, dragHandleOnly, control, and controlPosition are presentation. current is the selected row in a set. A click, a double-click or a drag does not select the words of an interactive or linked row's main face, or of a choice card anywhere; an interactive row's header, actions and footer text still selects, and so does an open editor's field. Padding reads --item-padding-block and --item-padding-inline, with each size as the fallback, so the host may set either property, including 0. Gap stays on data-gap. --item-border-width defaults to 1px; set 0 when the card already has a border. --item-copy-gap defaults to --space-2.

## Installation / Usage

### Basic

```html
  <ui-item .state.heading=${'Inbox'} .state.description=${'No new mail'}
    .state.variant=${'outline'} .state.icon=${'inbox'}>
    <ui-button slot="actions" .state.text=${'Open'}></ui-button>
  </ui-item>
```

```js
  import { UIItem } from './index.js';
  const host = new UIItem({
    heading: 'Inbox',
    description: 'No new mail',
    variant: 'outline',
    interactive: true,
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | Title text. Fallback for the title slot. Not `title` — that shadows HTMLElement.title. |
| `description` | string | `''` | Supporting copy. Fallback for the description slot. |
| `variant` | string | `'default'` | default, outline or muted. Empty is default. Any other word is the plain row.<br>Values: `'default'`, `'outline'`, `'muted'` |
| `size` | string | `'default'` | default, sm or xs. Empty is default. Any other word leaves the row padding unset, sizes the icon like sm, and the choice control like md.<br>Values: `'default'`, `'sm'`, `'xs'` |
| `align` | string | `'center'` | Cross-axis alignment of media and copy. Empty is center. Any other word leaves it unset.<br>Values: `'start'`, `'center'`, `'end'`, `'stretch'`, `'baseline'` |
| `interactive` | boolean | `false` | Opt-in row activation. Sets role=button, tabindex=0, Enter/Space. Trailing actions stay outside the control so nested buttons stay valid. |
| `current` | boolean | `false` | Selected row in a set. Reflects data-current, sets aria-current on the activating element, and omits the wash so the selected fill stays. |
| `disabled` | boolean | `false` | Blocks activation and dims the row. Enter and Space are swallowed. Escape is not, so a layer under the row still receives it. |
| `href` | string | `''` | When set, the media+copy cluster is a real <a>. Actions stay outside the link. |
| `target` | string | `''` | Link target. `_blank` adds rel=noopener noreferrer. |
| `value` | string | `''` | Payload id for item:select. |
| `icon` | string | `''` | Lucide name painted in the media cluster via ui-icon. |
| `mediaVariant` | string | `'default'` | default, icon or image. Empty is default. Any other word is plain media.<br>Values: `'default'`, `'icon'`, `'image'` |
| `dragHandle` | boolean | `false` | Opt-in grip button. pointerdown emits item:grab. The item does not reorder. |
| `dragHandleOnly` | boolean | `false` | Reflects data-drag-handle-only for the owner. Presentation, not stored on the caller's item. |
| `editable` | boolean | `false` | Heading and description edit through ui-inplace unless that slot is filled, at mount or later: a slot filled after mount retires its editor. Save emits item:edit. |
| `control` | string | `''` | check adds a checkbox. switch adds a switch. Empty and any other word add no control.<br>Values: `''`, `'check'`, `'switch'` |
| `controlPosition` | string | `'end'` | start puts the control before the title. end trails it. Any other word is end.<br>Values: `'start'`, `'end'` |
| `checked` | boolean | `false` | Choice state. The item writes it so the control paints, then emits item:change. |
| `aria` | object | `{}` | Author aria. label replaces the name the row's words give its choice control. |
| `titleSlotted` | boolean | `false` | Written once the title slot holds content on an editable item; the slot then replaces the title editor for good. A page does not bind it. |
| `descriptionSlotted` | boolean | `false` | Written once the description slot holds content on an editable item; the slot then replaces the description editor for good. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `media` | Leading media (avatar, image, extra icon). |
| `title` | Title. Falls back to state.heading. |
| `description` | Description. Falls back to state.description. |
| `actions` | Trailing actions. Sibling of the interactive main, never nested inside it. |
| `header` | Full-width header above the row. |
| `footer` | Full-width footer below the row. |
| `default` | Extra content under title + description. |

## Events

| Name | Data |
| --- | --- |
| `item:select` | `value: string, heading: string` |
| `item:grab` | `value: string, heading: string, clientX: number, clientY: number, pointerId: number` |
| `item:edit` | `field: string, value: string, heading: string` |
| `item:change` | `value: string, heading: string, checked: boolean` |

## Naming

A check or switch the row renders is named by the heading, or by the description when the heading is empty. `aria.label` replaces that name. The painted caption stays on the row, not inside the control.

## Styling

Padding reads `--item-padding-block` and `--item-padding-inline`. Unset, default is `--space-4` on both axes, sm is `--space-3` / `--space-4`, and xs is `--space-2` / `--space-3`. Set either property on the host to override, including 0. Gap stays on `data-gap`. `--item-border-width` defaults to 1px; set 0 when the card already has a border. `--item-copy-gap` defaults to `--space-2`.

## Anatomy

variant default | outline | muted, size default | sm | xs, the media / title / description / actions / header / footer anatomy, icon and image media boxes, and link mode via href.

The parts are slots, not child custom elements. Group items with ui-stack and role=list, and separate them with ui-divider. RTL is logical CSS, not a prop.

## Row-family convergence

Collection default rows are ui-item. selectable, checkboxPosition, and reorder stay on ui-collection and ride rowState (control, controlPosition, dragHandle). The collection re-emits collection-item:change and collection-item:drag. checked stays item data.

ADOPTED, layout only: ui-notification-item and ui-notification-center-item (title, message, close — the card keeps its role, timers, and chrome), ui-toast-item (type icon, title, description, action, close — role=status stays), ui-file-upload-item (thumb, name, size, close — the row keeps its border, radius, and background), ui-cart-item (the copy column only, at padding 0; the grid, the stepper, and the remove control stay).

DO NOT ADOPT: ui-segment-item (the strip drives geometry through --segment-*, value is a displayed number, and the role switches listitem|button), ui-list-item (a display:list-item glyph row with no events — ui-item padding and the colour reset move the text off the bullet and kill the tone), ui-menu-item (role=menuitem/menuitemcheckbox, checkable, href-or-button, keyboard hint — a menu contract, not a display row), ui-command-item (role=option + aria-activedescendant id + group separators — listbox palette), ui-pick-item (role=option inside a dual-listbox), ui-order-item (drag handle + move buttons + additive/range select — reorder chrome), ui-poll-option (percentage bar + revealed/selected as a ballot), ui-vote-item (count-up + chevron toggle — a tally control).

`ui-item.pressIsNested` treats any press inside `ui-inplace` as the editor's. `ui-list`/`ui-list-item` is the static visual list (`display: list-item`, no events); `ui-item` is the media/title/description/actions row; `ui-detail-list` is label/value pairs; `ui-meta-list` is an inline separated row. Adding another default row is almost always wrong.

</i0-component-readme>
