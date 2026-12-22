import { isUndefined } from './isUndefined.js';
export const isNodejs = !isUndefined(globalThis.process?.versions?.node);
