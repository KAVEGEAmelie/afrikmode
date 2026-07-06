import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StoreService } from '../../core/services/store.service';
import { SafeImagePipe } from '../../core/pipes/safe-image.pipe';
import { environment } from '../../../environments/environment';

interface BoutiqueCard {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  logo: string;
  banner: string;
  themeColor: string;
  country: string;
  city: string;
  ownerName: string;
  productsCount: number;
  isVerified: boolean;
  initials: string;
}

@Component({
  selector: 'app-boutiques-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgIf, NgFor, SafeImagePipe],
  templateUrl: './boutiques-list.component.html',
  styleUrls: ['./boutiques-list.component.scss']
})
export class BoutiquesListComponent implements OnInit {
  boutiques: BoutiqueCard[] = [];
  filteredBoutiques: BoutiqueCard[] = [];
  loading = false;
  searchQuery = '';

  constructor(
    private storeService: StoreService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadBoutiques();
  }

  loadBoutiques(): void {
    this.loading = true;
    this.storeService.getStores({ limit: 60, status: 'active' }).subscribe({
      next: (response: any) => {
        const stores = Array.isArray(response) ? response : response.data || [];
        this.boutiques = stores.map((store: any) => this.mapBoutique(store));
        this.filteredBoutiques = this.boutiques;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement boutiques:', error);
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    const query = this.searchQuery.trim().toLowerCase();
    if (!query) {
      this.filteredBoutiques = this.boutiques;
      return;
    }
    this.filteredBoutiques = this.boutiques.filter((boutique) =>
      boutique.name.toLowerCase().includes(query) ||
      boutique.city.toLowerCase().includes(query) ||
      boutique.country.toLowerCase().includes(query)
    );
  }

  navigateToBoutique(boutique: BoutiqueCard): void {
    this.router.navigate(['/boutiques', boutique.id]);
  }

  getCountLabel(): string {
    const count = this.filteredBoutiques.length;
    return `${count} boutique${count > 1 ? 's' : ''}`;
  }

  trackByBoutique(_: number, boutique: BoutiqueCard): string {
    return boutique.id;
  }

  private mapBoutique(store: any): BoutiqueCard {
    const name = store.name || 'Boutique';
    const owner = store.owner || {};
    const ownerName = [owner.firstName, owner.lastName].filter(Boolean).join(' ').trim();
    const location = store.location || {};
    return {
      id: store.id,
      name,
      slug: store.slug || '',
      shortDescription: store.shortDescription || store.short_description || '',
      logo: this.normalizeStoreImage(store.logoUrl || store.logo_url || store.logo),
      banner: this.normalizeStoreImage(store.bannerUrl || store.banner_url || store.banner),
      themeColor: store.themeColor || store.theme_color || '#8B2E2E',
      country: this.formatCountry(location.country || store.country),
      city: this.capitalize(location.city || store.city || ''),
      ownerName,
      productsCount: this.normalizeCount(store.stats?.products ?? store.stats?.totalProducts ?? store.products_count),
      isVerified: Boolean(store.isVerified ?? store.is_verified),
      initials: this.buildInitials(name)
    };
  }

  private normalizeStoreImage(raw: any): string {
    if (typeof raw !== 'string' || !raw.trim()) {
      return '';
    }
    const cleanPath = raw.trim();
    if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
      return cleanPath;
    }
    if (cleanPath.startsWith('/uploads/')) {
      return `${environment.uploadsUrl}/${cleanPath.replace(/^\/uploads\//, '')}`;
    }
    if (cleanPath.startsWith('uploads/')) {
      return `${environment.uploadsUrl}/${cleanPath.replace(/^uploads\//, '')}`;
    }
    return cleanPath;
  }

  private buildInitials(name: string): string {
    return (name || '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  }

  private capitalize(value: string): string {
    if (!value) {
      return '';
    }
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  private formatCountry(code: string): string {
    const countries: { [key: string]: string } = {
      'TG': 'Togo',
      'CI': "Côte d'Ivoire",
      'GH': 'Ghana',
      'NG': 'Nigeria',
      'SN': 'Sénégal',
      'BJ': 'Bénin',
      'BF': 'Burkina Faso',
      'ML': 'Mali',
      'CM': 'Cameroun',
      'FR': 'France'
    };
    const key = (code || '').toUpperCase();
    return countries[key] || this.capitalize(code || '');
  }

  private normalizeCount(value: unknown): number {
    const count = Number(value);
    if (!Number.isFinite(count) || count < 0) {
      return 0;
    }
    return Math.floor(count);
  }
}
