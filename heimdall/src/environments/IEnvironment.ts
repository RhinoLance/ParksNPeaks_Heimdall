export interface IEnvironment {
	heimdallHubUrl: string;
	production: boolean;
	name: EnvironmentName;

	maxSpotAgeMinutes: number;

	dataSources: Map<DataSource, ISpotSourceArgs>;
	spotSources: DataSource[];
}

export interface ISpotSourceArgs {
	baseHref: string;
	pollIntervalMinutes: number;
	siteFilter: string;
}

export enum EnvironmentName {
	Empty = "empty",
	Prod = "prod",
	LocalServer = "localServer",
	Dev = "dev",
}

export enum DataSource {
	ZLOTA = "zlota",
	SOTA = "sota",
	WWFF = "wwff",
	PNP = "pnp",
	POTA = "pota",
}
