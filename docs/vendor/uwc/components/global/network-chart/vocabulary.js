/*
 * The network chart's built-in tables. A caller's record for a known word
 * merges over the built-in record one field at a time, and a new word adds
 * a record, so a host renames, recolours, re-tiers or adds an entry without
 * restating the rest.
 *
 * skills/uwc/network-chart.md lists these keys and record shapes as
 * the standard an AI tool writes to. A record-shape change edits that
 * file in the same commit and bumps its version.
 */
const QUIET = 'color-mix(in oklch, var(--text-muted) 60%, transparent)';
/*
 * The toolbar's kind filter, in this order. A kind with no category is
 * filed under other.
 */
export const CATEGORIES = {
	edge: {
		word: 'Edge',
	},
	security: {
		word: 'Security',
	},
	core: {
		word: 'Core',
	},
	compute: {
		word: 'Compute',
	},
	services: {
		word: 'Services',
	},
	endpoints: {
		word: 'Endpoints',
	},
	power: {
		word: 'Power',
	},
	other: {
		word: 'Other',
	},
};
/*
 * One record per device kind: its word, its icon, the tier it sits at and
 * its category. Tier 0 is the outside world and each tier sits one rank
 * further in: the edge, the security perimeter, the core, the access layer,
 * the hosts, then what runs on or hangs off a host. A compact kind draws as
 * a pill.
 */
