/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `map-openstreetmap`,
	tag: `ui-map-openstreetmap`,
	className: `UIMapOpenStreetMap`,
	dirName: `map-openstreetmap`,
	version: `1.0.3`,
	description: `ui-map-openstreetmap — openStreetMap-first map host (https://www.openstreetmap.org/). Extends ui-map-leaflet (CDN Leaflet engine) with OSM tile layer presets, correct attribution, Nominatim geocode, and a one-click open on openstreetmap.org. No API key required for standard public tiles.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-map-openstreetmap
  .state.center=\${this.state.center}
  .state.zoom=\${8}
  .state.layer=\${'topo'}
  .state.items=\${this.state.places}
  .state.activeIndex=\${this.state.picked}
  @map-openstreetmap:select=\${this.handleSelect}></ui-map-openstreetmap>`,
			js: `// map-openstreetmap:select detail.data is id, item, index.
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
			title: `Search a place`,
			html: `<button type="button" @click=\${this.handleSearch}>Find Greenwich</button>
<ui-map-openstreetmap
  #map
  .state.center=\${this.state.center}
  .state.zoom=\${10}
  @map-openstreetmap:select=\${this.handleFound}
  @map-openstreetmap:error=\${this.handleMissing}></ui-map-openstreetmap>`,
			js: `// map-openstreetmap:select detail.data is id, item, index. The first search hit arrives this way.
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
}`,
		},
	],
	attributes: [
		{
			name: `layer`,
			type: `string`,
			default: `'standard'`,
			values: [
				`standard`,
				`humanitarian`,
				`cyclosm`,
				`topo`,
			],
			description: `Tile preset. Anything else is standard. The preset writes tileUrl and tileAttribution while tileUrl is still a preset address, and caps maxZoom to what that server serves (19, 19, 20, 17) while maxZoom is still 22 or 0.`,
		},
		{
			name: `maxZoom`,
			type: `number`,
			default: `22`,
			description: `The layer preset writes it while it is still 22 or 0. Standard and humanitarian cap it at 19, cyclosm at 20, and topo at 17.`,
			derived: true,
		},
		{
			name: `tileUrl`,
			type: `string`,
			default: `the standard preset`,
			description: `Tile address. A page that sets its own keeps it across layer changes.`,
		},
		{
			name: `tileAttribution`,
			type: `string`,
			default: `the OpenStreetMap credit`,
			description: `Credit shown on the map. The preset writes it with tileUrl.`,
		},
		{
			name: `geocodeCountrycodes`,
			type: `string`,
			default: `''`,
			description: `Limits geocode and searchAndFly to these countries, comma-separated codes such as 'us,gb'. Empty searches everywhere.`,
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'OpenStreetMap'`,
			description: `Status label before the map is ready.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--openstreetmap-badge`,
			default: `oklch(0.55 0.12 145)`,
			description: `Color of the OSM badge in the map's corner.`,
		},
		{
			name: `--leaflet-tile-filter`,
			default: `none`,
			description: `Filter applied to the tiles.`,
		},
	],
	events: [
		{
			name: `map-openstreetmap:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
			},
		},
		{
			name: `map-openstreetmap:error`,
			data: {
				message: `string`,
				errKind: `string`,
			},
		},
		{
			name: `map-openstreetmap:click`,
			data: {
				lat: `number`,
				lng: `number`,
			},
		},
		{
			name: `map-openstreetmap:view`,
			data: {
				center: `object`,
				zoom: `number`,
				width: `number`,
				height: `number`,
				bounds: `object`,
			},
		},
		{
			name: `map-openstreetmap:idle`,
			data: {
				center: `object`,
				zoom: `number`,
				bounds: `object`,
				width: `number`,
				height: `number`,
			},
		},
		{
			name: `map-openstreetmap:ready`,
			data: {
				center: `object`,
				zoom: `number`,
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
			name: `openInOsm`,
			returns: `string`,
			description: `Open the current center and zoom on openstreetmap.org in a new tab. Returns the address.`,
		},
		{
			name: `geocode`,
			params: [
				{
					name: `query`,
					type: `string`,
					description: `The place to search.`,
				},
			],
			returns: `Promise`,
			description: `Search OpenStreetMap for a query. The promise is { ok: true, results } or { ok: false, errKind, message }.`,
		},
		{
			name: `searchAndFly`,
			params: [
				{
					name: `query`,
					type: `string`,
					description: `The place to search.`,
				},
			],
			returns: `Promise`,
			description: `Search for a query and fly to the first hit. No hit emits an error and does not move. The promise is the geocode result.`,
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Every other key, and the camera methods, are ui-map-leaflet's: center, zoom, items, polylines, polygons, circles, fitItems, activeIndex, lazy, loaded. Events use the map-openstreetmap: prefix, not map-leaflet:. geocode(query) returns { ok, results } from the public OpenStreetMap search, and searchAndFly(query) flies to the first hit. That service asks for light use; production volume wants a search server of your own. openInOsm() opens the current view on openstreetmap.org.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d8df37fffc38bdeda2bed7ec5be83201314fca148a100b4d1cf4588c9a7c7dc8`,
			'index.css': `f57484fd73a979c9545c9ddbf861f33c561527e58c869268962cb207aba97409`,
			'index.js': `16a5482ccec7f559ac26b8e490624fa8d4fe8836d0fd5fc1fb08dc183a618fdf`,
			'manifest.js': `e75ddbd7aedc7d5d6d3d0d208d6aedb93d0bc0955d09353763276fdb7a8757ad`,
		},
	},
};
export default manifest;
