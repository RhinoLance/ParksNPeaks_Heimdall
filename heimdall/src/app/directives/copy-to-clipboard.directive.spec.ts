import { CUSTOM_ELEMENTS_SCHEMA, Component, DebugElement } from "@angular/core";
import { CopyToClipboardDirective } from "./copy-to-clipboard.directive";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { AnimationBuilder } from "@angular/animations";

describe("CopyToClipboardDirective", async () => {
	let fixture: ComponentFixture<TestComponent>;
	let testEl: DebugElement;

	@Component({
		template: `
			<div
				[pphCopyToClipboard]="'gogo'"
				[pphCopyToClipboardConfig]="config"
				(copied)="onClipboardCopy($event)"
			>
				testing
			</div>
		`,
		imports: [CopyToClipboardDirective],
	})
	class TestComponent {
		public onClipboardCopy() {}

		public config = {
			showDelay: 0,
			hideDelay: 50,
			hangDelay: 100,
		};
	}

	const AnimationBuilderMock = {
		build: () => ({
			create: () => ({
				play: () => {},
			}),
		}),
	};

	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [CopyToClipboardDirective, TestComponent],
			providers: [
				{ provide: AnimationBuilder, useValue: AnimationBuilderMock },
			],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		});

		TestBed.inject(AnimationBuilder);

		fixture = TestBed.createComponent(TestComponent);
		testEl = fixture.debugElement.query(By.css("div"));

		fixture.detectChanges(); // initial binding
	});

	it("should insert on hover", async () => {
		testEl.triggerEventHandler("mouseenter", null);

		await new Promise((resolve) => setTimeout(resolve, 5));
		const iconElement = fixture.debugElement.query(
			By.css(".copy-to-clipboard-icon")
		);
		expect(iconElement).toBeTruthy();
	});

	it("should copy to clipboard on click", async () => {
		vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();

		testEl.triggerEventHandler("mouseenter", null);

		await new Promise((resolve) => setTimeout(resolve, 5));
		const iconElement = fixture.debugElement.query(
			By.css(".copy-to-clipboard-icon")
		);

		iconElement.triggerEventHandler("click", null);

		expect(navigator.clipboard.writeText).toHaveBeenCalledWith("gogo");
	});
});
