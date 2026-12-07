import { defaultLogger } from '../debug/logger.js';
import { isFunction, isPromiseLike } from '../utilities.js';
import { dispatch } from './protocol.js';
/*
 * Async settle for a transport whose start() returned a thenable — awaits it
 * unobserved (context as args, invoked unawaited) so a startup failure logs
 * and detaches instead of surfacing as an unhandled rejection.
 */
async function settleTransportStart(aiHost, startResult, transport) {
	try {
		await startResult;
	} catch (error) {
		defaultLogger.error('ai-host', 'transport start failed', error);
		aiHost.detach(transport);
	}
}
class TransportSession {
	constructor(owner, transport, sessionId) {
		this.owner = owner;
		this.transport = transport;
		this.sessionId = sessionId;
	}
	request(message) {
		return dispatch(message, this);
	}
	close() {
		this.owner.detach(this.transport);
	}
}
export class AIHost {
	constructor() {
		this.transports = new Set();
		this.sessionCounter = 0;
		this.sessions = new WeakMap();
	}
	attach(transport) {
		const existing = this.sessions.get(transport);
		if (existing) {
			return existing;
		}
		this.sessionCounter += 1;
		const sessionId = this.sessionCounter;
		this.transports.add(transport);
		const session = new TransportSession(this, transport, sessionId);
		this.sessions.set(transport, session);
		const startResult = transport.start(session);
		if (isPromiseLike(startResult)) {
			settleTransportStart(this, startResult, transport);
		}
		defaultLogger.info('ai-host', `transport attached (session=${sessionId})`);
		return session;
	}
	detach(transport) {
		if (!this.transports.has(transport)) {
			return;
		}
		this.transports.delete(transport);
		this.sessions.delete(transport);
		try {
			transport.stop?.();
		} catch (error) {
			defaultLogger.warn('ai-host', 'transport stop error', error);
		}
	}
	broadcast(message) {
		/* Set for…of is delete-safe: a notify() that detaches mid-broadcast just
		   drops the entry from the remaining iteration. */
		for (const transport of this.transports) {
			if (!isFunction(transport.notify)) {
				continue;
			}
			try {
				transport.notify(message);
			} catch (error) {
				defaultLogger.warn('ai-host', 'broadcast error', error);
			}
		}
	}
	destroy() {
		for (const transport of this.transports) {
			try {
				transport.stop?.();
			} catch (error) {
				defaultLogger.warn('ai-host', 'transport stop error', error);
			}
		}
		this.transports.clear();
		this.sessions = new WeakMap();
	}
}
export const host = new AIHost();
