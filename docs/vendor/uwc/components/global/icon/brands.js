/*
	Brand / social glyphs, served from brands.svg. Lucide dropped its brand icons,
	so the main sprite has none: a `github` or `twitter` icon used to render
	nothing at all. The glyphs are Simple Icons (CC0-1.0), filled paths on the same
	24×24 viewBox, generated at the pinned version by `node generateBrandIcons.mjs`
	(repo root) — never hand-edit brands.svg.
	Naming. Every brand is reachable as `brand-<slug>`. A slug that does NOT
	collide with a Lucide id also resolves bare (`github`, `discord`). `x` and
	`apple` are Lucide glyphs (the close cross, the fruit), so those two brands are
	`brand-x` / `brand-apple` only, and `twitter` aliases the X logo.
	Versions. Every slug comes from BRAND_ICONS_VERSION unless BRAND_ICON_VERSIONS
	pins it to another release. The default stays put because later releases
	dropped openai, linkedin and slack; the brands they added are pinned one by one.
	A brand no Simple Icons release carries comes from the package
	BRAND_ICON_PACKAGES names, and its license notice rides into brands.svg.
*/
export const BRAND_ICONS_VERSION = '13.21.0';
/*
 * Social and AI brands, the browsers browserFamily() names, the languages and
 * tools a file can be written in (file-kind.js fileIcon maps an extension or a
 * file name to one of those), and the operating systems icon/devices.js names.
 */
export const BRAND_ICONS = [
	'almalinux',
	'alpinelinux',
	'android',
	'anthropic',
	'apple',
	'archlinux',
	'asahilinux',
	'bluesky',
	'c',
	'cachyos',
	'centos',
	'claude',
	'cplusplus',
	'css3',
	'cursor',
	'dart',
	'debian',
	'deepin',
	'deepseek',
	'discord',
	'docker',
	'dotenv',
	'dribbble',
	'elementary',
	'endeavouros',
	'facebook',
	'fedora',
	'figma',
	'firefoxbrowser',
	'freebsd',
	'gentoo',
	'git',
	'github',
	'githubcopilot',
	'gitlab',
	'gnubash',
	'go',
	'google',
	'googlechrome',
	'googlegemini',
	'graphql',
	'harmonyos',
	'homeassistant',
	'html5',
	'huggingface',
	'instagram',
	'javascript',
	'json',
	'kaios',
	'kalilinux',
	'kotlin',
	'less',
	'linkedin',
	'linux',
	'linuxmint',
	'lmstudio',
	'lua',
	'manjaro',
	'markdown',
	'mastodon',
	'medium',
	'meta',
	'mikrotik',
	'mistralai',
	'mxlinux',
	'netbsd',
	'nixos',
	'npm',
	'nvidia',
	'ollama',
	'openai',
	'openbsd',
	'openjdk',
	'openmediavault',
	'openrouter',
	'opensuse',
	'openwrt',
	'opera',
	'opnsense',
	'perplexity',
	'pfsense',
	'php',
	'popos',
	'proxmox',
	'python',
	'qnap',
	'qubesos',
	'qwen',
	'raspberrypi',
	'react',
	'reactos',
	'reddit',
	'redhat',
	'replicate',
	'rockylinux',
	'ruby',
	'rust',
	'safari',
	'sailfishos',
	'sass',
	'slack',
	'slackware',
	'solus',
	'stackoverflow',
	'steam',
	'svelte',
	'swift',
	'synology',
	'telegram',
	'tiktok',
	'toml',
	'truenas',
	'twitch',
	'typescript',
	'ubuntu',
	'unraid',
	'vmware',
	'voidlinux',
	'vuedotjs',
	'wearos',
	'whatsapp',
	'windows',
	'x',
	'xai',
	'yaml',
	'youtube',
	'zorin',
];
// Brands missing from BRAND_ICONS_VERSION, each fetched from a release that has it.
// Simple Icons 13.0.0 dropped every Microsoft mark, so windows comes from the last 12.x.
export const BRAND_ICON_VERSIONS = Object.freeze({
	cachyos: '16.34.0',
	cursor: '16.34.0',
	deepseek: '16.34.0',
	lmstudio: '16.34.0',
	mistralai: '16.34.0',
	openrouter: '16.34.0',
	qwen: '16.34.0',
	windows: '12.4.0',
});
// Brands no Simple Icons release carries: the npm package (same /icons/<slug>.svg
// layout), the symbol title, and the license notice brands.svg keeps.
export const BRAND_ICON_PACKAGES = Object.freeze({
	xai: Object.freeze({
		source: '@lobehub/icons-static-svg@1.95.1',
		title: 'xAI',
		notice: 'Lobe Icons, MIT License, Copyright (c) 2023 LobeHub, https://github.com/lobehub/lobe-icons',
	}),
});
export const BRAND_PREFIX = 'brand-';
const BRAND_SET = new Set(BRAND_ICONS);
// Lucide already owns these ids; their brands are reachable prefixed only.
const LUCIDE_OWNED = new Set([
	'apple',
	'x',
]);
const BARE_ALIASES = new Map([
	[
		'twitter',
		'x',
	],
	[
		'gemini',
		'googlegemini',
	],
	[
		'copilot',
		'githubcopilot',
	],
	[
		'mistral',
		'mistralai',
	],
	[
		'grok',
		'xai',
	],
]);
/*
 * browserFamily() names (core/environment/device.js) to their logos. Simple
 * Icons carries no Edge logo, so Edge, like an unknown family, is the globe.
 */
const BROWSER_ICONS = new Map([
	[
		'Chrome',
		'brand-googlechrome',
	],
	[
		'Firefox',
		'brand-firefoxbrowser',
	],
	[
		'Safari',
		'brand-safari',
	],
	[
		'Opera',
		'brand-opera',
	],
]);
/**
 * The ui-icon name for a browser family.
 * @param {string} family - A browserFamily() name: Chrome, Firefox, Safari, Opera, Edge or unknown.
 * @returns {string} That browser's logo, or globe for one with no logo.
 */
export function browserIcon(family) {
	return BROWSER_ICONS.get(family) || 'globe';
}
/**
 * The brands.svg symbol id for an icon name, or '' when the name is not a brand.
 * @param {string} iconName - An icon name as passed to ui-icon.
 * @returns {string} The brand slug, or '' to fall through to the Lucide sprite.
 */
export function resolveBrandIcon(iconName) {
	if (iconName.startsWith(BRAND_PREFIX)) {
		const slug = iconName.slice(BRAND_PREFIX.length);
		if (BRAND_SET.has(slug)) {
			return slug;
		}
		return '';
	}
	const aliased = BARE_ALIASES.get(iconName);
	if (aliased) {
		return aliased;
	}
	if (BRAND_SET.has(iconName) && !LUCIDE_OWNED.has(iconName)) {
		return iconName;
	}
	return '';
}
