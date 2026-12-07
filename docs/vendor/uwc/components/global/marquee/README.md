<i0-component-readme name="marquee" tag="ui-marquee" version="1.0.2">

# marquee — `ui-marquee`

| Field | Value |
| --- | --- |
| **Tag** | `ui-marquee` |
| **Class** | `UIMarquee` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A strip that scrolls its items sideways on its own, in a seamless loop, for logo walls, tickers and live feeds. The items are laid out as many times as the view needs. The copies are aria-hidden, their links leave the tab order, and app content in a copy is inert. One loop keeps its pixel offset when the strip resizes, a picture loads or an item arrives. The pause button shows a pressed state, and a pause sticks. A pointer over it slows it to a stop (pauseOnHover). Keyboard focus holds it and brings the focused item into view. An item that arrives or leaves waits until the rows it moves are out of view, then lands with the rows in view held still. An edit lands at once. When no lap has room it lands at once and the rows glide. Reduced motion is read when it connects, and followed live when the app loads the environment module: one copy, no loop, a strip that scrolls with arrows.

## Installation / Usage

### Logos

```html
<ui-marquee
  .state.items=${this.state.logos}
  .state.size=${'lg'}
  .state.gap=${'xl'}
  .state.speed=${36}
  .state.aria=${{ label: 'Built with' }}></ui-marquee>
```

```js
static state = {
  logos: [
    { id: 'github', icon: 'github', label: 'GitHub' },
    { id: 'installation0', icon: 'smile', label: 'Installation0' },
    { id: 'docker', icon: 'docker', label: 'Docker' },
    // A picture: { id: 'acme', src: '/logos/acme.svg', alt: 'Acme' }
  ],
};
```

## Examples

### Ticker

```html
<ui-marquee
  .state.items=${this.state.quotes}
  .state.speed=${56}
  .state.aria=${{ label: 'Market prices' }}></ui-marquee>
```

```js
static state = {
  quotes: [
    { id: 'aapl', label: 'AAPL', value: '231.48', delta: 1.24 },
    { id: 'msft', label: 'MSFT', value: '442.10', delta: -0.62 },
    // invert: true when a fall is good, such as a cost.
  ],
};
```

### Live feed

```html
<ui-marquee
  .state.items=${this.state.headlines}
  .state.aria=${{ label: 'Latest news' }}></ui-marquee>
<ui-button .state.text=${'Add a headline'} @button:click=${this.handleAddHeadline}></ui-button>
```

```js
// A new array: the strip keeps its place, and the headline joins the end of the loop.
static state = {
  headlines: [
    {
      id: 'n1',
      badge: 'Live',
      tone: 'danger',
      text: 'Release 4.2 ships the new scheduler',
      time: Date.now(),
      href: '/news/release-4-2',
    },
  ],
  added: 0,
};
handleAddHeadline() {
  const count = this.state.added + 1;
  this.state.added = count;
  this.state.headlines = [
    ...this.state.headlines,
    {
      id: `added-${count}`,
      badge: 'New',
      tone: 'info',
      text: `Headline ${count} joins the end of the loop`,
      time: Date.now(),
    },
  ].slice(-9);
}
```

### Cards

```html
<ui-marquee
  class="testimonials"
  .state.items=${this.state.testimonials}
  .state.itemComponent=${UIQuote}
  .state.speed=${32}
  .state.aria=${{ label: 'What teams say' }}></ui-marquee>
```

```js
// app owns UIQuote. The app imports it from uwc/quote/index.js, and each item is a quote's state.
static state = {
  testimonials: [
    { id: 'ada', text: 'We swapped three carousels for one strip.', attribution: 'Ada' },
    { id: 'lin', text: 'The pause button passed our audit.', attribution: 'Lin' },
  ],
};
/* CSS: a width for each card, so its words wrap.
.testimonials { --marquee-item-size: 20rem; } */
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | object[] | `[]` | The rows, in order. Each is a marquee item's fields, a plain string (its words), or the state of itemComponent. Give each an id so an append keeps the rows already drawn.<br>`id?` string — The row key, so an append keeps the rows already drawn.<br>`src?` string — A picture address.<br>`alt?` string — The picture text.<br>`icon?` string — A glyph.<br>`label?` string — A name.<br>`badge?` string — A flag.<br>`tone?` string — The flag tone.<br>`text?` string — The words.<br>`value?` string\|number — A figure. A number is shown as written.<br>`delta?` number — A signed change. Empty, or not a number, draws none.<br>`suffix?` string — Words after the change.<br>`invert?` boolean — The change reads the other way.<br>`time?` string\|number — A moment.<br>`href?` string — A link. |
| `speed` | number | `48` | Pixels a second. Zero, a negative number or a value that is not a number is 48. |
| `direction` | string | `'start'` | start travels toward the inline start. end travels the other way. Any other word is start.<br>Values: `'start'`, `'end'` |
| `gap` | string | `'lg'` | The gap between items. Any other word is lg.<br>Values: `'none'`, `'2xs'`, `'xs'`, `'sm'`, `'md'`, `'base'`, `'lg'`, `'xl'` |
| `size` | string | `'md'` | The type and the logo height. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `paused` | boolean | `false` | The reader's pause. Pressed on the pause button. A pointer or focus leaving never resumes it. |
| `pauseOnHover` | boolean | `true` | A pointer over the strip slows it to a stop. false leaves the pointer free. Keyboard focus holds the strip either way. |
| `controls` | boolean | `true` | The pause button. false hides it. Reduced motion hides it too. |
| `fade` | boolean | `true` | The inline edges fade while the strip moves. false leaves them sharp. |
| `itemComponent` | Function | `null` | An app's element class, drawn for every item with the item as its state, in place of the face. |
| `controlLabel` | string | `'Pause'` | The pause button's name. |
| `aria` | object | `{}` | Screen-reader names. label names the strip. The default name is Scrolling items.<br>`label?` string — The strip name. Empty keeps Scrolling items. |

## Events

| Name | Data |
| --- | --- |
| `marquee:toggle` | `paused: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--marquee-fade-size` | `min(4rem, 12%)` | The fade at each inline edge of the moving strip. |
| `--marquee-logo-size` | `2rem` | Logo height. sm, md and lg write 1.5rem, 2rem and 2.5rem on --marquee-size-logo. This overrides that step. |
| `--marquee-item-size` | `auto` | An app element's width. Unset, the content is as wide as itself. |
| `--marquee-logo-rest-filter` | `grayscale(1)` | A logo at rest. A pointer over the item clears it. |
| `--marquee-logo-rest-opacity` | `0.72` | A logo's opacity at rest. A pointer over the item raises it to 1. |

## Related

- `ui-marquee-item`
- `ui-carousel`
- `ui-scroll-area`
- `ui-metric-delta`
- `ui-badge`
- `ui-time-ago`
- `ui-quote`

</i0-component-readme>
