import { isFunction, queueAsyncError } from '../../utilities.js';
let counter = 0;
function makeId() {
	counter += 1;
	return `local-${Date.now().toString(36)}-${counter.toString(36)}`;
}
export class LocalTransport {
	constructor({
		globalKey = 'uwcAI', expose = true,
	} = {}) {
		this.globalKey = globalKey;
		this.expose = expose;
		this.subscribers = new Set();
		this.session = null;
		this.sessionId = null;
	}
	start(session) {
		this.session = session;
		this.sessionId = session.sessionId;
		if (!this.expose) {
			return;
		}
		/*
		 * Deliberately an object of arrows, NOT a class instance: the exposed
		 * global (`uwcAI` unless the app passes its own globalKey) is a public
		 * console/agent API whose methods must survive destructuring
		 * (`const { request } = uwcAI`) — prototype methods would lose `this`.
		 * One object per start(); allocation is a non-issue.
		 */
		/* eslint-disable installation0/method-shorthand -- the public global API must survive destructuring */
		const api = {
			sessionId: session.sessionId,
			request: (method, params) => {
				return session.request({
					jsonrpc: '2.0',
					id: makeId(),
					method,
					params,
				});
			},
			send: (method, params) => {
				return session.request({
					jsonrpc: '2.0',
					method,
					params,
				});
			},
			subscribe: (handler) => {
				if (!isFunction(handler)) {
					return () => {};
				}
				this.subscribers.add(handler);
				return () => {
					this.subscribers.delete(handler);
				};
			},
		};
		/* eslint-enable installation0/method-shorthand */
		globalThis[this.globalKey] = api;
	}
	notify(message) {
		for (const handler of this.subscribers) {
			try {
				handler(message);
			} catch (error) {
				queueAsyncError(error);
			}
		}
	}
	stop() {
		this.subscribers.clear();
		if (this.expose && globalThis[this.globalKey]?.sessionId === this.sessionId) {
			globalThis[this.globalKey] = undefined;
		}
		this.session = null;
		this.sessionId = null;
	}
}
