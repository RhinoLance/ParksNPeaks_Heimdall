export {};

declare global {
	interface Map<K, V> {
		getOrInsert(key: K, value: V): V;
	}
}

if (!Map.prototype.getOrInsert) {
	Object.defineProperty(Map.prototype, "getOrInsert", {
		configurable: true,
		writable: true,
		value: function <K, V>(this: Map<K, V>, key: K, value: V): V {
			if (this.has(key)) {
				return this.get(key) as V;
			}

			this.set(key, value);
			return value;
		},
	});
}
