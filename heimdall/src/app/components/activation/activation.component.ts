import {
	CUSTOM_ELEMENTS_SCHEMA,
	Component,
	Input,
	OnInit,
	Output,
	EventEmitter,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	inject,
} from "@angular/core";
import { Activation, ActivationVisibility } from "../../models/Activation";
import { Spot } from "../../models/Spot";
import { SpotHistoryCardComponent } from "../spot-history-card/spot-history-card.component";
import { ModeBadgeComponent } from "../mode-badge/mode-badge.component";
import { CommonModule } from "@angular/common";
import { TimeagoModule } from "ngx-timeago";
import { Subscription, timer } from "rxjs";
import { MatTooltipModule } from "@angular/material/tooltip";
import {
	animateChild,
	group,
	query,
	transition,
	trigger,
	useAnimation,
} from "@angular/animations";
import { CopyToClipboardDirective } from "../../directives/copy-to-clipboard.directive";
import { RespotComponent } from "../respot/respot.component";
import { NgbDropdownModule } from "@ng-bootstrap/ng-bootstrap";
import { DataService } from "../../services/DataService";
import { PnPApiService } from "../../services/PnPApiService";
import { AppRouter, RoutePath } from "../../services/AppRountingService";
import { backOutLeft } from "ng-animate";
import { tada } from "../../utilities/animations";
import { LatLng } from "../../models/LatLng";
import { ActivationPathMapComponent } from "../activation-path-map/activation-path-map.component";
import { CallsignDetails } from "../../models/CallsignDetails";
import { CallsignNameComponent } from "../callsign-name/callsign-name.component";
import { awardSchemeToName } from "../../models/AwardScheme";
import { ActivationAward } from "../../models/ActivationAward";

