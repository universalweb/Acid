<i0-component-readme name="content-gate" tag="ui-content-gate" version="1.0.5">

# content-gate — `ui-content-gate`

| Field | Value |
| --- | --- |
| **Tag** | `ui-content-gate` |
| **Class** | `UIContentGate` |
| **Version** | 1.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-content-gate — age and graphic-content confirmations over any content: a ui-video-player, a ui-youtube-video-player, an iframe embed, an image. Until every warning it asks for is confirmed, the content is blurred and inert under a card with Cancel and the confirm action. Age comes first, then graphic. Cancel puts the card away and keeps the content covered, with a button that shows the warning again.

## Installation / Usage

### Basic

```html
<ui-content-gate
  .state.ageConfirm=${true}
  .state.graphicConfirm=${true}
  @content-gate:confirm=${this.handleConfirm}
  @content-gate:cancel=${this.handleCancel}>
  <ui-video-player .state.src=${this.state.src} .state.lazy=${false}></ui-video-player>
</ui-content-gate>
```

```js
// content-gate:confirm detail.data is gate, and minAge when the gate is age.
// content-gate:cancel detail.data is gate.
static state = {
  src: '/media/clip.mp4',
  gate: '',
};
handleConfirm(domEvent) {
  this.state.gate = domEvent.detail.data.gate;
}
handleCancel(domEvent) {
  this.state.gate = domEvent.detail.data.gate;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `ageConfirm` | boolean | `false` | Ask the viewer to confirm their age before the content shows. |
| `minAge` | number | `18` | The age the badge, the words and the confirm action name. Anything that is not a positive number is 18. |
| `ageConfirmed` | boolean | `false` | The age warning has been confirmed. The gate writes it; a host that remembers the answer may set it. |
| `graphicConfirm` | boolean | `false` | Warn that the content is graphic or disturbing before it shows. |
| `graphicConfirmed` | boolean | `false` | The graphic warning has been confirmed. The gate writes it; a host may set it. |
| `dismissed` | boolean | `false` | Cancel put the warning away. The content stays covered and the cover offers Show warning, which clears it. |

## Slots

| Name | Description |
| --- | --- |
|  | The content the warnings cover: a player, an embed, an image. |

## Events

| Name | Data |
| --- | --- |
| `content-gate:confirm` |  |
| `content-gate:cancel` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--content-gate-radius` | `var(--radius-lg)` | The corner the blurred content is clipped to. Match the content's own radius. |

## Covering

While a warning is owed the content is blurred, dimmed and inert, so neither a pointer nor the keyboard reaches it, and a contained ui-backdrop frosts it behind the card. The card is a non-modal dialog named by its heading: the rest of the page stays usable. Its answer row is ui-dialog-actions; that row's events stop at the gate, which reports content-gate:confirm and content-gate:cancel. Confirming the last warning eases the blur away and moves focus to the content, so the next Tab reaches its first control. Cancel moves focus to Show warning. The card is in flow over the content: when it needs more height than the content has (a 16/9 player at phone width), the gate is as tall as the card until the warning is answered.

## Any player

The gate holds what it covers in its default slot and knows nothing about it, so a ui-video-player, a ui-youtube-video-player, a plain iframe embed or an image all take the same warnings. The players draw no confirmation of their own.

## Related

- `ui-video-player`
- `ui-youtube-video-player`
- `ui-dialog-actions`
- `ui-backdrop`

</i0-component-readme>
