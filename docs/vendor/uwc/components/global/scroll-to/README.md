<i0-component-readme name="scroll-to" tag="ui-scroll-to" version="1.5.1">

# scroll-to — `ui-scroll-to`

| Field | Value |
| --- | --- |
| **Tag** | `ui-scroll-to` |
| **Class** | `UIScrollTo` |
| **Version** | 1.5.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-scroll-to — a floating scroll control for a container edge: top, bottom, start or end, one adaptive button that offers the far edge, or a pad of arrows per axis. Each arrow hides while its edge is already reached. This module also defines the corner presets ui-scroll-to-top, -bottom, -adaptive, -left, -right and -padding.

## Installation / Usage

### Basic

```html
  <ui-scroll-to></ui-scroll-to>
  <ui-scroll-to .state.direction=${'bottom'}></ui-scroll-to>
  <ui-scroll-to .state.adaptive=${true}></ui-scroll-to>
  <ui-scroll-to .state.axes=${'block'}></ui-scroll-to>
  <ui-scroll-to .state.axes=${'all'} .state.cluster=${false}></ui-scroll-to>
  <ui-scroll-to .state.position=${'center-end'} .state.shape=${'tab'}></ui-scroll-to>
  <ui-scroll-to-padding></ui-scroll-to-padding>
  <ui-scroll-to-top></ui-scroll-to-top>
```

```js
  import { UIScrollTo } from './index.js';
  const host = new UIScrollTo({ direction: 'bottom' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `direction` | string | `'top'` | The edge one button scrolls to. Any other word is top.<br>Values: `'top'`, `'bottom'`, `'start'`, `'end'`, `'left'`, `'right'` |
| `adaptive` | boolean | `false` | One button offers the far edge from the scroll position: near the bottom it offers top, near the top it offers bottom. |
| `axes` | string | `''` | Empty is one button. block is top and bottom, inline is start and end, all is four. pad and both are all. Any other word is one button.<br>Values: `''`, `'block'`, `'inline'`, `'all'` |
| `cluster` | string | `'auto'` | auto packs the arrows into one corner while this is the only viewport-fixed scroll-to. cluster always packs. split puts each arrow on its own edge. true and always are cluster. false and edges are split. Any other word is auto.<br>Values: `'auto'`, `'cluster'`, `'split'` |
| `size` | string | `'md'` | The button's size. A pad's tracks step with it, so a smaller pad packs tighter. Empty is md. Any other word is set on the face.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'neutral'` | Passed to the ui-button. neutral is the glass face, themed by the --scroll-to-* tokens. primary is the solid ink disc. Empty is neutral. Any other word is set on the face.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `shape` | string | `'circle'` | circle is the disc. tab squares the wall side it hugs, taken from position. A pad's arrows stay discs. Any other word is circle.<br>Values: `'circle'`, `'tab'` |
| `position` | string | `'bottom-end'` | The park. static sits inline. Any other word is bottom-end.<br>Values: `'bottom-end'`, `'bottom-start'`, `'top-end'`, `'top-start'`, `'center-end'`, `'center-start'`, `'static'` |
| `icon` | string | `''` | Glyph name. Empty keeps the arrow, turned toward the direction. |
| `text` | string | `''` | The button's name. Empty uses the direction's default words. |
| `tooltip` | string | `''` | The tooltip. Empty shows the button's name. |
| `tooltipPlacement` | string | `''` | Forced tooltip side. Empty points it inward from the parked corner. Any other word keeps the automatic placement.<br>Values: `''`, `'top'`, `'bottom'`, `'left'`, `'right'` |
| `topLabel` | string | `''` | The pad's top arrow name. Empty uses Back to top. |
| `bottomLabel` | string | `''` | The pad's bottom arrow name. Empty uses Go to bottom. |
| `startLabel` | string | `''` | The pad's start arrow name. Empty uses Scroll to start. |
| `endLabel` | string | `''` | The pad's end arrow name. Empty uses Scroll to end. |
| `scrollSelector` | string | `''` | A light-DOM selector for the box to scroll. A shadow box uses setScrollTarget. |
| `threshold` | number | `320` | Pixels from an edge before the control shows; adaptive also reads it as the near-edge distance. |
| `gated` | boolean | `true` | The scroll position shows and hides the control. false always shows it at its park. |
| `edgeFade` | boolean | `true` | The control fades as it nears its edge and hides there. false leaves on its own exit at the threshold. |
| `smooth` | boolean | `true` | The scroll animates, and halts where it is when the reader presses Escape or scrolls. false jumps at once. |
| `disabled` | boolean | `false` | Disables the buttons. |

