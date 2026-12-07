import './tools.js';
export * as ai from './api.js';
export { AIHost, host } from './host.js';
export {
	check,
	grant,
	reset as resetPermissions,
	revoke,
	setDefaultPolicy,
	setPolicy,
	setPrompt,
} from './permissions.js';
export {
	dispatch,
	ERROR_CODES,
	getMethod,
	makeError,
	registerMethod,
} from './protocol.js';
export {
	defineGlobalTool,
	defineInstanceTool,
	defineTagTool,
	getTools,
} from './registry.js';
export { sanitize } from './sanitize.js';
export { defineTool } from './tools.js';
export { LocalTransport } from './transports/local.js';
export {
	detectMcp,
	getMcpToolDescriptors,
	WebMCPTransport,
} from './transports/webmcp.js';
export { WebRTCTransport } from './transports/webrtc.js';
export { WebSocketTransport } from './transports/websocket.js';
export {
	clearHighlights,
	paintHighlight,
} from './visual.js';
