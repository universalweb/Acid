/*
	dev.js
	Author: Thomas Marchi
	Date: 2026-12-07
	Development entry: runs the full build, then serves docs/. The dev script runs it
	under node --watch-path, so an edit under source/ rebuilds and restarts; the site
	itself is static under docs/ and needs only a reload.
*/
import { startServer } from '../server/index.js';
import { build } from './build.js';
await build();
startServer();