@Component({
	selector: "pph-activation",
	templateUrl: "./activation.component.html",
	styleUrls: ["./activation.component.scss"],
	imports: [
		CommonModule,
		ModeBadgeComponent,
		SpotHistoryCardComponent,
		TimeagoModule,
		MatTooltipModule,
		CopyToClipboardDirective,
		RespotComponent,
		NgbDropdownModule,
		ActivationPathMapComponent,
		CallsignNameComponent,
	],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	animations: [
		trigger("respotSuccess", [
			transition("* => true", useAnimation(backOutLeft)),
		]),
		trigger("lookAtMeAnimation", [
			transition(
				"* => true",
				group([useAnimation(tada), query("@respotSuccess", [animateChild()])])
			),
		]),
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	standalone: true,
})
export class ActivationComponent implements OnInit {
	@Input() public activation!: Activation;
	@Output() public shown = new EventEmitter<Activation>();
	@Output() public hiden = new EventEmitter<Activation>();

	public __activationVisiblility = ActivationVisibility;

	public expand: boolean = false;

	public viewState: ViewState = {
		spot: new Spot(),
		respot: new Spot(),
		respotIsVisible: false,
		supersededSpotList: [],
		elapsedTimeState: ElapsedTimeState.Active,
		playHideAnimation: false,
		respotSuccess: undefined,
		hasUpdates: false,
		siteDetailsRetrieved: false,
		mapStart: undefined,
		mapEnd: undefined,
		callsignDetails: undefined,
		awardList: [],
	};

	public readonly liveTimeAgo: boolean = true;

	private _clipcoardVal: string = "";
	private _clipboardTimeout: Subscription | undefined;
	private readonly _changeDetector = inject(ChangeDetectorRef);

	public constructor(
		private _dataSvc: DataService,
		public pnpClientSvc: PnPApiService,
		private _router: AppRouter
	) {}

	public ngOnInit(): void {
		if (this.activation !== undefined) {
			this.activation.onUpdate.subscribe((_) => {
				const oldSpot = this.viewState.spot;

				this.viewState.spot = this.activation.getLatestSpot();
				this.viewState.respot.frequency = 888;

				this.viewState.supersededSpotList = this.activation
					.getSupersededSpots()
					.reverse();

				if (
					this.activation.visibility ==
					ActivationVisibility.HiddenPendingNewBandOrMode
				) {
					if (
						oldSpot.mode !== this.viewState.spot.mode ||
						oldSpot.frequency !== this.viewState.spot.frequency
					) {
						this.activation.visibility = ActivationVisibility.Visible;
					}
				}

				this.viewState.hasUpdates = true;
				timer(1000).subscribe(() => {
					this.viewState.hasUpdates = false;
					this._changeDetector.markForCheck();
				});

				this.viewState.mapEnd =
					this.activation.lat !== 0
						? new LatLng(this.activation.lat, this.activation.lon)
						: undefined;

				this.viewState.awardList.length = 0;
				this.activation.awardList.toArray().map((aa) => {
					this.viewState.awardList.push({
						scheme: aa,
						name: awardSchemeToName(aa.award),
					});
				});

				this._changeDetector.markForCheck();
			});
		}

		timer(0, 1000 * 60).subscribe((_) => {
			this.setTimeElapsedState();
			this._changeDetector.markForCheck();
		});

		this.setMapStart();

		this.showActivation();
	}

	public setMapStart(): void {
		navigator.geolocation.getCurrentPosition((position) => {
			this.viewState.mapStart = new LatLng(
				position.coords.latitude,
				position.coords.longitude
			);
			this._changeDetector.markForCheck();
		});
	}

	public hideActivation(visibility: ActivationVisibility): void {
		if (visibility === ActivationVisibility.Visible) {
			return;
		}

		this.activation.visibility = visibility;
		this.hiden.emit(this.activation);
	}

	public showActivation(): void {
		this.activation.visibility = ActivationVisibility.Visible;
		this.shown.emit(this.activation);
	}

	public showReSpot(): void {
		if (!this._dataSvc.canSpot) return;

		this.viewState.spot.copyTo(this.viewState.respot);
		this.viewState.respot.comment = "";

		this.viewState.respotIsVisible = true;
	}

	public hideRespot(): void {
		this.viewState.respotIsVisible = false;
	}

	public onRespotSent(success: boolean) {
		this.viewState.respotSuccess = success;
		if (success) {
			timer(2000).subscribe(() => {
				this.viewState.respotSuccess = undefined;
				this._changeDetector.markForCheck();
			});
		}
	}

	public respotSuccessAnimDone() {
		this.viewState.respotIsVisible = false;
	}

	public onClipboardCopy(value: string): void {
		this._clipboardTimeout?.unsubscribe();
		this._clipboardTimeout = timer(5000).subscribe(() => {
			this._clipcoardVal = "";
			this._changeDetector.markForCheck();
		});

		this._clipcoardVal =
			this._clipcoardVal.length > 0 ? this._clipcoardVal + " " + value : value;

		navigator.clipboard.writeText(this._clipcoardVal);
	}

	public openSettings() {
		this._router.navigate(RoutePath.Settings);
	}

	private setTimeElapsedState(): void {
		const diffMinutes =
			(new Date().getTime() - this.viewState.spot.time.getTime()) / 1000 / 60;

		this.viewState.elapsedTimeState =
			diffMinutes < 15
				? ElapsedTimeState.Active
				: diffMinutes < 60
				? ElapsedTimeState.Shoulder
				: ElapsedTimeState.Inactive;
	}
}

export enum ElapsedTimeState {
	Active = "active",
	Shoulder = "shoulder",
	Inactive = "inactive",
}

type viewAwardListItem = {
	scheme: ActivationAward;
	name: string;
};

type ViewState = {
	spot: Spot;
	respot: Spot;
	respotIsVisible: boolean;
	supersededSpotList: Spot[];
	elapsedTimeState: ElapsedTimeState;
	playHideAnimation: boolean;
	respotSuccess: boolean | undefined;
	hasUpdates: boolean;
	siteDetailsRetrieved: boolean;
	mapStart?: LatLng;
	mapEnd?: LatLng;
	callsignDetails?: CallsignDetails;
	awardList: viewAwardListItem[];
};
