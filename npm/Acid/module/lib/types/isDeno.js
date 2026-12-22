import { isUndefined } from './isUndefined.js';
export const isDeno = !isUndefined(globalThis.Deno);
