import { Injectable } from "@angular/core";
import { ISpotSource } from "./ISpotSource";
import { environment } from "../../environments/environment";
import { parseSpotMode } from "../models/SpotMode";
import { CancellationToken } from "../models/CancellationToken";
import { Spot } from "../models/Spot";
import { catchError, map, mergeMap, Observable, of } from "rxjs";
import { FetchService } from "./FetchService";
import { Callsign } from "../models/Callsign";
import { ActivationAward } from "../models/ActivationAward";
import { DataSource } from "../../environments/IEnvironment";

@Injectable({
	providedIn: "root",
})
export class ZLotaApiService implements ISpotSource {
	private _apiEnv = environment.dataSources.get(DataSource.ZLOTA);

	private _spotEndpoint = `${this._apiEnv.baseHref}api/spots/`;
	private _siteEndpoint = `${this._apiEnv.baseHref}api/assets/`;

	private _lastFetchedSpotTime: string = "1970-01-01T00:00:00.000Z";

	public constructor(private _fetchSvc: FetchService) {}

	public subscribeToSpots(
		updateInterval?: number,
		cancellationToken?: CancellationToken
	): Observable<Spot> {
		const siteFilterRegex = new RegExp(this._apiEnv.siteFilter);

		const suffix = `?start_time=${this.getSpotTimeFilter(3)}`;

		return this._fetchSvc
			.pollJson<IZLotaSpot[]>(
				this._apiEnv.pollIntervalMinutes,
				`${this._spotEndpoint}${suffix}}`,
				{},
				cancellationToken
			)
			.pipe(
				map((v) => {
					const lastTime = this._lastFetchedSpotTime;

					const filtered = v.filter(
						(s) =>
							s.referenced_time > lastTime && siteFilterRegex.test(s.reference)
					);

					return filtered;
				}),

				mergeMap((v) => v), //convert the array of spots into a stream of spots
				map((v) => {
					const spot = new Spot();
					spot.callsign = new Callsign(v.activator);
					spot.frequency = parseFloat(v.frequency) / 1000;
					spot.mode = parseSpotMode(v.mode);
					spot.siteName = this.extractSiteName(v.reference, v.name);
					spot.comment = v.comments;
					spot.spotter = v.spotter;
					spot.lat = 0;
					spot.lon = 0;
					spot.time = new Date(v.referenced_time);

					const awardList = [
						ActivationAward.fromSiteId(v.reference),
						//...this.extractRelatedAwards(v.name)
					];

					awardList.forEach((award) => spot.awardList.add(award));

					this._lastFetchedSpotTime =
						this._lastFetchedSpotTime > v.referenced_time
							? this._lastFetchedSpotTime
							: v.referenced_time;

					return spot;
				}),
				mergeMap((spot) => {
					const siteId = spot.awardList.getAtIndex(0).siteId;

					return this.getSiteCoords(siteId).pipe(
						map((latLng) => {
							spot.lat = latLng[0];
							spot.lon = latLng[1];
							return spot;
						}),
						catchError((_) => {
							return of(spot);
						})
					);
				}),
				catchError((error) => {
					console.warn("Error fetching ZLOTA spots:", error);
					return of(); // Emit an empty observable to keep the stream alive
				})
			);
	}

	public getSiteCoords(siteId: string): Observable<number[]> {
		siteId = siteId.replace("/", "_");

		return this._fetchSvc
			.getJson<IZLotaAsset[]>(`${this._siteEndpoint}?code=${siteId}`, {})
			.pipe(
				map((data) => {
					if (data.length === 0) {
						throw new Error(`No site found for ${siteId}`);
					}

					const latLng = this.extractCoords(data[0]);

					return latLng;
				}),
				catchError((error) => {
					console.warn(`Error fetching site details for ${siteId}:`, error);
					return of([0, 0]);
				})
			);
	}

	private getSpotTimeFilter(hours: number = 2): string {
		const date = new Date();
		date.setUTCHours(date.getUTCHours() - hours);
		const dateString = `${date.getUTCFullYear()}-${
			date.getUTCMonth() + 1
		}-${date.getUTCDate()}%20${date.getUTCHours()}:00:00`;
		//return encodeURIComponent(dateString);
		return dateString;
	}

	private extractCoords(data: IZLotaAsset): number[] {
		const regEx = /POINT \((-?\d+\.\d+) (-?\d+\.\d+)\)/;

		const coords = data.location.match(regEx);

		if (coords === null) {
			throw new Error("Could not extract coords");
		}

		//extract the coords from the match
		const longitude = parseFloat(coords[1]);
		const latitude = parseFloat(coords[2]);
		const coord = [latitude, longitude];

		return coord;
	}

	private extractSiteName(reference: string, name: string): string {
		if (!name.includes(reference)) {
			return name;
		}

		const siteList = name.split(";").map((s) => s.trim());
		const site = siteList.find((s) => s.includes(reference));

		return site.substring(0, site.indexOf(reference) - 1).trim();
	}

	private extractRelatedAwards(name: string): ActivationAward[] {
		//There may be additional awards envcoded into the name field.
		// e.g.
		// Cloudy Hill [ZL3/CB-474] {RE56ur}; Korowai - Torlesse
		// Tussocklands Conservation Park [ZLFF-0027] {RE56vq};
		// Korowai/Torlesse Tussocklands Conservation Park [NZ-0147]
		// {RE56vr}; Korowai/Torlesse Tussocklands Park
		// [ZLP/CB-0015] {RE56vr}

		const regex = /\[(.*?)\]/g;
		const matches = [...name.matchAll(regex)].map((m) => m[1]);
		if (matches.length === 0) {
			return [];
		}

		return matches
			.map((siteId) => {
				return ActivationAward.fromSiteId(siteId);
			})
			.filter((award): award is ActivationAward => award !== null);
	}
}
// Inline raw spot payload received from the ZL Ota feed
interface IZLotaSpot {
	activator: string;
	comments: string;
	frequency: string;
	id: number;
	mode: string;
	name: string;
	reference: string;
	referenced_time: string; // ISO datetime (UTC)
	spotter: string;
}

interface IZLotaAsset {
	id: number;
	url: string;
	asset_type: "summit";
	code: string;
	name: string;
	location: string; // e.g. "POINT (170.1418 -43.5951)"
	altitude: number;
	minor: boolean;
	is_active: boolean;
	region: string;
	created_at: string; // ISO timestamp
	updated_at: string; // ISO timestamp
	old_code: string | null;
	area: string | null;
}
