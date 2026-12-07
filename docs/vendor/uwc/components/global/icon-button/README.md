<i0-component-readme name="icon-button" tag="ui-icon-button" version="2.1.1">

# icon-button — `ui-icon-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-icon-button` |
| **Class** | `IconButtonBase` |
| **Version** | 2.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-icon-button — A button that shows an icon. It is a thin composition: a `<ui-button>` wrapping a `<ui-icon>`. Defaults to variant `ghost` / tone `neutral` (dock, toolbar). Icon-only is data-iconic on the inner button, not a variant. Size uses the same steps as ui-button and changes the face; the glyph follows that face. iconSize sets data-icon-size when the glyph should not follow. radius is square, rounded, or circle (circle: true is circle). fill inset grows a core that uses that radius to the border on hover; fill core is that core with no ring. Solid, outline, ghost, and link paint the same way they do on ui-button. A stored variant of icon renders as ghost. A text tooltip names the button. hoverVariant is forwarded to its ui-button. While it is iris the host carries data-hover-iris. A hoverTone colours the circle (--iris-fill reads --icon-button-hover-color), and the glyph-colour hover-tone rule stands down.

## Installation / Usage

### Basic

```html
  <ui-icon-button .state=${{ icon: 'settings', tooltip: 'Settings', variant: 'solid', tone: 'primary' }}></ui-icon-button>
```

```js
  import { IconButtonBase } from './index.js';
  const host = new IconButtonBase({
    icon: 'settings',
    tooltip: 'Settings',
    variant: 'solid',
    tone: 'primary',
  });
  document.body.append(host);
```

## Examples

### Iris

