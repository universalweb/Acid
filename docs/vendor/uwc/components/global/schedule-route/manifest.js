/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `schedule-route`,
	tag: `ui-schedule-route`,
	className: `UIScheduleRoute`,
	dirName: `schedule-route`,
	version: `1.0.3`,
	description: `One resource's assignments for a day, on a map, with the gap between consecutive jobs. The page supplies travelTime when it has drive minutes. This component asks for no key.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-schedule-route
  .state.resourceId=\${'ada'}
  .state.value=\${'2026-10-13'}
  .state.items=\${this.state.stops}></ui-schedule-route>`,
			js: `// travelTime is the app's own lookup. Empty leaves the legs without drive minutes.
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
};`,
		},
		{
			title: `One stop`,
			html: `<ui-schedule-route
  .state.resourceId=\${'ada'}
  .state.value=\${'2026-10-13'}
  .state.items=\${this.state.stops}></ui-schedule-route>`,
			js: `static state = {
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
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Assignments. A stop needs an id, a date, start, end, and a point (lat and lng, coords, or position).`,
			sample: [
				{
					id: `a`,
					label: `North`,
					resourceId: `ada`,
					date: `2026-10-13`,
					start: `09:00`,
					end: `10:00`,
					lat: 40.7,
					lng: -74,
				},
				{
					id: `b`,
					label: `Midtown`,
					resourceId: `ada`,
					date: `2026-10-13`,
					start: `10:30`,
					end: `11:15`,
					lat: 40.75,
					lng: -73.98,
				},
				{
					id: `c`,
					label: `Harbor`,
					resourceId: `ada`,
					date: `2026-10-13`,
					start: `12:00`,
					end: `13:00`,
					lat: 40.68,
					lng: -74.04,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The stop id.`,
				},
				{
					name: `date`,
					type: `string`,
					description: `The ISO day. A route for one day keeps stops on that day.`,
				},
				{
					name: `start`,
					type: `string`,
					description: `The start clock.`,
				},
				{
					name: `end`,
					type: `string`,
					description: `The end clock.`,
				},
				{
					name: `resourceId`,
					type: `string`,
					optional: true,
					description: `The resource this stop belongs to. A route keeps stops whose resourceId matches its resource.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The stop name. Empty keeps the id.`,
				},
				{
					name: `lat`,
					type: `number`,
					optional: true,
					description: `Latitude. latitude is read as the same number.`,
				},
				{
					name: `lng`,
					type: `number`,
					optional: true,
					description: `Longitude. longitude and lon are read as the same number.`,
				},
				{
					name: `coords`,
					type: `object`,
					optional: true,
					description: `A point with lat and lng, when the stop has no lat of its own.`,
				},
				{
					name: `position`,
					type: `object`,
					optional: true,
					description: `A point with lat and lng, when the stop has no lat and no coords.`,
				},
				{
					name: `recurrence`,
					type: `object`,
					optional: true,
					description: `A repeat rule. freq names how often it repeats. A stop with none is that day only.`,
				},
			],
		},
		{
			name: `resourceId`,
			type: `string`,
			default: `''`,
			description: `Keeps assignments whose resourceId matches. Empty keeps every assignment on the day.`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The ISO day the route shows.`,
			sample: `2026-10-13`,
		},
		{
			name: `travelTime`,
			type: `function`,
			default: `null`,
			description: `The app's lookup from one point to the next. It returns minutes. null draws the path with no drive time.`,
		},
		{
			name: `mapItems`,
			type: `array`,
			default: `[]`,
			description: `Written from the stops. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The marker id. Empty keeps the stop id.`,
				},
				{
					name: `lat`,
					type: `number`,
					description: `Latitude.`,
				},
				{
					name: `lng`,
					type: `number`,
					description: `Longitude.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The marker name. Empty keeps the stop id.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `The clocks, start then end.`,
				},
			],
		},
		{
			name: `polylines`,
			type: `array`,
			default: `[]`,
			description: `Written from the stops. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The line id. The route writes route.`,
				},
				{
					name: `path`,
					type: `array`,
					description: `Points in order. Each point is lat and lng.`,
				},
			],
		},
		{
			name: `legs`,
			type: `array`,
			default: `[]`,
			description: `Written from consecutive stops. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The leg id, the two stop ids joined.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The two stop names.`,
				},
				{
					name: `minutes`,
					type: `number|null`,
					description: `Drive minutes. Null when the lookup has no answer.`,
				},
				{
					name: `gap`,
					type: `number|null`,
					description: `Minutes from the first stop end to the next start. Negative when they overlap. Null when a clock is missing.`,
				},
				{
					name: `conflict`,
					type: `boolean`,
					description: `True when the drive is longer than the gap.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `ASSUMPTION (cheap to revert): drive time is an INJECTED travelTime(fromCoords, toCoords) -> Promise<minutes> on state (or the \`travelTime\` instance field). Missing / rejected lookups degrade to the sequence without durations — the map still paints. Lookups are memoised per coord pair (\`lat,lng>lat,lng\`). In-flight calls for the same key share one promise. A resolved number or resolved-null is cached (the provider answered). A rejection is not — a transient miss retries on the next genuine sync. Changing either endpoint, or the travelTime function identity, misses / clears the cache. If drive minutes exceed the gap between two jobs, \`conflict\` is OR'd onto those assignment objects (the same flag overlap uses — not a parallel one).`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6211509aafcd8453b5cac60ecdbc247c44c820d269e781bf07d6819da593fcc3`,
			'index.css': `b887b3b1ad635dfb6a0942738c7eb792c1cbbdc2ba1e82870b1bfbcca9a3c890`,
			'index.js': `813e0f785dfc4a479f128bff883aaa89e090479e26f13d7ac4dab85104f10028`,
			'manifest.js': `eac9ebd27622702775c1985443c3bfe570b0ab98e49728ecba93f642ca665a5b`,
		},
	},
};
export default manifest;
