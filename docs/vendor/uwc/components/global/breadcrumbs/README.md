<i0-component-readme name="breadcrumbs" tag="ui-breadcrumbs" version="1.1.6">

# breadcrumbs — `ui-breadcrumbs`

| Field | Value |
| --- | --- |
| **Tag** | `ui-breadcrumbs` |
| **Class** | `UIBreadcrumbs` |
| **Version** | 1.1.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

The path to the current page as links, with the page itself last (aria-current). A text or icon separator, dropdown crumbs, and a collapsed middle behind an ellipsis menu, by count (maxItems) or automatically when the trail would overflow. follow paints the router trail instead, with an optional root crumb. currentLabel renames the last crumb once its title is known.

## Installation / Usage

### Basic

```html
<ui-breadcrumbs
  .state.items=${this.state.trail}
  @breadcrumbs:select=${this.handleCrumb}></ui-breadcrumbs>
```

```js
// breadcrumbs:select detail.data is item, index, href. Cancel it to keep a link press on the page.
static state = {
  picked: '',
  trail: [
    {
      label: 'Home',
      href: '/',
      icon: 'house',
    },
    {
      label: 'Components',
      items: [
        {
          label: 'Themes',
          href: '/themes/',
        },
      ],
    },
    {
      label: 'Breadcrumb',
    },
  ],
};
handleCrumb(domEvent) {
  this.state.picked = domEvent.detail.data.href;
}
```

## Examples

### Live label

```html
<ui-breadcrumbs
  .state.follow=${true}
  .state.currentLabel=${this.state.pageTitle}></ui-breadcrumbs>
```

```js
// follow paints the route trail. A non-empty currentLabel renames the last crumb.
static state = {
  pageTitle: 'Bind vs wrap',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Crumbs, first to current: { label, href?, icon?, items? } (optional id). items makes that crumb a dropdown of its children ({ label, href?, icon? }). The last crumb is the current page and never a link. While follow is true the component owns this array.<br>`label` string — The crumb words.<br>`href?` string — The link. The last crumb is the current page and is never a link.<br>`icon?` string — A ui-icon name beside the words.<br>`id?` string — Kept on the crumb key. Empty uses the position.<br>`items?` array — Dropdown rows for this crumb. Each is label, href, and icon. The last crumb is never a dropdown. |
| `follow` | boolean | `false` | When true, items are rebuilt from routerStore.trail on every navigation. false leaves items to the caller. |
| `currentLabel` | string | `''` | While follow is on, a non-empty string is the last crumb's label. Empty keeps the route's own label. Manual items are left alone. |
| `root` | object | `null` | Optional first crumb while follow is on: { label, href?, icon? }. href defaults to /. Skipped when that href is already the head of the trail, so Home is not painted twice.<br>`label` string — The first crumb while follow is on. Empty skips the root.<br>`href?` string — The link. Empty is /.<br>`icon?` string — A ui-icon name beside the words. |
| `interactive` | boolean | `true` | false renders every crumb as text and drops hrefs from the menus (the preview uses it). |
| `separator` | string | `''` | A text separator such as '/' or '·'. Empty uses separatorIcon. |
| `separatorIcon` | string | `'chevron-right'` | Lucide name of the icon separator. Mirrored in RTL. |
| `maxItems` | number | `0` | The most crumbs shown. Past it the trail shows the first crumb, an ellipsis menu of the middle, and the last maxItems − 1. 0 is no cap; the smallest cap is 2. |
| `collapse` | string | `'auto'` | auto also collapses the middle when the trail would overflow its box, keeping as many trailing crumbs as fit. none never collapses by width and wraps instead. Any other word neither fits the box nor wraps.<br>Values: `'auto'`, `'none'` |
| `ramp` | boolean | `false` | Progressive brightness from the first crumb to the current page. |
| `ellipsisLabel` | string | `'Show hidden pages'` | Accessible name of the ellipsis menu trigger. |

## Events

| Name | Data |
| --- | --- |
| `breadcrumbs:select` | `item: object, index: number, href: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--breadcrumbs-index` | `0` | Set per crumb while ramp is on: the crumb's position. |
| `--breadcrumbs-count` | `1` | Set per crumb while ramp is on: the last position. |

## Collapse

The visible trail is derived when its inputs change, never per render: the head (the first crumb, or all of them), the ellipsis, and the tail. maxItems caps it by count. `collapse: 'auto'` also caps it by width: an invisible measuring trail renders every crumb at its natural width, a ResizeObserver on the host re-reads the box, and fittingCount (exported) keeps the first crumb, the ellipsis and as many trailing crumbs as fit, never fewer than the first and the current page. The measuring trail does not depend on the collapse it produces, so a resize cannot oscillate. Below even that, the current page truncates with an ellipsis.

## Menus

The ellipsis and every dropdown crumb are ui-menu: a compact icon trigger (--menu-trigger-hit is --control-size-sm) and a plain-text trigger with a chevron (the menu's trigger part loses its button chrome). Rows keep the crumb's href, so a pick navigates like a link.

## Routing

A crumb link click emits a cancelable breadcrumbs:select { item, index, href }. preventDefault stops the navigation so an app can route by hand; otherwise the link navigates (the core router already intercepts same-origin links). A menu pick emits the same event, informational only: the menu owns its link rows. menu:select stops at the trail, so breadcrumbs:select is the one event to listen for. follow reads the router's published trail (the matched route plus each parent id, root first). Put the component anywhere under the app shell; the shell's router already writes that store, so the crumbs repaint on navigation without the shell pushing items. A route sets parent to another route id, label for the crumb text (id is the fallback), and icon optionally. currentLabel replaces that last label when the page's own title arrives later. Empty leaves the route label. The component does not write the trail.

</i0-component-readme>
