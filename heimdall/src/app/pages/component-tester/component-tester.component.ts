import { Component, ChangeDetectionStrategy } from "@angular/core";
import { ActivationPathMapComponent } from "../../components/activation-path-map/activation-path-map.component";
import { LatLng } from "../../models/LatLng";

@Component({
	selector: "pph-component-tester",
	templateUrl: "./component-tester.component.html",
	styleUrls: ["./component-tester.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [ActivationPathMapComponent],
})
export class ComponentTesterComponent {
	public latLngStart = new LatLng(-42.8826, 147.3257);
	public latLngEnd = new LatLng(-27.5598, 151.9507);

	public expand: boolean = false;
}
