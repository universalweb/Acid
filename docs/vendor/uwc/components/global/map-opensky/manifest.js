/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `map-opensky`,
	tag: `ui-map-opensky`,
	className: `UIMapOpensky`,
	dirName: `map-opensky`,
	version: `1.0.2`,
	description: `A map host that can draw live aircraft next to the page's own markers. It stays unloaded until it is on screen.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-map-opensky
  .state.center=\${this.state.center}
  .state.zoom=\${8}
  .state.items=\${this.state.places}
  .state.activeIndex=\${this.state.picked}
  @map-opensky:select=\${this.handleSelect}></ui-map-opensky>`,
			js: `// map-opensky:select detail.data is id, item, index.
// The page supplies the traffic account. This example leaves it empty.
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
}`,
		},
		{
			title: `Places only`,
			html: `<ui-map-opensky
  .state.center=\${this.state.center}
  .state.zoom=\${8}
  .state.showTraffic=\${false}
  .state.items=\${this.state.places}></ui-map-opensky>`,
			js: `static state = {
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
};`,
		},
	],
	attributes: [
		{
			name: `center`,
			type: `object`,
			default: `{ lat: 20, lng: 0 }`,
			description: `Camera center, { lat, lng }.`,
			sample: {
				lat: 51.47,
				lng: -0.46,
			},
			fields: [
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
			],
		},
		{
			name: `zoom`,
			type: `number`,
			default: `2`,
			sample: 8,
			description: `Camera zoom.`,
		},
		{
			name: `tileAttribution`,
			type: `string`,
			default: `the tile credit and the aircraft credit`,
			description: `Credit shown on the map.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The page's markers. Each needs lat and lng, or position, plus id and label. Aircraft are separate.`,
			sample: [
				{
					id: `ada`,
					label: `Ada`,
					lat: 51.47,
					lng: -0.45,
				},
				{
					id: `lhr`,
					label: `Heathrow`,
					lat: 51.47,
					lng: -0.4543,
				},
				{
					id: `meet`,
					label: `Gate meetup`,
					lat: 51.47,
					lng: -0.46,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The record key. The index is used when it is absent.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The key when id is absent.`,
				},
				{
					name: `lat`,
					type: `number`,
					optional: true,
					description: `Latitude. Used when position and coords are absent.`,
				},
				{
					name: `lng`,
					type: `number`,
					optional: true,
					description: `Longitude. Used when position and coords are absent.`,
				},
				{
					name: `position`,
					type: `object`,
					optional: true,
					description: `A { lat, lng } used when the record itself has no lat and lng.`,
				},
				{
					name: `coords`,
					type: `object`,
					optional: true,
					description: `A { lat, lng } used when position is absent.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name. The pin title and the popup use it.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line. The popup uses it when info is empty.`,
				},
				{
					name: `info`,
					type: `string`,
					optional: true,
					description: `Popup HTML. Empty falls back to the label.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `Draws the pin as the selected one.`,
				},
				{
					name: `heading`,
					type: `number`,
					optional: true,
					description: `Degrees for a heading arrow.`,
				},
				{
					name: `iconColor`,
					type: `string`,
					optional: true,
					description: `The arrow fill.`,
				},
				{
					name: `marker`,
					type: `string`,
					optional: true,
					description: `plane draws the aircraft glyph.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `aircraft draws the aircraft glyph.`,
				},
				{
					name: `opacity`,
					type: `number`,
					optional: true,
					description: `The pin opacity. Empty is 1.`,
				},
				{
					name: `draggable`,
					type: `boolean`,
					optional: true,
					description: `The pin can be dragged.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `plane draws the aircraft glyph.`,
				},
			],
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'OpenSky Network'`,
			description: `Status label before the map is ready.`,
		},
		{
			name: `showTraffic`,
			type: `boolean`,
			default: `true`,
			description: `Draws live aircraft inside the camera. False keeps only items.`,
		},
		{
			name: `pollMs`,
			type: `number`,
			default: `12000`,
			description: `How often aircraft are requested, in milliseconds, once the map is up and on screen.`,
		},
		{
			name: `maxTraffic`,
			type: `number`,
			default: `400`,
			description: `Cap on aircraft markers.`,
		},
		{
			name: `trafficItems`,
			type: `array`,
			default: `[]`,
			description: `Written from the aircraft feed. A page does not bind it.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The place key. icao24, then callsign, then the index, when it is absent.`,
				},
				{
					name: `lat`,
					type: `number`,
					optional: true,
					description: `Latitude. position or coords can carry it instead.`,
				},
				{
					name: `lng`,
					type: `number`,
					optional: true,
					description: `Longitude. position or coords can carry it instead.`,
				},
				{
					name: `position`,
					type: `object`,
					optional: true,
					description: `A { lat, lng } used when lat and lng are absent.`,
				},
				{
					name: `coords`,
					type: `object`,
					optional: true,
					description: `A { lat, lng } used when position is absent.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name. callsign, name, or title is used when it is absent.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `The kind key. Empty is default.`,
				},
				{
					name: `marker`,
					type: `string`,
					optional: true,
					description: `The pin glyph. The kind supplies it when this is empty.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The pin tone. The kind supplies it when this is empty.`,
				},
				{
					name: `heading`,
					type: `number`,
					optional: true,
					description: `Degrees. The host arrow uses it.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line, also the list meta when meta is empty.`,
				},
				{
					name: `meta`,
					type: `string`,
					optional: true,
					description: `The list row second line.`,
				},
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `A label fallback.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `A label fallback.`,
				},
				{
					name: `callsign`,
					type: `string`,
					optional: true,
					description: `A label and id fallback.`,
				},
				{
					name: `icao24`,
					type: `string`,
					optional: true,
					description: `An id fallback.`,
				},
			],
		},
		{
			name: `trafficLoading`,
			type: `boolean`,
			default: `false`,
			description: `Written while an aircraft request is in flight. A page does not bind it.`,
		},
		{
			name: `trafficError`,
			type: `string`,
			default: `''`,
			description: `Written when an aircraft request fails. A page does not bind it.`,
		},
		{
			name: `trafficUpdated`,
			type: `number`,
			default: `0`,
			description: `Written as the time of the last aircraft payload. A page does not bind it.`,
		},
		{
			name: `apiUser`,
			type: `string`,
			default: `''`,
			description: `The page supplies the traffic account name. Leave it empty here.`,
		},
		{
			name: `apiPassword`,
			type: `string`,
			default: `''`,
			description: `The page supplies the traffic account password. Leave it empty here.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--leaflet-tile-filter`,
			default: `none`,
			description: `Filter applied to the tiles. none leaves them unfiltered.`,
		},
	],
	events: [
		{
			name: `map-opensky:view`,
			data: {
				center: `object`,
				zoom: `number`,
				width: `number`,
				height: `number`,
				bounds: `object`,
			},
		},
		{
			name: `map-opensky:error`,
			data: {
				message: `string`,
				errKind: `string`,
			},
		},
		{
			name: `map-opensky:ready`,
			data: {
				center: `object`,
				zoom: `number`,
			},
		},
		{
			name: `map-opensky:click`,
			data: {
				lat: `number`,
				lng: `number`,
			},
		},
		{
			name: `map-opensky:idle`,
			data: {
				center: `object`,
				zoom: `number`,
				bounds: `object`,
				width: `number`,
				height: `number`,
			},
		},
		{
			name: `map-opensky:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
			},
		},
		{
			name: `map-opensky:traffic`,
			data: {
				items: `array`,
				count: `number`,
				bounds: `object`,
				recovered: `boolean`,
			},
		},
	],
	methods: [
		{
			name: `getMapView`,
			returns: `object|null`,
			description: `The live camera and the container size, or null when the map is not ready.`,
		},
		{
			name: `panTo`,
			params: [
				{
					name: `target`,
					type: `object`,
					description: `A { lat, lng }, or a record with position or coords.`,
				},
			],
			returns: `boolean`,
			description: `Move the camera to a point. False when the map is not ready or the point is missing.`,
		},
		{
			name: `flyTo`,
			params: [
				{
					name: `target`,
					type: `object`,
					description: `A { lat, lng }, or a record with position or coords.`,
				},
				{
					name: `zoom`,
					type: `number`,
					optional: true,
					description: `The zoom to land on.`,
				},
			],
			returns: `boolean`,
			description: `Move the camera to a point at zoom. zoom keeps the current zoom when absent. False when the map is not ready or the point is missing.`,
		},
		{
			name: `setCenter`,
			params: [
				{
					name: `target`,
					type: `object`,
					description: `A { lat, lng }, or a record with position or coords.`,
				},
			],
			returns: `boolean`,
			description: `Set the camera center and remember it. False when the point is missing.`,
		},
		{
			name: `setZoom`,
			params: [
				{
					name: `zoom`,
					type: `number`,
					description: `The zoom to set.`,
				},
			],
			returns: `boolean`,
			description: `Set the zoom and remember it. False when zoom is not a finite number.`,
		},
		{
			name: `refreshTraffic`,
			returns: `Promise`,
			description: `Load aircraft in the current view. A hidden map, or one with traffic off, returns at once.`,
		},
		{
			name: `openInOpensky`,
			returns: `string`,
			description: `Open the OpenSky map in a new tab. Returns the address.`,
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `357925d446692fa352fb772629449a843ec0c69adc17665c5ae10762d89f6fe0`,
			'index.css': `282661d7e66ce6898f3b85ea7d4a140d53e3c2d7d794edcb3dba68abe7477fde`,
			'index.js': `daf60c161530559feb094158b7f16456453ea9bfcaf1093f25ae91482d396d0d`,
			'manifest.js': `d52ea1f43497c878d158c1efe5c2c2616631fc0b87da260d89a73ca05b193ced`,
		},
	},
};
export default manifest;
