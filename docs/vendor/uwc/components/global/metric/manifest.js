/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `metric`,
	tag: `ui-metric`,
	className: `UIMetric`,
	dirName: `metric`,
	version: `2.0.5`,
	description: `A labelled figure and its change. variant enclosed is the default: a framed stat, the label over the value, the change as a ui-metric-delta pill, and a slotted chart in a band under the words. open is that stat with no frame. card keeps an accent edge and pins the chart behind the words. tile colours itself from the change. An unknown variant paints as enclosed.`,
	examples: [
		{
			title: `Icons`,
			html: `  <ui-grid .state.columns=\${0} .state.minimumColumnWidth=\${'9rem'} .state.gap=\${'md'}>
    <ui-metric .state.icon=\${'coins'} .state.tone=\${this.state.supplyTone}
      .state.label=\${this.state.supplyLabel} .state.value=\${this.state.supply}
      .state.delta=\${this.state.supplyDelta}></ui-metric>
    <ui-metric .state.icon=\${'timer'} .state.tone=\${this.state.latencyTone}
      .state.label=\${this.state.latencyLabel} .state.value=\${this.state.latency}
      .state.delta=\${this.state.latencyDelta} .state.invertDelta=\${true}></ui-metric>
  </ui-grid>`,
			js: `  static state = {
    supplyLabel: 'Supply',
    supply: '1.24B',
    supplyDelta: 1.8,
    supplyTone: 'accent',
    latencyLabel: 'Latency',
    latency: '42ms',
    latencyDelta: -3.1,
    latencyTone: 'warning',
  };`,
		},
		{
			title: `Live`,
			html: `  <ui-grid .state.columns=\${0} .state.minimumColumnWidth=\${'12rem'} .state.gap=\${'md'}>
    <ui-metric .state.icon=\${'coins'} .state.label=\${'VIAT/USD'}
      .state.value=\${this.state.price} .state.delta=\${this.state.priceDelta}></ui-metric>
    <ui-metric .state.icon=\${'timer'} .state.tone=\${'success'} .state.label=\${'Finality'}
      .state.value=\${this.state.finality} .state.delta=\${this.state.finalityDelta}
      .state.invertDelta=\${true}></ui-metric>
  </ui-grid>`,
			js: `  // A new value settles in from the side it moved toward.
  // The pill eases to its new tone and its arrow swings.
  static state = {
    price: '1.1842',
    priceDelta: 2.4,
    finality: '1.80s',
    finalityDelta: -8.2,
  };`,
		},
		{
			title: `Open`,
			html: `  <ui-panel style="--panel-body-padding: 0" .state.heading=\${'Network'}>
    <ui-grid .state.columns=\${0} .state.minimumColumnWidth=\${'9rem'} .state.rules=\${true}>
      <ui-metric .state.variant=\${'open'} .state.label=\${'Supply'}
        .state.value=\${'1.24B'} .state.delta=\${1.8}></ui-metric>
      <ui-metric .state.variant=\${'open'} .state.label=\${'Latency'}
        .state.value=\${'42ms'} .state.delta=\${-3.1} .state.invertDelta=\${true}></ui-metric>
    </ui-grid>
  </ui-panel>`,
			js: `  // The body pads nothing, so the rules reach the frame.
  // Each open cell keeps its own inline padding, on the heading's text edge.`,
		},
		{
			title: `Card`,
			html: `  <ui-metric .state.variant=\${'card'} .state.tone=\${'accent'}
    .state.label=\${'TPS (peak)'} .state.value=\${'9,410'} .state.delta=\${12.4}>
    <ui-sparkline .state.values=\${this.state.series} .state.variant=\${'area'} .state.crosshair=\${'none'}></ui-sparkline>
  </ui-metric>`,
			js: `  static state = {
    series: [6, 7, 6, 9, 8, 11, 10, 13, 12, 14],
  };`,
		},
		{
			title: `Tiles`,
			html: `  <ui-metric .state.label=\${'NVDA'} .state.value=\${'178.20'} .state.delta=\${-0.1}
    .state.variant=\${'tile'} .state.density=\${'compact'} .state.flash=\${true}></ui-metric>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Caption.`,
			sample: `Latency`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The figure.`,
			sample: `42ms`,
		},
		{
			name: `hint`,
			type: `string`,
			default: `''`,
			description: `The second line of the caption. Empty leaves it out.`,
		},
		{
			name: `delta`,
			type: `number | null`,
			default: `null`,
			description: `The signed change, drawn by ui-metric-delta. No number, or 0, draws nothing. The stat face passes the pill. Card and tile pass the text form.`,
			sample: 1.8,
		},
		{
			name: `deltaSuffix`,
			type: `string`,
			default: `'%'`,
			description: `What follows the amount on ui-metric-delta.`,
		},
		{
			name: `density`,
			type: `string`,
			default: `'comfortable'`,
			description: `comfortable or compact, on the host as data-density. Any other word is comfortable.`,
			values: [`comfortable`, `compact`],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'enclosed'`,
			description: `enclosed is the framed stat. open is that stat with no frame. card pins the chart behind the words. tile fills from the signed delta. Any other word is enclosed.`,
			values: [
				`enclosed`,
				`open`,
				`card`,
				`tile`,
			],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name. Enclosed and open draw it. Card and tile do not.`,
			sample: `timer`,
		},
		{
			name: `iconPosition`,
			type: `string`,
			default: `'start'`,
			description: `start puts the glyph before the label. end puts it after the label and stacks the hint under the label. Any other word is start.`,
			values: [`start`, `end`],
		},
		{
			name: `iconFrame`,
			type: `string`,
			default: `'tile'`,
			description: `tile draws a matte tile in the tone. none draws the bare glyph. Any other word is tile.`,
			values: [`tile`, `none`],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The face's tone, on the card as data-tone. Any other word, including none, paints accent.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `deltaRange`,
			type: `number`,
			default: `3`,
			description: `The |delta| that saturates a tile fill.`,
		},
		{
			name: `invertDelta`,
			type: `boolean`,
			default: `false`,
			description: `A fall is good (costs, latency). ui-metric-delta's tone follows it. The arrow still points the way the number moved.`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `The card's tooltip. Empty leaves no hover hint.`,
		},
		{
			name: `deltaTooltip`,
			type: `string`,
			default: `''`,
			description: `The tooltip on ui-metric-delta.`,
		},
		{
			name: `flash`,
			type: `boolean`,
			default: `false`,
			description: `One wash per numeric change, on any face. Success when the number rises, danger when it falls.`,
		},
		{
			name: `valueTicks`,
			type: `array`,
			default: `[]`,
			description: `The shown value, one row per change, keyed so each change paints a fresh node. A stat face sets its motion to rise, fall or swap. Card and tile leave the motion empty. Written from value.`,
			derived: true,
		},
		{
			name: `flashTicks`,
			type: `array`,
			default: `[]`,
			description: `The wash of the latest flash, present only when flash is set and the value moved from one number to another. tone is success or danger. Written from value.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Any chart. Filling it sets data-chart; left empty, the card is text only. The card variant pins its sparkline behind the words, and that sparkline sets crosshair to none.`,
		},
	],
	cssVars: [
		{
			name: `--metric-floor`,
			default: `12rem`,
			description: `A charted card's height, on the host and on the card, so a masonry column has no band under the card. Compact sets 8rem.`,
		},
		{
			name: `--metric-chart-height`,
			default: `var(--space-9)`,
			description: `Enclosed and open: the chart band's minimum (2.5rem). Card and tile: the pinned chart's height, where the sheet falls back to 100%.`,
		},
		{
			name: `--metric-chart-opacity`,
			default: `1`,
			description: `The slotted chart. Enclosed and open use 1. Card and tile use 0.7.`,
		},
		{
			name: `--metric-icon-size`,
			default: `var(--space-8)`,
			description: `The icon tile. 2rem, and 1.5rem when compact.`,
		},
		{
			name: `--metric-radius`,
			default: `var(--radius-lg, 0.75rem)`,
			description: `The card's corners. Open sets none.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Faces`,
			body: `enclosed is the default. The label sits over the value, the change is a ui-metric-delta pill, and a slotted chart fills a band under the words, edge to edge. open is the same stat with no frame and no radius, for figures in a panel or a ruled ui-grid. card draws an accent edge in the tone, sets mono type, and pins the chart behind the words at 0.7 opacity. That sparkline sets crosshair to none, so the guides do not cross the figure. tile is unchanged: the fill is the signed delta. An unknown variant paints as enclosed.`,
		},
		{
			title: `Icon`,
			body: `icon is a ui-icon name. Enclosed and open draw it. Card and tile leave it out. iconPosition start puts the glyph before the label. end puts it after the label and stacks the hint under the label. iconFrame tile is a matte tile in the tone. none draws the bare glyph, 0.6 of the box, and 0.8 of the box when the icon sits at the end. Compact draws the tile at 1.5rem instead of 2rem.`,
		},
		{
			title: `Pill`,
			body: `The change is a ui-metric-delta. Enclosed and open pass the pill: signed text, a plus or a minus, beside an arrow that points the way the number moved. Down rotates the arrow 90 degrees. Card and tile pass the text form: a triangle in front of the amount, and no arrow. invertDelta is the child's invert, so a fall can be the good tone. The tone eases on the lead clock and the arrow swings on the trail clock. The pill's ink is the tone mixed 75 percent with the text ink. A delta of 0 draws nothing.`,
		},
		{
			title: `A new value`,
			body: `Each change paints the value on a fresh node. On enclosed and open it settles in: rise from below, fall from above, and swap in place when either side is not a number or the number did not change. Card and tile swap it in place with no settle. flash paints one wash for that tick, on any face, only when the value moved from one number to another: success when it rose, danger when it fell. The wash follows the number, not invertDelta.`,
		},
		{
			title: `Narrow`,
			body: `Under 12rem of its own width, an enclosed or open stat gives the value the whole line, so the pill sits under it. Wider than that, the row wraps only when the pill does not fit. A tile wraps too. A card does not.`,
		},
		{
			title: `Open in a ruled grid`,
			body: `An open cell keeps the surface's inline padding in every density, including compact, so a ruled grid run out to its frame puts each label on the frame's text edge. The Open example sets --panel-body-padding: 0 on the ui-panel for that reason: the panel draws no inner pad, the grid's rules meet the frame, and the cells keep the heading's text edge.`,
		},
	],
	related: [
		`ui-treemap`,
		`ui-grid`,
		`ui-metric-delta`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6cb537e8073b648473c6e6baf335035bad06aba715ade0cada2f4cf27e3539ac`,
			'index.css': `f4b72c1871623e4ae84c2731663dd5f1564453619c361914ca7bffb2175cf5dc`,
			'index.js': `640bfd89410cd19767dc58cf3009494ea56837188e7719365a1b957bd91dfe96`,
			'manifest.js': `63bb367edbdbfa6560772da6bbb32b9618cdcb8871e63feff2cd5dd04209f6a1`,
		},
	},
};
export default manifest;
