import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ApiService } from '../../../../core/services/api.service';
import { ToastService } from '../../../../core/services/toast.service';

interface KbArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  tags: string[] | string;
  is_published: boolean;
  views_count: number;
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-admin-knowledge-base',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatTooltipModule, MatSlideToggleModule],
  template: `
    <div class="kb-page">
      <div class="kb-header">
        <div>
          <h1><mat-icon>menu_book</mat-icon> Base de Connaissances</h1>
          <p>Rédigez et publiez des articles d'aide pour vos utilisateurs</p>
        </div>
        <button mat-raised-button class="new-btn" (click)="openEditor()">
          <mat-icon>add</mat-icon> Nouvel article
        </button>
      </div>

      <!-- Stats -->
      <div class="kb-stats">
        <div class="stat-card"><span class="stat-value">{{ stats.total }}</span><span class="stat-label">Articles</span></div>
        <div class="stat-card green"><span class="stat-value">{{ stats.published }}</span><span class="stat-label">Publiés</span></div>
        <div class="stat-card orange"><span class="stat-value">{{ stats.drafts }}</span><span class="stat-label">Brouillons</span></div>
        <div class="stat-card blue"><span class="stat-value">{{ stats.total_views }}</span><span class="stat-label">Vues totales</span></div>
      </div>

      <!-- Filtres -->
      <div class="kb-filters">
        <div class="search-box">
          <mat-icon>search</mat-icon>
          <input type="text" [(ngModel)]="search" (input)="applyFilters()" placeholder="Rechercher un article...">
        </div>
        <select [(ngModel)]="categoryFilter" (change)="applyFilters()">
          <option value="all">Toutes les catégories</option>
          @for (c of categories; track c.value) {
            <option [value]="c.value">{{ c.label }}</option>
          }
        </select>
        <select [(ngModel)]="statusFilter" (change)="applyFilters()">
          <option value="all">Tous les statuts</option>
          <option value="published">Publiés</option>
          <option value="draft">Brouillons</option>
        </select>
      </div>

      <!-- Liste -->
      @if (isLoading) {
        <div class="kb-empty">Chargement…</div>
      } @else if (filteredArticles.length === 0) {
        <div class="kb-empty">
          <mat-icon>auto_stories</mat-icon>
          <h3>Aucun article</h3>
          <p>Créez votre premier article d'aide avec le bouton « Nouvel article ».</p>
        </div>
      } @else {
        <div class="articles-list">
          @for (a of filteredArticles; track a.id) {
            <div class="article-card">
              <div class="article-main">
                <div class="article-title-row">
                  <h3>{{ a.title }}</h3>
                  <span class="badge" [class.published]="a.is_published">
                    {{ a.is_published ? 'Publié' : 'Brouillon' }}
                  </span>
                </div>
                <p class="article-excerpt">{{ a.excerpt }}</p>
                <div class="article-meta">
                  <span><mat-icon>category</mat-icon> {{ categoryLabel(a.category) }}</span>
                  <span><mat-icon>visibility</mat-icon> {{ a.views_count }} vues</span>
                  <span><mat-icon>update</mat-icon> {{ a.updated_at | date:'dd/MM/yyyy' }}</span>
                </div>
              </div>
              <div class="article-actions">
                <button mat-icon-button (click)="togglePublish(a)" [matTooltip]="a.is_published ? 'Dépublier' : 'Publier'">
                  <mat-icon>{{ a.is_published ? 'visibility_off' : 'publish' }}</mat-icon>
                </button>
                <button mat-icon-button (click)="openEditor(a)" matTooltip="Modifier">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button class="danger" (click)="deleteArticle(a)" matTooltip="Supprimer">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Éditeur (modale) -->
      @if (showEditor) {
        <div class="modal-backdrop" (click)="closeEditor()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2>{{ editing ? 'Modifier l\\'article' : 'Nouvel article' }}</h2>
              <button mat-icon-button (click)="closeEditor()"><mat-icon>close</mat-icon></button>
            </div>
            <div class="modal-body">
              <label>Titre *</label>
              <input type="text" [(ngModel)]="form.title" placeholder="Ex : Comment suivre ma commande ?">

              <div class="form-row">
                <div class="form-col">
                  <label>Catégorie</label>
                  <select [(ngModel)]="form.category">
                    @for (c of categories; track c.value) {
                      <option [value]="c.value">{{ c.label }}</option>
                    }
                  </select>
                </div>
                <div class="form-col">
                  <label>Mots-clés (séparés par des virgules)</label>
                  <input type="text" [(ngModel)]="form.tagsInput" placeholder="commande, suivi, livraison">
                </div>
              </div>

              <label>Résumé (affiché dans les listes)</label>
              <input type="text" [(ngModel)]="form.excerpt" placeholder="Une phrase qui résume l'article">

              <label>Contenu *</label>
              <textarea [(ngModel)]="form.content" rows="10"
                        placeholder="Rédigez ici le contenu complet de l'article d'aide..."></textarea>

              <div class="publish-row">
                <mat-slide-toggle [(ngModel)]="form.is_published">Publier immédiatement</mat-slide-toggle>
              </div>
            </div>
            <div class="modal-footer">
              <button mat-button (click)="closeEditor()">Annuler</button>
              <button mat-raised-button class="save-btn" (click)="saveArticle()" [disabled]="isSaving || !form.title.trim() || !form.content.trim()">
                <mat-icon>save</mat-icon> {{ isSaving ? 'Enregistrement…' : 'Enregistrer' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .kb-page { padding: 1.5rem 2rem; }

    .kb-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;
      h1 { display: flex; align-items: center; gap: 10px; font-size: 1.4rem; margin: 0; color: #1f2937; }
      p { margin: 2px 0 0; color: #6b7280; font-size: 0.9rem; }
    }
    .new-btn { background: #8b2e2e !important; color: #fff !important; }

    .kb-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
    .stat-card {
      background: #fff; border-radius: 12px; padding: 1rem 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      border-left: 4px solid #8b2e2e;
      &.green { border-color: #059669; } &.orange { border-color: #d97706; } &.blue { border-color: #2563eb; }
      .stat-value { display: block; font-size: 1.6rem; font-weight: 700; color: #1f2937; }
      .stat-label { color: #6b7280; font-size: 0.85rem; }
    }

    .kb-filters {
      display: flex; gap: 1rem; margin-bottom: 1.25rem; flex-wrap: wrap;
      .search-box {
        flex: 1; min-width: 220px; display: flex; align-items: center; gap: 8px;
        background: #fff; border: 1px solid #d1d5db; border-radius: 10px; padding: 0 12px;
        mat-icon { color: #9ca3af; }
        input { border: none; outline: none; padding: 10px 0; width: 100%; font-size: 0.95rem; }
      }
      select {
        border: 1px solid #d1d5db; border-radius: 10px; padding: 10px 12px; background: #fff;
        font-size: 0.9rem; color: #374151; outline: none;
      }
    }

    .kb-empty {
      background: #fff; border-radius: 14px; padding: 3rem; text-align: center; color: #9ca3af;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      mat-icon { font-size: 3rem; width: 3rem; height: 3rem; opacity: 0.4; }
      h3 { color: #6b7280; margin: 0.75rem 0 4px; }
      p { margin: 0; }
    }

    .articles-list { display: flex; flex-direction: column; gap: 1rem; }
    .article-card {
      background: #fff; border-radius: 14px; padding: 1.25rem 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      display: flex; justify-content: space-between; gap: 1rem; align-items: center;
    }
    .article-main { flex: 1; min-width: 0; }
    .article-title-row { display: flex; align-items: center; gap: 10px; h3 { margin: 0; font-size: 1.05rem; color: #1f2937; } }
    .badge {
      font-size: 0.7rem; padding: 3px 10px; border-radius: 999px; font-weight: 600;
      background: #fef3c7; color: #b45309;
      &.published { background: #d1fae5; color: #047857; }
    }
    .article-excerpt { color: #6b7280; font-size: 0.88rem; margin: 6px 0; }
    .article-meta {
      display: flex; gap: 1.25rem; color: #9ca3af; font-size: 0.8rem;
      span { display: flex; align-items: center; gap: 4px; }
      mat-icon { font-size: 1rem; width: 1rem; height: 1rem; }
    }
    .article-actions { display: flex; gap: 4px; .danger { color: #dc2626; } }

    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000;
      display: flex; align-items: center; justify-content: center; padding: 1rem;
    }
    .modal {
      background: #fff; border-radius: 16px; width: 720px; max-width: 100%; max-height: 90vh;
      display: flex; flex-direction: column; overflow: hidden;
    }
    .modal-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1rem 1.5rem; border-bottom: 1px solid #e5e7eb;
      h2 { margin: 0; font-size: 1.15rem; color: #1f2937; }
    }
    .modal-body {
      padding: 1.25rem 1.5rem; overflow-y: auto;
      label { display: block; font-weight: 600; font-size: 0.85rem; color: #374151; margin: 12px 0 4px; }
      input, select, textarea {
        width: 100%; border: 1px solid #d1d5db; border-radius: 10px; padding: 10px 12px;
        font-size: 0.95rem; font-family: inherit; outline: none; box-sizing: border-box;
        &:focus { border-color: #8b2e2e; }
      }
      textarea { resize: vertical; }
    }
    .form-row { display: flex; gap: 1rem; .form-col { flex: 1; } }
    .publish-row { margin-top: 1rem; }
    .modal-footer {
      display: flex; justify-content: flex-end; gap: 0.75rem;
      padding: 1rem 1.5rem; border-top: 1px solid #e5e7eb;
    }
    .save-btn { background: #8b2e2e !important; color: #fff !important; }
  `]
})
export class AdminKnowledgeBaseComponent implements OnInit {
  articles: KbArticle[] = [];
  filteredArticles: KbArticle[] = [];
  stats = { total: 0, published: 0, drafts: 0, total_views: 0 };
  isLoading = false;
  isSaving = false;