```html
<ui-icon-button .state.icon=${'heart'} .state.tooltip=${'Like'} .state.hoverVariant=${'iris'}></ui-icon-button>
<ui-icon-button .state.icon=${'settings'} .state.tooltip=${'Settings'} .state.variant=${'outline'} .state.hoverVariant=${'iris'}></ui-icon-button>
<ui-icon-button .state.icon=${'trash-2'} .state.tooltip=${'Delete'} .state.hoverTone=${'danger'} .state.hoverVariant=${'iris'}></ui-icon-button>
<ui-icon-button .state.icon=${'check'} .state.tooltip=${'Approve'} .state.variant=${'outline'} .state.hoverTone=${'success'} .state.hoverVariant=${'iris'}></ui-icon-button>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | string | `''` | A ui-icon name. Empty draws no glyph. |
| `active` | boolean | `false` | The host reflects data-active, so a dock or a toolbar can paint the current control. The button does not write it. |
| `classes` | Set<string> | `new Set()` | Extra class tokens on the inner button. |
| `variant` | string | `'ghost'` | Forwarded to ui-button. Icon-only is data-iconic, not a variant. Empty and icon are ghost. Any other word is set on the face.<br>Values: `'ghost'`, `'solid'`, `'outline'`, `'link'` |
| `tone` | string | `'neutral'` | Forwarded to ui-button. Empty is neutral. Any other word is set on the face.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `hoverTone` | string | `''` | The tone the glyph takes on hover only, read from the theme's --color-<tone>. A destructive action (delete, stop) reads as one before the click and stays quiet at rest. A disabled button keeps its colour. Only a pointer that hovers shows it, so a tap does not leave the tone on the button. Reflected on the host as data-hover-tone. Empty and any other word are dropped. Under iris this colours the circle (--iris-fill reads --icon-button-hover-color), the glyph takes the page ground, and the glyph-colour rule stands down.<br>Values: `''`, `'danger'`, `'warning'`, `'success'`, `'info'` |
| `hoverVariant` | string | `'wash'` | Forwarded to the inner ui-button. While it is iris the host carries data-hover-iris. Any other word is wash.<br>Values: `'wash'`, `'iris'`, `'spotlight'` |
| `size` | string | `'md'` | Forwarded to ui-button. Changes the face. Empty is md. Any other word is set on the face. The glyph stays md unless iconSize names a step.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `radius` | string | `''` | Forwarded to ui-button as data-radius. square is no corner. circle is a disc. Empty and rounded are the slight corner. circle: true is circle. Any other word is the slight corner.<br>Values: `''`, `'square'`, `'circle'` |
| `circle` | boolean | `false` | Forwarded to ui-button. True is data-radius circle. |
| `iconFilled` | boolean | `false` | Draws the glyph filled, forwarded to ui-icon as filled. For a glyph that is one closed shape. A flip cross-fades the outline and the filled glyph on the icon swap tokens; ui-heart-button sets it from pressed. |
| `swap` | string | `''` | Forwarded to ui-icon. Empty is the house cross-fade when the glyph changes. spring spins the old glyph out and springs the new one in. pop scales it. Any other word is the house cross-fade. Reduced motion plays none.<br>Values: `''`, `'spring'`, `'pop'` |
| `iconSize` | string | `''` | Glyph step only. Renders data-icon-size. Empty and any other word draw the glyph at md.<br>Values: `''`, `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `fill` | string | `''` | inset paints a core that uses the button radius (square, rounded, or circle) inside the face's ring, and the core grows to the border on hover. core is the same core with no ring: the face has no border at rest or under a pointer, so the core alone shows, a little larger at rest so the glyph sits inside it, and grows to the edge. Both are for an icon-only face. Empty and any other word are a normal fill.<br>Values: `''`, `'inset'`, `'core'` |
| `blur` | boolean\|number\|string | `false` | Forwarded to ui-button. false keeps that face's own glass. true or 'true' is the house slight glass on a see-through face, even where the button glass is off. A finite number of 0 or more is pixels, a string of digits is pixels, and a string with px, rem or em is that length. Anything else is off. |
| `fullwidth` | boolean | `false` | Forwarded to ui-button. The host reflects data-fullwidth so the face can stretch. |
| `loading` | boolean | `false` | Forwarded to ui-button. Shows the spinner, hides the glyph, and blocks icon-button:click. |
| `disabled` | boolean | `false` | Forwarded to ui-button. Blocks icon-button:click. |
| `href` | string | `''` | Forwarded to ui-button. A non-empty value renders the inner control as a link. |
| `target` | string | `''` | Forwarded to ui-button with href. |
| `pressed` | boolean\|null | `null` | Toggle state, forwarded to ui-button as aria-pressed. While on, the host reflects data-pressed, so a container can paint the pressed segment through ui-icon-button[data-pressed]::part(button). icon-button:click carries it. null is not a toggle. |
| `text` | string | `''` | Words beside the glyph, forwarded to ui-button. Empty stays icon-only. A non-empty value turns data-iconic off so the face can hold the words. |
| `tooltip` | string\|ComponentPartialTemplate\|ComponentHTMLTemplate\|Element | `''` | Hover content, forwarded to ui-button. Text also names the button. Rich content (a this.partial template, an html template or an element) opens a hover card; set aria.label then. |
| `tooltipPlacement` | string | `''` | Forced tooltip side, forwarded to ui-button. Empty and any other word keep the automatic placement.<br>Values: `''`, `'top'`, `'bottom'`, `'left'`, `'right'` |
| `tooltipArrow` | boolean | `false` | The text tooltip draws a tip on the edge facing the button, and the tip follows the pointer along that edge. Forwarded to ui-button. |
| `animated` | string | `''` | A ui-icon motion recipe, forwarded to the glyph. Hover recipes move while the pointer is over it: rainbow, bob, settings, sidebar, flip, compass, hop, daynight, palette. Entrance recipes play once: tick, extend, strike, orbit, stamp, twinkle, beat, reveal. An animation- name sets the glyph and its recipe together, and this key wins over that recipe. Any other word is forwarded. Reduced motion keeps every recipe still. |
| `popoverTarget` | string | `''` | The id of a native popover this button toggles. It lands on the inner button. Empty omits it. |
| `expanded` | string | `''` | aria-expanded on the inner control, for a menu invoker. Empty omits it. |
| `hasPopup` | string | `''` | aria-haspopup on the inner control. Empty omits it. |
| `tabIndex` | number | `0` | The inner control's tabindex. The host's own tabIndex never reaches it. |
| `emitName` | string | `'icon-button:click'` | The event a press emits. Empty emits icon-button:click. |
| `aria` | object | `{}` | Screen-reader attributes. A text tooltip names the button. aria.label overrides it, and is the name when the tooltip is rich content. An empty label leaves the tooltip to name it.<br>`label?` string — The button name. It replaces a text tooltip, and it is the name when the tooltip is rich content. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--button-label-glyph` | `1.05em` | Set on the inner ui-button: the glyph keeps its icon-only size beside words, such as a count, so a row of icon buttons with and without words shares one glyph size. |
| `--icon-button-glyph-translate` | `0 0` | Offset of the glyph inside the face, as a translate value. The glyph eases to it. |
| `--icon-button-glyph-scale` | `1` | Size of the glyph inside the face, as a scale value. The glyph eases to it. |

## Glyph motion

An owner moves the glyph on hover and press with two tokens, never with a rule on the glyph. Set `--icon-button-glyph-translate` or `--icon-button-glyph-scale` on `ui-icon-button::part(button):hover:not(:disabled)`, inside `@media (hover: hover)` so a tap does not leave it on, and on `::part(button):active:not(:disabled)`. A disabled button matches neither, so it stays still. Set only custom properties on the part: a `transition` or `transform` there replaces the button's own. The glyph reads the tokens through `translate` and `scale`, eases between values, and does not ease under reduced motion.

## Pressed

`ui-icon-button` reflects `data-pressed` on its host. A container paints the pressed segment with `ui-icon-button[data-pressed]::part(button)`. The host flags (`data-pressed`, `data-active`, `data-fullwidth`, `data-hover-tone`, `data-hover-iris`) are written in one sync at connect, before the first render, so a control that starts pressed is painted pressed and no transition plays into it. The tone that sync writes is `hostHoverTone()`, read before the flag: the base returns hoverTone, and a subclass whose face would hide the tone returns ''. `data-hover-iris` is set while hoverVariant is iris.

## Building on it

A subclass sets its defaults in `static state` and overrides two methods to give a state its own paint: `buttonVariant()` is the variant the inner button gets, and `buttonTone()` is its tone. Both are read as the template renders, so a state key they read keeps them current. A pressed toggle extends `IconToggleBase` from `./toggle.js` in this folder: the owner writes `pressed`, a press emits the event named by `emitName` with `{ pressed }` set to the state it asks for, and the button never flips itself. `syncFace()` is that base's hook for a subclass to paint its two states, and it runs once at connect, before the first render. `ui-heart-button` and `ui-check-button` are built on it.

</i0-component-readme>
