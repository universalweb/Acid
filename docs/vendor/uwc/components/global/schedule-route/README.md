<i0-component-readme name="schedule-route" tag="ui-schedule-route" version="1.0.3">

# schedule-route — `ui-schedule-route`

| Field | Value |
| --- | --- |
| **Tag** | `ui-schedule-route` |
| **Class** | `UIScheduleRoute` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One resource's assignments for a day, on a map, with the gap between consecutive jobs. The page supplies travelTime when it has drive minutes. This component asks for no key.

## Installation / Usage

### Basic

```html
<ui-schedule-route
  .state.resourceId=${'ada'}
  .state.value=${'2026-10-13'}
  .state.items=${this.state.stops}></ui-schedule-route>
```

```js
// travelTime is the app's own lookup. Empty leaves the legs without drive minutes.
static state = {
  stops: [
    {
      id: 'a',
      label: 'North',
      resourceId: 'ada',
      date: '2026-10-13',
      start: '09:00',
      end: '10:00',
      lat: 40.7,
      lng: -74,
    },
    {
      id: 'b',
      label: 'South',
      resourceId: 'ada',
      date: '2026-10-13',
      start: '11:00',
      end: '12:00',
      lat: 40.71,
      lng: -74.01,
    },
  ],
};
```

## Examples

### One stop

```html
<ui-schedule-route
  .state.resourceId=${'ada'}
  .state.value=${'2026-10-13'}
  .state.items=${this.state.stops}></ui-schedule-route>
```

```js
static state = {
  stops: [
    {
      id: 'a',
      label: 'North',
      resourceId: 'ada',
      date: '2026-10-13',
      start: '09:00',
      end: '10:00',
      lat: 40.7,
      lng: -74,
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Assignments. A stop needs an id, a date, start, end, and a point (lat and lng, coords, or position).<br>`id` string — The stop id.<br>`date` string — The ISO day. A route for one day keeps stops on that day.<br>`start` string — The start clock.<br>`end` string — The end clock.<br>`resourceId?` string — The resource this stop belongs to. A route keeps stops whose resourceId matches its resource.<br>`label?` string — The stop name. Empty keeps the id.<br>`lat?` number — Latitude. latitude is read as the same number.<br>`lng?` number — Longitude. longitude and lon are read as the same number.<br>`coords?` object — A point with lat and lng, when the stop has no lat of its own.<br>`position?` object — A point with lat and lng, when the stop has no lat and no coords.<br>`recurrence?` object — A repeat rule. freq names how often it repeats. A stop with none is that day only. |
| `resourceId` | string | `''` | Keeps assignments whose resourceId matches. Empty keeps every assignment on the day. |
| `value` | string | `''` | The ISO day the route shows. |
| `travelTime` | function | `null` | The app's lookup from one point to the next. It returns minutes. null draws the path with no drive time. |
| `mapItems` | array | `[]` | Written from the stops. A page does not bind it.<br>`id?` string — The marker id. Empty keeps the stop id.<br>`lat` number — Latitude.<br>`lng` number — Longitude.<br>`label` string — The marker name. Empty keeps the stop id.<br>`description?` string — The clocks, start then end. |
| `polylines` | array | `[]` | Written from the stops. A page does not bind it.<br>`id` string — The line id. The route writes route.<br>`path` array — Points in order. Each point is lat and lng. |
| `legs` | array | `[]` | Written from consecutive stops. A page does not bind it.<br>`id` string — The leg id, the two stop ids joined.<br>`label` string — The two stop names.<br>`minutes` number\|null — Drive minutes. Null when the lookup has no answer.<br>`gap` number\|null — Minutes from the first stop end to the next start. Negative when they overlap. Null when a clock is missing.<br>`conflict` boolean — True when the drive is longer than the gap. |

## Notes

ASSUMPTION (cheap to revert): drive time is an INJECTED travelTime(fromCoords, toCoords) -> Promise<minutes> on state (or the `travelTime` instance field). Missing / rejected lookups degrade to the sequence without durations — the map still paints. Lookups are memoised per coord pair (`lat,lng>lat,lng`). In-flight calls for the same key share one promise. A resolved number or resolved-null is cached (the provider answered). A rejection is not — a transient miss retries on the next genuine sync. Changing either endpoint, or the travelTime function identity, misses / clears the cache. If drive minutes exceed the gap between two jobs, `conflict` is OR'd onto those assignment objects (the same flag overlap uses — not a parallel one).

</i0-component-readme>
