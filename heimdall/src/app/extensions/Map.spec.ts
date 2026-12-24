import "./Map";

describe("Map extensions", () => {
	it("should return an existing value", () => {
		const map = new Map<string, number>([["value", 1]]);

		expect(map.getOrInsert("value", 2)).toBe(1);
	});

	it("should insert and return a missing value", () => {
		const map = new Map<string, number>();

		expect(map.getOrInsert("value", 1)).toBe(1);
		expect(map.get("value")).toBe(1);
	});

	it("should not replace an existing undefined value", () => {
		const map = new Map<string, number | undefined>([["value", undefined]]);

		expect(map.getOrInsert("value", 1)).toBeUndefined();
		expect(map.get("value")).toBeUndefined();
	});
});
