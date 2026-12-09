/*
	default-theme.js
	Author: Thomas Marchi
	Date: 2026-12-09
	First-visit theme. The docs entry and acid-docs import this before the
	component classes are defined. A stored picker choice still wins.
*/
import { setDefaultTheme } from 'uwc/theme-select/theme-manager.js';
await setDefaultTheme('dark');
