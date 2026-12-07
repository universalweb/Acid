<i0-component-readme name="app-shell" tag="app-shell" version="1.1.1">

# app-shell — `app-shell`

| Field | Value |
| --- | --- |
| **Tag** | `app-shell` |
| **Class** | `AppShell` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-18 |

The frame of an app page: it routes, follows the viewport, and keeps one failing part from breaking the page. URL routing is opt-in, and it holds the two page-global notice hosts.

## Installation / Usage

### Basic

```html
<app-shell>
  <main>
    <button type="button" @click=${this.handleSave}>Save</button>
  </main>
</app-shell>
```

```js
// notify detail.data is the notice: heading, message. The shell's inbox shows it.
// One shell per page, at its root. A root view that extends AppShell is that shell; a second one doubles every toast.
handleSave() {
  this.emit('notify', {
    heading: 'Saved',
    message: 'The note is saved.',
  });
}
```

## Examples

### A brief toast

```html
<app-shell>
  <main>
    <button type="button" @click=${this.handleCopy}>Copy</button>
  </main>
</app-shell>
```

```js
// toast:notify detail.data is title, message, itemType. The shell's toast shows it briefly.
handleCopy() {
  this.emit('toast:notify', {
    title: 'Copied',
    itemType: 'success',
  });
}
```

### Routes

```html
<nav data-direction="row" data-gap="sm">
  <a href="/">Home</a>
  <a href="/notes/ada">Ada</a>
</nav>
<p ?hidden=${this.stores.router.activeView !== 'note'}>${this.stores.router.params.id}</p>
```

```js
// extends AppShell
// A plain anchor changes the route. this.navigate('note', { id: 'bea' }) does it from script.
static routes = [
  {
    id: 'home',
    path: '/',
    view: 'home',
    label: 'Home',
  },
  {
    id: 'note',
    path: '/notes/:id',
    view: 'note',
    label: 'Note',
  },
];
```

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `navigate(target, params?, query?)` | `object\|null` | Push a route from script. The route it opened, or null when the id is not a route.<br>`target` string — The route id.<br>`params?` object — The route params. Omit it for none.<br>`query?` object — The query string as an object. Omit it for none. |

## Page-global services

Every page mounts one app-shell so page-global services live in one place. Viewport reflection writes into globalState. A subclass that declares static routes becomes the routing host. Descendant renderError and lifecycleError are preventDefault'd so they do not freeze the page. <ui-notification> is the inbox with history, fed by notify. The listening <ui-toast> is brief feedback, fed by toast:notify. A second listening ui-toast doubles every toast.

## Routing

A subclass that declares `static routes` becomes the routing host, as the Routes example does. The shell builds the router, makes it `Router.primary`, publishes the route before the first paint, starts it on mount, and stops it on disconnect, which releases `Router.primary`. A link painted before the router starts, such as a list's first page, builds its address with `Router.primary.urlFor(id, params)`. `data-route-view` on the host is the active view, so the subclass sheet can show one page with `:host([data-route-view='note'])`. `this.stores.router` holds `activeView`, `params`, `query` and `trail`. `this.navigate(id, params)` pushes a route from script. `static routerConfig` sets `root` and `fallback`. `fallback` is a route object. With none, an unknown address goes to the first route. The whole walk-through is the [routing guide](../../../library/guide/pages/routing.js).

</i0-component-readme>
