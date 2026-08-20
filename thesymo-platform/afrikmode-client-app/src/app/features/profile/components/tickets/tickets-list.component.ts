import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../../../core/services/ticket.service';
import { Ticket } from '../../../../core/models/ticket.model';

@Component({
  selector: 'app-tickets-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="tickets-container">
      <div class="tickets-header">
        <h2>Mes Tickets de Support</h2>
        <button class="btn btn-primary" (click)="createTicket()">
          <i class="fas fa-plus"></i> Créer un ticket
        </button>
      </div>

      <!-- Filtres -->
      <div class="filters-section">
        <div class="filter-group">
          <label>Statut</label>
          <select [(ngModel)]="filters.status" (change)="applyFilters()" class="form-control">
            <option value="">Tous les statuts</option>
            <option value="open">Ouvert</option>
            <option value="in_progress">En cours</option>
            <option value="pending">En attente</option>
            <option value="resolved">Résolu</option>
            <option value="closed">Fermé</option>
            <option value="escalated">Escaladé</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Catégorie</label>
          <select [(ngModel)]="filters.category" (change)="applyFilters()" class="form-control">
            <option value="">Toutes les catégories</option>
            <option value="order_issue">Problème de commande</option>
            <option value="payment_problem">Problème de paiement</option>
            <option value="product_question">Question produit</option>
            <option value="account_help">Aide compte</option>
            <option value="technical_issue">Problème technique</option>
            <option value="refund_request">Demande de remboursement</option>
            <option value="shipping_inquiry">Livraison</option>
            <option value="general_support">Support général</option>
            <option value="bug_report">Signaler un bug</option>
            <option value="feature_request">Demande fonctionnalité</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Priorité</label>
          <select [(ngModel)]="filters.priority" (change)="applyFilters()" class="form-control">
            <option value="">Toutes les priorités</option>
            <option value="low">Basse</option>
            <option value="medium">Moyenne</option>
            <option value="high">Haute</option>
            <option value="urgent">Urgente</option>
          </select>
        </div>

        <button class="btn btn-secondary" (click)="resetFilters()">
          <i class="fas fa-undo"></i> Réinitialiser
        </button>
      </div>

      <!-- Chargement -->
      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Chargement de vos tickets...</p>
      </div>

      <!-- Liste vide -->
      <div *ngIf="!loading && tickets.length === 0" class="empty-state">
        <i class="fas fa-ticket-alt"></i>
        <h3>Aucun ticket trouvé</h3>
        <p>Vous n'avez pas encore créé de ticket de support.</p>
        <button class="btn btn-primary" (click)="createTicket()">
          Créer mon premier ticket
        </button>
      </div>

      <!-- Liste des tickets -->
      <div *ngIf="!loading && tickets.length > 0" class="tickets-list">
        <div class="ticket-card" 
             *ngFor="let ticket of tickets" 
             (click)="viewTicket(ticket.id)"
             [class.ticket-urgent]="ticket.priority === 'urgent'">
          <div class="ticket-header-row">
            <div class="ticket-number">
              <i class="fas fa-ticket-alt"></i>
              #{{ ticket.ticket_number }}
            </div>
            <div class="ticket-badges">
              <span class="badge badge-status" [class]="'status-' + ticket.status">
                {{ getStatusLabel(ticket.status) }}
              </span>
              <span class="badge badge-priority" [class]="'priority-' + ticket.priority">
                {{ getPriorityLabel(ticket.priority) }}
              </span>
            </div>
          </div>

          <div class="ticket-content">
            <h3 class="ticket-subject">{{ ticket.subject }}</h3>
            <p class="ticket-category">
              <i class="fas fa-tag"></i>
              {{ getCategoryLabel(ticket.category) }}
            </p>
            <p class="ticket-description">{{ ticket.description | slice:0:150 }}{{ ticket.description.length > 150 ? '...' : '' }}</p>
          </div>

          <div class="ticket-footer">
            <div class="ticket-meta">
              <span class="ticket-date">
                <i class="far fa-clock"></i>
                Créé le {{ formatDate(ticket.created_at) }}
              </span>
              <span *ngIf="ticket.assigned_agent" class="ticket-agent">
                <i class="fas fa-user-tie"></i>
                Assigné à {{ ticket.assigned_agent.first_name }}
              </span>
            </div>
            <button class="btn btn-sm btn-outline" (click)="viewTicket(ticket.id); $event.stopPropagation()">
              Voir les détails <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div *ngIf="pagination.totalPages > 1" class="pagination">
        <button 
          class="btn btn-pagination" 
          [disabled]="pagination.page === 1"
          (click)="changePage(pagination.page - 1)">
          <i class="fas fa-chevron-left"></i> Précédent
        </button>
        
        <span class="pagination-info">
          Page {{ pagination.page }} sur {{ pagination.totalPages }}
          ({{ pagination.total }} tickets)
        </span>
        
        <button 
          class="btn btn-pagination" 
          [disabled]="pagination.page === pagination.totalPages"
          (click)="changePage(pagination.page + 1)">
          Suivant <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .tickets-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .tickets-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .tickets-header h2 {
      color: #8B2E2E;
      margin: 0;
    }

    .filters-section {
      display: flex;
      gap: 15px;
      margin-bottom: 30px;
      padding: 20px;
      background: #FFF9F6;
      border-radius: 10px;
      flex-wrap: wrap;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 5px;
      flex: 1;
      min-width: 200px;
    }

    .filter-group label {
      font-weight: 600;
      color: #666;
      font-size: 0.9rem;
    }

    .form-control {
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 0.95rem;
    }

    .loading-state, .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .spinner {
      border: 3px solid #f3f3f3;
      border-top: 3px solid #D9744F;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .empty-state i {
      font-size: 4rem;
      color: #D9744F;
      margin-bottom: 20px;
    }

    .tickets-list {
      display: grid;
      gap: 20px;
    }

    .ticket-card {
      background: white;
      border: 2px solid #F5E4D7;
      border-radius: 10px;
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .ticket-card:hover {
      border-color: #D9744F;
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }

    .ticket-urgent {
      border-left: 4px solid #dc3545;
    }

    .ticket-header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }

    .ticket-number {
      font-weight: bold;
      color: #8B2E2E;
      font-size: 1.1rem;
    }

    .ticket-number i {
      margin-right: 5px;
    }

    .ticket-badges {
      display: flex;
      gap: 10px;
    }

    .badge {
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .badge-status.status-open {
      background: #17a2b8;
      color: white;
    }

    .badge-status.status-in_progress {
      background: #ffc107;
      color: #333;
    }

    .badge-status.status-pending {
      background: #fd7e14;
      color: white;
    }

    .badge-status.status-resolved {
      background: #28a745;
      color: white;
    }

    .badge-status.status-closed {
      background: #6c757d;
      color: white;
    }

    .badge-status.status-escalated {
      background: #dc3545;
      color: white;
    }

    .badge-priority.priority-low {
      background: #e9ecef;
      color: #495057;
    }

    .badge-priority.priority-medium {
      background: #fff3cd;
      color: #856404;
    }

    .badge-priority.priority-high {
      background: #f8d7da;
      color: #721c24;
    }

    .badge-priority.priority-urgent {
      background: #dc3545;
      color: white;
    }

    .ticket-content {
      margin-bottom: 15px;
    }

    .ticket-subject {
      color: #333;
      font-size: 1.2rem;
      margin: 0 0 10px 0;
    }

    .ticket-category {
      color: #666;
      font-size: 0.9rem;
      margin: 0 0 10px 0;
    }

    .ticket-category i {
      margin-right: 5px;
      color: #D9744F;
    }

    .ticket-description {
      color: #666;
      line-height: 1.6;
      margin: 0;
    }

    .ticket-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 15px;
      border-top: 1px solid #F5E4D7;
    }

    .ticket-meta {
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 0.85rem;
      color: #666;
    }

    .ticket-meta i {
      margin-right: 5px;
      color: #D9744F;
    }

    .btn {
      padding: 10px 20px;
      border-radius: 25px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .btn-primary {
      background: linear-gradient(135deg, #8B2E2E 0%, #D9744F 100%);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(139, 46, 46, 0.3);
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-outline {
      background: transparent;
      border: 2px solid #D9744F;
      color: #D9744F;
    }

    .btn-outline:hover {
      background: #D9744F;
      color: white;
    }

    .btn-sm {
      padding: 8px 16px;
      font-size: 0.9rem;
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
      margin-top: 40px;
    }

    .btn-pagination {
      padding: 10px 20px;
      background: white;
      border: 2px solid #D9744F;
      color: #D9744F;
      border-radius: 5px;
      cursor: pointer;
      font-weight: 600;
    }

    .btn-pagination:hover:not(:disabled) {
      background: #D9744F;
      color: white;
    }

    .btn-pagination:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .pagination-info {
      color: #666;
      font-weight: 600;
    }

    @media (max-width: 768px) {
      .tickets-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 15px;
      }

      .filters-section {
        flex-direction: column;
      }

      .ticket-footer {
        flex-direction: column;
        align-items: flex-start;
        gap: 15px;
      }
    }
  `]
})
export class TicketsListComponent implements OnInit {
  tickets: Ticket[] = [];
  loading = false;
  
  filters = {
    status: '',
    category: '',
    priority: ''
  };

  pagination = {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  };

  constructor(
    private ticketService: TicketService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadTickets();
  }

  loadTickets() {
    this.loading = true;
    
    const params: any = {
      page: this.pagination.page,
      limit: this.pagination.limit
    };

    if (this.filters.status) params.status = this.filters.status;
    if (this.filters.category) params.category = this.filters.category;
    if (this.filters.priority) params.priority = this.filters.priority;

    this.ticketService.getTickets(params).subscribe({
      next: (response: any) => {
        // L'API renvoie les tickets en camelCase (ticketNumber, createdAt)
        this.tickets = (response.data || []).map((t: any) => ({
          ...t,
          ticket_number: t.ticket_number || t.ticketNumber,
          created_at: t.created_at || t.createdAt
        }));
        if (response.pagination) {
          this.pagination.total = response.pagination.total;
          this.pagination.totalPages = response.pagination.totalPages;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement tickets:', error);
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.pagination.page = 1;
    this.loadTickets();
  }

  resetFilters() {
    this.filters = {
      status: '',
      category: '',
      priority: ''
    };
    this.pagination.page = 1;
    this.loadTickets();
  }

  changePage(page: number) {
    this.pagination.page = page;
    this.loadTickets();
  }

  createTicket() {
    this.router.navigate(['/profile/tickets/new']);
  }

  viewTicket(id: string) {
    this.router.navigate(['/profile/tickets', id]);
  }

  getStatusLabel(status: string): string {
    const labels: any = {
      'open': 'Ouvert',
      'in_progress': 'En cours',
      'pending': 'En attente',
      'resolved': 'Résolu',
      'closed': 'Fermé',
      'escalated': 'Escaladé'
    };
    return labels[status] || status;
  }

  getPriorityLabel(priority: string): string {
    const labels: any = {
      'low': 'Basse',
      'medium': 'Moyenne',
      'high': 'Haute',
      'urgent': 'Urgente'
    };
    return labels[priority] || priority;
  }

  getCategoryLabel(category: string): string {
    const labels: any = {
      'order_issue': 'Problème de commande',
      'payment_problem': 'Problème de paiement',
      'product_question': 'Question produit',
      'account_help': 'Aide compte',
      'technical_issue': 'Problème technique',
      'refund_request': 'Demande de remboursement',
      'shipping_inquiry': 'Livraison',
      'general_support': 'Support général',
      'bug_report': 'Signaler un bug',
      'feature_request': 'Demande fonctionnalité'
    };
    return labels[category] || category;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