export const KINDS = {
	internet: {
		word: 'Internet',
		icon: 'globe',
		tier: 0,
		category: 'edge',
	},
	cloud: {
		word: 'Cloud',
		icon: 'cloud',
		tier: 0,
		category: 'edge',
	},
	modem: {
		word: 'Modem',
		icon: 'cable',
		tier: 1,
		category: 'edge',
	},
	router: {
		word: 'Router',
		icon: 'router',
		tier: 1,
		category: 'edge',
	},
	firewall: {
		word: 'Firewall',
		icon: 'brick-wall',
		tier: 2,
		category: 'security',
	},
	vpn: {
		word: 'VPN gateway',
		icon: 'globe-lock',
		tier: 2,
		category: 'security',
	},
	ids: {
		word: 'IDS / IPS',
		icon: 'scan-eye',
		tier: 2,
		category: 'security',
	},
	proxy: {
		word: 'Proxy',
		icon: 'shield-half',
		tier: 2,
		category: 'security',
	},
	'core-switch': {
		word: 'Core switch',
		icon: 'network',
		tier: 3,
		category: 'core',
	},
	'wireless-controller': {
		word: 'Wireless controller',
		icon: 'radio-tower',
		tier: 3,
		category: 'core',
	},
	switch: {
		word: 'Switch',
		icon: 'ethernet-port',
		tier: 4,
		category: 'core',
	},
	'load-balancer': {
		word: 'Load balancer',
		icon: 'split',
		tier: 4,
		category: 'core',
	},
	'access-point': {
		word: 'Access point',
		icon: 'wifi',
		tier: 5,
		category: 'core',
	},
	server: {
		word: 'Server',
		icon: 'server',
		tier: 5,
		category: 'compute',
	},
	hypervisor: {
		word: 'Hypervisor',
		icon: 'server-cog',
		tier: 5,
		category: 'compute',
	},
	storage: {
		word: 'Storage',
		icon: 'hard-drive',
		tier: 5,
		category: 'compute',
	},
	'ai-server': {
		word: 'AI server',
		icon: 'brain',
		tier: 5,
		category: 'compute',
	},
	gpu: {
		word: 'GPU node',
		icon: 'microchip',
		tier: 5,
		category: 'compute',
	},
	vm: {
		word: 'Virtual machine',
		icon: 'box',
		tier: 6,
		category: 'compute',
		density: 'compact',
	},
	container: {
		word: 'Container',
		icon: 'container',
		tier: 6,
		category: 'compute',
		density: 'compact',
	},
	dns: {
		word: 'DNS',
		icon: 'signpost',
		tier: 5,
		category: 'services',
	},
	dhcp: {
		word: 'DHCP',
		icon: 'hash',
		tier: 5,
		category: 'services',
	},
	directory: {
		word: 'Directory',
		icon: 'book-user',
		tier: 5,
		category: 'services',
	},
	database: {
		word: 'Database',
		icon: 'database',
		tier: 5,
		category: 'services',
	},
	web: {
		word: 'Web server',
		icon: 'app-window',
		tier: 5,
		category: 'services',
	},
	mail: {
		word: 'Mail server',
		icon: 'mail',
		tier: 5,
		category: 'services',
	},
	monitoring: {
		word: 'Monitoring',
		icon: 'activity',
		tier: 5,
		category: 'services',
	},
	backup: {
		word: 'Backup',
		icon: 'archive',
		tier: 5,
		category: 'services',
	},
	siem: {
		word: 'SIEM',
		icon: 'radar',
		tier: 5,
		category: 'services',
	},
	desktop: {
		word: 'Desktop',
		icon: 'monitor',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	laptop: {
		word: 'Laptop',
		icon: 'laptop',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	phone: {
		word: 'Desk phone',
		icon: 'phone',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	mobile: {
		word: 'Mobile',
		icon: 'smartphone',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	tablet: {
		word: 'Tablet',
		icon: 'tablet',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	printer: {
		word: 'Printer',
		icon: 'printer',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	camera: {
		word: 'Camera',
		icon: 'cctv',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	iot: {
		word: 'IoT device',
		icon: 'cpu',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	display: {
		word: 'Display',
		icon: 'tv',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	client: {
		word: 'Client',
		icon: 'monitor-smartphone',
		tier: 6,
		category: 'endpoints',
		density: 'compact',
	},
	ups: {
		word: 'UPS',
		icon: 'battery-charging',
		tier: 5,
		category: 'power',
	},
	pdu: {
		word: 'PDU',
		icon: 'plug-zap',
		tier: 5,
		category: 'power',
	},
};
/*
 * One record per link medium, in the shape the org chart paints an edge
 * from. A link has no direction, so both ends speak the same phrase. Copper,
 * the common cable, is the quiet line, and every other medium takes its own
 * colour and dash.
 */
export const MEDIA = {
	copper: {
		word: 'Copper',
		phrase: 'copper link to',
		inverse: 'copper link to',
		color: QUIET,
		dash: 'none',
	},
	fiber: {
		word: 'Fiber',
		phrase: 'fiber link to',
		inverse: 'fiber link to',
		color: 'var(--chart-series-4)',
		dash: 'none',
	},
	trunk: {
		word: 'Trunk',
		phrase: 'trunk to',
		inverse: 'trunk to',
		color: 'var(--chart-series-6)',
		dash: 'none',
	},
	bond: {
		word: 'Bond',
		phrase: 'bonded link to',
		inverse: 'bonded link to',
		color: 'var(--chart-series-1)',
		dash: 'none',
	},
	wan: {
		word: 'WAN',
		phrase: 'WAN circuit to',
		inverse: 'WAN circuit to',
		color: 'var(--chart-series-2)',
		dash: 'none',
	},
	wifi: {
		word: 'Wi-Fi',
		phrase: 'wireless link to',
		inverse: 'wireless link to',
		color: 'var(--chart-series-1)',
		dash: '0.25rem 0.3rem',
	},
	vpn: {
		word: 'VPN tunnel',
		phrase: 'VPN tunnel to',
		inverse: 'VPN tunnel to',
		color: 'var(--chart-series-6)',
		dash: '0.7rem 0.3rem',
	},
	serial: {
		word: 'Serial',
		phrase: 'serial line to',
		inverse: 'serial line to',
		color: QUIET,
		dash: '0.1rem 0.3rem',
	},
	virtual: {
		word: 'Virtual',
		phrase: 'virtual link to',
		inverse: 'virtual link to',
		color: 'var(--chart-series-4)',
		dash: '0.45rem 0.3rem',
	},
};
/*
 * One record per status, for a device and for a link. A status with a dash
 * also repaints every link that carries it, in its colour and that dash, so
 * a broken link never reads by colour alone. up and down are the words an
 * interface reports.
 */
export const STATUSES = {
	online: {
		word: 'Online',
		icon: 'circle-check',
		color: 'var(--color-success)',
		tone: 'success',
	},
	up: {
		word: 'Up',
		icon: 'circle-check',
		color: 'var(--color-success)',
		tone: 'success',
	},
	degraded: {
		word: 'Degraded',
		icon: 'triangle-alert',
		color: 'var(--color-warning)',
		tone: 'warning',
		dash: '0.5rem 0.25rem',
	},
	maintenance: {
		word: 'Maintenance',
		icon: 'wrench',
		color: 'var(--color-info)',
		tone: 'info',
		dash: '0.6rem 0.2rem 0.15rem 0.2rem',
	},
	offline: {
		word: 'Offline',
		icon: 'circle-x',
		color: 'var(--color-danger)',
		tone: 'danger',
		dash: '0.15rem 0.3rem',
	},
	down: {
		word: 'Down',
		icon: 'circle-x',
		color: 'var(--color-danger)',
		tone: 'danger',
		dash: '0.15rem 0.3rem',
	},
	unknown: {
		word: 'Unknown',
		icon: 'circle-help',
		color: 'var(--text-muted)',
		tone: 'neutral',
	},
};
/*
 * The fields the inspector lists, in order: the key a record holds, the
 * words beside it, and number when the value is a number. section is the
 * heading of the group the field is listed under; the groups keep the order
 * their first field has, and a field with no section goes under the Details
 * words. mono sets a value in figures that line up (an address), copy makes
 * the value a copy button, and long gives the field lines to wrap onto (a
 * note). unit follows the value when it is read and sits inside the input
 * when it is edited: the labels are set in capitals, which would turn Mb/s
 * into MB/s. A link field's words fill {0} with the name of the device the link
 * starts at and {1} with the one it ends at. A host passes its own list to
 * show its own fields. Kind, status and medium are picked from menus, not
 * listed here.
 *
 * These records are the data shape an AI tool writes for the chart.
 * A record-shape change edits skills/uwc/network-chart.md in the same
 * commit and bumps its version.
 */
export const DEVICE_FIELDS = [
	{
		key: 'label',
		label: 'Name',
		section: 'Identity',
	},
	{
		key: 'vendor',
		label: 'Vendor',
		section: 'Identity',
	},
	{
		key: 'model',
		label: 'Model',
		section: 'Identity',
	},
	{
		key: 'os',
		label: 'OS',
		section: 'Identity',
	},
	{
		key: 'address',
		label: 'Address',
		section: 'Addressing',
		mono: true,
		copy: true,
	},
	{
		key: 'hostname',
		label: 'Host name',
		section: 'Addressing',
		mono: true,
		copy: true,
	},
	{
		key: 'mac',
		label: 'MAC',
		section: 'Addressing',
		mono: true,
		copy: true,
	},
	{
		key: 'subnet',
		label: 'Subnet',
		section: 'Addressing',
		mono: true,
	},
	{
		key: 'vlan',
		label: 'VLAN',
		section: 'Addressing',
	},
	{
		key: 'dns',
		label: 'DNS',
		section: 'Addressing',
		mono: true,
		copy: true,
	},
	{
		key: 'site',
		label: 'Site',
		section: 'Placement',
	},
	{
		key: 'zone',
		label: 'Zone',
		section: 'Placement',
	},
	{
		key: 'rack',
		label: 'Rack',
		section: 'Placement',
	},
	{
		key: 'tier',
		label: 'Tier',
		section: 'Placement',
		number: true,
	},
	{
		key: 'notes',
		label: 'Notes',
		section: 'Notes',
		long: true,
	},
];
export const LINK_FIELDS = [
	{
		key: 'label',
		label: 'Label',
		section: 'Link',
	},
	{
		key: 'speed',
		label: 'Speed',
		section: 'Link',
		number: true,
		unit: 'Mb/s',
	},
	{
		key: 'utilization',
		label: 'Utilization',
		section: 'Link',
		number: true,
		unit: '%',
	},
	{
		key: 'fromPort',
		label: 'Port on {0}',
		section: 'Ports',
		mono: true,
	},
	{
		key: 'toPort',
		label: 'Port on {1}',
		section: 'Ports',
		mono: true,
	},
];
export const GROUP_FIELDS = [
	{
		key: 'label',
		label: 'Name',
		section: 'Group',
	},
	{
		key: 'cidr',
		label: 'Address range',
		section: 'Group',
		mono: true,
		copy: true,
	},
	{
		key: 'vlanId',
		label: 'VLAN ID',
		section: 'Group',
		number: true,
	},
	{
		key: 'notes',
		label: 'Notes',
		section: 'Notes',
		long: true,
	},
];
/*
 * One record per group kind. The word names the toolbar choice, and a
 * device's field of the same name holds the id of the group it belongs to.
 * A group record's own icon and tone win over its kind's.
 */
export const GROUP_KINDS = {
	site: {
		word: 'Site',
		icon: 'building-2',
		tone: 'neutral',
	},
	zone: {
		word: 'Zone',
		icon: 'shield',
		tone: 'accent',
	},
	subnet: {
		word: 'Subnet',
		icon: 'network',
		tone: 'info',
	},
	vlan: {
		word: 'VLAN',
		icon: 'tags',
		tone: 'accent',
	},
	rack: {
		word: 'Rack',
		icon: 'rows-3',
		tone: 'neutral',
	},
};
