/*
	dev.js
	Author: Thomas Marchi
	Date: 2026-12-07
	Development entry: runs the full build, then serves docs/. The dev script watches
	source/ and site/, so an edit there rebuilds and restarts. docs/ is output and is
	not watched.
*/
import { startServer } from '../server/index.js';
import { build } from './build.js';
await build();
startServer();
