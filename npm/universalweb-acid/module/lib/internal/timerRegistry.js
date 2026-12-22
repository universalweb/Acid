/*
	Id tracking shared by Timers and Intervals. A subclass supplies cancel(id), the
	native clear call that matches the ids its own set creates.
*/
export class TimerRegistry {
	static create() {
		return new this();
	}
	list = new Map();
	remove(id) {
		this.cancel(id);
		this.list.delete(id);
	}
	has(id) {
		return this.list.has(id);
	}
	get(id) {
		return this.list.get(id);
	}
	clear() {
		for (const id of this.list.keys()) {
			this.remove(id);
		}
	}
}