  search = '';
  categoryFilter = 'all';
  statusFilter = 'all';

  showEditor = false;
  editing: KbArticle | null = null;
  form = { title: '', category: 'general', excerpt: '', content: '', tagsInput: '', is_published: false };

  categories = [
    { value: 'general', label: 'Général' },
    { value: 'commandes', label: 'Commandes & Livraison' },
    { value: 'paiements', label: 'Paiements' },
    { value: 'compte', label: 'Compte client' },
    { value: 'vendeurs', label: 'Espace vendeur' },
    { value: 'retours', label: 'Retours & Remboursements' }
  ];

  constructor(private api: ApiService, private toast: ToastService) {}

  ngOnInit(): void {
    this.loadArticles();
  }

  loadArticles(): void {
    this.isLoading = true;
    this.api.get<any>('admin/knowledge-base').subscribe({
      next: (res: any) => {
        this.articles = res?.data?.articles || [];
        const s = res?.data?.stats || {};
        this.stats = {
          total: parseInt(s.total) || 0,
          published: parseInt(s.published) || 0,
          drafts: parseInt(s.drafts) || 0,
          total_views: parseInt(s.total_views) || 0
        };
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toast.error('Impossible de charger les articles');
      }
    });
  }

  applyFilters(): void {
    const q = this.search.toLowerCase();
    this.filteredArticles = this.articles.filter(a => {
      const matchQ = !q || a.title.toLowerCase().includes(q) || (a.excerpt || '').toLowerCase().includes(q);
      const matchCat = this.categoryFilter === 'all' || a.category === this.categoryFilter;
      const matchStatus = this.statusFilter === 'all'
        || (this.statusFilter === 'published' && a.is_published)
        || (this.statusFilter === 'draft' && !a.is_published);
      return matchQ && matchCat && matchStatus;
    });
  }

