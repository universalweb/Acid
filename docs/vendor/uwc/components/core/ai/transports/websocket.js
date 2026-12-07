import { defaultLogger } from '../../debug/logger.js';
import { appendQueryParam } from '../../net/url.js';
import { answerJsonRpc, sendJson } from './jsonRpcChannel.js';
const STATE_OPEN = 1;
export class WebSocketTransport {
	constructor({
		url,
		token,
		protocols,
		reconnect = true,
		minReconnectMs = 500,
		maxReconnectMs = 30000,
		heartbeatMs = 25000,
	}) {
		if (!url) {
			throw new TypeError('WebSocketTransport requires a url');
		}
		this.url = url;
		this.token = token;
		this.protocols = protocols;
		this.reconnect = reconnect;
		this.minReconnectMs = minReconnectMs;
		this.maxReconnectMs = maxReconnectMs;
		this.heartbeatMs = heartbeatMs;
		this.currentDelay = minReconnectMs;
		this.alive = true;
		this.ws = null;
		this.heartbeatTimer = null;
		this.reconnectTimer = null;
		this.session = null;
	}
	start(session) {
		this.session = session;
		this.connect();
	}
	/*
	 * The transport itself is the listener (handleEvent contract): one object
	 * registered for all four socket events — no per-connect handler closures,
	 * and every reconnect reuses the same listener identity.
	 */
	connect() {
		if (!this.alive) {
			return;
		}
		const ws = new WebSocket(appendQueryParam(this.url, 'token', this.token), this.protocols);
		this.ws = ws;
		ws.addEventListener('open', this);
		ws.addEventListener('message', this);
		ws.addEventListener('error', this);
		ws.addEventListener('close', this);
	}
	handleEvent(socketEvent) {
		if (socketEvent.type === 'message') {
			return answerJsonRpc(this, socketEvent.data, 'ai-ws');
		}
		if (socketEvent.type === 'open') {
			return this.handleSocketOpen();
		}
		if (socketEvent.type === 'close') {
			return this.handleSocketClose();
		}
		if (socketEvent.type === 'error') {
			return this.handleSocketError(socketEvent);
		}
	}
	handleSocketOpen() {
		this.currentDelay = this.minReconnectMs;
		defaultLogger.info('ai-ws', `connected ${this.url}`);
		this.startHeartbeat();
	}
	handleSocketError(errorEvent) {
		defaultLogger.warn('ai-ws', 'error', errorEvent?.message ?? errorEvent);
	}
	handleSocketClose() {
		this.stopHeartbeat();
		this.ws = null;
		if (!this.alive) {
			return;
		}
		/* Without reconnect a drop is final: detach from the host rather than stay registered as a dead transport. */
		if (!this.reconnect) {
			this.session?.close();
			return;
		}
		this.scheduleReconnect();
	}
	scheduleReconnect() {
		clearTimeout(this.reconnectTimer);
		this.reconnectTimer = setTimeout(() => {
			this.connect();
		}, this.currentDelay);
		this.currentDelay = Math.min(this.currentDelay * 2, this.maxReconnectMs);
	}
	sendHeartbeat() {
		if (this.ws?.readyState !== STATE_OPEN) {
			return;
		}
		this.send({
			jsonrpc: '2.0',
			method: 'ai.heartbeat',
			params: {
				t: Date.now(),
			},
		});
	}
	startHeartbeat() {
		this.stopHeartbeat();
		if (!this.heartbeatMs) {
			return;
		}
		this.heartbeatTimer = setInterval(() => {
			this.sendHeartbeat();
		}, this.heartbeatMs);
	}
	stopHeartbeat() {
		if (this.heartbeatTimer) {
			clearInterval(this.heartbeatTimer);
			this.heartbeatTimer = null;
		}
	}
	send(message) {
		if (this.ws?.readyState !== STATE_OPEN) {
			return false;
		}
		return sendJson(this.ws, message, 'ai-ws');
	}
	notify(message) {
		this.send(message);
	}
	stop() {
		this.alive = false;
		clearTimeout(this.reconnectTimer);
		this.reconnectTimer = null;
		this.stopHeartbeat();
		// Argless close() has no throw path (spec) — no guard needed.
		this.ws?.close();
		this.ws = null;
		this.session = null;
	}
}
