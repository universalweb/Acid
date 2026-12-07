<i0-component-readme name="ai-scroll-bottom" tag="ui-ai-scroll-bottom" version="1.2.2">

# ai-scroll-bottom — `ui-ai-scroll-bottom`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-scroll-bottom` |
| **Class** | `UIAiScrollBottom` |
| **Version** | 1.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A jump control for a log that has scrolled up: ui-scroll-to's chat preset, a size smaller. Every ui-scroll-to option is its own, the glass face and the animated enter and exit included. sticky parks it at its parent's bottom end and hides it until the log leaves the bottom; static always shows it. A press emits ai-scroll-bottom:click, then scroll-to:click.

## Installation / Usage

### Basic

```html
<ui-ai-scroll-bottom
  .state.position=${'static'}
  @ai-scroll-bottom:click=${this.handleJump}></ui-ai-scroll-bottom>
```

```js
// ai-scroll-bottom:click detail.data is direction.
// visible is not read. ui-scroll-to's scroll gate decides when a sticky button shows.
static state = {
  jumped: false,
};
handleJump(domEvent) {
  this.state.jumped = true;
}
```

## Examples

### Sticky

```html
<ui-ai-scroll-bottom
  .state.position=${'sticky'}
  .state.threshold=${80}
  .state.scrollSelector=${'.log'}></ui-ai-scroll-bottom>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `'Jump to latest'` | The button label. |
| `direction` | string | `'bottom'` | The edge the button jumps to. The arrow turns to face it. Any other word is top.<br>Values: `'top'`, `'bottom'`, `'start'`, `'end'`, `'left'`, `'right'` |
| `size` | string | `'sm'` | A size under ui-scroll-to's md, for a log's corner. Empty is md. Any other word is set on the face.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `position` | string | `'sticky'` | The park. sticky, the preset default, parks as bottom-end: the host holds the button at its parent's bottom end and hides it near the bottom. bottom-start, top-end, top-start, center-end and center-start park in the parent the same way. static always shows the button inline. Any other word is bottom-end.<br>Values: `'bottom-end'`, `'bottom-start'`, `'top-end'`, `'top-start'`, `'center-end'`, `'center-start'`, `'static'` |
| `edgeFade` | boolean | `false` | Off: the button leaves on its own exit at the threshold. true fades it toward the bottom as ui-scroll-to does. |
| `threshold` | number | `48` | Pixels from the bottom before a sticky button appears. |

## Events

| Name | Data |
| --- | --- |
| `ai-scroll-bottom:click` | `direction: string` |
| `scroll-to:click` | `direction: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `setScrollTarget(element?)` | `void` | Point the button at a log. Call it when the log is inside a shadow tree, where a selector cannot see it.<br>`element?` Element — The log the button jumps in. Omit it to clear the target. |

## Notes

A subclass of ui-scroll-to, so every ui-scroll-to option, token and method is its own, and its face is ui-scroll-to's glass. Only the defaults above differ: direction, text, size, position, edgeFade and threshold. icon, tone, scrollSelector, adaptive, shape, tooltip, tooltipPlacement, gated, smooth, disabled and the rest read as ui-scroll-to's manifest says. The button grows in on a spring as the log leaves the bottom and shrinks away as it returns. A press emits `ai-scroll-bottom:click` { direction }, then ui-scroll-to's cancelable `scroll-to:click`, which scrolls the log unless prevented. Words are text (default "Jump to latest").

</i0-component-readme>
