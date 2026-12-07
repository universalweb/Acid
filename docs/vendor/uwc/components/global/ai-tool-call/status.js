/*
	Run-status chrome shared by ui-ai-tool-call, ui-terminal-output and the
	ui-ai-plan steps: icon, label, spin, and tone, the core data-tone that
	colours the row through var(--tone-fill). A Map, so a token of
	"constructor" or "toString" is not an Object.prototype member. A plan
	step is pending, active, done or error; active spins like running.
	Empty status matches the old tool-call ternary: loader, "Running", no spin.
	approval and cancelled are real rows here: circle-alert and ban.
	The terminal's sentence ("Ran", "Failed (exit N)") is its own policy.
*/
import { upperFirst } from 'uwc/core/utilities.js';
const EMPTY_VIEW = {
	icon: 'loader-circle',
	label: 'Running',
	spin: false,
	tone: 'neutral',
};
const STATUS_VIEWS = new Map([
	[
		'running', {
			icon: 'loader-circle',
			label: 'Running',
			spin: true,
			tone: 'accent',
		},
	],
	[
		'active', {
			icon: 'loader-circle',
			label: 'Active',
			spin: true,
			tone: 'accent',
		},
	],
	[
		'pending', {
			icon: 'circle-dashed',
			label: 'Pending',
			spin: false,
			tone: 'neutral',
		},
	],
	[
		'done', {
			icon: 'circle-check',
			label: 'Done',
			spin: false,
			tone: 'success',
		},
	],
	[
		'ok', {
			icon: 'circle-check',
			label: 'Ok',
			spin: false,
			tone: 'success',
		},
	],
	[
		'error', {
			icon: 'circle-x',
			label: 'Error',
			spin: false,
			tone: 'danger',
		},
	],
	[
		'approval', {
			icon: 'circle-alert',
			label: 'Approval',
			spin: false,
			tone: 'warning',
		},
	],
	[
		'cancelled', {
			icon: 'ban',
			label: 'Cancelled',
			spin: false,
			tone: 'neutral',
		},
	],
]);
export function aiStatusView(runStatus) {
	if (!runStatus) {
		return EMPTY_VIEW;
	}
	const token = String(runStatus);
	const known = STATUS_VIEWS.get(token);
	if (known) {
		return known;
	}
	return {
		icon: 'loader-circle',
		label: upperFirst(token),
		spin: false,
		tone: 'neutral',
	};
}
