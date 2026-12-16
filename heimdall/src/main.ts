/// <reference types="@angular/localize" />

import {
	APP_INITIALIZER,
	enableProdMode,
	importProvidersFrom,
	provideZoneChangeDetection,
} from "@angular/core";

import { environment } from "./environments/environment";
import { MainComponent } from "./app/pages/main/main.component";
import { BrowserModule, bootstrapApplication } from "@angular/platform-browser";
import { provideAnimations } from "@angular/platform-browser/animations";
import { TimeagoModule } from "ngx-timeago";
import { provideRouter } from "@angular/router";
import { routes } from "./app/app-routing";
import { provideOAuthClient } from "angular-oauth2-oidc";
import { provideHttpClient, withXhr } from "@angular/common/http";
import { RealTimeUserService } from "./app/services/RealTimeUserService";
import { AppBootstrapService } from "./app/services/AppBootstrapService";
import { provideRealTimeUserService } from "./app/services/RealTimeUserServiceProvider";

if (environment.production) {
	enableProdMode();
}

bootstrapApplication(MainComponent, {
	providers: [
		provideZoneChangeDetection(),
		importProvidersFrom(BrowserModule, TimeagoModule.forRoot()),
		provideHttpClient(withXhr()),
		provideOAuthClient(),
		provideAnimations(),
		provideRouter(routes),
		provideRealTimeUserService(),
		{
			provide: APP_INITIALIZER,
			useFactory: (bootstrapSvc: AppBootstrapService) => {
				bootstrapSvc.init();
			},
			deps: [RealTimeUserService],
		},
	],
}).catch((err) => console.error(err)); // eslint-disable-line no-console
