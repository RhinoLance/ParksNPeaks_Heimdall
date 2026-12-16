import {
	Component,
	OnDestroy,
	OnInit,
	ChangeDetectionStrategy,
} from "@angular/core";
import { AppRouter, RoutePath } from "../../services/AppRountingService";
import { RaysDirective } from "../../directives/rays.directive";
import { ActivationVisibility } from "../../models/Activation";
import { DataService } from "../../services/DataService";
import { ReplaySubject, takeUntil } from "rxjs";

@Component({
	selector: "pph-splash",
	templateUrl: "./splash.component.html",
	styleUrls: ["./splash.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [RaysDirective],
})
export class SplashComponent implements OnInit, OnDestroy {
	private _componentDestroyed = new ReplaySubject<void>();

	public constructor(
		private _dataSvc: DataService,
		private _router: AppRouter
	) {}

	public ngOnInit(): void {
		this._dataSvc.activationCalalogue.onUpdate
			.pipe(takeUntil(this._componentDestroyed))
			.subscribe((activation) => {
				if (activation.visibility === ActivationVisibility.Visible) {
					this._router.navigate(RoutePath.SpotList);
				}
			});
	}

	public ngOnDestroy(): void {
		this._componentDestroyed.next();
		this._componentDestroyed.complete();
	}
}
