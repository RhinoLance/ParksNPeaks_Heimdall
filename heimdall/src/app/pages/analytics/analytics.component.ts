import {
	Component,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	inject,
} from "@angular/core";

import { HubUser } from "../../services/HeimdallSignalRService";
import { RealTimeUserService } from "../../services/RealTimeUserService";
import { UserMapComponent } from "../../components/user-map/user-map.component";

@Component({
	selector: "pph-analytics",
	imports: [UserMapComponent],
	templateUrl: "./analytics.component.html",
	changeDetection: ChangeDetectionStrategy.OnPush,
	styleUrls: ["./analytics.component.scss"],
})
export class AnalyticsComponent {
	private readonly _changeDetector = inject(ChangeDetectorRef);

	public viewModel: ViewModel = {
		userList: [],
	};

	public constructor(private _realTimeUserSvc: RealTimeUserService) {
		this.listenForUserUpdates();

		this.loadUsers();
	}

	private listenForUserUpdates(): void {
		this._realTimeUserSvc.connectionAdded.subscribe((user) => {
			this.upsertUser(user);
			this._changeDetector.markForCheck();
		});

		this._realTimeUserSvc.connectionRemoved.subscribe((user) => {
			this.viewModel.userList = this.viewModel.userList.filter(
				(v) => v.connectionId !== user.connectionId
			);
			this._changeDetector.markForCheck();
		});

		this._realTimeUserSvc.connectionStateChanged.subscribe(
			async (isConnected) => {
				if (isConnected) {
					this.loadUsers();
				}
			}
		);
	}

	private async loadUsers(): Promise<void> {
		if (!this._realTimeUserSvc.isConnected) return;

		const users = await this._realTimeUserSvc.getConnectedUsers();
		this.viewModel.userList = users;
		this._changeDetector.markForCheck();
	}

	private upsertUser(user: HubUser): void {
		const userRecord = this.viewModel.userList.find(
			(v) => v.connectionId === user.connectionId
		);
		if (userRecord == undefined) {
			this.viewModel.userList.push(user);
		} else {
			userRecord.userName = user.userName;
			userRecord.location = user.location;
		}
	}
}

type ViewModel = {
	userList: HubUser[];
};
