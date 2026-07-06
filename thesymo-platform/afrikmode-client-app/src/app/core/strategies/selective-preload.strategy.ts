import { Injectable } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, of, timer } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

/**
 * Stratégie de préchargement ciblée.
 *
 * Objectif : rendre la navigation instantanée (plus d'écran blanc qui "tarde")
 * sans gaspiller la bande passante d'un visiteur normal.
 *
 * - Les routes publiques fréquentes (boutique, produit, panier, checkout...)
 *   sont préchargées en arrière-plan, 2s après le premier affichage.
 * - Les gros modules back-office (admin / vendeur) ne sont PAS préchargés :
 *   ils ne se chargent que si l'utilisateur y va réellement.
 */
@Injectable({ providedIn: 'root' })
export class SelectivePreloadStrategy implements PreloadingStrategy {
  // Préfixes de routes que l'on NE précharge PAS (modules lourds back-office)
  private readonly skip = ['admin', 'vendor', 'payment-demo'];

  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    const path = route.path ?? '';

    // Ne pas précharger les modules back-office lourds
    if (this.skip.some(prefix => path.startsWith(prefix))) {
      return of(null);
    }

    // Permet de forcer l'exclusion via data: { preload: false }
    if (route.data && route.data['preload'] === false) {
      return of(null);
    }

    // Précharger en arrière-plan après un court délai pour ne pas
    // concurrencer le rendu initial et les premiers appels API.
    return timer(2000).pipe(mergeMap(() => load()));
  }
}
