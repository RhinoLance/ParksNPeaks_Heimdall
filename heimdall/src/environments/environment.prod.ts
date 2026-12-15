import { environmentBase } from "./environmentBase";
import { IEnvironment, EnvironmentName, DataSource } from "./IEnvironment";

const overrides: Partial<IEnvironment> = {
	name: EnvironmentName.Prod,
	production: true,
	heimdallHubUrl: "https://rhinoswtools.azurewebsites.net/heimdallHub",
	spotSources: environmentBase.spotSources,
};

export const environment: IEnvironment = {
	...environmentBase,
	...overrides,
};
