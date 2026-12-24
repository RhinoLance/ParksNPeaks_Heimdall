import "zone.js/testing";
import "./app/extensions/Map";

class ResizeObserverMock implements ResizeObserver {
	observe(): void {}
	unobserve(): void {}
	disconnect(): void {}
}

globalThis.ResizeObserver = ResizeObserverMock;

Object.defineProperty(globalThis.navigator, "geolocation", {
	configurable: true,
	value: {
		getCurrentPosition: () => undefined,
		watchPosition: () => 0,
		clearWatch: () => undefined,
	},
});
