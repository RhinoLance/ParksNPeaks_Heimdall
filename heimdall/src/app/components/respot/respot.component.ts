import { CommonModule } from "@angular/common";
import {
	CUSTOM_ELEMENTS_SCHEMA,
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	inject,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Spot } from "../../models/Spot";
import { SpotMode, spotModeList } from "../../models/SpotMode";
import { ModeBadgeComponent } from "../mode-badge/mode-badge.component";
import { NgbDropdownModule } from "@ng-bootstrap/ng-bootstrap";
import { DataService } from "../../services/DataService";
import { MatTooltipModule } from "@angular/material/tooltip";
import { finalize } from "rxjs";

@Component({
	selector: "pph-respot",
	templateUrl: "./respot.component.html",
	styleUrls: ["./respot.component.scss"],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		FormsModule,
		ModeBadgeComponent,
		NgbDropdownModule,
		MatTooltipModule,
	],
})
export class RespotComponent implements OnInit {
	private readonly _changeDetector = inject(ChangeDetectorRef);

	@Input() public spot!: Spot;

	@Output() public respotSent = new EventEmitter<boolean>();

	public viewModel!: ViewModel;

	public viewState: ViewState = {
		isSending: false,
		sendError: false,
	};

	public constructor(private _dataSvc: DataService) {}

	public ngOnInit(): void {
		this.viewModel = {
			modeList: spotModeList,
			spot: this.spot,
		};
	}

	public setFrequency($event: Event) {
		const freq = parseFloat(($event.target as HTMLInputElement).value);

		this.spot.frequency = Math.floor(freq) === freq ? freq / 1000 : freq;
	}

	public sendReSpot(): void {
		if (this.viewState.isSending) return;

		this.viewState.isSending = true;
		this.viewState.sendError = false;

		this._dataSvc
			.submitSpot(this.spot)
			.pipe(
				finalize(() => {
					this.viewState.isSending = false;
					this._changeDetector.markForCheck();
				})
			)
			.subscribe({
				complete: () => {
					this.respotSent.emit(true);
				},
				error: () => {
					this.viewState.sendError = true;
					this.respotSent.emit(false);
					this._changeDetector.markForCheck();
				},
			});
	}
}

type ViewModel = {
	modeList: SpotMode[];
	spot: Spot;
};

type ViewState = {
	isSending: boolean;
	sendError: boolean;
};
