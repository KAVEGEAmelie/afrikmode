import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { AdminTicketService, AdminTicket, AdminTicketStats } from '../../../../core/services/admin-ticket.service';
import { Router } from '@angular/router';

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  category: 'technical' | 'billing' | 'order' | 'product' | 'general' | 'complaint';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'pending_customer' | 'resolved' | 'closed';
  assignedTo?: {
    id: string;
    name: string;
    email: string;
  };
  tags: string[];
  attachments: string[];
  messages: TicketMessage[];
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  closedAt?: Date;
  satisfactionRating?: number;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  sender: {
    id: string;
    name: string;
    type: 'customer' | 'agent' | 'system';
  };
  message: string;
  attachments: string[];
  isInternal: boolean;
  createdAt: Date;
}

export interface SupportStats {
  total: number;
  open: number;
  inProgress: number;
  pendingCustomer: number;
  resolved: number;
  closed: number;
  urgent: number;
  averageResolutionTime: number;
  customerSatisfaction: number;
}

@Component({
  selector: 'app-admin-support-management',
  standalone: true,
  imports: [
    CommonModule,
    NgIf,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatChipsModule,
    MatMenuModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatDialogModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatTabsModule,
    MatBadgeModule,
    MatExpansionModule,
    FormsModule,
    ReactiveFormsModule
  ],
  template: `
    <div class="support-management">
      <!-- Header -->
      <div class="page-header">
        <div class="header-left">
          <h1>Support Client</h1>
          <p>Gérez les tickets de support et l'assistance client</p>
        </div>
        <div class="header-right">
          <button mat-raised-button color="accent" (click)="exportTickets()">
            <mat-icon>download</mat-icon>
            Exporter
          </button>
          <button mat-raised-button color="primary" (click)="createTicket()">
            <mat-icon>add</mat-icon>
            Nouveau ticket
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-cards">
        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <mat-icon>support_agent</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ supportStats.total }}</div>
              <div class="stat-label">Total tickets</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon open">
              <mat-icon>inbox</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ supportStats.open }}</div>
              <div class="stat-label">Ouverts</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon in-progress">
              <mat-icon>hourglass_empty</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ supportStats.inProgress }}</div>
              <div class="stat-label">En cours</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon urgent">
              <mat-icon>priority_high</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ supportStats.urgent }}</div>
              <div class="stat-label">Urgents</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon resolved">
              <mat-icon>check_circle</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ supportStats.resolved }}</div>
              <div class="stat-label">Résolus</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon satisfaction">
              <mat-icon>sentiment_satisfied</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ supportStats.customerSatisfaction }}%</div>
              <div class="stat-label">Satisfaction</div>
            </div>
          </div>
        </mat-card>
      </div>

      <!-- Filters -->
      <mat-card class="filters-card">
        <mat-card-content>
          <div class="filters-row">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Rechercher</mat-label>
              <input matInput [(ngModel)]="searchTerm" (input)="applyFilters()" placeholder="N° ticket, sujet, client...">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="status-field">
              <mat-label>Statut</mat-label>
              <mat-select [(ngModel)]="selectedStatus" (selectionChange)="applyFilters()">
                <mat-option value="">Tous les statuts</mat-option>
                <mat-option value="open">Ouvert</mat-option>
                <mat-option value="in_progress">En cours</mat-option>
                <mat-option value="pending_customer">En attente client</mat-option>
                <mat-option value="resolved">Résolu</mat-option>
                <mat-option value="closed">Fermé</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="priority-field">
              <mat-label>Priorité</mat-label>
              <mat-select [(ngModel)]="selectedPriority" (selectionChange)="applyFilters()">
                <mat-option value="">Toutes les priorités</mat-option>
                <mat-option value="low">Faible</mat-option>
                <mat-option value="medium">Moyenne</mat-option>
                <mat-option value="high">Élevée</mat-option>
                <mat-option value="urgent">Urgente</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="category-field">
              <mat-label>Catégorie</mat-label>
              <mat-select [(ngModel)]="selectedCategory" (selectionChange)="applyFilters()">
                <mat-option value="">Toutes les catégories</mat-option>
                <mat-option value="technical">Technique</mat-option>
                <mat-option value="billing">Facturation</mat-option>
                <mat-option value="order">Commande</mat-option>
                <mat-option value="product">Produit</mat-option>
                <mat-option value="general">Général</mat-option>
                <mat-option value="complaint">Plainte</mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-button (click)="clearFilters()">
              <mat-icon>clear</mat-icon>
              Effacer
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Tickets Table -->
      <mat-card class="table-card">
        <mat-card-content>
          <div class="table-container">
            <table mat-table [dataSource]="filteredTickets" matSort class="tickets-table">
              <!-- Checkbox Column -->
              <ng-container matColumnDef="select">
                <th mat-header-cell *matHeaderCellDef>
                  <mat-checkbox (change)="$event ? masterToggle() : null"
                                [checked]="hasValue() && isAllSelected()"
                                [indeterminate]="hasValue() && !isAllSelected()">
                  </mat-checkbox>
                </th>
                <td mat-cell *matCellDef="let row">
                  <mat-checkbox (click)="$event.stopPropagation()"
                                (change)="$event ? toggle(row) : null"
                                [checked]="isSelected(row)">
                  </mat-checkbox>
                </td>
              </ng-container>

              <!-- Ticket Column -->
              <ng-container matColumnDef="ticket">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Ticket</th>
                <td mat-cell *matCellDef="let ticket">
                  <div class="ticket-info">
                    <div class="ticket-number">#{{ ticket.ticketNumber }}</div>
                    <div class="ticket-subject">{{ ticket.subject }}</div>
                    <div class="ticket-date">{{ ticket.createdAt | date:'short' }}</div>
                  </div>
                </td>
              </ng-container>

              <!-- Customer Column -->
              <ng-container matColumnDef="customer">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Client</th>
                <td mat-cell *matCellDef="let ticket">
                  <div class="customer-info">
                    <div class="customer-name">{{ ticket.customer.name }}</div>
                    <div class="customer-email">{{ ticket.customer.email }}</div>
                    <div class="customer-phone">{{ ticket.customer.phone }}</div>
                  </div>
                </td>
              </ng-container>

              <!-- Category Column -->
              <ng-container matColumnDef="category">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Catégorie</th>
                <td mat-cell *matCellDef="let ticket">
                  <mat-chip [ngClass]="'category-' + ticket.category">
                    {{ getCategoryLabel(ticket.category) }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Priority Column -->
              <ng-container matColumnDef="priority">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Priorité</th>
                <td mat-cell *matCellDef="let ticket">
                  <mat-chip [ngClass]="'priority-' + ticket.priority">
                    {{ getPriorityLabel(ticket.priority) }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Statut</th>
                <td mat-cell *matCellDef="let ticket">
                  <mat-chip [ngClass]="'status-' + ticket.status">
                    {{ getStatusLabel(ticket.status) }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Assigned To Column -->
              <ng-container matColumnDef="assignedTo">
                <th mat-header-cell *matHeaderCellDef>Assigné à</th>
                <td mat-cell *matCellDef="let ticket">
                  <div class="assigned-info" *ngIf="ticket.assignedTo; else unassigned">
                    <div class="agent-name">{{ ticket.assignedTo.name }}</div>
                    <div class="agent-email">{{ ticket.assignedTo.email }}</div>
                  </div>
                  <ng-template #unassigned>
                    <span class="unassigned">Non assigné</span>
                  </ng-template>
                </td>
              </ng-container>

              <!-- Messages Column -->
              <ng-container matColumnDef="messages">
                <th mat-header-cell *matHeaderCellDef>Messages</th>
                <td mat-cell *matCellDef="let ticket">
                  <div class="messages-info">
                    <div class="message-count">
                      <mat-icon>message</mat-icon>
                      {{ ticket.messages.length }}
                    </div>
                    <div class="last-message" *ngIf="ticket.messages.length > 0">
                      {{ ticket.messages[ticket.messages.length - 1].createdAt | date:'short' }}
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let ticket">
                  <button mat-icon-button [matMenuTriggerFor]="ticketMenu">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #ticketMenu="matMenu">
                    <button mat-menu-item (click)="viewTicket(ticket)">
                      <mat-icon>visibility</mat-icon>
                      <span>Voir détails</span>
                    </button>
                    <button mat-menu-item (click)="replyTicket(ticket)">
                      <mat-icon>reply</mat-icon>
                      <span>Répondre</span>
                    </button>
                    <button mat-menu-item (click)="assignTicket(ticket)">
                      <mat-icon>person_add</mat-icon>
                      <span>Assigner</span>
                    </button>
                    <button mat-menu-item (click)="updateStatus(ticket)">
                      <mat-icon>update</mat-icon>
                      <span>Changer statut</span>
                    </button>
                    <mat-divider></mat-divider>
                    <button mat-menu-item (click)="closeTicket(ticket)">
                      <mat-icon>close</mat-icon>
                      <span>Fermer</span>
                    </button>
                    <button mat-menu-item (click)="deleteTicket(ticket)" class="danger">
                      <mat-icon>delete</mat-icon>
                      <span>Supprimer</span>
                    </button>
                  </mat-menu>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" 
                  (click)="viewTicket(row)" class="clickable-row"></tr>
            </table>

            <mat-paginator [pageSizeOptions]="[10, 25, 50, 100]" 
                           showFirstLastButtons
                           [length]="totalTickets"
                           [pageSize]="pageSize"
                           (page)="onPageChange($event)">
            </mat-paginator>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styleUrls: ['./admin-support-management.component.scss']
})
export class AdminSupportManagementComponent implements OnInit {
  displayedColumns: string[] = ['select', 'ticket', 'customer', 'category', 'priority', 'status', 'assignedTo', 'messages', 'actions'];
  tickets: AdminTicket[] = [];
  filteredTickets: AdminTicket[] = [];
  supportStats: any = {
    total: 0,
    open: 0,
    inProgress: 0,
    pendingCustomer: 0,
    resolved: 0,
    closed: 0,
    urgent: 0,
    averageResolutionTime: 0,
    customerSatisfaction: 0
  };

  // Filters
  searchTerm: string = '';
  selectedStatus: string = '';
  selectedPriority: string = '';
  selectedCategory: string = '';

  // Pagination
  pageSize: number = 25;
  totalTickets: number = 0;
  currentPage: number = 1;

  // Selection
  selection = new Set<AdminTicket>();

  loading = true;

  constructor(
    private fb: FormBuilder,
    private adminTicketService: AdminTicketService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadTickets();
    this.loadStats();
  }

  private loadTickets(): void {
    this.loading = true;
    
    const params: any = {
      page: this.currentPage,
      limit: this.pageSize
    };

    if (this.selectedStatus) params.status = this.selectedStatus;
    if (this.selectedPriority) params.priority = this.selectedPriority;
    if (this.selectedCategory) params.category = this.selectedCategory;

    this.adminTicketService.getTickets(params).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.tickets = response.data || [];
          this.filteredTickets = [...this.tickets];
          
          if (response.pagination) {
            this.totalTickets = response.pagination.total;
          }
          
          this.loading = false;
        }
      },
      error: (error) => {
        console.error('Erreur chargement tickets admin:', error);
        this.loading = false;
      }
    });
  }

  private loadStats(): void {
    this.adminTicketService.getTicketStats().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const stats = response.data.overview;
          this.supportStats = {
            total: stats.total || 0,
            open: stats.open || 0,
            inProgress: stats.inProgress || 0,
            pendingCustomer: 0,
            resolved: stats.resolved || 0,
            closed: 0,
            urgent: 0,
            averageResolutionTime: typeof stats.avgResponseTimeHours === 'number' ? stats.avgResponseTimeHours : parseFloat(stats.avgResponseTimeHours || '0'),
            customerSatisfaction: 85
          };
        }
      },
      error: (error) => {
        console.error('Erreur chargement stats:', error);
      }
    });
  }

  applyFilters(): void {
    this.filteredTickets = this.tickets.filter(ticket => {
      const matchesSearch = !this.searchTerm || 
        ticket.ticket_number.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        ticket.subject.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (ticket.customerName || ticket.first_name || '').toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (ticket.email || '').toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesStatus = !this.selectedStatus || ticket.status === this.selectedStatus;
      const matchesPriority = !this.selectedPriority || ticket.priority === this.selectedPriority;
      const matchesCategory = !this.selectedCategory || ticket.category === this.selectedCategory;
      
      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });
    
    this.totalTickets = this.filteredTickets.length;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedPriority = '';
    this.selectedCategory = '';
    this.applyFilters();
  }

  onPageChange(event: any): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  masterToggle(): void {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.filteredTickets.forEach(ticket => this.selection.add(ticket));
    }
  }

  isAllSelected(): boolean {
    return this.selection.size === this.filteredTickets.length;
  }

  hasValue(): boolean {
    return this.selection.size > 0;
  }

  toggle(ticket: AdminTicket): void {
    if (this.selection.has(ticket)) {
      this.selection.delete(ticket);
    } else {
      this.selection.add(ticket);
    }
  }

  isSelected(ticket: AdminTicket): boolean {
    return this.selection.has(ticket);
  }

  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      'order_issue': 'Problème commande',
      'payment_problem': 'Problème paiement',
      'product_question': 'Question produit',
      'account_help': 'Aide compte',
      'technical_issue': 'Problème technique',
      'refund_request': 'Remboursement',
      'shipping_inquiry': 'Livraison',
      'general_support': 'Support général',
      'bug_report': 'Bug',
      'feature_request': 'Fonctionnalité'
    };
    return labels[category] || category;
  }

  getPriorityLabel(priority: string): string {
    const labels: { [key: string]: string } = {
      'low': 'Faible',
      'medium': 'Moyenne',
      'high': 'Élevée',
      'urgent': 'Urgente'
    };
    return labels[priority] || priority;
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'open': 'Ouvert',
      'in_progress': 'En cours',
      'pending': 'En attente',
      'resolved': 'Résolu',
      'closed': 'Fermé',
      'escalated': 'Escaladé'
    };
    return labels[status] || status;
  }

  exportTickets(): void {
    console.log('Exporter tickets');
  }

  createTicket(): void {
    this.router.navigate(['/profile/tickets/new']);
  }

  viewTicket(ticket: AdminTicket): void {
    // Ouvrir modal ou page de détail
    this.adminTicketService.getTicketDetail(ticket.id).subscribe({
      next: (response) => {
        console.log('Détail ticket:', response.data);
        // TODO: Ouvrir modal avec détails
      },
      error: (error) => {
        console.error('Erreur:', error);
      }
    });
  }

  replyTicket(ticket: AdminTicket): void {
    const message = prompt('Votre réponse :');
    if (message) {
      this.adminTicketService.replyToTicket(ticket.id, message).subscribe({
        next: () => {
          alert('Réponse envoyée avec succès');
          this.loadTickets();
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur lors de l\'envoi de la réponse');
        }
      });
    }
  }

  assignTicket(ticket: AdminTicket): void {
    const adminId = prompt('ID de l\'admin à assigner :');
    if (adminId) {
      this.adminTicketService.assignTicket(ticket.id, adminId).subscribe({
        next: () => {
          alert('Ticket assigné avec succès');
          this.loadTickets();
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur lors de l\'assignation');
        }
      });
    }
  }

  updateStatus(ticket: AdminTicket): void {
    const status = prompt('Nouveau statut (open, in_progress, resolved, closed) :');
    if (status && ['open', 'in_progress', 'resolved', 'closed'].includes(status)) {
      this.adminTicketService.updateTicketStatus(ticket.id, status).subscribe({
        next: () => {
          alert('Statut mis à jour avec succès');
          this.loadTickets();
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur lors de la mise à jour du statut');
        }
      });
    }
  }

  closeTicket(ticket: AdminTicket): void {
    if (confirm('Fermer ce ticket ?')) {
      this.adminTicketService.updateTicketStatus(ticket.id, 'closed').subscribe({
        next: () => {
          alert('Ticket fermé avec succès');
          this.loadTickets();
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur lors de la fermeture');
        }
      });
    }
  }

  deleteTicket(ticket: AdminTicket): void {
    console.log('Supprimer ticket:', ticket);
    alert('Fonctionnalité de suppression non implémentée');
  }
}





































