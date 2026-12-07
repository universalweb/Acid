/*
	Layout vocabulary — the ONE table behind the data-* layout contract
	(flex and grid attributes).
	generateLayoutVocabulary.js renders it into modules/util-layout-vocabulary.css,
	and tracks.js reads the gap scale and the track shapes from it, so the runtime
	resolvers and the stylesheet cannot disagree.
	Edit the table, then run `node ./generateLayoutVocabulary.js`; `--check` fails
	while the generated sheet is stale.
	GATES — which elements a rule may match:
	  flex       one of the four flex-direction values of data-direction. Compass
	             data-direction (speed-dial `up`, scroll-to `top`) must stay uncaptured.
	  grid       data-grid
	  container  flex or grid. Also the subject of the overridable
	             min-inline-size: 0 blowout guard in uwc.base (not an attribute promise).
	  none       any element: the gap scale and item placement
	A value of `null` is the bare attribute (`[data-wrap]`). It must come first in its
	entry: valued rules of the same attribute tie it on specificity and win by order.
	Author: TM-UWC-i0
	Date: 2026-09-13
*/
import { isNull, isString } from '../utilities.js';
export const FLEX_DIRECTIONS = Object.freeze([
	'row',
	'row-reverse',
	'column',
	'column-reverse',
]);
/* Columns, rows and spans cap at 12 (a 12-column grid); grid lines reach 13. */
export const MAXIMUM_TRACK_COUNT = 12;
/* order 1 through 12. */
const MAXIMUM_ORDER = 12;
/* the container scale as literal values (spec D5) — `xs` already names the 0.25rem gap token. */
export const CONTAINER_SIZES = Object.freeze([
	'16rem',
	'18rem',
	'20rem',
	'24rem',
	'28rem',
	'32rem',
	'36rem',
	'42rem',
	'48rem',
	'56rem',
	'64rem',
	'72rem',
	'80rem',
]);
/* Reduced fractions only — `2/4` would be a second name for `1/2`. */
export const BASIS_FRACTIONS = Object.freeze([
	'1/2',
	'1/3',
	'2/3',
	'1/4',
	'3/4',
	'1/5',
	'2/5',
	'3/5',
	'4/5',
	'1/6',
	'5/6',
	'1/12',
	'5/12',
	'7/12',
	'11/12',
]);
/*
	Named column structures for data-structure. Each share is a flex-grow ratio, so
	the children split the row in those proportions; golden is 1.618 (phi) to 1 and
	the cascade steps phi squared, phi, 1. Equal splits keep their own names because
	a structure stacks when narrow, which data-columns does not.
*/
export const STRUCTURE_SHARES = Object.freeze({
	halves: [1, 1],
	thirds: [
		1, 1, 1,
	],
	fourths: [
		1, 1, 1, 1,
	],
	'rule-of-thirds': [2, 1],
	'rule-of-thirds-reverse': [1, 2],
	golden: [1.618, 1],
	'golden-reverse': [1, 1.618],
	'golden-center': [
		1, 1.618, 1,
	],
	'golden-cascade': [
		2.618, 1.618, 1,
	],
	'golden-cascade-reverse': [
		1, 1.618, 2.618,
	],
});
/* The container width below which a structure's columns stack, by column count. */
const STRUCTURE_STACK_BY_COUNT = Object.freeze({
	2: '36rem',
	3: '48rem',
	4: '56rem',
});
/*
	Gap token scale shared by ui-stack, ui-grid and ui-masonry. 2xs sits below xs for
	dense chrome; base fills the 0.75rem → 1.25rem jump. Fallbacks must match
	styles/variables.css (pinned by styles/tests/spaceFallback.test.js).
*/
export const GAP_VALUE_BY_TOKEN = Object.freeze({
	none: '0',
	'2xs': 'var(--space-1, 0.125rem)',
	xs: 'var(--space-2, 0.25rem)',
	sm: 'var(--space-3, 0.5rem)',
	md: 'var(--space-4, 0.75rem)',
	base: 'var(--space-5, 1rem)',
	lg: 'var(--space-6, 1.25rem)',
	xl: 'var(--space-8, 2rem)',
});
const FLEX_GATE_LIST = FLEX_DIRECTIONS.map(flexDirectionSelector).join(', ');
export const GATE_SELECTOR_BY_NAME = Object.freeze({
	none: '',
	flex: `:is(${FLEX_GATE_LIST})`,
	row: `:is(${flexDirectionSelector('row')}, ${flexDirectionSelector('row-reverse')})`,
	grid: '[data-grid]',
	container: `:is(${FLEX_GATE_LIST}, [data-grid])`,
});
/* How a gate reads in documentation (the skill table and the preview reference). */
export const GATE_LABEL_BY_NAME = Object.freeze({
	none: 'any element',
	flex: 'flex',
	row: 'flex row',
	grid: 'grid',
	container: 'flex, grid',
});
/*
	`flex-start` / `flex-end` keep the flex line's own start under row-reverse, exactly
	as the hand-written rules did; outside flex layout the same keywords behave as
	`start` / `end`, so one declaration serves both gates.
*/
const JUSTIFY_CONTENT = [
	['start', 'flex-start'],
	['center', 'center'],
	['end', 'flex-end'],
	['between', 'space-between'],
	['around', 'space-around'],
	['evenly', 'space-evenly'],
	['stretch', 'stretch'],
	['normal', 'normal'],
];
const JUSTIFY_ITEMS = [
	['start', 'start'],
	['center', 'center'],
	['end', 'end'],
	['stretch', 'stretch'],
	['normal', 'normal'],
];
const ALIGN_ITEMS = [
	['start', 'flex-start'],
	['center', 'center'],
	['end', 'flex-end'],
	['stretch', 'stretch'],
	['baseline', 'baseline'],
];
const ALIGN_CONTENT = [
	['start', 'flex-start'],
	['center', 'center'],
	['end', 'flex-end'],
	['between', 'space-between'],
	['around', 'space-around'],
	['evenly', 'space-evenly'],
	['stretch', 'stretch'],
	['normal', 'normal'],
	['baseline', 'baseline'],
];
const PLACE_CONTENT = [
	['start', 'start'],
	['center', 'center'],
	['end', 'end'],
	['between', 'space-between'],
	['around', 'space-around'],
	['evenly', 'space-evenly'],
	['stretch', 'stretch'],
	['baseline', 'baseline'],
];
const PLACE_ITEMS = [
	['start', 'start'],
	['center', 'center'],
	['end', 'end'],
	['stretch', 'stretch'],
	['baseline', 'baseline'],
];
const GRID_AUTO_FLOW = [
	['row', 'row'],
	['column', 'column'],
	['dense', 'row dense'],
	['row-dense', 'row dense'],
	['column-dense', 'column dense'],
];
const AUTO_TRACK_SIZE = [
	['auto', 'auto'],
	['min-content', 'min-content'],
	['max-content', 'max-content'],
	['1fr', 'minmax(0, 1fr)'],
];
const FLEX_SHORTHAND = [
	['1', '1 1 0%'],
	['auto', '1 1 auto'],
	['initial', '0 1 auto'],
	['none', 'none'],
];
const ALIGN_SELF = [
	['auto', 'auto'],
	['start', 'flex-start'],
	['center', 'center'],
	['end', 'flex-end'],
	['stretch', 'stretch'],
	['baseline', 'baseline'],
];
const SELF_POSITION = [
	['auto', 'auto'],
	['start', 'start'],
	['center', 'center'],
	['end', 'end'],
	['stretch', 'stretch'],
];
function flexDirectionSelector(direction) {
	return `[data-direction='${direction}']`;
}
/* N equal columns (or rows) that may shrink below their content. */
export function equalTracks(count) {
	return `repeat(${count}, minmax(0, 1fr))`;
}
/* As many columns as fit at the minimum width, never wider than the container. */
export function autoFitTracks(minimumColumnWidth) {
	return `repeat(auto-fit, minmax(min(100%, ${minimumColumnWidth}), 1fr))`;
}
function integerOf(value) {
	if (isString(value) && (/^\d+$/).test(value)) {
		return Number(value);
	}
	return null;
}
function rangeLabel(first, last) {
	if (first === last) {
		return String(first);
	}
	return `${first}–${last}`;
}
/*
	Documentation labels for an entry's values: consecutive integers collapse into one
	range (`1–12`) and the bare attribute reads `(present)`. The generator's skill table
	and the preview reference page both render from this.
*/
export function describeValues(values) {
	const labels = [];
	const valueCount = values.length;
	let rangeFirst = null;
	let rangeLast = null;
	for (let index = 0; index < valueCount; index += 1) {
		const value = values[index].value;
		const integer = integerOf(value);
		if (!isNull(integer) && !isNull(rangeLast) && integer === rangeLast + 1) {
			rangeLast = integer;
			continue;
		}
		if (!isNull(rangeFirst)) {
			labels.push(rangeLabel(rangeFirst, rangeLast));
			rangeFirst = null;
			rangeLast = null;
		}
		if (!isNull(integer)) {
			rangeFirst = integer;
			rangeLast = integer;
		} else if (isNull(value)) {
			labels.push('(present)');
		} else {
			labels.push(value);
		}
	}
	if (!isNull(rangeFirst)) {
		labels.push(rangeLabel(rangeFirst, rangeLast));
	}
	return labels;
}
/* children: rules on the container's children by position, rendered after the container rule. */
function vocabularyValue(value, declarations, children = []) {
	return {
		value,
		declarations,
		children,
	};
}
function keywordValues(property, pairs) {
	const pairCount = pairs.length;
	const values = [];
	for (let index = 0; index < pairCount; index += 1) {
		const [
			token,
			cssValue,
		] = pairs[index];
		values.push(vocabularyValue(token, {
			[property]: cssValue,
		}));
	}
	return values;
}
function directionValues() {
	const directionCount = FLEX_DIRECTIONS.length;
	const values = [];
	for (let index = 0; index < directionCount; index += 1) {
		const direction = FLEX_DIRECTIONS[index];
		values.push(vocabularyValue(direction, {
			display: 'flex',
			'box-sizing': 'border-box',
			'flex-direction': direction,
		}));
	}
	return values;
}
function gapValues(properties) {
	const tokens = Object.keys(GAP_VALUE_BY_TOKEN);
	const tokenCount = tokens.length;
	const propertyCount = properties.length;
	const values = [];
	for (let tokenIndex = 0; tokenIndex < tokenCount; tokenIndex += 1) {
		const token = tokens[tokenIndex];
		const declarations = {};
		for (let propertyIndex = 0; propertyIndex < propertyCount; propertyIndex += 1) {
			declarations[properties[propertyIndex]] = GAP_VALUE_BY_TOKEN[token];
		}
		values.push(vocabularyValue(token, declarations));
	}
	return values;
}
function trackCountValues(property) {
	const values = [];
	for (let count = 1; count <= MAXIMUM_TRACK_COUNT; count += 1) {
		values.push(vocabularyValue(String(count), {
			[property]: equalTracks(count),
		}));
	}
	values.push(vocabularyValue('none', {
		[property]: 'none',
	}));
	values.push(vocabularyValue('subgrid', {
		[property]: 'subgrid',
	}));
	return values;
}
function minimumColumnWidthValues() {
	const sizeCount = CONTAINER_SIZES.length;
	const values = [];
	for (let index = 0; index < sizeCount; index += 1) {
		const size = CONTAINER_SIZES[index];
		values.push(vocabularyValue(size, {
			'grid-template-columns': autoFitTracks(size),
		}));
	}
	return values;
}
function basisValues() {
	const values = [
		vocabularyValue('auto', {
			'flex-basis': 'auto',
		}),
		vocabularyValue('full', {
			'flex-basis': '100%',
		}),
	];
	const fractionCount = BASIS_FRACTIONS.length;
	for (let index = 0; index < fractionCount; index += 1) {
		const fraction = BASIS_FRACTIONS[index];
		const [
			numerator,
			denominator,
		] = fraction.split('/');
		values.push(vocabularyValue(fraction, {
			'flex-basis': `calc(100% * ${numerator} / ${denominator})`,
		}));
	}
	const sizeCount = CONTAINER_SIZES.length;
	for (let index = 0; index < sizeCount; index += 1) {
		const size = CONTAINER_SIZES[index];
		values.push(vocabularyValue(size, {
			'flex-basis': size,
		}));
	}
	return values;
}
/*
	Each child's basis is hugely negative while the container is wider than the
	threshold, so it computes to 0 and the shares split the row; narrower, it is
	hugely positive, so every child takes its own line at once. --structure-stack
	moves the threshold. The basis rides --structure-basis, registered so it does
	not inherit, so a child that sizes itself can still stack with the others. A
	child past the named count takes its own line: its basis must exceed the row,
	because 100% beside two zero bases still fits on one line.
*/
function structureValues() {
	const names = Object.keys(STRUCTURE_SHARES);
	const nameCount = names.length;
	const values = [];
	for (let nameIndex = 0; nameIndex < nameCount; nameIndex += 1) {
		const structureName = names[nameIndex];
		const shares = STRUCTURE_SHARES[structureName];
		const shareCount = shares.length;
		const basis = `calc((var(--structure-stack, ${STRUCTURE_STACK_BY_COUNT[shareCount]}) - 100%) * 999)`;
		const children = [];
		for (let position = 1; position <= shareCount; position += 1) {
			children.push({
				selector: `:nth-child(${position})`,
				declarations: {
					'--structure-basis': basis,
					flex: `${shares[position - 1]} 1 var(--structure-basis)`,
					'min-inline-size': '0',
				},
			});
		}
		children.push({
			selector: `:nth-child(n + ${shareCount + 1})`,
			declarations: {
				flex: '1 1 999rem',
			},
		});
		values.push(vocabularyValue(structureName, {
			'flex-wrap': 'wrap',
		}, children));
	}
	return values;
}
function toggleValues(property) {
	return [
		vocabularyValue(null, {
			[property]: '1',
		}),
		vocabularyValue('0', {
			[property]: '0',
		}),
	];
}
function orderValues() {
	const values = keywordValues('order', [
		['first', '-9999'],
		['last', '9999'],
		['none', '0'],
	]);
	for (let position = 1; position <= MAXIMUM_ORDER; position += 1) {
		values.push(vocabularyValue(String(position), {
			order: String(position),
		}));
	}
	return values;
}
function spanValues(property) {
	const values = [];
	for (let span = 1; span <= MAXIMUM_TRACK_COUNT; span += 1) {
		values.push(vocabularyValue(String(span), {
			[property]: `span ${span} / span ${span}`,
		}));
	}
	values.push(vocabularyValue('all', {
		[property]: '1 / -1',
	}));
	return values;
}
function lineValues(property) {
	const values = [];
	const lastLine = MAXIMUM_TRACK_COUNT + 1;
	for (let line = 1; line <= lastLine; line += 1) {
		values.push(vocabularyValue(String(line), {
			[property]: String(line),
		}));
	}
	values.push(vocabularyValue('auto', {
		[property]: 'auto',
	}));
	return values;
}
export const LAYOUT_VOCABULARY = Object.freeze([
	{
		attribute: 'data-direction',
		gate: 'none',
		kind: 'container',
		summary: 'flex container and flex-direction; only these four values open the flex gate',
		values: directionValues(),
	},
	{
		attribute: 'data-inline',
		gate: 'flex',
		kind: 'container',
		summary: 'inline-flex',
		values: [
			vocabularyValue(null, {
				display: 'inline-flex',
			}),
		],
	},
	{
		attribute: 'data-inline',
		gate: 'grid',
		kind: 'container',
		summary: 'inline-grid, sized to its content',
		values: [
			vocabularyValue(null, {
				display: 'inline-grid',
				'inline-size': 'auto',
			}),
		],
	},
	{
		attribute: 'data-wrap',
		gate: 'flex',
		kind: 'container',
		summary: 'flex-wrap',
		values: [
			vocabularyValue(null, {
				'flex-wrap': 'wrap',
			}),
			vocabularyValue('reverse', {
				'flex-wrap': 'wrap-reverse',
			}),
		],
	},
	{
		attribute: 'data-structure',
		gate: 'row',
		kind: 'container',
		summary: 'named column structure: the children split the row by its shares and all stack together below --structure-stack (36rem for two, 48rem for three, 56rem for four); a child that sizes itself (data-flex, data-basis) wins',
		values: structureValues(),
	},
	{
		attribute: 'data-gap',
		gate: 'none',
		kind: 'container',
		summary: 'gap, mirrored onto --layout-gap',
		values: gapValues([
			'gap',
			'--layout-gap',
		]),
	},
	{
		attribute: 'data-column-gap',
		gate: 'none',
		kind: 'container',
		summary: 'column-gap',
		values: gapValues(['column-gap']),
	},
	{
		attribute: 'data-row-gap',
		gate: 'none',
		kind: 'container',
		summary: 'row-gap',
		values: gapValues(['row-gap']),
	},
	{
		attribute: 'data-justify',
		gate: 'container',
		kind: 'container',
		summary: 'justify-content on flex and grid alike',
		values: keywordValues('justify-content', JUSTIFY_CONTENT),
	},
	{
		attribute: 'data-justify-items',
		gate: 'grid',
		kind: 'container',
		summary: 'justify-items',
		values: keywordValues('justify-items', JUSTIFY_ITEMS),
	},
	{
		attribute: 'data-align',
		gate: 'container',
		kind: 'container',
		summary: 'align-items',
		values: keywordValues('align-items', ALIGN_ITEMS),
	},
	{
		attribute: 'data-align-content',
		gate: 'container',
		kind: 'container',
		summary: 'align-content',
		values: keywordValues('align-content', ALIGN_CONTENT),
	},
	{
		attribute: 'data-place-content',
		gate: 'container',
		kind: 'container',
		summary: 'place-content',
		values: keywordValues('place-content', PLACE_CONTENT),
	},
	{
		attribute: 'data-place-items',
		gate: 'container',
		kind: 'container',
		summary: 'place-items',
		values: keywordValues('place-items', PLACE_ITEMS),
	},
	{
		attribute: 'data-columns',
		gate: 'grid',
		kind: 'container',
		summary: 'grid-template-columns; set this or data-minimum-column-width, not both',
		values: trackCountValues('grid-template-columns'),
	},
	{
		attribute: 'data-rows',
		gate: 'grid',
		kind: 'container',
		summary: 'grid-template-rows',
		values: trackCountValues('grid-template-rows'),
	},
	{
		attribute: 'data-minimum-column-width',
		gate: 'grid',
		kind: 'container',
		summary: 'auto-fit columns no narrower than the value',
		values: minimumColumnWidthValues(),
	},
	{
		attribute: 'data-flow',
		gate: 'grid',
		kind: 'container',
		summary: 'grid-auto-flow; dense backfills holes inside the tracks, it is not masonry packing',
		values: keywordValues('grid-auto-flow', GRID_AUTO_FLOW),
	},
	{
		attribute: 'data-auto-columns',
		gate: 'grid',
		kind: 'container',
		summary: 'grid-auto-columns',
		values: keywordValues('grid-auto-columns', AUTO_TRACK_SIZE),
	},
	{
		attribute: 'data-auto-rows',
		gate: 'grid',
		kind: 'container',
		summary: 'grid-auto-rows',
		values: keywordValues('grid-auto-rows', AUTO_TRACK_SIZE),
	},
	{
		attribute: 'data-basis',
		gate: 'none',
		kind: 'item',
		summary: 'flex-basis; fractions are plain percentages and ignore the gap',
		values: basisValues(),
	},
	{
		attribute: 'data-flex',
		gate: 'none',
		kind: 'item',
		summary: 'flex',
		values: keywordValues('flex', FLEX_SHORTHAND),
	},
	{
		attribute: 'data-grow',
		gate: 'none',
		kind: 'item',
		summary: 'flex-grow',
		values: toggleValues('flex-grow'),
	},
	{
		attribute: 'data-shrink',
		gate: 'none',
		kind: 'item',
		summary: 'flex-shrink',
		values: toggleValues('flex-shrink'),
	},
	{
		attribute: 'data-order',
		gate: 'none',
		kind: 'item',
		summary: 'order',
		values: orderValues(),
	},
	{
		attribute: 'data-align-self',
		gate: 'none',
		kind: 'item',
		summary: 'align-self',
		values: keywordValues('align-self', ALIGN_SELF),
	},
	{
		attribute: 'data-justify-self',
		gate: 'none',
		kind: 'item',
		summary: 'justify-self; grid items only, flexbox ignores it',
		values: keywordValues('justify-self', SELF_POSITION),
	},
	{
		attribute: 'data-place-self',
		gate: 'none',
		kind: 'item',
		summary: 'place-self',
		values: keywordValues('place-self', SELF_POSITION),
	},
	{
		attribute: 'data-span',
		gate: 'none',
		kind: 'item',
		summary: 'grid-column span; all is a full-width breakout (masonry keeps its own column-span rule)',
		slottedInGrid: true,
		values: spanValues('grid-column'),
	},
	{
		attribute: 'data-row-span',
		gate: 'none',
		kind: 'item',
		summary: 'grid-row span',
		slottedInGrid: true,
		values: spanValues('grid-row'),
	},
	{
		attribute: 'data-column-start',
		gate: 'none',
		kind: 'item',
		summary: 'grid-column-start',
		values: lineValues('grid-column-start'),
	},
	{
		attribute: 'data-column-end',
		gate: 'none',
		kind: 'item',
		summary: 'grid-column-end',
		values: lineValues('grid-column-end'),
	},
	{
		attribute: 'data-row-start',
		gate: 'none',
		kind: 'item',
		summary: 'grid-row-start',
		values: lineValues('grid-row-start'),
	},
	{
		attribute: 'data-row-end',
		gate: 'none',
		kind: 'item',
		summary: 'grid-row-end',
		values: lineValues('grid-row-end'),
	},
]);