  openEditor(article?: KbArticle): void {
    this.editing = article || null;
    if (article) {
      const tags = Array.isArray(article.tags) ? article.tags : JSON.parse((article.tags as string) || '[]');
      this.form = {
        title: article.title,
        category: article.category,
        excerpt: article.excerpt || '',
        content: article.content,
        tagsInput: tags.join(', '),
        is_published: article.is_published
      };
    } else {
      this.form = { title: '', category: 'general', excerpt: '', content: '', tagsInput: '', is_published: false };
    }
    this.showEditor = true;
  }

  closeEditor(): void {
    this.showEditor = false;
    this.editing = null;
  }

  saveArticle(): void {
    this.isSaving = true;
    const payload = {
      title: this.form.title,
      category: this.form.category,
      excerpt: this.form.excerpt || undefined,
      content: this.form.content,
      tags: this.form.tagsInput.split(',').map(t => t.trim()).filter(Boolean),
      is_published: this.form.is_published
    };

    const request = this.editing
      ? this.api.put<any>(`admin/knowledge-base/${this.editing.id}`, payload)
      : this.api.post<any>('admin/knowledge-base', payload);

    request.subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Article mis à jour !' : 'Article créé !');
        this.isSaving = false;
        this.closeEditor();
        this.loadArticles();
      },
      error: (err: any) => {
        this.isSaving = false;
        this.toast.error(err?.error?.message || 'Erreur lors de l\'enregistrement');
      }
    });
  }

  togglePublish(a: KbArticle): void {
    this.api.patch<any>(`admin/knowledge-base/${a.id}/publish`, {}).subscribe({
      next: (res: any) => {
        this.toast.success(res?.message || 'Statut modifié');
        this.loadArticles();
      },
      error: () => this.toast.error('Erreur lors du changement de statut')
    });
  }

  deleteArticle(a: KbArticle): void {
    if (!confirm(`Supprimer l'article « ${a.title} » ?`)) return;
    this.api.delete<any>(`admin/knowledge-base/${a.id}`).subscribe({
      next: () => {
        this.toast.success('Article supprimé');
        this.loadArticles();
      },
      error: () => this.toast.error('Erreur lors de la suppression')
    });
  }

  categoryLabel(value: string): string {
    return this.categories.find(c => c.value === value)?.label || value;
  }
}
