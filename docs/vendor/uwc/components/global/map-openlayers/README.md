<i0-component-readme name="map-openlayers" tag="ui-map-openlayers" version="1.0.10">

# map-openlayers — `ui-map-openlayers`

| Field | Value |
| --- | --- |
| **Tag** | `ui-map-openlayers` |
| **Class** | `UIMapOpenLayers` |
| **Version** | 1.0.10 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-map-openlayers — A map drawn with OpenLayers, with markers and shapes, on OpenStreetMap tiles that need no key. It is a blank-slate map host that loads OpenLayers from a CDN. Same app-facing surface as ui-map-leaflet / ui-map-google: markers as `items`, polylines/polygons/circles, two-way `activeIndex`, fit/pan/fly, escape hatch `getMap()` / `getOpenLayers()`.

## Installation / Usage

### Basic

```html
<ui-map-openlayers
  .state.center=${this.state.center}
  .state.zoom=${8}
  .state.items=${this.state.places}
  .state.activeIndex=${this.state.picked}
  @map-openlayers:select=${this.handleSelect}></ui-map-openlayers>
```

```js
// map-openlayers:select detail.data is id, item, index.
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
    {
      id: 'bea',
      label: 'Bea',
      lat: 51.5,
      lng: -0.12,
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}
```

## Examples

### A route line

```html
<ui-map-openlayers
  .state.items=${this.state.stops}
  .state.polylines=${this.state.route}
  .state.fitItems=${true}
  @map-openlayers:click=${this.handleClick}></ui-map-openlayers>
```

```js
// map-openlayers:click detail.data is lat, lng. A press on a marker or a shape emits map-openlayers:select instead.
static state = {
  point: null,
  stops: [
    {
      id: 'start',
      label: 'Start',
      lat: 51.47,
      lng: -0.45,
    },
    {
      id: 'end',
      label: 'End',
      lat: 51.5,
      lng: -0.12,
    },
  ],
  route: [
    {
      id: 'leg',
      path: [
        {
          lat: 51.47,
          lng: -0.45,
        },
        {
          lat: 51.5,
          lng: -0.12,
        },
      ],
    },
  ],
};
handleClick(domEvent) {
  this.state.point = domEvent.detail.data;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `center` | object | `{ lat: 20, lng: 0 }` | Camera center, { lat, lng }. A drag or zoom by the user writes it back, and the map then ignores a parent re-bind until setCenter or flyTo.<br>`lat` number — Latitude.<br>`lng` number — Longitude. |
| `zoom` | number | `2` | Camera zoom. The user's zoom writes it back. |
| `minZoom` | number | `0` | Closest zoom-out. |
| `maxZoom` | number | `22` | Closest zoom-in. |
| `tileUrl` | string | `''` | An XYZ tile address template. Empty uses the public OpenStreetMap tiles, which need no key. |
| `tileAttribution` | string | `''` | Credit shown on the map. Empty uses the tile source's own credit. |
| `items` | array | `[]` | Markers. Each needs lat and lng, or position, or coords, plus id and label.<br>`id?` string — The record key. The index is used when it is absent.<br>`value?` string — The key when id is absent.<br>`lat?` number — Latitude. Used when position and coords are absent.<br>`lng?` number — Longitude. Used when position and coords are absent.<br>`position?` object — A { lat, lng } used when the record itself has no lat and lng.<br>`coords?` object — A { lat, lng } used when position is absent.<br>`label?` string — The name carried on the record. |
| `polylines` | array | `[]` | Lines. Each is { id, path, strokeColor?, strokeWeight? }. path, or points, is a list of two or more { lat, lng }.<br>`id?` string — The line key.<br>`path?` array — Two or more { lat, lng }.<br>`points?` array — The path when path is absent.<br>`strokeColor?` string — The line colour. Empty is blue.<br>`strokeWeight?` number — The line width. Empty is 3. |
| `polygons` | array | `[]` | Polygons. Each is { id, path, strokeColor?, strokeWeight?, fillColor? }. path, or points, is a list of three or more { lat, lng }.<br>`id?` string — The polygon key.<br>`path?` array — Three or more { lat, lng }.<br>`points?` array — The ring when path is absent.<br>`paths?` array — Rings. The first is drawn.<br>`strokeColor?` string — The outline colour. Empty is indigo.<br>`strokeWeight?` number — The outline width. Empty is 2.<br>`fillColor?` string — The fill. Empty is indigo at a quarter. |
| `circles` | array | `[]` | Circles. Each is { id, lat, lng, radius } or { id, center, radius }. radius is in meters, 1000 when missing.<br>`id?` string — The circle key.<br>`lat?` number — The center latitude.<br>`lng?` number — The center longitude.<br>`center?` object — A { lat, lng }.<br>`radius?` number — Meters. Empty is 1000.<br>`strokeColor?` string — The outline colour. Empty is sky.<br>`strokeWeight?` number — The outline width. Empty is 2.<br>`fillColor?` string — The fill. Empty is sky at a low opacity. |
| `fitItems` | boolean | `false` | Frames the markers when they change. |
| `activeIndex` | string | `''` | Id of the selected marker. A press on a marker or a shape writes its id and emits map-openlayers:select. |
| `panOnActive` | boolean | `true` | Setting activeIndex moves the camera to that marker. |
| `lazy` | boolean | `true` | True waits until the host is on screen before loading the engine. |
| `loaded` | boolean | `false` | False shows the status face. True boots the engine. Becoming visible sets this. |
| `emptyLabel` | string | `'Map'` | Status label before the map is ready. |
| `loading` | boolean | `false` | Written while the engine is booting. A page does not bind it. |
| `errorMessage` | string | `''` | Written when the engine cannot boot. A page does not bind it. |
| `ready` | boolean | `false` | Written when the map instance exists. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `map-openlayers:select` | `id: string, item: object, index: number` |
| `map-openlayers:click` | `lat: number, lng: number` |
| `map-openlayers:view` | `center: object, zoom: number, width: number, height: number, bounds: object` |
| `map-openlayers:idle` | `center: object, zoom: number, width: number, height: number, bounds: object` |
| `map-openlayers:ready` | `center: object, zoom: number` |
| `map-openlayers:error` | `message: string, errKind: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `getMapView()` | `object\|null` | The live camera and the container size, or null when the map is not ready. |
| `panTo(target)` | `boolean` | Move the camera to a point. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `flyTo(target, zoom?)` | `boolean` | Move the camera to a point at zoom. zoom keeps the current zoom when absent. False when the map is not ready or the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords.<br>`zoom?` number — The zoom to land on. |
| `setCenter(target)` | `boolean` | Set the camera center and remember it. False when the point is missing.<br>`target` object — A { lat, lng }, or a record with position or coords. |
| `setZoom(zoom)` | `boolean` | Set the zoom and remember it. False when zoom is not a finite number.<br>`zoom` number — The zoom to set. |

## Camera methods

panTo(point), flyTo(point, zoom), setCenter(point), setZoom(zoom) and fitToItems(padding) move the camera from script. getMap() and getOpenLayers() return the engine's own map and namespace once ready is true.

</i0-component-readme>
