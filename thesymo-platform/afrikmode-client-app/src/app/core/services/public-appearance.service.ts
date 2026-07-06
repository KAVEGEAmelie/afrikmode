import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface PublicAppearanceSettings {
  hero_title?: string;
  hero_subtitle?: string;
  hero_image?: string;
  [key: string]: unknown;
}

@Injectable({
  providedIn: 'root'
})
export class PublicAppearanceService {
  private readonly apiUrl = `${environment.apiUrl}/appearance/public`;

  constructor(private http: HttpClient) {}

  getPublicSettings(): Observable<PublicAppearanceSettings> {
    return this.http.get<any>(this.apiUrl).pipe(
      map((response: any) => response?.data || response || {})
    );
  }

  resolveAssetUrl(path?: string | null, fallback: string = ''): string {
    if (!path || typeof path !== 'string' || !path.trim()) {
      return fallback;
    }

    const trimmedPath = path.trim();

    if (trimmedPath.startsWith('http://') || trimmedPath.startsWith('https://')) {
      return trimmedPath;
    }

    // Compatibilite avec une ancienne valeur sauvegardee en base.
    if (trimmedPath === '/assets/hero.jpg' || trimmedPath === 'assets/hero.jpg') {
      return '/assets/images/hero/hero-1.jpg';
    }

    if (trimmedPath.startsWith('/assets/') || trimmedPath.startsWith('assets/')) {
      return trimmedPath.startsWith('/') ? trimmedPath : `/${trimmedPath}`;
    }

    if (trimmedPath.startsWith('/uploads/')) {
      return `${environment.uploadsUrl}/${trimmedPath.replace(/^\/uploads\//, '')}`;
    }

    if (trimmedPath.startsWith('uploads/')) {
      return `${environment.uploadsUrl}/${trimmedPath.replace(/^uploads\//, '')}`;
    }

    if (trimmedPath.startsWith('/')) {
      return `${environment.apiUrl}/${trimmedPath.substring(1)}`;
    }

    return `${environment.apiUrl}/${trimmedPath}`;
  }
}
