<i0-component-readme name="map-openstreetmap" tag="ui-map-openstreetmap" version="1.0.3">

# map-openstreetmap — `ui-map-openstreetmap`

| Field | Value |
| --- | --- |
| **Tag** | `ui-map-openstreetmap` |
| **Class** | `UIMapOpenStreetMap` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-map-openstreetmap — openStreetMap-first map host (https://www.openstreetmap.org/). Extends ui-map-leaflet (CDN Leaflet engine) with OSM tile layer presets, correct attribution, Nominatim geocode, and a one-click open on openstreetmap.org. No API key required for standard public tiles.

## Installation / Usage

### Basic

```html
<ui-map-openstreetmap
  .state.center=${this.state.center}
  .state.zoom=${8}
  .state.layer=${'topo'}
  .state.items=${this.state.places}
  .state.activeIndex=${this.state.picked}
  @map-openstreetmap:select=${this.handleSelect}></ui-map-openstreetmap>
```

```js
// map-openstreetmap:select detail.data is id, item, index.
static state = {
  picked: '',
  center: {
    lat: 51.47,
    lng: -0.46,
  },
  places: [
    {
      id: 'ada',
      label: 'Ada',
      lat: 51.47,
      lng: -0.45,
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}
```

## Examples

### Search a place

```html
<button type="button" @click=${this.handleSearch}>Find Greenwich</button>
<ui-map-openstreetmap
  #map
  .state.center=${this.state.center}
  .state.zoom=${10}
  @map-openstreetmap:select=${this.handleFound}
  @map-openstreetmap:error=${this.handleMissing}></ui-map-openstreetmap>
```

```js
// map-openstreetmap:select detail.data is id, item, index. The first search hit arrives this way.
// map-openstreetmap:error detail.data is message, errKind. No hit is errKind empty-results.
static state = {
  found: '',
  missing: '',
  center: {
    lat: 51.5,
    lng: -0.12,
  },
};
handleSearch() {
  this.refs.map.searchAndFly('Greenwich');
}
handleFound(domEvent) {
  this.state.found = domEvent.detail.data.item.label;
}
handleMissing(domEvent) {
  this.state.missing = domEvent.detail.data.message;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `layer` | string | `'standard'` | Tile preset. Anything else is standard. The preset writes tileUrl and tileAttribution while tileUrl is still a preset address, and caps maxZoom to what that server serves (19, 19, 20, 17) while maxZoom is still 22 or 0.<br>Values: `'standard'`, `'humanitarian'`, `'cyclosm'`, `'topo'` |
| `maxZoom` | number | `22` | The layer preset writes it while it is still 22 or 0. Standard and humanitarian cap it at 19, cyclosm at 20, and topo at 17. |
| `tileUrl` | string | `the standard preset` | Tile address. A page that sets its own keeps it across layer changes. |
| `tileAttribution` | string | `the OpenStreetMap credit` | Credit shown on the map. The preset writes it with tileUrl. |
| `geocodeCountrycodes` | string | `''` | Limits geocode and searchAndFly to these countries, comma-separated codes such as 'us,gb'. Empty searches everywhere. |
| `emptyLabel` | string | `'OpenStreetMap'` | Status label before the map is ready. |

## Events

| Name | Data |
| --- | --- |
| `map-openstreetmap:select` | `id: string, item: object, index: number` |
| `map-openstreetmap:error` | `message: string, errKind: string` |
| `map-openstreetmap:click` | `lat: number, lng: number` |
| `map-openstreetmap:view` | `center: object, zoom: number, width: number, height: number, bounds: object` |
| `map-openstreetmap:idle` | `center: object, zoom: number, bounds: object, width: number, height: number` |
| `map-openstreetmap:ready` | `center: object, zoom: number` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `getMapView()` | `object\|null` | The live camera and the container size, or null when the map is not ready. |
| `panTo(target)` | `boolean` | Move the camera to a point. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `flyTo(target, zoom?)` | `boolean` | Move the camera to a point at zoom. zoom keeps the current zoom when absent. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords.<br>`zoom?` number — The zoom to land on. |
| `setCenter(target)` | `boolean` | Set the camera center and remember it. False when the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `setZoom(zoom)` | `boolean` | Set the zoom and remember it. False when zoom is not a finite number.<br>`zoom` number — The zoom to set. |
| `openInOsm()` | `string` | Open the current center and zoom on openstreetmap.org in a new tab. Returns the address. |
| `geocode(query)` | `Promise` | Search OpenStreetMap for a query. The promise is { ok: true, results } or { ok: false, errKind, message }.<br>`query` string — The place to search. |
| `searchAndFly(query)` | `Promise` | Search for a query and fly to the first hit. No hit emits an error and does not move. The promise is the geocode result.<br>`query` string — The place to search. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--openstreetmap-badge` | `oklch(0.55 0.12 145)` | Color of the OSM badge in the map's corner. |
| `--leaflet-tile-filter` | `none` | Filter applied to the tiles. |

## Notes

Every other key, and the camera methods, are ui-map-leaflet's: center, zoom, items, polylines, polygons, circles, fitItems, activeIndex, lazy, loaded. Events use the map-openstreetmap: prefix, not map-leaflet:. geocode(query) returns { ok, results } from the public OpenStreetMap search, and searchAndFly(query) flies to the first hit. That service asks for light use; production volume wants a search server of your own. openInOsm() opens the current view on openstreetmap.org.

</i0-component-readme>
