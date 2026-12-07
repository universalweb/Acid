/**
 * <i0-component name="code-block" tag="ui-code-block" version="1.10.6">
 *
 * NAME: code-block
 * TAG: ui-code-block
 * VERSION: 1.10.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Read-only example code. Dedented text, a language glyph, and Copy.
 * Several sources put a tab strip in the bar, and a tab change moves
 * only the code. compact draws one line: a shaded language mark, the
 * source folded onto one line under an adaptive inline fade, and Copy
 * at the end. expandable adds an unfold button past Copy that shows
 * every line under the one line. output shows what the code printed,
 * under the code, with outputStatus on its bar. Run stays hidden until
 * run is true or a pass is set. A linter, a speller, and a styler are
 * optional host functions. Their results merge into one line index,
 * then the template paints that index.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-code-block
 *   .state.code=${this.state.source}
 *   .state.language=${'js'}></ui-code-block>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   source: 'const total = 12;',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * code-block:run { value:string }
 * code-block:ready { summary:object }
 * code-block:error { pass:string, message:string }
 * code-block:change { id:string, previousId:string }
 * code-block:toggle { expanded }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/copy-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/tabs/index.js';
import {
	panelSwitchFrames,
	playPanelIn,
	playPanelOut,
	settlePanelOut,
	WebComponent,
} from 'uwc';
import { aiStatusView } from 'uwc/ai-tool-call/status.js';
import { originIsInteractive } from 'uwc/core/behaviors/grabPan.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { highlightTokens } from 'uwc/core/format/highlightTokens.js';
import { lastSegment } from 'uwc/core/format/text.js';
import {
	isArray,
	isEmpty,
	isError,
	isFunction,
	isPlainObject,
	isString,
} from 'uwc/core/utilities.js';
import { languageColor, languageIcon } from 'uwc/file-kind.js';
import { UICodeLine } from './line.js';
import { buildIndex } from './model.js';
function lineKey(line) {
	return String(line.number);
}
// One tab of the strip: the source's label, else its language.
function sourceTab(source) {
	return {
		id: source.id,
		label: source.label || source.language || 'code',
	};
}
function sourceHasId(source) {
	return source?.id === this.id;
}
/*
 * How long a tab change waits for the pass that paints the next file. A slower
 * pass (a linter still loading) lets the body enter with the file as plain
 * text, and its rows replace that text when it lands.
 */
const SWAP_PASS_WAIT = 180;
function passWaitExecutor(accept) {
	setTimeout(accept, SWAP_PASS_WAIT);
}
/*
 * The end fade rides the scroller's scroll timeline. An engine without one
 * would keep a static fade on every block, so it takes none.
 */
const ADAPTIVE_FADE = globalThis.CSS?.supports?.('animation-timeline: scroll()') === true;
/*
 * Strip the common leading indentation off a code string so example code
 * authored inside a template literal (which carries the source's own nesting)
 * renders flush. Leading blank lines and all trailing whitespace are trimmed;
 * the smallest leading-whitespace run among the remaining non-blank lines is
 * removed from every line, preserving relative indentation.
 */
function dedentCode(source) {
	const raw = String(source ?? '').replace(/^\n+|\s+$/g, '');
	if (!raw) {
		return '';
	}
	const lines = raw.split('\n');
	let minIndent = Infinity;
	for (let index = 0; index < lines.length; index += 1) {
		const line = lines[index];
		if (line.trim() === '') {
			continue;
		}
		const indent = line.length - line.trimStart().length;
		if (indent < minIndent) {
			minIndent = indent;
		}
	}
	if (!Number.isFinite(minIndent) || minIndent === 0) {
		return lines.join('\n');
	}
	const out = new Array(lines.length);
	for (let index = 0; index < lines.length; index += 1) {
		out[index] = lines[index].slice(minIndent);
	}
	return out.join('\n');
}
/*
 * The compact line: each line of the source trimmed, blank lines dropped,
 * and the rest joined by one space. A split stays linear on any input; a
 * regex over the whitespace round each break backtracks on a long run.
 */
