import {
	Component,
	OnInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { RealTimeUserService } from "../../services/RealTimeUserService";

@Component({
	selector: "pph-connection-status",
	imports: [CommonModule],
	templateUrl: "./connection-status.component.html",
	changeDetection: ChangeDetectionStrategy.OnPush,
	styleUrls: ["./connection-status.component.scss"],
})
export class ConnectionStatusComponent implements OnInit {
	private readonly _changeDetector = inject(ChangeDetectorRef);

	public viewState: ViewState = {
		count: 0,
		isOnline: false,
		statusText: "Offline",
	};

	public constructor(private _realTimeUserSvc: RealTimeUserService) {}

	public ngOnInit() {
		this._realTimeUserSvc.currentClientCount.subscribe((count: number) => {
			this.viewState.count = count;
			this._changeDetector.markForCheck();
		});

		this._realTimeUserSvc.connectionStateChanged.subscribe(
			(isConnected: boolean) => {
				this.viewState.isOnline = isConnected;
				this.setOnlineStateMessage(isConnected);
				this._changeDetector.markForCheck();
			}
		);
	}

	private setOnlineStateMessage(isOnline: boolean): string {
		return (this.viewState.statusText = isOnline
			? "Live"
			: "Reconnecting . . .");
	}
}

type ViewState = {
	count: number;
	isOnline: boolean;
	statusText: string;
};
