<i0-component-readme name="floating-panel" tag="ui-floating-panel" version="1.8.1">

# floating-panel — `ui-floating-panel`

| Field | Value |
| --- | --- |
| **Tag** | `ui-floating-panel` |
| **Class** | `UIFloatingPanel` |
| **Version** | 1.8.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-floating-panel — a panel that grows out of its trigger and shrinks back into it. It is a ui-dialog preset: its own trigger, a glass card beside that trigger, and the dialog's window bar and footer bar, both clear on the glass.

## Installation / Usage

### Basic

```html
<ui-floating-panel .state.text=${'Filters'} .state.heading=${'Filter results'}>
  <p>Only my accounts.</p>
</ui-floating-panel>
```

## Examples

### A footer

```html
<ui-floating-panel .state.text=${'Filters'} .state.heading=${'Filter results'}>
  <p>Only my accounts.</p>
  <div slot="footer"><button type="button">Apply</button></div>
</ui-floating-panel>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `'Open'` | Trigger words. The trigger slot replaces them. The dialog name stays the heading. |
| `heading` | string | `''` | The panel title, and the dialog name. Empty leaves the dialog unnamed. |
| `open` | boolean | `false` | The panel writes it when the surface opens or closes. The trigger calls toggle(). Writing it opens or closes the panel, as on ui-dialog. |
| `plainTrigger` | boolean | `false` | The trigger slot is the whole look: the trigger button drops its border, fill, padding and hover scale and fills the host's inline size. Set the host to block for a full-width face, such as a progress bar that opens the panel. |
| `aria` | object | `{}` | Screen-reader attributes. The dialog name is the painted heading. An empty heading leaves it unnamed. aria.label overrides it. The close button stays Close. |
| `tabIndex` | number | `0` | The trigger's tab index. -1 takes it out of the Tab order and leaves it to the pointer, as a card that is not its host's Tab stop does. |
| `lazy` | boolean | `false` | True keeps the panel's parts, and anything the owner slots into them, out of the DOM until the panel opens, and lets the parts go once a close has landed. The owner writes that slot as it hears floating-panel:open, and the open waits for it. |

## Slots

| Name | Description |
| --- | --- |
| `trigger` | Replaces the trigger words. |
| `default` | Panel body. |
| `footer` | Actions under the body, at the foot's end. A filled slot shows the foot. |

## Events

| Name | Data |
| --- | --- |
| `floating-panel:open` | `open: boolean` |
| `floating-panel:close` | `open: boolean, returnValue: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--content-rise-step` | `calc(var(--duration-base) * 0.2)` | Delay between the head, the body, and the footer as they rise in over the opening panel: the shared content rise (core/dom/content-rise.css). The default collapses with the duration under reduced motion. |
| `--floating-panel-body-padding` | `var(--space-4)` | The body's padding. 0 lets content run edge to edge; a ui-section in the panel pads nothing of its own, so pad what keeps the text edge yourself. |

## Notes

The overlay stays in THIS shadow (NOT a `<portal>` — that would orphan the panel's <slot>) and uses `popover="manual"` so the native top-layer escapes ancestor overflow. The container springs while header/body/footer rise in over it, one step apart, on the core content rise (core/dom/content-rise.css) — the container-vs-content decomposition.

## Escape

An open panel registers on the layer stack through its OverlayController. closing is true from the start of close(), so a key during the leave reaches the layer beneath, and the close button leaves no layer behind.

## Content

The panel is the frame. Its body pads the content once. Set --floating-panel-body-padding to 0 for a bleed. A ui-section anywhere in it is a column. It paints nothing, pads nothing, and fills the body, wherever the trigger sits. Never use a ui-surface around the content.

## Head and foot

The head is ui-window-title-bar, clear, with the heading and the close. The foot is ui-window-footer-bar, clear, and the footer slot fills its end region, on the body's inline edge. Both are the dialog's bars: they keep their height and draw the popup's hairline, and the head wears the mono face on the small text, sentence case. The head's close (window-title-bar:close) closes the panel, and the bar's event stays inside it.

## Related

- `ui-window-title-bar`
- `ui-window-footer-bar`

</i0-component-readme>