function singleLine(source) {
	const lines = source.split('\n');
	const lineCount = lines.length;
	const kept = [];
	for (let index = 0; index < lineCount; index += 1) {
		const line = lines[index].trim();
		if (line !== '') {
			kept.push(line);
		}
	}
	return kept.join(' ');
}
function errorText(error) {
	if (isError(error) && error.message !== '') {
		return error.message;
	}
	return 'Check failed';
}
function issueList(result) {
	if (isArray(result)) {
		return result;
	}
	if (isPlainObject(result) && isArray(result.issues)) {
		return result.issues;
	}
	return [];
}
function relativeLuminance(color) {
	const bytes = colorBytes(String(color || '').trim());
	if (!bytes) {
		return 1;
	}
	const weights = [
		0.2126,
		0.7152,
		0.0722,
	];
	let sum = 0;
	for (let index = 0; index < 3; index += 1) {
		let channel = bytes[index] / 255;
		if (channel <= 0.04045) {
			channel /= 12.92;
		} else {
			channel = ((channel + 0.055) / 1.055) ** 2.4;
		}
		sum += weights[index] * channel;
	}
	return sum;
}
function colorBytes(color) {
	const rgb = (/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/).exec(color);
	if (rgb) {
		return [
			Number(rgb[1]),
			Number(rgb[2]),
			Number(rgb[3]),
		];
	}
	const hex = (/^#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/).exec(color);
	if (!hex) {
		return null;
	}
	const body = hex[1];
	if (body.length === 3) {
		return [
			Number.parseInt(`${body[0]}${body[0]}`, 16),
			Number.parseInt(`${body[1]}${body[1]}`, 16),
			Number.parseInt(`${body[2]}${body[2]}`, 16),
		];
	}
	return [
		Number.parseInt(body.slice(0, 2), 16),
		Number.parseInt(body.slice(2, 4), 16),
		Number.parseInt(body.slice(4, 6), 16),
	];
}
function opaqueColor(color) {
	const text = String(color || '').trim();
	if (text === '' || text === 'transparent') {
		return false;
	}
	const alpha = (/rgba\(\s*[\d.]+[,\s]+[\d.]+[,\s]+[\d.]+(?:[,\s/]+)([\d.]+)/).exec(text);
	if (!alpha) {
		return true;
	}
	return Number(alpha[1]) > 0;
}
/**
 * `<ui-code-block>` — read-only example code. Plain mode is one text node.
 * A plugin or highlight paints one row per source line from the merged index.
 */
export class UICodeBlock extends WebComponent {
	static url = import.meta.url;
	static styles = {
		codeBlock: './index.css',
	};
	static state = {
		code: '',
		language: '',
		// Replaces the language in the title. A filepath with no name fills this.
		filename: '',
		// Shown on a thin bar under the title. Its last segment is the name when filename is empty.
		filepath: '',
		/*
		 * Files of one example, a tab each: { id, label, code, language }. Two
		 * or more put a tab strip in the bar, and a tab change moves only the
		 * code. One shows like code and language. Empty uses code and language.
		 */
		sources: [],
		// Id of the source to show. Empty shows the first.
		activeSource: '',
		wrap: false,
		// One line: a language mark, the source scrolling, and Copy.
		compact: false,
		// compact only: an unfold button past Copy shows every line under the one line.
		expandable: false,
		// compact only: every line shows under the one line. The unfold button writes it.
		expanded: false,
		// What the source printed when it ran. It shows under the code, as text.
		output: '',
		// The run's status word (running, done, error) on the output bar.
		outputStatus: '',
		highlight: false,
		run: false,
		// The source stays behind Show, and no pass runs until it opens.
		collapsed: false,
		// The Show/Hide control is only its icon. The tooltip says Show or Hide.
		toggleIcon: false,
		// The source area is open. A closed area keeps its rows until the fold ends.
		bodyOpen: false,
		// The unfolded lines are on the page. They stay until the fold back ends.
		unfolded: false,
		linter: null,
		speller: null,
		styler: null,
		annotationPlace: 'mix',
		spellcheck: false,
		// The source is a field. Edits emit code-block:input { code }.
		editable: false,
		languageColor: true,
		canvas: '',
		indexed: false,
		lines: [],
		summary: null,
		gutterDigits: 2,
		gutterInk: 'dark',
		fg: '',
		bg: '',
		entered: true,
		// The source on screen. It trails activeSource while the code leaves.
		shownSource: '',
		// The strip's tabs, { id, label } per source.
		sourceTabs: [],
	};
	// The name last taken from filepath. A different filename is the host's.
	derivedFilename = '';
	pass = 0;
	passAborts = null;
	// The last pass that painted. A tab change reads it to see whether its pass landed in time.
	paintedPass = 0;
	/*
	 * The running halves of a tab change and whether one is under way. The
	 * count names the change in flight: a disconnect moves it on, so a change
	 * still waiting on its pass stops at its next step.
	 */
	sourceLeave = null;
	sourceEnter = null;
	sourceGlide = null;
	sourceSwitching = false;
	sourceSwap = 0;
	// The next pass keeps the rows' intro off: a tab change moves the body instead.
	quietIntro = false;
	get displayCode() {
		return dedentCode(this.sourceCode());
	}
	async onConnect() {
		super.onConnect();
		if (this.sampleInkTick == null) {
			this.sampleInkTick = () => {
				this.sampleGutterInk();
			};
		}
		this.observe([
			'code',
			'language',
			'highlight',
			'linter',
			'speller',
			'styler',
			'annotationPlace',
			'spellcheck',
			'collapsed',
		], this.schedulePass);
		this.observe([
			'filepath',
			'filename',
		], this.syncFileName);
		this.syncFileName();
		this.observe('sources', this.syncSources);
		this.observe('activeSource', this.swapSource);
		this.observe('expanded', this.syncUnfold);
		this.observeGlobal('theme', this.sampleGutterInk);
		// A block that starts closed can close again. An open sample has no toggle.
		if (this.state.collapsed === true) {
			this.folds = true;
			this.state.bodyOpen = false;
		} else {
			this.state.bodyOpen = true;
		}
		// A block that starts expanded shows every line at once.
		if (this.state.expanded === true) {
			this.state.unfolded = true;
		}
		// A first paint or a reconnect shows the active source at once.
		this.syncSourceTabs();
		this.state.shownSource = this.activeSourceId();
		await this.schedulePass();
	}
	onDisconnect() {
		this.sourceSwap += 1;
		this.sourceLeave?.cancel();
		this.sourceEnter?.cancel();
		this.sourceGlide?.cancel();
		this.sourceLeave = null;
		this.sourceEnter = null;
		this.sourceGlide = null;
		this.sourceSwitching = false;
	}
	onRendered() {
		this.sampleGutterInk();
		this.syncEditor();
	}
	// A focused field keeps its caret. An outside change of code fills it.
	syncEditor() {
		if (this.state.editable !== true) {
			return;
		}
		const editor = this.shadowRoot.querySelector('.code-block-editor');
		if (!editor || this.shadowRoot.activeElement === editor) {
			return;
		}
		const next = this.displayCode;
		if (editor.value !== next) {
			editor.value = next;
		}
	}
	handleEditorInput(domEvent) {
		const value = domEvent.target.value;
		if (value === this.state.code) {
			return;
		}
		this.state.code = value;
		this.emit('code-block:input', {
			code: value,
		});
	}
	handleEditorKey(domEvent) {
		if (domEvent.key !== 'Tab' || this.state.editable !== true) {
			return;
		}
		domEvent.preventDefault();
		const editor = domEvent.target;
		const start = editor.selectionStart;
		editor.setRangeText('\t', start, editor.selectionEnd, 'end');
		editor.dispatchEvent(new Event('input', {
			bubbles: true,
		}));
	}
	/*
	 * The source on screen, else the first. Without sources the block shows
	 * code and language.
	 */
	shownEntry() {
		const sources = this.state.sources;
		if (!isArray(sources) || sources.length === 0) {
			return null;
		}
		return sources.find(sourceHasId, {
			id: this.state.shownSource,
		}) ?? sources[0];
	}
	sourceCode() {
		const entry = this.shownEntry();
		return entry ? entry.code : this.state.code;
	}
	sourceLanguage() {
		const entry = this.shownEntry();
		if (!entry) {
			return this.state.language;
		}
		return isString(entry.language) ? entry.language : '';
	}
	languageName() {
		return this.sourceLanguage() || 'code';
	}
	/*
	 * A filepath with no filename supplies the name: the last segment,
	 * extension included. A filename the host set stays, including across a
	 * later path.
	 */
	syncFileName() {
		const filePath = isString(this.state.filepath) ? this.state.filepath : '';
		if (filePath === '') {
			this.derivedFilename = '';
			return;
		}
		const current = isString(this.state.filename) ? this.state.filename : '';
		if (!isEmpty(current) && current !== this.derivedFilename) {
			return;
		}
		const next = lastSegment(filePath);
		this.derivedFilename = next;
		if (current === next) {
			return;
		}
		this.state.filename = next;
	}
	// The shown file's name, else the block's. Empty when neither is set.
	shownFileName() {
		const entryName = this.shownEntry()?.filename;
		if (isString(entryName) && !isEmpty(entryName)) {
			return entryName;
		}
		if (isString(this.state.filename) && !isEmpty(this.state.filename)) {
			return this.state.filename;
		}
		return '';
	}
	// The shown file's path, else the block's. Empty when neither is set.
	shownFilePath() {
		const entryPath = this.shownEntry()?.filepath;
		if (isString(entryPath) && !isEmpty(entryPath)) {
			return entryPath;
		}
		if (isString(this.state.filepath) && !isEmpty(this.state.filepath)) {
			return this.state.filepath;
		}
		return '';
	}
	hasFileName() {
		return this.shownFileName() !== '';
	}
	// The title is the file name when one is set, and the language otherwise.
	blockTitle() {
		const fileName = this.shownFileName();
		if (fileName !== '') {
			return fileName;
		}
		return this.languageName();
	}
	showsFileName() {
		if (this.hasSourceTabs()) {
			return false;
		}
		return this.hasFileName();
	}
	hasSource(id) {
		return isArray(this.state.sources) && this.state.sources.some(sourceHasId, {
			id,
		});
	}
	hasSourceTabs() {
		return isArray(this.state.sources) && this.state.sources.length > 1;
	}
	// The source activeSource names, else the first, else empty.
	activeSourceId() {
		if (this.hasSource(this.state.activeSource)) {
			return this.state.activeSource;
		}
		return this.state.sources?.[0]?.id ?? '';
	}
	sourceIndex(id) {
		return this.state.sources.findIndex(sourceHasId, {
			id,
		});
	}
	// 1 moves toward a later tab, -1 toward an earlier one.
	sourceDirection(id) {
		return this.sourceIndex(id) < this.sourceIndex(this.state.shownSource) ? -1 : 1;
	}
	// The strip's tabs follow the sources. A shown source that left the list gives way at once.
	syncSourceTabs() {
		const sources = isArray(this.state.sources) ? this.state.sources : [];
		this.state.sourceTabs = sources.map(sourceTab);
		if (!this.hasSource(this.state.shownSource)) {
			this.state.shownSource = this.activeSourceId();
		}
	}
	/*
	 * New sources can move the active source without a write to activeSource:
	 * a reorder, a first source that changed, or an asked id that arrives
	 * late. The swap brings the body to it, and does nothing when they agree.
	 */
	syncSources() {
		this.syncSourceTabs();
		this.schedulePass();
		this.swapSource();
	}
	// A swap whose change was moved on (a disconnect) or whose host left stops here.
	swapStale(swap) {
		return swap !== this.sourceSwap || !this.isConnected;
	}
	/*
	 * A tab change moves only the code. The body leaves, the pass paints the
	 * next source, then the body enters while its height glides from the old
	 * code's to the new. The frame and the bar stay put. The target is read
	 * again once the body is gone, so presses made while it leaves become one
	 * change, and one made later runs when this one is done: the last tab
	 * pressed wins.
	 */
	async swapSource() {
		if (this.sourceSwitching || this.activeSourceId() === this.state.shownSource) {
			return;
		}
		const body = this.refs.code_body;
		if (!body || !this.isRendered || !this.isConnected) {
			this.state.shownSource = this.activeSourceId();
			this.schedulePass();
			return;
		}
		this.sourceSwap += 1;
		const swap = this.sourceSwap;
		this.sourceSwitching = true;
		this.sourceLeave = playPanelOut(body, panelSwitchFrames({
			mode: 'blur',
			direction: this.sourceDirection(this.activeSourceId()),
		}));
		await settlePanelOut(this.sourceLeave);
		if (this.swapStale(swap)) {
			return;
		}
		const next = this.activeSourceId();
		const motion = panelSwitchFrames({
			mode: 'blur',
			direction: this.sourceDirection(next),
		});
		const fromSize = body.getBoundingClientRect().height;
		this.sourceGlide?.cancel();
		this.sourceGlide = this.holdBody(body, fromSize);
		this.state.shownSource = next;
		await this.paintShownSource();
		await this.nextFrame();
		if (this.swapStale(swap)) {
			return;
		}
		this.sourceLeave?.cancel();
		this.sourceEnter?.cancel();
		this.sourceLeave = null;
		this.sourceEnter = playPanelIn(body, motion);
		this.sourceGlide = this.glideBody(body, fromSize, motion);
		this.sourceSwitching = false;
		if (this.activeSourceId() !== this.state.shownSource) {
			this.swapSource();
		}
	}
	/*
	 * Runs the pass for the source just shown, without the rows' intro, and
	 * waits up to SWAP_PASS_WAIT for it. When it has not painted by then, the
	 * rows still hold the last file, so the face drops to plain text of the
	 * new one; the pass brings the rows back when it lands.
	 */
	async paintShownSource() {
		this.quietIntro = true;
		const passing = this.schedulePass();
		const pass = this.pass;
		await Promise.race([
			passing,
			new Promise(passWaitExecutor),
		]);
		if (this.paintedPass !== pass && this.state.indexed === true) {
			this.state.indexed = false;
		}
	}
	/*
	 * The body keeps the old code's height while the next file paints, so the
	 * frame never shows the new height for a frame before the glide starts.
	 */
	holdBody(body, size) {
		if (prefersReducedMotion()) {
			return null;
		}
		return body.animate([
			{
				blockSize: `${size}px`,
			},
			{
				blockSize: `${size}px`,
			},
		], {
			duration: 1,
			fill: 'forwards',
		});
	}
	/*
	 * The body's height glides from the old code's to the new on the enter's
	 * clock. Under the hold the body's box is the old height, so the new one is
	 * read from its content. The body clips (index.css), and the glide leaves
	 * no height behind. Reduced motion swaps the height at once.
	 */
	glideBody(body, fromSize, motion) {
		this.sourceGlide?.cancel();
		if (prefersReducedMotion()) {
			return null;
		}
		const toSize = body.scrollHeight;
		if (Math.abs(toSize - fromSize) < 1) {
			return null;
		}
		return body.animate([
			{
				blockSize: `${fromSize}px`,
			},
			{
				blockSize: `${toSize}px`,
			},
		], {
			duration: motion.inMs,
			easing: motion.inEase,
		});
	}
	/*
	 * The strip's own event stops here. The block names the source to show
	 * and says so; swapSource moves the code.
	 */
	handleSourceChange(domEvent) {
		domEvent.stopPropagation();
		const id = domEvent.detail?.data?.id;
		if (!this.hasSource(id)) {
			return;
		}
		const previousId = this.activeSourceId();
		const hidden = this.state.collapsed === true;
		if (id === previousId) {
			if (hidden) {
				this.revealSource();
			}
			return;
		}
		/*
		 * A closed body has nothing to move. The show fold is the motion, and
		 * the pass paints the tab just chosen. An open body keeps the swap.
		 */
		if (hidden) {
			this.state.shownSource = id;
		}
		this.state.activeSource = id;
		this.emit('code-block:change', {
			id,
			previousId,
		});
		if (hidden) {
			this.revealSource();
		}
	}
	/*
	 * One source names its language. Several put a tab strip there instead.
	 * The strip is remote and draws no panel: the block's body is the panel.
	 * Each branch is its own literal, because htmlElement keeps one element
	 * per call site.
	 */
	languageLabel() {
		if (this.hasSourceTabs()) {
			// The strip's hover is its own business; the block's events are code-block:*.
			return this.htmlElement`
				<ui-tabs class="code-block-tabs"
					.state.contentMode=${'remote'}
					.state.variant=${'pill'}
					.state.frame=${false}
					.state.indicatorMotion=${'stretch'}
					.state.size=${'xs'}
					.state.items=${this.state.sourceTabs}
					.state.activeIndex=${this.activeSourceId}
					@tabs:change=${this.handleSourceChange}
					@tabs:hover=${stopEvent}></ui-tabs>
			`;
		}
		return this.htmlElement`<span class="codeblock-title truncate">${this.blockTitle}</span>`;
	}
	// With tabs the body is the tab panel, named by the source it shows.
	bodyRole() {
		return this.hasSourceTabs() ? 'tabpanel' : null;
	}
	bodyTabIndex() {
		return this.hasSourceTabs() ? '0' : null;
	}
	bodyAria() {
		if (!this.hasSourceTabs()) {
			return null;
		}
		return {
			label: this.shownEntry()?.label || this.languageName(),
		};
	}
	languageMark() {
		return languageIcon(this.sourceLanguage());
	}
	languageStyle() {
		if (this.state.languageColor === false) {
			return null;
		}
		const color = languageColor(this.sourceLanguage());
		if (color === '') {
			return null;
		}
		return {
			color,
		};
	}
	canvasName() {
		if (this.state.canvas === 'night') {
			return 'night';
		}
		return null;
	}
	kindCount(kind) {
		const summary = this.state.summary;
		if (!summary || !summary.byKind) {
			return 0;
		}
		return summary.byKind[kind] || 0;
	}
	errorTone() {
		if (this.kindCount('error') > 0) {
			return 'danger';
		}
		return 'default';
	}
	warningTone() {
		if (this.kindCount('warning') > 0) {
			return 'warning';
		}
		return 'default';
	}
	spellingTone() {
		if (this.kindCount('spelling') > 0) {
			return 'warning';
		}
		return 'default';
	}
	frameStyle() {
		const digits = this.state.gutterDigits;
		const style = {
			'--code-gutter-digits': String(digits),
			'--code-gutter-width': `calc(${digits} * 1ch + 2 * var(--space-2))`,
			'--code-white-space': this.state.wrap === true ? 'pre-wrap' : 'pre',
		};
		if (this.state.bg !== '') {
			style.background = this.state.bg;
			style['--code-block-fill'] = this.state.bg;
		}
		if (this.state.fg !== '') {
			style.color = this.state.fg;
			style['--text-main'] = this.state.fg;
		}
		return style;
	}
	/*
	 * A long line runs under a fade at the end edge while more of it can
	 * scroll, so the scroller cuts it, not the frame. Wrapped code has nothing
	 * to scroll and takes none.
	 */
	scrollFadeClass() {
		if (!ADAPTIVE_FADE || this.state.wrap === true) {
			return '';
		}
		return ' scroll-fade-inline-end scroll-fade-adaptive';
	}
	/*
	 * The compact line scrolls on the inline axis, so both edges fade. A line
	 * that fits shows neither.
	 */
	compactPreClass() {
		if (!ADAPTIVE_FADE) {
			return 'code-block-pre';
		}
		return 'code-block-pre scroll-fade-inline scroll-fade-adaptive';
	}
	/*
	 * A brand glyph when the language has one. The generic code-file glyph is
	 * not a language, so the mark prints the name instead.
	 */
	compactBrand() {
		const icon = languageIcon(this.sourceLanguage());
		if (icon === 'file-code') {
			return '';
		}
		return icon;
	}
	compactFileGlyph() {
		if (this.compactBrand() === '') {
			return '';
		}
		return this.htmlElement`<ui-icon .state.name=${this.languageMark} .state.size=${'xs'} style=${this.languageStyle}></ui-icon>`;
	}
	compactMark() {
		if (this.hasFileName()) {
			return this.htmlElement`
				<span class="code-block-mark" data-file>
					${this.compactFileGlyph}
					<span class="codeblock-title truncate">${this.blockTitle}</span>
				</span>
			`;
		}
		if (this.compactBrand() === '') {
			return this.htmlElement`
				<span class="code-block-mark"><span class="codeblock-title truncate">${this.blockTitle}</span></span>
			`;
		}
		return this.htmlElement`
			<span class="code-block-mark" aria-label=${this.languageName}>
				<ui-icon .state.name=${this.languageMark} .state.size=${'xs'} style=${this.languageStyle}></ui-icon>
			</span>
		`;
	}
	pathBar() {
		const filePath = this.shownFilePath();
		if (filePath === '') {
			return null;
		}
		return this.htmlElement`<div class="code-block-path truncate" tooltip=${filePath}>${filePath}</div>`;
	}
	renderCompact() {
		this.html`
			<figure class="code-block" data-compact #code_block data-gutter-ink=${this.inkName} data-canvas=${this.canvasName} ?data-expanded=${this.state.expanded}>
				<div class="code-block-line" data-direction="row" data-align="stretch">
					${this.compactMark}
					<pre class=${this.compactPreClass}><code class="code-block-code">^text${this.compactCode}</code></pre>
					<ui-copy-button
						class="code-block-copy"
						tooltip="Copy"
						.state.value=${this.displayCode}
						.state.display=${'icon'}
						.state.variant=${'ghost'}
						.state.size=${'xs'}>
					</ui-copy-button>
					${this.expandButton}
				</div>
				${this.unfoldBody}
				${this.outputSection}
			</figure>
		`;
	}
	// The one line holds no line break. Copy still copies the source as written.
	compactCode() {
		return singleLine(this.displayCode);
	}
	/*
	 * The unfold button is the line's last control, past Copy. The line keeps
	 * its room while every line shows, so the button stays under the pointer
	 * for the press that folds them back.
	 */
	expandButton() {
		if (this.state.expandable !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-button
				class="code-block-expand"
				.state.leadicon=${this.expandIcon}
				.state.tooltip=${this.expandTip}
				.state.expanded=${this.expandedWord}
				.state.variant=${'ghost'}
				.state.size=${'xs'}
				@button:click=${this.handleExpandClick}>
			</ui-button>
		`;
	}
	expandIcon() {
		return this.state.expanded === true ? 'fold-vertical' : 'unfold-vertical';
	}
	expandTip() {
		return this.state.expanded === true ? 'Fold to one line' : 'Show every line';
	}
	// ui-button mirrors the word onto aria-expanded.
	expandedWord() {
		return this.state.expanded === true ? 'true' : 'false';
	}
	handleExpandClick() {
		const expanded = this.state.expanded !== true;
		this.state.expanded = expanded;
		this.emit('code-block:toggle', {
			expanded,
		});
	}
	/*
	 * Every line, under the one line. The area folds open and shut as one
	 * box on the collapse grid, and its hairline folds with it. The lines go
	 * on the page as it opens and leave when the fold back ends.
	 */
	unfoldBody() {
		if (this.state.expandable !== true && this.state.expanded !== true && this.state.unfolded !== true) {
			return null;
		}
		return this.htmlElement`
			<div
				class="code-block-unfold"
				#unfold_body
				data-collapse
				data-collapse-fade
				?data-open=${this.state.expanded}
				?inert=${this.state.expanded !== true}
				@transitionend=${this.handleUnfoldEnd}>
				<div data-collapse-inner>
					${this.unfoldFace}
				</div>
			</div>
		`;
	}
	unfoldFace() {
		if (this.state.unfolded !== true) {
			return '';
		}
		return this.codeFace();
	}
	/*
	 * Unfolding puts every line on the page as the fold opens. The rows skip
	 * their intro: the area is the thing that moves. Folding back keeps them
	 * until the fold ends.
	 */
	syncUnfold() {
		if (this.state.expanded === true) {
			this.assignState({
				unfolded: true,
				entered: true,
			});
			return;
		}
		if (this.foldIsInstant(this.refs.unfold_body)) {
			this.state.unfolded = false;
		}
	}
	handleUnfoldEnd(domEvent) {
		if (!this.foldEnded(domEvent, this.refs.unfold_body) || this.state.expanded === true) {
			return;
		}
		this.state.unfolded = false;
	}
	// The printout as text. A value that is not a string shows nothing.
	outputValue() {
		return isString(this.state.output) ? this.state.output : '';
	}
	outputWord() {
		return isString(this.state.outputStatus) ? this.state.outputStatus : '';
	}
	hasOutputText() {
		return this.outputValue() !== '';
	}
	/*
	 * What the code printed, under the code: a region of the same frame, a
	 * hairline and a bar over the text. Text that arrives later folds open
	 * under the bar. A block with no output and no status has no region.
	 */
	outputSection() {
		if (this.outputValue() === '' && this.outputWord() === '') {
			return null;
		}
		return this.htmlElement`
			<section class="code-block-output" aria-label="Output">
				<div class="code-block-bar code-block-output-bar" data-direction="row" data-align="center" data-justify="between" data-gap="sm">
					<span class="code-block-output-title">Output</span>
					${this.outputMark}
				</div>
				<div class="code-block-output-body" data-collapse data-collapse-fade ?data-open=${this.hasOutputText}>
					<div data-collapse-inner>
						${this.outputText}
					</div>
				</div>
			</section>
		`;
	}
	// The status is a shape, a word and its tone, never the colour alone.
	outputMark() {
		if (this.outputWord() === '') {
			return null;
		}
		return this.htmlElement`
			<span class="code-block-output-status" data-direction="row" data-align="center" data-gap="xs" data-tone=${this.outputTone} role="status">
				<ui-icon .state.name=${this.outputIcon} .state.size=${'xs'} .state.spin=${this.outputSpins}></ui-icon>
				<span class="code-block-output-word">${this.outputLabel}</span>
			</span>
		`;
	}
	outputIcon() {
		return aiStatusView(this.outputWord()).icon;
	}
	outputLabel() {
		return aiStatusView(this.outputWord()).label;
	}
	outputSpins() {
		return aiStatusView(this.outputWord()).spin === true;
	}
	outputTone() {
		return aiStatusView(this.outputWord()).tone;
	}
	outputText() {
		if (this.outputValue() === '') {
			return null;
		}
		return this.htmlElement`<pre class=${this.outputPreClass}><code class="code-block-output-code">^text${this.outputValue}</code></pre>`;
	}
	// A long printout scrolls inside its bound, under the shared adaptive fade.
	outputPreClass() {
		if (!ADAPTIVE_FADE) {
			return 'code-block-output-pre';
		}
		return 'code-block-output-pre scroll-fade scroll-fade-adaptive';
	}
	preClass() {
		return `code-block-pre${this.scrollFadeClass()}`;
	}
	// The fade's scroll animations and the intro share one property, so the fade waits for the intro to end.
	rowsClass() {
		if (this.state.entered === false) {
			return 'code-block-rows animation-fade-in-up';
		}
		return `code-block-rows${this.scrollFadeClass()}`;
	}
	inkName() {
		return this.state.gutterInk === 'light' ? 'light' : 'dark';
	}
	codeFace() {
		if (this.state.editable === true) {
			if (this.state.bodyOpen !== true) {
				return '';
			}
			return this.htmlElement`
				<textarea class="code-block-editor" spellcheck="false" aria-label="Example source" @keydown=${this.handleEditorKey} @input=${this.handleEditorInput}></textarea>
			`;
		}
		if (this.state.bodyOpen !== true && this.state.indexed !== true) {
			return '';
		}
		if (this.state.indexed === true) {
			return this.htmlElement`
				<div class="code-block-frame" #code_frame style=${this.frameStyle}>
					<div class="code-gutter-base" aria-hidden="true"></div>
					<div class=${this.rowsClass} ?data-wrap=${this.state.wrap} @animationend=${this.handleIntroEnd}>
						${this.list('lines', UICodeLine, lineKey)}
					</div>
				</div>
			`;
		}
		return this.htmlElement`<pre class=${this.preClass} ?data-wrap=${this.state.wrap}><code class="code-block-code">^text${this.displayCode}</code></pre>`;
	}
	// Run shows only when the host asks for it. A pass alone does not show it.
	runHidden() {
		return this.state.collapsed === true || this.state.run !== true;
	}
	// The Run button is in the DOM only while it shows.
	runPart() {
		if (this.runHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-button
				class="code-block-run"
				.state.text=${'Run'}
				.state.leadicon=${'play'}
				.state.variant=${'ghost'}
				.state.size=${'xs'}
				.state.tooltip=${'Run checks'}
				@button:click=${this.handleRun}>
			</ui-button>
		`;
	}
	summaryBar() {
		if (this.state.collapsed === true || this.state.summary == null) {
			return null;
		}
		return this.htmlElement`
			<footer class="code-block-bar" data-direction="row" data-align="center" data-gap="md" role="status" aria-live="polite">
				<span class="code-block-meta" data-direction="row" data-align="center" data-gap="xs">
					<span class="code-block-meta-icon" tooltip="Linter errors" aria-label="Linter errors">
						<ui-icon .state.name=${'octagon-alert'} .state.size=${'xs'} .state.tone=${this.errorTone}></ui-icon>
					</span>
					<span class="code-block-count">${this.kindCount('error')}</span>
				</span>
				<span class="code-block-sep" aria-hidden="true"></span>
				<span class="code-block-meta" data-direction="row" data-align="center" data-gap="xs">
					<span class="code-block-meta-icon" tooltip="Linter warnings" aria-label="Linter warnings">
						<ui-icon .state.name=${'triangle-alert'} .state.size=${'xs'} .state.tone=${this.warningTone}></ui-icon>
					</span>
					<span class="code-block-count">${this.kindCount('warning')}</span>
				</span>
				<span class="code-block-sep" aria-hidden="true"></span>
				<span class="code-block-meta" data-direction="row" data-align="center" data-gap="xs">
					<span class="code-block-meta-icon" tooltip="Spelling errors" aria-label="Spelling errors">
						<ui-icon .state.name=${'spell-check'} .state.size=${'xs'} .state.tone=${this.spellingTone}></ui-icon>
					</span>
					<span class="code-block-count">${this.state.summary.spelling}</span>
				</span>
				<span class="code-block-sep" aria-hidden="true"></span>
				<span class="code-block-meta" data-direction="row" data-align="center" data-gap="xs">
					<span class="code-block-meta-icon" tooltip="Line count" aria-label="Line count">
						<ui-icon .state.name=${'list-ordered'} .state.size=${'xs'}></ui-icon>
					</span>
					<span class="code-block-count">${this.state.summary.lines}</span>
				</span>
			</footer>
		`;
	}
	render() {
		if (this.state.compact === true && this.state.collapsed !== true) {
			this.renderCompact();
			return;
		}
		this.html`
			<figure class="code-block" #code_block data-gutter-ink=${this.inkName} data-canvas=${this.canvasName} ?data-collapsed=${this.state.collapsed}>
				<figcaption class="code-block-bar" data-direction="row" data-align="center" data-justify="between" data-gap="sm" ?data-interactive=${this.captionFolds} @click=${this.handleCaptionClick}>
					<span class="code-block-lang" data-direction="row" data-align="center" data-gap="sm" ?data-file=${this.showsFileName}>
						<ui-icon .state.name=${this.languageMark} .state.size=${'xs'} style=${this.languageStyle}></ui-icon>
						${this.languageLabel}
					</span>
					<div class="code-block-actions" data-direction="row" data-align="center" data-gap="xs">
						<slot name="actions"></slot>
						${this.foldButton}
						${this.runPart}
						<ui-copy-button
							class="code-block-copy"
							tooltip="Copy"
							.state.value=${this.displayCode}
							.state.display=${'icon'}
							.state.variant=${'ghost'}
							.state.size=${'xs'}>
						</ui-copy-button>
					</div>
				</figcaption>
				${this.pathBar}
				<div
					class="code-block-body"
					#code_body
					data-collapse
					?data-open=${this.state.bodyOpen}
					?inert=${this.state.bodyOpen !== true}
					role=${this.bodyRole}
					tabindex=${this.bodyTabIndex}
					aria=${this.bodyAria}
					@transitionend=${this.handleBodyTransition}>
					<div data-collapse-inner>
						${this.codeFace}
					</div>
				</div>
				${this.outputSection}
				${this.summaryBar}
			</figure>
		`;
	}
	codeToggleLabel() {
		return this.state.collapsed === true ? 'Show' : 'Hide';
	}
	/*
	 * Words by default. toggleIcon leaves only the code glyph, and the
	 * tooltip carries Show or Hide.
	 */
	codeToggleText() {
		if (this.state.toggleIcon === true) {
			return '';
		}
		return this.codeToggleLabel();
	}
	codeToggleTip() {
		if (this.state.toggleIcon === true) {
			return this.codeToggleLabel();
		}
		return '';
	}
	foldButton() {
		if (this.folds !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-button
				class="code-block-reveal"
				.state.text=${this.codeToggleText}
				.state.tooltip=${this.codeToggleTip}
				.state.leadicon=${'code'}
				.state.variant=${'ghost'}
				.state.size=${'xs'}
				@button:click=${this.handleCodeToggle}>
			</ui-button>
		`;
	}
	// A block that folds takes a press anywhere on its caption.
	captionFolds() {
		return this.folds === true;
	}
	/*
	 * A click on the caption of a block that folds shows or hides the source.
	 * A click on one of its controls (a tab, an action, Run, Copy, the fold
	 * button) belongs to that control. The second click of a double-click is
	 * dropped, so the block does not open and shut again at once. The fold
	 * button stays the keyboard's way in.
	 */
	handleCaptionClick(domEvent) {
		if (this.folds !== true || domEvent.detail > 1 || originIsInteractive(domEvent)) {
			return;
		}
		this.handleCodeToggle();
	}
	/*
	 * Opening paints the source, then the whole area folds open. The rows
	 * do not play their intro: that intro is for a first arrival, and the
	 * area is the thing being shown. Closing folds the area first and drops
	 * the rows when the fold ends.
	 */
	revealSource() {
		if (this.state.collapsed !== true) {
			return;
		}
		this.quietIntro = true;
		this.state.collapsed = false;
	}
	handleCodeToggle() {
		if (this.state.collapsed === true) {
			this.revealSource();
			return;
		}
		this.assignState({
			collapsed: true,
			bodyOpen: false,
		});
		this.releaseClosedSource();
	}
	handleBodyTransition(domEvent) {
		if (!this.foldEnded(domEvent, this.refs.code_body) || this.state.collapsed !== true) {
			return;
		}
		this.clearClosedSource();
	}
	// The fold's own grid-row transition on that body, not one from inside it.
	foldEnded(domEvent, body) {
		if (!domEvent || !body || domEvent.target !== body) {
			return false;
		}
		return !domEvent.propertyName || domEvent.propertyName === 'grid-template-rows';
	}
	/*
	 * A fold that does not move, reduced motion or a host with no transition,
	 * ends at once. A moving fold ends on transitionend.
	 */
	foldIsInstant(body) {
		if (!body) {
			return true;
		}
		const duration = getComputedStyle(body).transitionDuration || '';
		return duration === '0s' || duration === '';
	}
	// A closed source drops its rows when its fold ends.
	releaseClosedSource() {
		if (this.foldIsInstant(this.refs.code_body)) {
			this.clearClosedSource();
		}
	}
	clearClosedSource() {
		if (this.state.collapsed !== true) {
			return;
		}
		if (this.state.lines.length === 0 && this.state.indexed !== true && this.state.summary == null) {
			return;
		}
		this.assignState({
			indexed: false,
			lines: [],
			summary: null,
			entered: true,
		});
	}
	handleRun() {
		this.schedulePass();
		this.emit('code-block:run', {
			value: this.displayCode,
		});
	}
	handleIntroEnd(domEvent) {
		if (!domEvent || domEvent.animationName !== 'uwc-fade-in-up') {
			return;
		}
		if (this.state.entered === false) {
			this.state.entered = true;
		}
	}
	sampleGutterInk() {
		const frame = this.refs.code_frame;
		const figure = this.refs.code_block;
		const frameColor = frame ? getComputedStyle(frame).backgroundColor : '';
		const block = opaqueColor(frameColor) ? frame : figure;
		if (!block) {
			return;
		}
		const color = block === frame ? frameColor : getComputedStyle(block).backgroundColor;
		const next = relativeLuminance(color) < 0.18 ? 'light' : 'dark';
		if (next !== this.state.gutterInk) {
			this.state.gutterInk = next;
		}
	}
	abortPasses() {
		const controllers = this.passAborts;
		if (!controllers) {
			return;
		}
		for (let index = 0; index < controllers.length; index += 1) {
			controllers[index].abort();
		}
	}
	passContext(source, signal) {
		return {
			language: this.sourceLanguage(),
			source,
			signal,
			theme: this.themeName(),
		};
	}
	async schedulePass() {
		/*
		 * A closed block has no source on the page. Lint, style, and spell
		 * wait until Show code opens it. Starting them here would pay for
		 * lines the reader has not asked to see.
		 */
		/*
		 * A closed block does not start a pass. Rows already on screen stay
		 * until the fold finishes, so the whole area can close around them.
		 */
		if (this.state.collapsed === true) {
			this.abortPasses();
			this.pass += 1;
			this.paintedPass = this.pass;
			return;
		}
		const pass = this.pass + 1;
		this.pass = pass;
		const intro = this.quietIntro !== true;
		this.quietIntro = false;
		this.abortPasses();
		const styleAbort = new AbortController();
		const lintAbort = new AbortController();
		const spellAbort = new AbortController();
		this.passAborts = [
			styleAbort,
			lintAbort,
			spellAbort,
		];
		const source = this.displayCode;
		const linter = this.state.linter;
		const speller = this.state.speller;
		const styler = this.state.styler;
		const highlight = this.state.highlight === true;
		const spellcheck = this.state.spellcheck === true;
		const rich = highlight === true || spellcheck || isFunction(linter) || isFunction(speller) || isFunction(styler);
		if (rich === false) {
			if (pass !== this.pass) {
				return;
			}
			this.paintedPass = pass;
			this.assignState({
				indexed: false,
				lines: [],
				summary: null,
				gutterDigits: 2,
				fg: '',
				bg: '',
				entered: true,
				bodyOpen: true,
			});
			return;
		}
		const settled = await Promise.all([
			this.readStyle(styler, source, this.passContext(source, styleAbort.signal), highlight),
			this.readIssues(linter, source, this.passContext(source, lintAbort.signal), 'lint'),
			this.readIssues(speller, source, this.passContext(source, spellAbort.signal), 'spell'),
		]);
		const style = settled[0];
		const lintIssues = settled[1];
		const spellIssues = settled[2];
		if (pass !== this.pass || styleAbort.signal.aborted || this.isDisconnected) {
			return;
		}
		const issues = [];
		for (let index = 0; index < lintIssues.length; index += 1) {
			issues.push(lintIssues[index]);
		}
		for (let index = 0; index < spellIssues.length; index += 1) {
			issues.push(spellIssues[index]);
		}
		let paintIndex;
		try {
			paintIndex = buildIndex({
				source,
				annotationPlace: this.state.annotationPlace,
				style,
				issues,
			});
		} catch (error) {
			this.emit('code-block:error', {
				pass: 'style',
				message: errorText(error),
			});
			return;
		}
		if (pass !== this.pass || this.isDisconnected) {
			return;
		}
		const showSummary = isFunction(linter) || isFunction(speller);
		const lines = paintIndex.lines;
		for (let index = 0; index < lines.length; index += 1) {
			lines[index].spellcheck = spellcheck;
		}
		this.paintedPass = pass;
		this.assignState({
			indexed: true,
			lines,
			summary: showSummary ? paintIndex.summary : null,
			gutterDigits: paintIndex.gutterDigits,
			fg: paintIndex.fg,
			bg: paintIndex.bg,
			entered: !intro,
			bodyOpen: true,
		});
		this.emit('code-block:ready', {
			summary: paintIndex.summary,
		});
		queueMicrotask(this.sampleInkTick);
	}
	themeName() {
		const globalState = this.global;
		if (globalState && isString(globalState.theme)) {
			return globalState.theme;
		}
		return '';
	}
	async readIssues(plugin, source, context, passName) {
		if (!isFunction(plugin)) {
			return [];
		}
		try {
			const result = await plugin(source, context);
			if (context.signal.aborted) {
				return [];
			}
			return issueList(result);
		} catch (error) {
			if (!context.signal.aborted) {
				this.emit('code-block:error', {
					pass: passName,
					message: errorText(error),
				});
			}
			return [];
		}
	}
	async readStyle(styler, source, context, highlight) {
		if (isFunction(styler)) {
			try {
				const result = await styler(source, context);
				if (context.signal.aborted) {
					return null;
				}
				if (isPlainObject(result)) {
					return result;
				}
				return null;
			} catch (error) {
				if (!context.signal.aborted) {
					this.emit('code-block:error', {
						pass: 'style',
						message: errorText(error),
					});
				}
				return null;
			}
		}
		if (highlight === true) {
			const tokens = highlightTokens(context.language, source);
			if (tokens) {
				return {
					codeTokens: tokens,
				};
			}
		}
		return null;
	}
}
customElements.define('ui-code-block', UICodeBlock);
