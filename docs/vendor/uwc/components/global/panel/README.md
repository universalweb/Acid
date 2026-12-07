<i0-component-readme name="panel" tag="ui-panel" version="1.11.6">

# panel — `ui-panel`

| Field | Value |
| --- | --- |
| **Tag** | `ui-panel` |
| **Class** | `UIPanel` |
| **Version** | 1.11.6 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

Titled dashboard panel. A section named by its heading, framed (enclosed) or frameless (open). The header is the window's own title bar in its compact size, carrying an optional lead icon, a heading and an optional subheading, joined inline by a text or icon separator or stacked on two lines. The body is a default slot.

## Installation / Usage

### Basic

```html
  <ui-panel .state.heading=${'Wallet'} .state.subheading=${'Address'}>
    <p>Body content goes in the default slot.</p>
  </ui-panel>
  <ui-panel .state.heading=${'Settings'} .state.subheading=${'Profile'} .state.stacked=${true}></ui-panel>
  <ui-panel .state.heading=${'Activity'} .state.variant=${'open'}></ui-panel>
  <ui-panel .state.heading=${'Agents'} .state.icon=${'bot'}></ui-panel>
```

```js
  import { UIPanel } from './index.js';
  const host = new UIPanel({ heading: 'Wallet' });
  document.body.append(host);
```

## Examples

### Flowing border

```html
<ui-panel .state.heading=${'Deploy'} .state.subheading=${'Production'} .state.flowBorder=${this.state.flowBorder}>
  <p>A ring of light turns around the frame while the pointer is over the panel or focus is inside it.</p>
</ui-panel>
```

```js
static state = {
  flowBorder: 'hover',
};
```

### Hover border

