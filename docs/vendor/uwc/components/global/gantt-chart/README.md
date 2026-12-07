<i0-component-readme name="gantt-chart" tag="ui-gantt-chart" version="1.2.3">

# gantt-chart — `ui-gantt-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-gantt-chart` |
| **Class** | `UIGanttChart` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A Gantt chart: tasks on a timeline with progress, milestones, dependency arrows and a today line. The time axis runs on local dates, rows group under summary spans, and dependency arrows run finish-to-start. The finished share inside a bar is 11px. Live updates tween every bar.

## Installation / Usage

### Basic

```html
  <ui-gantt-chart .state.tasks=${[
    { id: 'design', label: 'Design', group: 'Plan', start: '2026-10-01', end: '2026-10-09', progress: 60 },
    { id: 'build', label: 'Build', group: 'Make', start: '2026-10-08', end: '2026-10-24', dependsOn: ['design'] },
    { id: 'ship', label: 'Ship', group: 'Make', start: '2026-10-27', milestone: true, dependsOn: ['build'] },
  ]} .state.today=${'2026-10-05'}></ui-gantt-chart>
```

```js
  import { UIGanttChart } from './index.js';
  const host = new UIGanttChart({ tasks, today: new Date() });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tasks` | array | `[]` | [{ id?, label, start, end?, group?, progress?, milestone?, dependsOn?, color? }] — progress 0–1 or a percent; a task with no end is a milestone. |
| `today` | string | `null` | Date for the today line; null hides it. A date-only string is local midnight. A number is milliseconds since the epoch, and a Date is read the same way.<br>Values: `null`, `'2026-08-05'`, `'2026-08-12'`, `'2026-08-19'` |
| `showProgress` | boolean | `true` | Solid fill for the finished part and its percent. |
| `showDependencies` | boolean | `true` | Elbow arrows from each dependency's finish to the task's start. |
| `legendPosition` | string | `'bottom'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `selectedId` | string | `''` | The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.<br>Values: `''`, `'plan'`, `'build'`, `'ship'` |
| `legendSelect` | boolean | `true` | Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside. |
| `showTip` | boolean | `true` | A tooltip on the task under the pointer. |
| `showLegend` | boolean | `true` | The colour key. It stays hidden until there are two legend rows. |
| `legendOrientation` | string | `'auto'` | auto is vertical beside the plot and horizontal above or below it. Any other word is auto.<br>Values: `'auto'`, `'horizontal'`, `'vertical'` |
| `layout` | string | `'auto'` | auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.<br>Values: `'auto'`, `'fixed'` |
| `animate` | boolean | `true` | Tweens a data change. false paints the next frame at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Slots

| Name | Description |
| --- | --- |
| `legend-actions` | Controls for the legend toolbar, after its Clear button. |

## Events

| Name | Data |
| --- | --- |
| `gantt-chart:select` | `id: string, item: object, label: string, group: string, start: number (ms), end: number (ms), progress: number, index: number, mark: 'task'|'milestone', selected: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--chart-today` | `var(--text-main)` | Today line colour. |

## Dates are local

A 'YYYY-MM-DD' string is local midnight (core/time/format.js parseIsoDate), never Date.parse, which reads it as UTC and shifts every bar by the offset. Ticks step with local setDate/setMonth, so they stay on day, week and month boundaries across DST.

## Keyboard

The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring.

## Related

- `ui-timeline`
- `ui-schedule-board`

</i0-component-readme>
