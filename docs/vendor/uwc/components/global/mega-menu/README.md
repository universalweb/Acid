<i0-component-readme name="mega-menu" tag="ui-mega-menu" version="1.0.0">

# mega-menu — `ui-mega-menu`

| Field | Value |
| --- | --- |
| **Tag** | `ui-mega-menu` |
| **Class** | `UIMegaMenu` |
| **Version** | 1.0.0 |
| **Author** | Universal Web |
| **Date** | 2026-11-04 |

A site nav strip whose one panel opens across the window, flush under the bar it sits in. Each item's groups are columns of links, and a hover on another trigger slides the next panel in. In a ui-app-bar the columns start where the bar's regions do. A preset of ui-nav-section.

## Installation / Usage

### In an app bar

```html
<ui-app-bar .state.contentWidth=${'measure'}>
  <ui-text slot="start" .state.variant=${'h5'}>Atlas</ui-text>
  <ui-mega-menu slot="center"
    .state.items=${this.state.items}
    @nav-section:select=${this.handleSelect}></ui-mega-menu>
</ui-app-bar>
```

```js
// nav-section:select detail.data is id, item, index, href.
static state = {
  picked: '',
  items: [
    {
      id: 'industry',
      label: 'By industry',
      groups: [
        {
          id: 'retail',
          label: 'Retail',
          items: [
            {
              id: 'list-growth',
              label: 'Email list growth',
              href: '/retail/list-growth',
            },
            {
              id: 'sms',
              label: 'SMS marketing',
              href: '/retail/sms',
            },
          ],
        },
        {
          id: 'publishers',
          label: 'Publishers',
          items: [
            {
              id: 'audiences',
              label: 'Audience intelligence',
              href: '/publishers/audiences',
            },
          ],
        },
      ],
    },
    {
      id: 'pricing',
      label: 'Pricing',
      href: '/pricing',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.href;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `panelWidth` | string | `'full'` | full spans the window, flush under the bar. bar spans the ui-app-bar the strip sits in, and strip spans the strip. auto is ui-nav-section's dropdown under its trigger. Every other key is ui-nav-section's. |
| `collapseBelow` | string | `'md'` | Under this width bucket the strip folds into a menu button that opens the same links in a ui-sidebar. md folds it under 768px, on a phone. '' never folds. |

## Events

| Name | Data |
| --- | --- |
| `nav-section:open` | `id: string, index: number` |
| `nav-section:close` | `id: string, index: number` |
| `nav-section:select` | `id: string, item: object, index: number, href: string` |

## Preset

This class is ui-nav-section with static state only: panelWidth full and collapseBelow md. It keeps every key, slot and event, and the events keep the nav-section: prefix. An item with groups opens a panel of columns: each group is a ui-nav-group column, its label an overline heading over its links. Below collapseBelow the strip folds into a menu button, and each column becomes a group in the sidebar. Author: Thomas Marchi.

## Related

- `ui-nav-section`
- `ui-app-bar`
- `ui-nav-group`
- `ui-section`

</i0-component-readme>
