// src/app/app.config.ts
// Configuration complète de l'application avec guards et interceptors
import { ApplicationConfig, provideZoneChangeDetection, LOCALE_ID } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withComponentInputBinding, withPreloading } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { SelectivePreloadStrategy } from './core/strategies/selective-preload.strategy';
import { provideAnimations } from '@angular/platform-browser/animations';
import { registerLocaleData } from '@angular/common';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_TABS_CONFIG } from '@angular/material/tabs';
import { routes } from './app.routes';

// Import des données de localisation française
import localeFr from '@angular/common/locales/fr';
import localeFrExtra from '@angular/common/locales/extra/fr';

// Enregistrer la localisation française
registerLocaleData(localeFr, 'fr', localeFrExtra);

// Import des interceptors
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { headersInterceptor } from './core/interceptors/headers.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      // Configuration pour remonter en haut de page à chaque navigation
      withInMemoryScrolling({
        scrollPositionRestoration: 'disabled',
        anchorScrolling: 'enabled'
      }),
      // Précharge en arrière-plan les pages publiques fréquentes après le 1er
      // affichage (ignore les gros modules admin/vendeur) => navigation instantanée
      withPreloading(SelectivePreloadStrategy),
      withComponentInputBinding()
    ),
    provideHttpClient(
      withInterceptors([
        headersInterceptor,  // En premier pour ajouter les headers
        authInterceptor,     // Ensuite pour ajouter le token
        errorInterceptor     // En dernier pour gérer les erreurs
      ])
    ),
    provideAnimations(),
    // Configuration de la localisation française
    { provide: LOCALE_ID, useValue: 'fr' },
    provideNativeDateAdapter(),
    // Onglets Material : désactiver l'animation de transition qui laisse
    // parfois les panneaux vides/écrasés lors d'un clic pendant l'initialisation
    { provide: MAT_TABS_CONFIG, useValue: { animationDuration: '0ms' } }
  ]
};
