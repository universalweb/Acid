/**
 * <i0-component name="acid-home" tag="acid-home" version="1.0.1">
 *
 * NAME: acid-home
 * TAG: acid-home
 * VERSION: 1.0.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * acid-home — the Acid overview: the hero, the install routes (pnpm
 * installs @universalweb/acid from npm, Acid is the original
 * case-sensitive npm package, and GitHub installs
 * @universalweb/utilitylib straight from its repository), usage, and a
 * card for each function category.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <acid-home></acid-home>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAcidHome } from './index.js';
 *   const host = new UIAcidHome({ cards, statLine: '416 functions · 16 categories', browseHref: '/?category=array' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-10
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/code-block/index.js';
import 'uwc/grid/index.js';
import 'uwc/icon/index.js';
import 'uwc/image/index.js';
import 'uwc/text/index.js';
import { componentHTML, WebComponent } from 'uwc';
import { GITHUB_HREF, MARK_SRC } from '../../catalog.js';
const USAGE_BODY = 'chunk([1, 2, 3, 4], 2); // [[1, 2], [3, 4]]\nisArray([]); // true';
function categoryCard(item) {
	return componentHTML`
		<a class="home-card" href=${item.href} data-direction="column" data-gap="xs">
			<span class="home-card-head" data-direction="row" data-align="center" data-gap="sm">
				<ui-icon class="home-card-icon" .state.name=${item.icon} .state.size=${'md'}></ui-icon>
				<span class="home-card-name">${item.label}</span>
				<span class="home-card-count">${item.count}</span>
			</span>
			<span class="home-card-text">${item.description}</span>
		</a>
	`;
}
export class UIAcidHome extends WebComponent {
	static url = import.meta.url;
	static styles = {
		acidHome: './index.css',
	};
	static state = {
		cards: [],
		statLine: '',
		browseHref: '/',
		tagline: 'A robust, modern, modular and async-focused JavaScript utility library for browsers, Node.js, Deno, Web Workers and Electron.',
		installSources: [
			{
				id: 'pnpm',
				label: 'pnpm',
				language: 'sh',
				code: 'pnpm add @universalweb/acid',
			},
			{
				id: 'github',
				label: 'GitHub',
				language: 'sh',
				code: 'pnpm add github:universalweb/utilitylib',
			},
			{
				id: 'og',
				label: 'Acid',
				language: 'sh',
				code: `# CASE SENSITIVE \n pnpm add Acid`,
			},
		],
		usageSources: [
			{
				id: 'scoped',
				label: '@universalweb/acid',
				language: 'js',
				code: `import { chunk, isArray } from '@universalweb/acid';\n\n${USAGE_BODY}`,
			},
			{
				id: 'og',
				label: 'Acid',
				language: 'js',
				code: `import { chunk, isArray } from 'Acid';\n\n${USAGE_BODY}`,
			},
			{
				id: 'utilitylib',
				label: '@universalweb/utilitylib',
				language: 'js',
				code: `import { chunk, isArray } from '@universalweb/utilitylib';\n\n${USAGE_BODY}`,
			},
		],
	};
	/* Coming back to the overview opens it at its top; the content scroller keeps the last page's offset otherwise. */
	onMount() {
		this.scrollIntoView({
			block: 'start',
		});
	}
	render() {
		this.html`
			<div class="home" data-direction="column" data-gap="xl">
				<header class="home-hero" data-direction="row" data-align="center" data-gap="lg" data-wrap>
					<ui-image class="home-mark"
						.state.src=${MARK_SRC}
						.state.alt=${''}
						.state.fit=${'contain'}
						.state.aspect=${'1'}
						.state.lazy=${false}></ui-image>
					<div class="home-intro" data-direction="column" data-align="start" data-gap="md">
						<h1 class="home-title"><ui-text .state.variant=${'display'}>Acid</ui-text></h1>
						<p class="home-tagline">${this.state.tagline}</p>
						<div data-direction="row" data-wrap data-align="center" data-gap="sm">
							<ui-button
								.state.text=${'Browse functions'}
								.state.trailicon=${'arrow-right'}
								.state.href=${this.state.browseHref}
								.state.variant=${'solid'}
								.state.tone=${'primary'}></ui-button>
							<ui-button
								.state.text=${'GitHub'}
								.state.leadicon=${'github'}
								.state.href=${GITHUB_HREF}
								.state.target=${'_blank'}
								.state.variant=${'outline'}></ui-button>
						</div>
						<p class="home-stat">${this.state.statLine}</p>
					</div>
				</header>
				<section class="home-section" data-direction="column" data-gap="sm" aria-labelledby="install">
					<h2 class="home-heading" id="install"><ui-text .state.variant=${'h2'}>Install</ui-text></h2>
					<ui-code-block .state.sources=${this.state.installSources}></ui-code-block>
					<p class="home-note">The pnpm tab installs <code>@universalweb/acid</code> from npm. The Acid tab is the original case-sensitive npm package. The GitHub tab installs <code>@universalweb/utilitylib</code> straight from its repository.</p>
				</section>
				<section class="home-section" data-direction="column" data-gap="sm" aria-labelledby="usage">
					<h2 class="home-heading" id="usage"><ui-text .state.variant=${'h2'}>Usage</ui-text></h2>
					<ui-code-block .state.sources=${this.state.usageSources} .state.highlight=${true}></ui-code-block>
					<p class="home-note">Import functions by name. The package entry carries the core and Node.js filesystem functions; the browser build adds the Browser helpers. Each category page lists signatures, parameters, return values and an example.</p>
					<p class="home-note">This page loads Acid, so you can open the console and try it as <code>$</code>, <code>acid</code> or <code>Acid</code>, or with <code>import('Acid')</code>.</p>
				</section>
				<section class="home-section" data-direction="column" data-gap="sm" aria-labelledby="categories">
					<h2 class="home-heading" id="categories"><ui-text .state.variant=${'h2'}>Categories</ui-text></h2>
					<ui-grid .state.columns=${0} .state.minimumColumnWidth=${'16rem'} .state.gap=${'md'}>
						${this.list('cards', categoryCard)}
					</ui-grid>
				</section>
			</div>
		`;
	}
}
customElements.define('acid-home', UIAcidHome);
