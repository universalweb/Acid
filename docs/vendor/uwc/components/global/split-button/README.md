<i0-component-readme name="split-button" tag="ui-split-button" version="2.0.4">

# split-button — `ui-split-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-split-button` |
| **Class** | `UISplitButton` |
| **Version** | 2.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Split button: a primary action and a caret menu. variant text is a quiet cluster with no elevation and radius --radius-sm; its halves use the ghost button variant. size is xs, sm, md, or lg. label is the caption beside the cluster; empty renders nothing. text is the button text. Inline text in the default slot is those words and wins when it has words; whitespace-only light DOM does not count. The accessible name is text, or "caption: text" when a caption is set. aria.label overrides that name. Disabled, expanded, haspopup, controls and invalid stay owned. state.icon hides the primary word and makes an icon split: the primary takes the icon-only square of its size, the face of a ui-icon-button, and the caret keeps that height. Inline words name an icon-only primary through aria-labelledby. The caret menu is a ui-menu, so a row with items hosts a nested menu and a pick emits split-button:select with path. A row closeOnSelect false keeps that row, or a list inside it, from closing the menu. The menu closeOnSelect still covers every other row. It is a menu-item field, not a split-button setting. submenuMode auto is a flyout at md and an inline accordion below it. Escape closes one level (WAI-ARIA APG), not the whole submenu chain. command receives the select event or the keydown. Selection mode ignores nested items. Hierarchical picking is ui-cascade-select. nav-section stays a disclosure of nav-link rows. hoverVariant is wash or iris. Each half opens its own circle. A link half keeps the wash.

## Installation / Usage

### Basic

```html
  <ui-split-button>Deploy</ui-split-button>
```

```js
  import { UISplitButton } from './index.js';
  const host = new UISplitButton();
  document.body.append(host);
```

## Examples

### Iris

```html
<div data-direction="row" data-wrap data-gap="sm" data-align="center">
  <ui-split-button .state.split=${true} .state.variant=${'outline'} .state.tone=${'neutral'}
    .state.text=${'Export'} .state.hoverVariant=${'iris'} .state.items=${this.state.items}></ui-split-button>
  <ui-split-button .state.split=${true} .state.variant=${'solid'} .state.tone=${'primary'}
    .state.text=${'Save'} .state.hoverVariant=${'iris'} .state.items=${this.state.items}></ui-split-button>
</div>
```

```js
  static state = {
    items: [
      { label: 'Download PDF', value: 'pdf', icon: 'file-down' },
      { label: 'Copy link', value: 'link', icon: 'link' },
    ],
  };
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | string | `'solid'` | text stamps data-variant text on the cluster and maps each half to ghost, so the button sheet never receives text. The cluster drops its shadow and pill radius. link keeps the wash. Empty is solid. Any other word is set on the halves.<br>Values: `'solid'`, `'outline'`, `'ghost'`, `'text'`, `'link'` |
| `hoverVariant` | string | `'wash'` | iris opens a circle on each half, the primary and the caret. A link half keeps the wash. Any other word is wash.<br>Values: `'wash'`, `'iris'` |
| `size` | string | `'md'` | Forwarded to the halves. xs is the prompt's send size. Empty is md. Any other word is set on the face, and an icon split draws its glyph at sm.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'primary'` | The face colour, on both halves. Empty is primary. Any other word is set on the face.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `align` | string | `'end'` | Where the panel sits against the cluster. Empty is the menu's auto: start in selection mode, center otherwise. Any other word is that auto.<br>Values: `''`, `'start'`, `'center'`, `'end'` |
| `href` | string | `''` | When set, the primary is a real link, so a modifier click and a middle click work. Empty keeps a button, and the primary latches the menu while split is false. |
| `target` | string | `''` | The link's target. Empty omits it. _blank also sets rel noopener. Any other word is set as the target.<br>Values: `''`, `'_blank'`, `'_self'` |
| `icon` | string | `''` | Primary glyph. It hides the word, which still names the primary, and the split becomes an icon split. |
| `split` | boolean | `false` | false is one control: a press on the primary latches the menu. true makes the halves two buttons: the primary emits split-button:click only and the caret owns the menu. |
| `openOnHover` | boolean | `true` | The panel opens when a mouse or a pen enters the cluster, or the caret when split is true. A touch never hover-opens: a finger enters where it lands, so the click opens the panel. |
| `label` | string | `''` | Caption beside the cluster. Empty renders nothing. With button text the accessible name is "caption: text". |
| `text` | string | `'Action'` | Button text. An icon hides the word. With no slotted words this is the accessible name, or "caption: text" when a caption is set. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Primary words. Wins when it has words. An icon-only primary is named from these words through aria-labelledby. Whitespace-only light DOM does not count. |

## Icon split

With icon set, the primary carries data-iconic and the cluster does too. The button sheet then sizes the primary as the icon-only square of its size, and both glyphs follow the face's font size, the way an icon-only ui-button's glyph does. The caret is as wide as its chevron needs. In variant text the cluster takes the button radius, so the split sits in a row of ghost icon buttons as one of them, at the same height, glyph size and radius. With split true as well, each half shows the ghost hover of the button sheet on its own and the cluster has no wash. ui-ai-prompt's busy Send split is this face at size xs.

## Presses

A click on a latching half pins a hover-opened panel, opens a closed one, or closes a pinned one, and emits split-button:toggle with open. The caret always latches. The primary latches when split is false and there is no href. A pinned panel stays open when the pointer leaves. A panel a hover opened is not pinned, and it closes when the pointer leaves the cluster and the panel. A caret key that opens the panel pins it.

Each latching half names the panel as its popover target, with the show action. A press on it is then not a press outside the panel, so the panel is never closed and shown again by its own button: one click is one open or one close. The click is cancelled, so the latch is the one toggle and the button's own popover action never runs. A split primary and an href primary are not popover targets, and a press on them dismisses an open panel. Any close clears the latch: a press elsewhere, Escape, a pick, or another panel opening.

## Panel

The caret menu is UIMenu's panel. Filter, the empty state, header and footer slots, the live region, and virtual rows are that panel. maxHeight defaults to 14rem and is capped at 60dvh. The popover stays auto. The face is the caption and the cluster.

</i0-component-readme>
