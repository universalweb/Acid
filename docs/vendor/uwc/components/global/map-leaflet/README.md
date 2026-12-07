<i0-component-readme name="map-leaflet" tag="ui-map-leaflet" version="1.0.10">

# map-leaflet — `ui-map-leaflet`

| Field | Value |
| --- | --- |
| **Tag** | `ui-map-leaflet` |
| **Class** | `UIMapLeaflet` |
| **Version** | 1.0.10 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A map host for tiles, markers, and shapes. It stays unloaded until it is on screen.

## Installation / Usage

### Basic

```html
<ui-map-leaflet
  .state.center=${this.state.center}
  .state.zoom=${8}
  .state.items=${this.state.places}
  .state.activeIndex=${this.state.picked}
  @map-leaflet:select=${this.handleSelect}></ui-map-leaflet>
```

```js
// map-leaflet:select detail.data is id, item, index.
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

### Select

```html
<button type="button" @click=${this.handlePick}>Select Ada</button>
<ui-map-leaflet
  .state.center=${this.state.center}
  .state.items=${this.state.places}
  .state.activeIndex=${this.state.picked}
  @map-leaflet:select=${this.handleSelect}></ui-map-leaflet>
```

```js
// map-leaflet:select detail.data is id, item, index.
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
handlePick() {
  this.state.picked = 'ada';
}
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `center` | object | `{ lat: 20, lng: 0 }` | Camera center, { lat, lng }.<br>`lat` number — Latitude.<br>`lng` number — Longitude. |
| `zoom` | number | `2` | Camera zoom. |
| `minZoom` | number | `0` | Closest zoom-out. |
| `maxZoom` | number | `22` | Closest zoom-in. |
| `tileUrl` | string | `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` | Tile address. The class default needs no key. |
| `tileAttribution` | string | `the tile credit line` | Credit shown on the map. The class default names the tile source. |
| `tileOptions` | Record<string, unknown> | `null` | Extra options for the tile layer, passed on unchanged to the Leaflet tile layer. null uses the host defaults. |
| `scrollWheelZoom` | boolean | `true` | The wheel zooms. |
| `dragging` | boolean | `true` | The camera can be dragged. |
| `zoomControl` | boolean | `true` | Shows the zoom control. |
| `attributionControl` | boolean | `true` | Shows the credit line. |
| `items` | array | `[]` | Markers. Each needs lat and lng, or position, plus id and label.<br>`id?` string — The record key. The index is used when it is absent.<br>`value?` string — The key when id is absent.<br>`lat?` number — Latitude. Used when position and coords are absent.<br>`lng?` number — Longitude. Used when position and coords are absent.<br>`position?` object — A { lat, lng } used when the record itself has no lat and lng.<br>`coords?` object — A { lat, lng } used when position is absent.<br>`label?` string — The name. The pin title and the popup use it.<br>`description?` string — A second line. The popup uses it when info is empty.<br>`info?` string — Popup HTML. Empty falls back to the label.<br>`active?` boolean — Draws the pin as the selected one.<br>`heading?` number — Degrees for a heading arrow.<br>`iconColor?` string — The arrow fill.<br>`marker?` string — plane draws the aircraft glyph.<br>`kind?` string — aircraft draws the aircraft glyph.<br>`opacity?` number — The pin opacity. Empty is 1.<br>`draggable?` boolean — The pin can be dragged.<br>`icon?` string — plane draws the aircraft glyph. |
| `polylines` | array | `[]` | Lines. Each is a path of { lat, lng }.<br>`id?` string — The line key. The index is used when it is absent.<br>`path?` array — Points, each a { lat, lng }. points is the same list.<br>`points?` array — Points when path is absent.<br>`strokeColor?` string — The line colour. Empty is blue.<br>`strokeWeight?` number — The line width. Empty is 3.<br>`strokeOpacity?` number — The line opacity. Empty is 0.9. |
| `polygons` | array | `[]` | Polygons. Each is a path of { lat, lng }.<br>`id?` string — The polygon key. The index is used when it is absent.<br>`path?` array — The ring, each point a { lat, lng }.<br>`points?` array — The ring when path is absent.<br>`paths?` array — Rings. The first is used when the host draws one ring.<br>`strokeColor?` string — The outline colour. Empty is indigo.<br>`strokeWeight?` number — The outline width. Empty is 2.<br>`strokeOpacity?` number — The outline opacity. Empty is 0.85.<br>`fillColor?` string — The fill colour. Empty is indigo.<br>`fillOpacity?` number — The fill opacity. Empty is 0.25. |
| `circles` | array | `[]` | Circles. Each is a center and a radius.<br>`id?` string — The circle key. The index is used when it is absent.<br>`lat?` number — The center latitude, when center is absent.<br>`lng?` number — The center longitude, when center is absent.<br>`center?` object — A { lat, lng }. The record itself is the center when this is absent.<br>`radius?` number — Meters. Empty is 1000.<br>`strokeColor?` string — The outline colour. Empty is sky.<br>`strokeWeight?` number — The outline width. Empty is 2.<br>`strokeOpacity?` number — The outline opacity. Empty is 0.85.<br>`fillColor?` string — The fill colour. Empty is sky.<br>`fillOpacity?` number — The fill opacity. Empty is 0.18. |
| `fitItems` | boolean | `false` | Frame the markers. |
| `activeIndex` | string | `''` | Id of the selected marker. A marker press writes it and emits map-leaflet:select. |
| `panOnActive` | boolean | `true` | Setting activeIndex moves the camera to that marker. |
| `showInfo` | boolean | `true` | A selected marker with a label opens a popup. |
| `loading` | boolean | `false` | Written while the host is booting. A page does not bind it. |
| `lazy` | boolean | `true` | True waits until the host is on screen before loading the engine. |
| `loaded` | boolean | `false` | False shows the status face. True boots the host. Becoming visible sets this. |
| `errorMessage` | string | `''` | Written when the host cannot boot. A page does not bind it. |
| `ready` | boolean | `false` | Written when the map instance exists. A page does not bind it. |
| `emptyLabel` | string | `'Map'` | Status label before the map is ready. |

## Events

| Name | Data |
| --- | --- |
| `map-leaflet:view` | `center: object, zoom: number, width: number, height: number, bounds: object` |
| `map-leaflet:error` | `message: string, errKind: string` |
| `map-leaflet:ready` | `center: object, zoom: number` |
| `map-leaflet:click` | `lat: number, lng: number` |
| `map-leaflet:idle` | `center: object, zoom: number, bounds: object, width: number, height: number` |
| `map-leaflet:select` | `id: string, item: object, index: number` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `getMapView()` | `object\|null` | The live camera and the container size, or null when the map is not ready. |
| `panTo(target)` | `boolean` | Move the camera to a point. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `flyTo(target, zoom?)` | `boolean` | Move the camera to a point at zoom. zoom keeps the current zoom when absent. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords.<br>`zoom?` number — The zoom to land on. |
| `setCenter(target)` | `boolean` | Set the camera center and remember it. False when the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `setZoom(zoom)` | `boolean` | Set the zoom and remember it. False when zoom is not a finite number.<br>`zoom` number — The zoom to set. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--leaflet-tile-filter` | `none` | Filter applied to the tiles. none leaves them unfiltered. |

</i0-component-readme>
