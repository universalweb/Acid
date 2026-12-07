<i0-component-readme name="tab-button" tag="ui-tab-button" version="1.7.0">

# tab-button — `ui-tab-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-tab-button` |
| **Class** | `UITabButton` |
| **Version** | 1.7.0 |
| **Author** | Universal Web |
| **Date** | 2026-11-24 |

One tab. A press emits tab-button:select and does not flip active. The parent writes active.

## Installation / Usage

### Basic

```html
<ui-tab-button
  .state.id=${'overview'}
  .state.label=${'Overview'}
  .state.icon=${'layout'}
  .state.active=${this.state.current === 'overview'}
  @tab-button:select=${this.handleTab}></ui-tab-button>
```

```js
// tab-button:select detail.data is id.
static state = {
  current: '',
};
handleTab(domEvent) {
  this.state.current = domEvent.detail.data.id;
}
```

## Examples

### A label over the face

```html
<ui-tab-button
  .state.id=${'notes'}
  .state.label=${'Notes'}
  .state.labelPlace=${'over'}
  .state.active=${this.state.current === 'notes'}
  @tab-button:select=${this.handleTab}></ui-tab-button>
```

```js
// tab-button:select detail.data is id.
static state = {
  current: '',
};
handleTab(domEvent) {
  this.state.current = domEvent.detail.data.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The tab id. The select and hover events carry it. |
| `icon` | string | `''` | Glyph name. Empty draws no glyph. |
| `active` | boolean | `false` | The selected face. The parent sets this from tab-button:select. |
| `display` | string | `''` | icon shows the glyph only. On a pill strip that face is a circle and the indicator is the same circle. The button sets its own padding, --tab-button-icon-pad at 0.6em so it follows the face's font, and aspect-ratio 1, which keeps the square when the button's minimum block size is taller than the glyph. label shows the words only. icon-label shows both. Empty infers: an icon and a label show both, an icon alone is the icon, and anything else is the label. Any other word infers the same way.<br>Values: `''`, `'icon'`, `'label'`, `'icon-label'` |
| `empty` | boolean | `false` | The tab does not select or hover, and is aria-disabled. |
| `tabStop` | boolean | `false` | Keeps the button in the tab order while it is not active. |
| `color` | string | `''` | Sets the label color. Empty leaves the sheet color. |
| `weight` | number | `0` | A positive number sets the track flex. 0 clears it. |
| `variant` | string | `'ghost'` | The face. solid fills it. outline draws the stroke. ghost is quiet until hover. link is the text link. icon is the icon face. Empty is ghost. Any other word is set on the face.<br>Values: `'solid'`, `'outline'`, `'ghost'`, `'link'`, `'icon'` |
| `size` | string | `'sm'` | xs, sm, md or lg. Empty is sm. Any other word is set on the face.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `stripSized` | boolean | `false` | The strip sizes the button. |
| `tone` | string | `'neutral'` | The face colour. Empty is neutral. Any other word is set on the face.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `tickStart` | string | `''` | Text in the start tick under the face. |
| `tickEnd` | string | `''` | Text in the end tick under the face. |
| `labelPlace` | string | `'in'` | in keeps the label in the face. over draws it above the face. Empty is in. Any other word is in.<br>Values: `'in'`, `'over'` |
| `stripVariant` | string | `''` | The strip's variant, written onto the host as data-variant. pill, blocks, or generic. Empty clears it. Any other word is set on the host and matches none of these paints.<br>Values: `'pill'`, `'blocks'`, `'generic'` |
| `stripOrientation` | string | `''` | The strip's orientation, written onto the host as data-orientation. horizontal or vertical. Empty clears it, which is the horizontal strip. Any other word is set on the host.<br>Values: `'horizontal'`, `'vertical'` |
| `stripJoin` | string | `''` | The strip's join, written onto the host as data-join. detached or attached. Empty clears it. Any other word is set on the host and matches neither join.<br>Values: `'detached'`, `'attached'` |
| `timeGuide` | boolean | `false` | Reflects the strip's time guide. |
| `sized` | boolean | `false` | A blocks strip writes it: this block has the open size, as data-sized on the host. It is the open block, or while a pointer rests on the strip the block that had that size when the pointer came in. |
| `folded` | boolean | `false` | A menu-mode strip writes it: this tab is in the More menu, so the strip keeps the tab hidden. The host reflects it as data-folded. |
| `label` | string | `''` | The tab name. This is not the button text key. It is the hover tooltip only where the face does not show it: an icon-only tab. A tab that shows its label has no tooltip. An item tooltip wins. |
| `badge` | number\|boolean\|string | `0` | A count above zero, true for a dot, or a word that is not a number. A count past 99 shows as 99+. 0, false and an empty string show none. |
| `badgeTone` | string | `'accent'` | The badge's tone. Empty is accent. Any other word is passed to the badge.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `badgeLabel` | string | `''` | What the tab's name says after the name for a shown badge. Empty says the badge's own words. A dot says nothing without one. |
| `disabled` | boolean | `false` | A press is ignored. Inherited from the button base and read by this face. |
| `loading` | boolean | `false` | A press is ignored. Inherited from the button base and read by this face. |
| `data-variant` | string | `''` | Host attribute the sheet reads for the strip's variant. The button writes it from stripVariant. Empty removes it. |
| `data-orientation` | string | `''` | Host attribute the sheet reads for the strip's orientation. The button writes it from stripOrientation. Empty removes it. |
| `data-join` | string | `''` | Host attribute the sheet reads for the strip's join. The button writes it from stripJoin. Empty removes it. |
| `data-time-guide` | boolean | `false` | Host attribute the sheet reads for the strip's time guide. The button writes it from timeGuide. |
| `data-sized` | boolean | `false` | Host attribute the sheet reads for the open block size. The button writes it from sized. |
| `data-folded` | boolean | `false` | Host attribute the sheet reads for a tab kept in the More menu. The button writes it from folded. |

## Slots

| Name | Description |
| --- | --- |
| `lead` | Content before the label, inside the button. |
| `default` | Content after the label, inside the button. |
| `trail` | Content after the default slot, inside the button. |

## Events

| Name | Data |
| --- | --- |
| `tab-button:select` |  |
| `tab-button:hover` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `displayMode()` | `string` | The parts the tab shows: icon, label, or icon-label. A display of icon, label or icon-label wins. Otherwise an icon and a label show both, an icon alone shows the icon, and anything else shows the label. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--tab-button-radius` | `var(--radius-sm)` | Corner radius of the face. |
| `--tab-button-padding` | `var(--space-3) var(--space-4)` | Padding of the face. An icon face does not read this: it sets --tab-button-icon-pad. |
| `--tab-button-icon-pad` | `0.6em` | Padding of an icon-only face. It is in em so it follows the face's font. aspect-ratio 1 keeps that face square when the button's minimum block size is taller than the glyph. |
| `--tab-button-icon-size` | `1.2em` | Glyph size. |
| `--tab-button-ring-offset` | `0.125rem` | How far the focus ring sits outside the face. A negative value draws it inside, as an open ui-tabs strip does, whose box ends at its tabs and would clip a ring outside them. |
| `--tab-button-start-radius` | `0` | Radius on the start side when a strip joins the buttons. |
| `--tab-button-end-radius` | `0` | Radius on the end side when a strip joins the buttons. |
| `--tab-button-letter-spacing` | `var(--ui-button-letter-spacing, 0.04em)` | A pill tab's letter spacing. The other variants take the button's own, --ui-button-letter-spacing. |
| `--tab-button-text-transform` | `uppercase` | A pill tab's case. The other variants take the button's own, --ui-button-text-transform, which is uppercase unless set. |
| `--tab-button-font` | `var(--text-sm, 0.8125rem)` | The label size in a strip with no size: var(--text-sm) on a pill, var(--text-xs) on the other variants. A sized strip takes the button size's font. |
| `--tab-button-font-family` | `var(--font-mono, monospace)` | Label font. ui-metro sets its display font, so the pivots read as headings. |
| `--tab-button-color` | `var(--text-muted, rgb(255 255 255 / 0.55))` | Label color of a tab that is not selected. The selected tab takes --tab-button-selected-color. |
| `--tab-button-selected-color` | `var(--text-main)` | Label color while the tab is selected. |
| `--tab-button-text-shadow` | `none` | The shadow under the label. A native button drops the shadow its host passes down, so a host that wants one on the words sets it here. |

## Badge

The badge follows the label and the default slot. A count above zero shows that count, and past 99 it shows 99+. True is a dot with no words. A word that is not a number shows as written. Zero, false and empty show none. The tone is accent unless another is named. The tab's name adds the badge after the name, using the words set for it or the badge's own words, and a dot adds nothing unless those words are set. The badge is hidden from that name. An icon-only tab says the same. A vertical strip puts the badge at the end of the row. It is one element, so a new count patches it and it pulses.

## Notes

`display`: '' (infer) | 'icon' | 'label' | 'icon-label'. `empty`: unfilled/null — not selectable. The strip passes variant, orientation, join, the time-guide flag, `sized` and `folded` through `rowState`. This host reflects them as `data-variant`, `data-orientation`, `data-join`, `data-time-guide`, `data-sized` and `data-folded`. A blocks tab's open width, label room and padding follow `data-sized`. A menu-mode strip hides a folded tab. `state.variant` stays the inner button's chrome. `tab-button:hover` sends on a mouse or a pen coming onto the tab; a touch is no hover and sends none. `focus(options)` moves focus to the tab's own button and takes the options a native focus() takes.

</i0-component-readme>
