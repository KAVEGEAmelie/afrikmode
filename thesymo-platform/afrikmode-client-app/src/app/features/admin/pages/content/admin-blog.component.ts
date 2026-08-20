import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../../core/services/api.service';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  status: string;
  views_count: number;
  created_at: string;
  author_first_name?: string;
  author_last_name?: string;
}

@Component({
  selector: 'app-admin-blog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatChipsModule,
    MatSnackBarModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="blog-admin-page">
      <div class="page-header">
        <div>
          <h1><mat-icon>article</mat-icon> Blog</h1>
          <p>Rédigez et publiez les articles du blog AfrikMode</p>
        </div>
        <button mat-raised-button color="primary" (click)="showForm = !showForm">
          <mat-icon>{{ showForm ? 'close' : 'add' }}</mat-icon>
          {{ showForm ? 'Annuler' : 'Nouvel article' }}
        </button>
      </div>

      @if (showForm) {
        <mat-card class="form-card">
          <mat-card-content>
            <div class="form-grid">
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full">
                <mat-label>Titre *</mat-label>
                <input matInput [(ngModel)]="draft.title" placeholder="Ex: Les tendances wax de la saison">
              </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Catégorie</mat-label>
                <mat-select [(ngModel)]="draft.category">
                  <mat-option value="mode">Mode</mat-option>
                  <mat-option value="tendances">Tendances</mat-option>
                  <mat-option value="conseils">Conseils</mat-option>
                  <mat-option value="culture">Culture</mat-option>
                  <mat-option value="actualites">Actualités</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Statut</mat-label>
                <mat-select [(ngModel)]="draft.status">
                  <mat-option value="draft">Brouillon</mat-option>
                  <mat-option value="published">Publié</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full">
                <mat-label>Résumé (affiché dans les listes)</mat-label>
                <input matInput [(ngModel)]="draft.excerpt" placeholder="Un court résumé accrocheur...">
              </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full">
                <mat-label>Contenu *</mat-label>
                <textarea matInput rows="8" [(ngModel)]="draft.content"
                          placeholder="Le contenu complet de l'article..."></textarea>
              </mat-form-field>
            </div>
            <div class="form-actions">
              <button mat-raised-button color="primary" (click)="save()" [disabled]="saving || !draft.title || !draft.content">
                <mat-icon>save</mat-icon>
                {{ saving ? 'Enregistrement...' : (editing ? 'Mettre à jour' : 'Créer l\\'article') }}
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      }

      @if (loading) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (posts.length === 0) {
        <mat-card class="empty-card">
          <mat-card-content>
            <mat-icon>article</mat-icon>
            <h3>Aucun article</h3>
            <p>Créez votre premier article de blog avec le bouton « Nouvel article ».</p>
          </mat-card-content>
        </mat-card>
      } @else {
        <div class="posts-list">
          @for (post of posts; track post.id) {
            <mat-card class="post-card">
              <mat-card-content>
                <div class="post-row">
                  <div class="post-main">
                    <div class="post-title-line">
                      <h3>{{ post.title }}</h3>
                      <mat-chip [ngClass]="post.status === 'published' ? 'chip-published' : 'chip-draft'">
                        {{ post.status === 'published' ? 'Publié' : 'Brouillon' }}
                      </mat-chip>
                    </div>
                    <p class="post-excerpt">{{ post.excerpt }}</p>
                    <div class="post-meta">
                      <span><mat-icon>category</mat-icon>{{ post.category || 'Général' }}</span>
                      <span><mat-icon>person</mat-icon>{{ (post.author_first_name || '') + ' ' + (post.author_last_name || '') }}</span>
                      <span><mat-icon>visibility</mat-icon>{{ post.views_count || 0 }} vues</span>
                      <span><mat-icon>event</mat-icon>{{ post.created_at | date:'dd/MM/yyyy' }}</span>
                    </div>
                  </div>
                  <div class="post-actions">
                    @if (post.status !== 'published') {
                      <button mat-stroked-button color="primary" (click)="publish(post)">
                        <mat-icon>publish</mat-icon> Publier
                      </button>
                    }
                    <button mat-stroked-button (click)="edit(post)">
                      <mat-icon>edit</mat-icon> Modifier
                    </button>
                    <button mat-stroked-button color="warn" (click)="remove(post)">
                      <mat-icon>delete</mat-icon>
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
    .blog-admin-page { padding: 24px; max-width: 1100px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
    .page-header h1 { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 24px; }
    .page-header p { margin: 4px 0 0; color: #6b7280; }
    .form-card { margin-bottom: 20px; border-radius: 12px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .form-grid .full { grid-column: 1 / -1; }
    .form-actions { margin-top: 16px; display: flex; justify-content: flex-end; }
    .loading { display: flex; justify-content: center; padding: 60px; }
    .empty-card { text-align: center; padding: 40px; border-radius: 12px; }
    .empty-card mat-icon { font-size: 3rem; width: 3rem; height: 3rem; color: #9ca3af; }
    .posts-list { display: flex; flex-direction: column; gap: 12px; }
    .post-card { border-radius: 12px; }
    .post-row { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .post-main { flex: 1; min-width: 260px; }
    .post-title-line { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .post-title-line h3 { margin: 0; }
    .chip-published { --mdc-chip-elevated-container-color: #d1fae5; color: #065f46; }
    .chip-draft { --mdc-chip-elevated-container-color: #fef3c7; color: #92400e; }
    .post-excerpt { color: #6b7280; margin: 6px 0; }
    .post-meta { display: flex; gap: 16px; flex-wrap: wrap; color: #9ca3af; font-size: 13px; }
    .post-meta span { display: inline-flex; align-items: center; gap: 4px; }
    .post-meta mat-icon { font-size: 15px; width: 15px; height: 15px; }
    .post-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    @media (max-width: 700px) { .form-grid { grid-template-columns: 1fr; } }
  `]
})
export class AdminBlogComponent implements OnInit {
  posts: BlogPost[] = [];
  loading = true;
  saving = false;
  showForm = false;
  editing: BlogPost | null = null;
  draft: any = { title: '', category: 'mode', excerpt: '', content: '', status: 'draft' };

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.api.get<any>('admin/editorial/blog').subscribe({
      next: (res: any) => {
        this.posts = res?.data?.posts || [];
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  save(): void {
    this.saving = true;
    const request = this.editing
      ? this.api.put<any>(`admin/editorial/blog/${this.editing.id}`, this.draft)
      : this.api.post<any>('admin/editorial/blog', this.draft);

    request.subscribe({
      next: () => {
        this.snackBar.open(this.editing ? 'Article mis à jour' : 'Article créé', 'Fermer', { duration: 3000 });
        this.saving = false;
        this.showForm = false;
        this.editing = null;
        this.draft = { title: '', category: 'mode', excerpt: '', content: '', status: 'draft' };
        this.load();
      },
      error: (e: any) => {
        this.saving = false;
        this.snackBar.open(e?.error?.message || 'Erreur lors de l\'enregistrement', 'Fermer', { duration: 4000 });
      }
    });
  }

  edit(post: BlogPost): void {
    this.editing = post;
    this.draft = { title: post.title, category: post.category, excerpt: post.excerpt, content: post.content, status: post.status };
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  publish(post: BlogPost): void {
    this.api.post<any>(`admin/editorial/blog/${post.id}/publish`, {}).subscribe({
      next: () => { this.snackBar.open('Article publié !', 'Fermer', { duration: 3000 }); this.load(); },
      error: (e: any) => this.snackBar.open(e?.error?.message || 'Erreur de publication', 'Fermer', { duration: 4000 })
    });
  }

  remove(post: BlogPost): void {
    if (!confirm(`Supprimer l'article « ${post.title} » ?`)) return;
    this.api.delete<any>(`admin/editorial/blog/${post.id}`).subscribe({
      next: () => { this.snackBar.open('Article supprimé', 'Fermer', { duration: 3000 }); this.load(); },
      error: (e: any) => this.snackBar.open(e?.error?.message || 'Erreur de suppression', 'Fermer', { duration: 4000 })
    });
  }
}
