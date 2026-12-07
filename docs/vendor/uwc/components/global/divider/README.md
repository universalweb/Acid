<i0-component-readme name="divider" tag="ui-divider" version="1.0.3">

# divider — `ui-divider`

| Field | Value |
| --- | --- |
| **Tag** | `ui-divider` |
| **Class** | `UIDivider` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-divider — a separator rule with a built-in gap. Horizontal or vertical, solid/dashed, optional inset, and an optional centred LABEL ("… OR …"). The label/line structure is always rendered; CSS collapses it to a bare rule when there's no label, so the same element serves both modes without a `^html` branch.

## Installation / Usage

### Basic

```html
<ui-divider .state.orientation=${this.state.orientation}></ui-divider>
```

```js
static state = {
  orientation: 'horizontal',
};
```

## Examples

### With a label

```html
<ui-divider
  .state.label=${this.state.label}
  .state.variant=${'dashed'}></ui-divider>
```

```js
static state = {
  label: 'OR',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | string | `'horizontal'` | horizontal or vertical. A label lays out only on the horizontal axis. A vertical divider is a bare rule. Any other word draws no rule.<br>Values: `'horizontal'`, `'vertical'` |
| `variant` | string | `'solid'` | solid or dashed. Any other word is solid.<br>Values: `'solid'`, `'dashed'` |
| `inset` | string | `'none'` | none, start, end or both. Pulls the rule in from that side. Any other word is none.<br>Values: `'none'`, `'start'`, `'end'`, `'both'` |
| `label` | string | `''` | Centred text on a horizontal rule, such as OR. Empty is a bare rule. The text is escaped. |
| `decorative` | boolean | `false` | Hides the rule from the accessibility tree. Otherwise the role is separator. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--divider-color` | `var(--surface-border, var(--dark-divider))` | The rule colour. Its default sits on the host, so a value set on the divider from its parent's sheet or the page overrides the surface border. |

## Notes

`label` is text-interpolated (escaped) — no raw injection. The inner element is class `rule`. `divider` is a util-surface name (a top border only) and would hide a vertical rule.

</i0-component-readme>
