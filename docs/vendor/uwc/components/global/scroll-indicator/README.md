<i0-component-readme name="scroll-indicator" tag="ui-scroll-indicator" version="1.0.3">

# scroll-indicator — `ui-scroll-indicator`

| Field | Value |
| --- | --- |
| **Tag** | `ui-scroll-indicator` |
| **Class** | `UIScrollIndicator` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Floating indicator of the active scroll direction in a container. Presentation only — direction comes from ScrollDirection.watch.

## Installation / Usage

### Basic

```html
<div style="position:relative;overflow:auto;max-block-size:12rem">
  <ui-scroll-indicator @scroll-indicator:change=${this.handleScroll}></ui-scroll-indicator>
  <p>The first note sits above the fold.</p>
  <p>The second note is the one a short pane still holds.</p>
  <p>The third note is what the pane scrolls to.</p>
</div>
```

```js
// scroll-indicator:change detail.data is vertical, horizontal, active.
// The indicator watches the nearest ancestor that scrolls.
static state = {
  active: false,
};
handleScroll(domEvent) {
  this.state.active = domEvent.detail.data.active;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `axis` | string | `'both'` | Which axes to present. data-axis on the host. Any other word is both.<br>Values: `'both'`, `'x'`, `'y'` |
| `position` | string | `'bottom-end'` | Placement against the scroller. data-position on the host. Any other word is bottom-end.<br>Values: `'top-start'`, `'top-end'`, `'bottom-start'`, `'bottom-end'`, `'center'` |
| `size` | string | `'md'` | Compass size, forwarded to ui-icon. data-size on the host. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'default'` | Compass tone. data-tone on the host. Any other word is default.<br>Values: `'default'`, `'accent'`, `'muted'` |
| `hideWhenIdle` | boolean | `true` | Fade the compass out when scrolling settles. Honours prefers-reduced-motion (no fade). |
| `scroller` | string\|Element | `'nearest'` | The box ScrollDirection watches. nearest is the nearest ancestor that scrolls. An element is that box. |

## Events

| Name | Data |
| --- | --- |
| `scroll-indicator:change` | `vertical: string|null, horizontal: string|null, active: boolean` |

## Presentation only

The component does not read scrollTop or attach a scroll listener. ScrollDirection.watch in onConnect is the mechanic; detach in onDisconnect. hideOnScroll and scrollDock are future consumers of the same module — they are not rebased here.

## Placement

The host is position:absolute. Put it inside a position:relative overflow scroller (or any positioned containing block that is the watched scroller).

</i0-component-readme>