## Events

| Name | Data |
| --- | --- |
| `scroll-to:click` | `direction: string` |
| `scroll-to-top:click` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `setScrollTarget(element?)` |  | Point the control at the element it scrolls. A host whose layout owns the scroll root passes that root.<br>`element?` Element — The box the control scrolls. Empty clears it. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--scroll-to-fill` | `color-mix(in oklab, var(--text-main) 10%, transparent)` | The glass face's fill (the default neutral tone): a see-through wash of the page ink, frosted white on a dark ground. The light theme sets a dark ink glass. |
| `--scroll-to-fill-hover` | `color-mix(in oklab, var(--text-main) 13%, transparent)` | The glass face's fill under the pointer. |
| `--scroll-to-border` | `color-mix(in oklab, var(--text-main) 22%, transparent)` | The glass face's rim. |
| `--scroll-to-color` | `var(--text-main)` | The arrow's colour on the glass face. The light theme sets white, on its dark glass. |
| `--scroll-to-glass-filter` | `var(--slight-glass-filter)` | The blur over what passes behind the glass face, blur(3px) by default. 3px is the floor. |
| `--scroll-to-shadow` | `var(--elevation-3, 0 14px 36px rgb(0 0 0 / 0.38))` | The button's drop at rest. |
| `--scroll-to-shadow-hover` | `var(--elevation-hover, 0 18px 42px rgb(0 0 0 / 0.45))` | The button's drop under the pointer. |

## Directions and pads

direction is top, bottom, start (left in LTR) or end (right in LTR). adaptive flips one button from the scroll position: near the bottom it offers top, near the top it offers bottom, and the same for start and end. axes makes a pad: block (top and bottom), inline (start and end) or all (four); empty axes is a single button. Each pad button hides on its own when its edge is reached and returns as you scroll away.

## Cluster

cluster packs every visible arrow into the position corner. The default, auto, clusters when this is the only live scroll-to whose containing block is the viewport; two or more viewport-fixed hosts put each arrow on its own edge. A scroll-to parked inside a transformed, contained or size-container panel does not compete for viewport corners and does not count. cluster true or 'cluster' always packs; false or 'split' always splits.

## Shape, glyph and visibility

shape is circle (the default disc) or tab: square on the wall it hugs and rounded on the outer side, with the flat side derived from position. The default tone, neutral, is a glass face: a see-through wash of the ink with a rim and a 3px blur, each part a --scroll-to-* token; primary is the solid ink disc. The default glyph is arrow-up, rotated per direction through --ui-button-icon-rotate; a custom icon opts out. gated (default true) is scroll visibility; the button grows in on a spring as it appears and shrinks and fades away as it leaves, and the box stays displayed until that exit lands. gated false keeps the park and always shows the control, for a caller that cancels scroll-to:click and runs its own action. scroll-to:click is cancelable: prevent it to take the click without scrolling. scroll-to-top:click is also emitted when the direction resolves to top.

## Tooltips

Tooltips point inward from the parked corner (an end-anchored arrow tips left, a start-anchored one tips right) through the tooltipPlacement behaviour on the button. tooltipPlacement state overrides it, and position static keeps the automatic placement. Button words are text; empty uses the direction default. Pad words: topLabel, bottomLabel, startLabel, endLabel.

## Scroll container

First match wins: an explicit element through .scrollTarget= or setScrollTarget(element); the CSS selector in scrollSelector (document or light DOM only); the scrollable ancestor of the scroll-lock target when that target is not the document; the scrollable ancestor of this host; then document.scrollingElement. The page's scroller fires its scroll at the document, so the control listens there (scrollEventTarget). A container with nothing to scroll still hides the control. A ResizeObserver on the target and its children re-syncs when content grows after first paint, and every viewport:resize re-syncs too, since a window that only changes height resizes no box on the page: the arrows show, hide, fade and pack for the window's new size as it changes.

## Corner presets

ui-scroll-to-top, ui-scroll-to-bottom, ui-scroll-to-adaptive, ui-scroll-to-left, ui-scroll-to-right and ui-scroll-to-padding (axes all) are defined by this module and seed the common corner parks; the middle of an edge is position center-start or center-end on ui-scroll-to. The resolver reaches them through registerTagAliases, so they have no folders of their own.

</i0-component-readme>