```html
<ui-panel .state.heading=${'Wallet'} .state.subheading=${'Address'} .state.hoverBorder=${true}>
  <p>The border takes the theme's hover colour while the pointer is over the panel or focus is inside it.</p>
</ui-panel>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The panel title. It names the section. |
| `headingLevel` | number | `2` | aria-level of the heading, 1 to 6. |
| `icon` | string | `''` | A ui-icon name drawn before the heading, centred on the titles. Empty draws none. Decorative: the heading names the section. A slotted header replaces it with the titles. |
| `variant` | string | `'enclosed'` | enclosed is one framed object with a header band. open has no frame, and the header is a title row. Any other word is enclosed. The host mirrors it as data-variant.<br>Values: `'enclosed'`, `'open'` |
| `movable` | boolean | `false` | The title bar moves the panel. The bar draws a visually hidden Move panel handle after its controls, and a press on the bar focuses that handle with focusVisible false. The handle's keys and its press with no pointer count reach the panel's container as panel:move-key and panel:grab. dragHandle replaces the bar with a grip. Maximized, the bar does not move the panel. |
| `dragHandle` | boolean | `false` | A grip before the heading is the only handle. The title bar stays still. It moves the panel without movable. A press focuses the grip with focusVisible false. Maximized, the grip is left out and the panel stays put. |
| `dragHandleLabel` | string | `'Move panel'` | The name of the bar's Move panel handle and of the grip, and the grip's tooltip. |
| `outlineStatus` | string | `''` | Tone of the enclosed panel's outline. The composed ui-surface takes that tone on its border. Open has no border, so the tone does not paint. Empty, and any other word, leaves the outline as it was.<br>Values: `''`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `edge` | string | `''` | Tone of a bar along the top of the composed ui-surface. Empty paints no bar. Any other word still draws the bar, in the accent fill.<br>Values: `''`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `flowBorder` | string | `'auto'` | The flowing border: a ring of light that turns around the frame. The words combine. hover shows it while the pointer is over the panel or focus is inside it, and always keeps it turning. auto, the default, does what hover does when the theme asks for it; hypr does, and the other themes draw none. off draws the ring hidden, so a change to always fades it in. beam is one bright tail, as in 'always beam'. Empty draws none. An open panel has no frame and never draws it. |
| `hoverBorder` | boolean | `false` | The enclosed border takes the theme's hover colour while the pointer is over the panel or focus is inside it. An outlineStatus tone keeps its colour, and a flowBorder that lights on hover or always takes its place. An open panel has no border to light. |
| `classes` | Set<string> | `new Set()` | Extra class tokens on the section root, beside panel-root. A subclass seeds its own name. |
| `subheading` | string | `''` | Optional subtitle, after the heading on one line or below it when stacked. |
| `separator` | string | `'//'` | Text between heading and subheading on one line. Shown only when both are set and the panel is not stacked. |
| `separatorIcon` | string | `''` | A lucide icon name; when set it replaces the text separator (same key as ui-breadcrumbs). |
| `stacked` | boolean | `false` | Put the heading and the subheading on separate lines, with no separator. A narrow header stacks them on its own. |
| `description` | string | `''` | A sentence under the heading and any subheading, on a line of its own, in the muted colour at the body size and tracking. Empty leaves it out. |
| `showDot` | boolean | `false` | Opt in to the status dot that leads the header's end region. |
| `statusIcon` | string | `''` | The dot as an icon: a ui-icon name in the dot's place. It wins over showDot. It takes the status tone when status is set, and the accent colour otherwise. |
| `status` | string | `''` | Tone of the status marker. The dot's fill and the status icon's colour read that tone. Empty keeps the marker's own colour. Any other word paints the accent fill.<br>Values: `''`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `statusLabel` | string | `''` | Accessible name of the marker. When set, the marker is role img with this label and shows it as its tooltip. Empty leaves the marker decorative. Colour alone does not carry the meaning. |
| `toggleable` | boolean | `false` | Shows the header toggle. |
| `collapsed` | boolean | `false` | Folds the body and footer away; they are inert while folded. Two-way: the toggle writes it and emits panel:toggle; a caller's write does not emit. Mirrored to host data-collapsed. |
| `toggleIcon` | string | `'chevron-down'` | Lucide icon in the toggle. It turns a quarter while collapsed. |
| `actionItems` | Array<{ value, label, icon, disabled? }> | `[]` | Icon actions in the header's end region. Each is a framework icon button named by label, which is also its tooltip. A narrow header folds them into an overflow ui-menu. Either face emits panel:action.<br>`value` string — Action id. The panel:action event carries it.<br>`label` string — Button name and tooltip.<br>`icon` string — Glyph.<br>`disabled?` boolean — The action cannot be pressed. |
| `moreActionsLabel` | string | `'More actions'` | Accessible name of the overflow menu's trigger. |
| `maximizable` | boolean | `false` | Shows the bar's maximize, the compact face (xs, with the sm glyph), in the header's ink. |
| `maximized` | boolean | `false` | Lifts the panel into the top layer over the page. Two-way: the button and Escape write it and emit panel:maximize; a caller's write does not emit. While maximized the content shows whatever collapsed says, and the toggle is left out. |
| `closable` | boolean | `false` | Shows the bar's close, on its compact disc, which emits panel:close. The host decides what closing means. |
| `loading` | boolean | `false` | Swaps the body for a ui-skeleton. |

## Slots

| Name | Description |
| --- | --- |
| `(default)` | Body content, inset by --panel-body-padding. The padded wrapper shows only when content is slotted (host data-has-body). |
| `header` | Replaces the heading, separator and subheading. The section is still named by the heading state. |
| `actions` | Controls in the header's end region, after the status spot and before the action items; the toggle, maximize and close follow them. Shows only when filled (host data-has-actions). Slotted controls never fold; actionItems do. |
| `toggle` | Replaces the toggle's icon. The button and its aria stay; a slotted icon does not turn, so style it from host data-collapsed. |
| `footer` | A band under the body, hidden with it when collapsed. Shows only when filled (host data-has-footer). |

## Events

| Name | Data |
| --- | --- |
| `panel:toggle` | `collapsed: boolean` |
| `panel:close` |  |
| `panel:maximize` | `maximized: boolean` |
| `panel:action` | `value: string, item: object, index: number` |
| `panel:grab` | `clientX: number, clientY: number, pointerId: number, keyboard: boolean` |
| `panel:move-key` | `key: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--panel-body-padding` | `var(--surface-padding-block) var(--surface-padding-inline)` | Inset of slotted body content. The surface role pair, on every variant. open sets the same pair on the host. |
| `--panel-header-padding` | `6px 14px 6px 10px` | Header padding. open sets var(--surface-header-padding-block) var(--surface-padding-inline), so the heading shares the body's text edge. |
| `--panel-header-bg` | `var(--background-dark-mid)` | Header band fill. open sets the fill it sits on, var(--surface-fill, var(--background-body)), at 85% behind a frost. |
| `--panel-header-border-bottom` | `var(--border-light)` | Divider under the header. Several themes set none on :root; open sets var(--border-light) on the host, so a floating header always has its hairline. |
| `--panel-header-start-border` | `var(--panel-header-start-accent-width, 2px) solid var(--panel-header-accent)` | Accent rule at the header's inline start. open sets none. --panel-header-left-border is the older name, read while this is unset. |
| `--panel-header-start-accent-width` | `2px` | Width of that accent rule. --panel-header-left-accent-width is the older name, read while this is unset. |
| `--panel-header-accent` | `(theme)` | Colour of that accent rule. |
| `--panel-header-font-size` | `0.5625rem` | Header type size. open sets var(--text-md). |
| `--panel-header-text-transform` | `uppercase` | Header case. open sets none. |
| `--panel-header-letter-spacing` | `0.18em` | Header tracking. open sets normal. |
| `--panel-header-color` | `var(--dark-text)` | Header text colour. open sets var(--text-main). |
| `--panel-header-icon-size` | `1.25em` | Size of the lead icon. It tracks the header's type size. |
| `--panel-header-icon-color` | `currentColor` | Colour of the lead icon. It takes the header text colour. |
| `--panel-header-subheading-color` | `var(--cyan)` | Subheading colour. |
| `--panel-header-subheading-font-size` | `0.5rem` | Subheading size. open sets var(--text-sm). |
| `--panel-header-subheading-letter-spacing` | `0.12em` | Subheading tracking. open sets normal. |
| `--panel-header-subheading-opacity` | `0.8` | Subheading opacity. |
| `--panel-header-description-color` | `var(--text-muted)` | Description colour. |
| `--panel-header-description-font-family` | `var(--font-body, var(--font-mono))` | Description face, the document's body face. The description never takes the header's case: it is a sentence. |
| `--panel-header-description-font-size` | `var(--text-sm)` | Description size. |
| `--panel-header-description-font-weight` | `normal` | Description weight. |
| `--panel-header-description-letter-spacing` | `normal` | Description tracking. |
| `--panel-header-separator-opacity` | `0.55` | Separator opacity. |
| `--panel-header-dot-display` | `block` | display of the status dot. |
| `--panel-header-dot-shadow` | `0 0 4px var(--teal)` | Glow of the status dot. The default glow takes the status tone; none turns the glow off for every dot, toned or not. |
| `--panel-header-status-color` | `var(--cyan, var(--teal))` | Colour of the statusIcon. |
| `--panel-footer-padding` | `var(--surface-padding-block) var(--surface-padding-inline)` | Footer padding. The surface role pair, on every variant. open sets the same pair on the host. |
| `--panel-footer-bg` | `var(--panel-header-bg)` | Footer band fill. open sets transparent. |
| `--panel-sticky-top` | `0` | open: where the floating header sticks, from the top of its scroller. Set it to the height of a fixed bar above the content. |
| `--panel-maximized-inset` | `var(--space-5)` | Gap between a maximized panel and the viewport edges. |

## Variants

enclosed (the default) is one framed object: the composed ui-surface draws the border, fill and radius, and the header is a band. open has no frame, fill or radius: the header is a title row with a larger heading. Body and footer take the surface role padding (--surface-padding-block and --surface-padding-inline) on every variant, so their text shares one edge. The enclosed header keeps its band padding. open sets the header to --surface-header-padding-block and --surface-padding-inline, so the heading shares that edge, with room under the hairline. Body content brings its own rhythm: several blocks go in a stack, for example a <div data-direction="column" data-gap="sm">. The host mirrors data-variant, so a theme sheet keys on :host([data-variant='open']). The open values of the --panel-header-* and --panel-body-padding properties are set on the host, so an outer rule on ui-panel still overrides them.

The open header floats. The header sits in a .panel-header-dock, which sticks to the top of the scroller (at --panel-sticky-top) while the panel scrolls past, and is pushed out at the panel's end. The header is frosted in every engine, with the fill it sits on: ui-surface publishes --surface-fill, and the page colour is the fallback, so at rest it shows no band. Its hairline separates it everywhere. Where scroll-state container queries exist (Chromium), a soft --elevation-1 shadow joins the hairline while it is stuck; the shadow rides the dock's ::after, because the theme sheets are unlayered and may set box-shadow on .panel-header.

## Accessibility

The root is a <section> named by the heading through aria-labelledby. The heading is role="heading" at aria-level headingLevel. With no heading the section is unnamed, so it is not a landmark.

## Status

status is a tone (accent, success, warning, danger, info, neutral) for the status marker. The dot's fill and the status icon's colour read var(--tone-fill) from data-tone on the marker. An empty status leaves the dot on its own colour and the icon on --panel-header-status-color, including each theme's dot treatment. With a status set, the tone wins in every theme. statusIcon is the dot as an icon: it takes the status tone when status is set and wins over showDot. statusLabel names the marker (role img, aria-label, and its tooltip). Empty, the marker stays decorative. Colour alone does not carry the meaning.

## Outline

outlineStatus is a tone for the enclosed panel's border. The composed ui-surface carries data-tone, and the panel paints the frame's border-color with var(--tone-fill) through ::part(frame). It sets no surface border token, because one set on the surface inherits through the body: a card in a toned panel took the tone as its own border. The root section resets --tone-fill so the outline tone does not leak into the header or the body. Open has no border, so the tone does not paint.

## Edge

edge is a tone for a bar along the top of the composed ui-surface, passed through surfaceState.edge. An empty edge paints no bar.

## Flowing border

flowBorder reaches the composed ui-surface through surfaceState.flowBorder, and the surface puts the core flowing border (effects.css) on its frame. The ring sits inside the frame's 1px border, on the border's inner corner, above the header and the body. Its colours, width and speed are the module's tokens, set on the panel or any ancestor: --flow-border-from, --flow-border-to, --flow-border-stops, --flow-border-width and --flow-border-speed. auto is the theme's switch. A theme that sets --flow-border-auto: '' on the root rings every enclosed panel on hover, which is how hypr panels focus like windows. Under reduced motion a ring that is on stands still.

## Hover border

hoverBorder reaches the composed ui-surface through surfaceState.hoverBorder, and the surface puts the core hairline hover on its frame. The border takes --surface-hover-border, set on the panel or any ancestor, or the theme's --panel-hover-border: midnight's violet, a brighter ink in dark and light, and hypr's aqua. Focus inside the panel lights it too. A status outline keeps its colour under the pointer: the panel's ::part(frame) colour comes from the tree outside the surface, so it outranks the frame's own hover. A flowing border that lights on hover or always is the panel's hover already, so the border stays put. An open panel has no border to light.

## Header

The header is the window's own bar: a ui-window-title-bar with the class panel-header (style clear, cap none, size sm) inside the section's <header class="panel-header-dock">. Its heading slot holds the grip, the lead icon and the titles (or the header slot), and gives way, so a long heading wraps in the room the end leaves. The end region holds the status spot, then the actions slot and the action items; the toggle rides the bar's default slot, inside maximize and close, which the bar draws, so the status leads the icons and never splits them. The panel paints the band on the bar's host, with its padding, divider, accent rule, fill and face through the --panel-header-* tokens, and hands the bar no inset of its own (--window-title-bar-padding-inline: 0), the band's --space-3 between its items and controls (--window-title-bar-gap) and the header's ink for maximize (--window-title-bar-control-color: currentColor). The bar's own events stop at the panel, which emits panel:maximize, panel:close, panel:grab and panel:move-key. The status spot is empty by default: showDot opts in to the dot, and statusIcon shows a ui-icon there instead (it wins over the dot). The optional controls are created the first time their setting turns on: the lead icon (icon), the status dot or icon (showDot, statusIcon), the separator icon (separatorIcon), the overflow menu (while there are actionItems), the toggle (toggleable), maximize (maximizable), close (closable) and the Move panel handle (movable); the bar builds the last three the same way. A plain panel builds none of them, and one whose setting turns off again leaves the DOM; the framework keeps it for the next time. Runtime state stays a hidden attribute: maximized hides the toggle. The bar pins the --bar-* properties, so a toolbar or dock around the panel does not restyle it.

## Narrow header

The header is an inline-size container named panel-header, so it takes the width it is given and never widens the panel. Below 24rem the subheading stacks under the heading without a separator, the layout stacked asks for, while the lead icon stays beside them, and the action items fold into a ui-menu behind an ellipsis trigger named by moreActionsLabel. The end region keeps the width of its controls at every width, so a heading too long for the header wraps in the space that is left and the buttons stay inside the panel. The menu carries the same items, and its pick emits panel:action; its own menu:select stops at the panel. The titles' layout is authored in the sheet, not as data-direction, because uwc.util would outrank the query.

## Toggle

The toggle is a native <button> with the framework icon-button attributes. aria-expanded follows collapsed, and aria-controls names .panel-content, the wrapper around the body and footer. Both live in this shadow root, so a plain id reference resolves. Enter and Space toggle it. toggle() flips collapsed and emits panel:toggle { collapsed }.

.panel-content is the framework [data-collapse] grid: it folds from 1fr to 0fr, which animates in every engine. On a framed panel the header divider fades with it, and so does a theme's .panel-header::after underline, because the frame now closes on the header; open has no frame, so its hairline stays. Folded, it is inert, so its controls leave the tab order and the accessibility tree. The body, loading skeleton and footer sit in its [data-collapse-inner] item, which has no padding of its own. Reduced motion snaps.

## Maximize

maximizable shows the bar's maximize, named Maximize, or Restore while maximized; its glyph turns from maximize into minimize. A press asks through window-title-bar:maximize, and the panel calls toggleMaximized(), which flips maximized and emits panel:maximize { maximized }; the bar's event stops at the panel. Maximized, the composed ui-surface becomes a manual popover in the top layer, inset by --panel-maximized-inset over a near-opaque backdrop, so an open panel still reads. The frame fills that box, the body scrolls inside it, and the host keeps its measured block size in the page, so nothing below moves. The core box morph (morphBetweenBoxes) moves the surface between the two boxes and back, with no fade: the lift goes up first and grows out of the panel's place, and the restore shrinks into that place while still in the top layer and leaves it once the shrink lands. A maximize during the shrink turns it around where it is. A document view transition cannot, because it ignores a view-transition-name inside a shadow root. The surface changes its own size on the way, so its content keeps its scale and reflows each frame, as under a grip resize: nothing it holds grows or shrinks. Reduced motion skips the morph. OverlayController traps focus in the panel, locks the page scroll, and registers the panel on the layer stack: Escape calls restore() and focus returns to where it was. A panel removed while maximized releases all three.

## Parts

header, icon, title, subheading, actions, toggle, body and footer are exposed with part, so ui-panel::part(title) styles the heading from outside. header is the bar's host. icon and toggle exist only while icon and toggleable are set. Maximize and close are the bar's own controls, inside it.

## Subclasses and themes

A subclass can paint body content ahead of the slot by overriding renderBody(), a bare method spot that returns this.htmlElement (one root element). renderStatus() paints the status dot or the status icon. static themes lists midnight, dark and hypr, the themes the panel ships overrides for. The sheets live in ./themes/ and are adopted into the shadow root by theme; a subclass inherits them. They style the real elements .panel-root, .panel-header (the bar's host), .panel-header-subheading and .panel-header-dot, including their ::before and ::after. The sheets are unlayered, so they beat this sheet at any specificity. A theme therefore sets the header's fill, divider and accent border through the --panel-header-* tokens: a literal on .panel-header would also beat the open variant and the collapsed fade. A decoration a theme draws on .panel-root or .panel-header is turned off under :host([data-variant='open']), because open has no frame or band and the decoration would paint over the floating header: midnight's underglow. The hypr focus ring is the flowing border, which an open panel never draws. surfaceState is written from variant and carries edge, flowBorder and hoverBorder. The root class is panel-root, so the shared surface utilities apply in this shadow: the marker and the outline read the tone fill from data-tone. The padded slot wrapper shows only when light DOM is slotted.

## Related

- `ui-surface`
- `ui-surface-edge`
- `ui-card`
- `ui-window-title-bar`

</i0-component-readme>
