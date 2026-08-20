import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../../core/services/api.service';

@Component({
  selector: 'app-admin-reviews-moderation',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatSnackBarModule, MatProgressSpinnerModule],
  template: `
    <div class="moderation-page">
      <div class="page-header">
        <h1><mat-icon>star_half</mat-icon> Modération des Avis</h1>
        <p>Avis clients signalés par la communauté, en attente de votre décision</p>
      </div>

      <div class="stats-row" *ngIf="stats">
        <mat-card class="stat-card"><mat-card-content>
          <span class="stat-value">{{ stats.flagged_reviews || 0 }}</span>
          <span class="stat-label">Avis signalés</span>
        </mat-card-content></mat-card>
        <mat-card class="stat-card"><mat-card-content>
          <span class="stat-value">{{ stats.flagged_products || 0 }}</span>
          <span class="stat-label">Produits signalés</span>
        </mat-card-content></mat-card>
        <mat-card class="stat-card"><mat-card-content>
          <span class="stat-value">{{ stats.pending || 0 }}</span>
          <span class="stat-label">En attente</span>
        </mat-card-content></mat-card>
      </div>

      @if (loading) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (reviews.length === 0) {
        <mat-card class="empty-card">
          <mat-card-content>
            <mat-icon>verified</mat-icon>
            <h3>Aucun avis signalé</h3>
            <p>Tous les avis sont conformes. Les avis signalés par les utilisateurs apparaîtront ici pour modération.</p>
          </mat-card-content>
        </mat-card>
      } @else {
        <div class="reviews-list">
          @for (r of reviews; track r.flag_id) {
            <mat-card class="review-card">
              <mat-card-content>
                <div class="review-row">
                  <div class="review-main">
                    <div class="review-header">
                      <span class="stars">
                        @for (s of [1,2,3,4,5]; track s) {
                          <mat-icon [class.filled]="s <= r.rating">star</mat-icon>
                        }
                      </span>
                      <strong>{{ r.author_first_name }} {{ r.author_last_name }}</strong>
                      <span class="on-product">sur {{ r.product_name }}</span>
                    </div>
                    <p class="review-comment">« {{ r.comment }} »</p>
                    <div class="flag-info">
                      <mat-icon>flag</mat-icon>
                      Signalé par {{ r.reporter_first_name }} {{ r.reporter_last_name }}
                      — motif : <strong>{{ r.reason }}</strong>
                      @if (r.description) { <em>({{ r.description }})</em> }
                    </div>
                  </div>
                  <div class="review-actions">
                    <button mat-raised-button color="primary" (click)="approve(r)">
                      <mat-icon>check</mat-icon> Conserver
                    </button>
                    <button mat-raised-button color="warn" (click)="remove(r)">
                      <mat-icon>delete</mat-icon> Retirer l'avis
                    </button>
                  </div>
                </div>
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .moderation-page { padding: 24px; max-width: 1100px; margin: 0 auto; }
    .page-header h1 { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 24px; }
    .page-header p { margin: 4px 0 20px; color: #6b7280; }
    .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px; margin-bottom: 20px; }
    .stat-card { border-radius: 12px; text-align: center; }
    .stat-value { display: block; font-size: 28px; font-weight: 700; color: #8b2e2e; }
    .stat-label { color: #6b7280; font-size: 13px; }
    .loading { display: flex; justify-content: center; padding: 60px; }
    .empty-card { text-align: center; padding: 40px; border-radius: 12px; }
    .empty-card mat-icon { font-size: 3rem; width: 3rem; height: 3rem; color: #10b981; }
    .reviews-list { display: flex; flex-direction: column; gap: 12px; }
    .review-card { border-radius: 12px; }
    .review-row { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .review-main { flex: 1; min-width: 260px; }
    .review-header { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .stars mat-icon { font-size: 18px; width: 18px; height: 18px; color: #d1d5db; }
    .stars mat-icon.filled { color: #f59e0b; }
    .on-product { color: #6b7280; font-size: 13px; }
    .review-comment { margin: 8px 0; color: #374151; }
    .flag-info { display: flex; align-items: center; gap: 6px; color: #b91c1c; font-size: 13px; flex-wrap: wrap; }
    .flag-info mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .review-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  `]
})
export class AdminReviewsModerationComponent implements OnInit {
  reviews: any[] = [];
  stats: any = null;
  loading = true;

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.api.get<any>('admin/content-moderation/reviews').subscribe({
      next: (res: any) => {
        this.reviews = res?.data?.flagged_reviews || [];
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
    this.api.get<any>('admin/content-moderation/stats').subscribe({
      next: (res: any) => {
        const d = res?.data || {};
        const byType = d.flags_by_type || [];
        this.stats = {
          flagged_reviews: parseInt(byType.find((f: any) => f.flaggable_type === 'review')?.count || 0, 10),
          flagged_products: parseInt(byType.find((f: any) => f.flaggable_type === 'product')?.count || 0, 10),
          pending: parseInt(d.pending_flags || 0, 10)
        };
      },
      error: () => {}
    });
  }

  approve(r: any): void {
    this.api.post<any>(`admin/content-moderation/reviews/${r.flag_id}/approve`, {}).subscribe({
      next: () => { this.snackBar.open('Avis conservé, signalement classé', 'Fermer', { duration: 3000 }); this.load(); },
      error: (e: any) => this.snackBar.open(e?.error?.message || 'Erreur', 'Fermer', { duration: 4000 })
    });
  }

  remove(r: any): void {
    if (!confirm('Retirer définitivement cet avis ?')) return;
    this.api.post<any>(`admin/content-moderation/reviews/${r.flag_id}/remove`, {}).subscribe({
      next: () => { this.snackBar.open('Avis retiré', 'Fermer', { duration: 3000 }); this.load(); },
      error: (e: any) => this.snackBar.open(e?.error?.message || 'Erreur', 'Fermer', { duration: 4000 })
    });
  }
}
