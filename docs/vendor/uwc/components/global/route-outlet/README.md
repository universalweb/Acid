<i0-component-readme name="route-outlet" tag="ui-route-outlet" version="1.0.3">

# route-outlet — `ui-route-outlet`

| Field | Value |
| --- | --- |
| **Tag** | `ui-route-outlet` |
| **Class** | `UIRouteOutlet` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Shows one view at a time, the one the current route names, and keeps each view for when it comes back. It mounts exactly one cached view instance from a key → class map. Explicit view wins; otherwise the routerStore activeView mirror.

## Installation / Usage

### Store-driven

```html
<ui-route-outlet
  .state.views=${this.state.views}
  .state.fallback=${'home'}
  @route-outlet:change=${this.handleView}></ui-route-outlet>
```

```js
// route-outlet:change detail.data is view, previous.
// app owns HomePage, ShopPage. Those are the app's own page classes.
// With no explicit view the outlet follows the router, then fallback.
static state = {
  views: {
    home: HomePage,
    shop: ShopPage,
  },
  shown: '',
};
handleView(domEvent) {
  this.state.shown = domEvent.detail.data.view;
}
```

## Examples

### Explicit view

```html
<ui-route-outlet
  .state.views=${this.state.views}
  .state.view=${this.state.view}
  .state.fallback=${'home'}
  @route-outlet:change=${this.handleView}></ui-route-outlet>
```

```js
// route-outlet:change detail.data is view, previous.
// app owns HomePage, ShopPage. Those are the app's own page classes.
// A non-empty view wins over the router.
static state = {
  views: {
    home: HomePage,
    shop: ShopPage,
  },
  view: 'shop',
  shown: '',
};
handleView(domEvent) {
  this.state.shown = domEvent.detail.data.view;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `views` | Record<string, unknown> | `null` | Key → WebComponent class. The template keeps one instance per class, so a view that returns keeps its state. An entry that is not a WebComponent class is skipped and the fallback is used. |
| `view` | string | `''` | Explicit lookup key. Non-empty wins over the store mirror. |
| `fallback` | string | `''` | Key used when the requested key is missing from views. |
| `routeView` | string | `''` | Mirror of routerStore.activeView. The outlet writes it from the router. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `route-outlet:change` | `view: string, previous: string` |

## Key policy

One reader: `view || routeView`. A non-empty `view` is the host's key (docs gallery binds a derived category). An empty `view` uses the outlet's `routerStore.activeView` mirror (viat). Each value in `views` is a WebComponent class. The template mounts `resolvedViewClass` and keeps one instance per class. An entry that is not a WebComponent class is skipped and the fallback class is used. The host box is `display: contents` so the mounted view is a layout child of whatever wraps the outlet.

</i0-component-readme>
