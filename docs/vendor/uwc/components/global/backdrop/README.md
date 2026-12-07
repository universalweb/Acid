<i0-component-readme name="backdrop" tag="ui-backdrop" version="1.1.1">

# backdrop — `ui-backdrop`

| Field | Value |
| --- | --- |
| **Tag** | `ui-backdrop` |
| **Class** | `UIBackdrop` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

The one layer behind an overlay. It dims and blurs the page, blocks interaction underneath, and reports pointer intent. It never closes anything, never handles keys, and never takes focus.

## Installation / Usage

### Basic

```html
  <ui-backdrop .state.open=${open} .state.lockScroll=${true}
    @backdrop:dismiss=${this.closeOverlay}></ui-backdrop>
```

```js
  import { UIBackdrop } from './index.js';
  const host = new UIBackdrop({ open: true, dismissable: true, lockScroll: true });
  host.addEventListener('backdrop:dismiss', () => {
    host.state.open = false;
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | boolean | `false` | The attribute and the state key are the same value. Enter fades opacity in via @starting-style. Exit stays painted until that transition ends. |
| `tone` | string | `'dim'` | dim (default) paints --backdrop-color and the blur. clear is a transparent click-catcher and ignores blur.<br>Values: `'dim'`, `'clear'` |
| `blurred` | boolean | `true` | true blurs the page behind by --backdrop-blur. false dims with no blur, so the page behind stays sharp. tone clear paints nothing either way. Named blurred because HTMLElement.blur is the focus method. |
| `dismissable` | boolean | `true` | When true, a real backdrop click emits backdrop:dismiss after backdrop:click. When false the click is absorbed and only backdrop:click fires. The component never closes itself. |
| `lockScroll` | boolean | `false` | While open, lock page scroll through core/dom/scrollLock.js (refcounted, gutter-compensated). Owners opt in. There is no second lock. |
| `contained` | boolean | `false` | false: position fixed, inset 0 (viewport). true: position absolute, inset 0, covering the positioned container. |

## Events

| Name | Data |
| --- | --- |
| `backdrop:click` |  |
| `backdrop:dismiss` |  |
| `backdrop:hover` | `hovered: boolean` |
| `backdrop:open` |  |
| `backdrop:close` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `settleClose()` | `Promise` | Fade this layer out while the panel is still up, then finish the close. A reopen before that flush returns without waiting. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--backdrop-color` | `color-mix(in oklab, rgb(4 6 12) 50%, transparent)` | Scrim fill, declared once on :root. Owners override this token. A second background rule is not the extension point. |
| `--backdrop-blur` | `6px` | Blur radius for tone dim when blurred is true. prefers-reduced-transparency drops the filter. |
| `--backdrop-duration` | `var(--duration-base)` | Enter and exit duration. Taken from the motion scale. prefers-reduced-motion sets transition to none. |
| `--backdrop-ease` | `var(--ease-out)` | Enter and exit easing, from the motion scale. |
| `--backdrop-z` | `auto` | Defaults to auto. The backdrop does not join the global z-index ladder. It fills the owner's layer. Raise it only inside that stacking context. |

## Layering

The backdrop owns no global z-index. --backdrop-z defaults to auto. Inside a top-layer dialog or popover it is the first child, under the panel, and the top layer is the owner's. Inside an in-tree fixed owner it sits beneath the panel in that owner's stacking context. Used with no owner layer, any positioned element later in the tree paints above it, so a page backdrop always sits in a layer its owner positions. Do not point it at --z-index-modal. aria-hidden is always true. It has no tabindex and handles no keys.

## Pointer

backdrop:click fires only when the pointerdown also started on the backdrop. A drag that begins on a panel and ends on the backdrop is not a click. backdrop:dismiss fires immediately after that click when dismissable is true. backdrop:hover reports { hovered } on pointerenter and pointerleave. The owner decides whether dismiss closes; this component never does.

## Motion and scroll

Enter uses @starting-style so the fade is not a snap from display:none. Exit keeps the box painted until the opacity transition ends (display and overlay use transition-behavior: allow-discrete). backdrop:open and backdrop:close fire when that transition finishes. prefers-reduced-motion drops the transition and those two events fire in the same turn as the state write. prefers-reduced-transparency drops the blur and mixes the scrim stronger; tone clear stays transparent. lockScroll while open calls core/dom/scrollLock.js. The count is released when open or lockScroll turns off, and on disconnect.

## Related

- `ui-modal`
- `ui-drawer`
- `ui-block-ui`
- `ui-sidebar`

</i0-component-readme>
