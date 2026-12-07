<i0-component-readme name="project-banner" tag="ui-project-banner" version="1.2.3">

# project-banner — `ui-project-banner`

| Field | Value |
| --- | --- |
| **Tag** | `ui-project-banner` |
| **Class** | `UIProjectBanner` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A project's banner: a background that fills the box, with the project logo in its middle in a rounded frame with the shared art edge and a soft drop. Each picture is a CSS background at cover, centered, and can be contained or tiled. Marks slotted under badges, such as the project's work in hand, lie over its top start corner as art marks. Both pictures fade in once they load, and inside a ui-tiles tile the banner drifts closer and the logo rises while the tile is under the pointer or has the keys. A press passes through to what lies under it, such as the tile's link.

## Installation / Usage

### Basic

```html
<ui-project-banner
  .state.banner=${this.state.banner}
  .state.logo=${this.state.logo}></ui-project-banner>
```

```js
static state = {
  banner: '/images/tile1.jpg',
  logo: '/images/techno-mino.png',
};
```

## Examples

### A tile's media, with a task tag

```html
<ui-tiles .state.items=${this.state.projects} .state.label=${'Projects'}>
  <ui-project-banner slot="media-uwc" .state.banner=${this.state.banner} .state.logo=${this.state.logo}>
    <ui-icon-tag slot="badges" .state.icon=${'list-todo'} .state.iconLabel=${'Tasks in hand'} .state.text=${'3'} .state.tooltip=${'3 tasks in hand'} .state.tone=${'info'} .state.size=${'sm'}></ui-icon-tag>
  </ui-project-banner>
</ui-tiles>
```

```js
// fullWidth media lets the banner touch the tile's top and sides.
static state = {
  banner: '/images/tile1.jpg',
  logo: '/images/techno-mino.png',
  projects: [
    {
      id: 'uwc',
      heading: 'uwc',
      href: '#uwc',
      description: 'Native web components with reactive state and themes.',
      fullWidth: 'media',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `banner` | string | `''` | The picture that fills the box as its background. Empty leaves the logo on a plain wash. |
| `logo` | string | `''` | The logo, in a rounded frame in the middle of the banner. The frame's 1px border is the art edge's dark line, so the logo stops inside it. Empty shows the banner alone. |
| `bannerSize` | string | `''` | How the banner fills its box. Empty is cover. contain and auto are the other fits, and a length such as 12rem tiles when bannerRepeat is repeat. |
| `bannerPosition` | string | `''` | Where the banner sits in its box. Empty is center. |
| `bannerRepeat` | string | `''` | How the banner repeats. Empty does not repeat. repeat tiles it. |
| `logoSize` | string | `''` | How the logo fills its frame. Empty is cover. |
| `logoPosition` | string | `''` | Where the logo sits in its frame. Empty is center. |
| `logoRepeat` | string | `''` | How the logo repeats. Empty does not repeat. repeat tiles it. |

## Slots

| Name | Description |
| --- | --- |
| `badges` | Marks over the banner's top start corner, such as a ui-icon-tag of the tasks in hand. Each is drawn as an art mark (data-art-marks): light ink on a dark frosted ground. A mark keeps its own press, so its tooltip opens. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--project-banner-logo-size` | `clamp(2.75rem, 48%, 6.5rem)` | The logo frame's side. It follows the banner's height within those bounds. |
| `--tiles-active` | `0` | Read, not set: 1 while the banner's ui-tiles tile is under the pointer or has the keys. The banner then drifts 6% closer and the logo rises a step with a brighter inner line. |

## Size

With nothing that sizes it the banner is as wide as its container and a third as tall (aspect-ratio 3 / 1). Each picture is a background that takes the whole of its box (inline-size and block-size 100%), so a picture of another ratio still covers it. The default is cover, centered, with no repeat. bannerSize, bannerPosition and bannerRepeat change the banner, and logoSize, logoPosition and logoRepeat change the logo: contain fits the picture inside, and repeat tiles it. In a ui-tiles media cell with fullWidth media the banner fills the cell exactly.

## Motion

Each picture shows once its own address has loaded: the banner fades in, and the logo's frame grows in on the lead clock. A new address hides the old picture until the new one loads. Inside ui-tiles the banner reads --tiles-active, so it drifts closer and the logo rises while its tile is active, and settles back when it is not.

## Words

Both pictures are decoration (alt is empty): the words that name the project sit beside the banner, such as the tile's title. The banner takes no press, so a press anywhere on it follows the tile's link; only the badges take the pointer.

## Related

- `ui-tiles`
- `ui-poster`
- `ui-icon-tag`
- `ui-hero-profile`

</i0-component-readme>
