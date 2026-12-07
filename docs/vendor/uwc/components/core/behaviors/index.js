/*
 * Single import point: pulls every builtin into the registry on first load,
 * then re-exports the public API for downstream code. Order is intentional —
 * we register fast/common behaviors first so any ordered iteration favors them.
 */
import { animateOnScroll } from './animateOnScroll.js';
import { autofocus } from './autofocus.js';
import { autoResize } from './autoResize.js';
import { autoselect } from './autoselect.js';
import { edgePan } from './edgePan.js';
import { grabPan } from './grabPan.js';
import { hold } from './hold.js';
import { hotkey } from './hotkey.js';
import { iris } from './iris.js';
import { parallaxBehavior } from './parallax.js';
import { registerBehavior } from './registry.js';
import { reveal } from './reveal.js';
import { scrollReport } from './scrollReport.js';
import { spotlight } from './spotlight.js';
import { tooltip } from './tooltip.js';
import { tooltipArrow } from './tooltipArrow.js';
import { tooltipCut } from './tooltipCut.js';
import { tooltipPlacement } from './tooltipPlacement.js';
import { tooltipVerbatim } from './tooltipVerbatim.js';
import { viewLazy } from './viewLazy.js';
import { viewPaint } from './viewPaint.js';
registerBehavior(tooltip.name, tooltip);
registerBehavior(tooltipPlacement.name, tooltipPlacement);
registerBehavior(tooltipArrow.name, tooltipArrow);
registerBehavior(tooltipVerbatim.name, tooltipVerbatim);
registerBehavior(tooltipCut.name, tooltipCut);
registerBehavior(hotkey.name, hotkey);
registerBehavior(hold.name, hold);
registerBehavior(iris.name, iris);
registerBehavior(spotlight.name, spotlight);
registerBehavior(autofocus.name, autofocus);
registerBehavior(autoselect.name, autoselect);
registerBehavior(autoResize.name, autoResize);
registerBehavior(reveal.name, reveal);
registerBehavior(scrollReport.name, scrollReport);
registerBehavior(grabPan.name, grabPan);
registerBehavior(edgePan.name, edgePan);
registerBehavior(viewPaint.name, viewPaint);
registerBehavior(viewLazy.name, viewLazy);
registerBehavior(parallaxBehavior.name, parallaxBehavior);
registerBehavior(animateOnScroll.name, animateOnScroll);
export {
	behaviorAttrNames,
	BehaviorTeardown,
	getBehavior,
	isBehaviorAttr,
	registerBehavior,
} from './registry.js';
