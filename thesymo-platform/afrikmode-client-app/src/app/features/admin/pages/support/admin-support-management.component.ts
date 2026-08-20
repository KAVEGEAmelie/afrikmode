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
import { ToastService } from '../../../../core/services/toast.service';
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
                    <button mat-menu-item (click)="closeTicket(ticket)" [disabled]="ticket.status === 'closed'">
                      <mat-icon>close</mat-icon>
                      <span>Fermer</span>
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

      <!-- Modale Détails ticket -->
      <div class="sup-modal-overlay" *ngIf="showDetailsModal && selectedTicket" (click)="closeModals()">
        <div class="sup-modal" (click)="$event.stopPropagation()">
          <div class="sup-modal-header">
            <h3><mat-icon>confirmation_number</mat-icon> {{ selectedTicket.ticket_number }} — {{ selectedTicket.subject }}</h3>
            <button mat-icon-button (click)="closeModals()"><mat-icon>close</mat-icon></button>
          </div>
          <div class="sup-modal-body">
            <div class="sup-meta">
              <span class="sup-chip">{{ getStatusLabel(selectedTicket.status) }}</span>
              <span class="sup-chip">{{ getPriorityLabel(selectedTicket.priority) }}</span>
              <span class="sup-chip light">{{ selectedTicket.customerName || (selectedTicket.first_name + ' ' + selectedTicket.last_name) }} · {{ selectedTicket.email }}</span>
            </div>
            <p class="sup-description">{{ selectedTicket.description }}</p>
            <h4 *ngIf="ticketMessages.length"><mat-icon>forum</mat-icon> Échanges ({{ ticketMessages.length }})</h4>
            <div class="sup-messages" *ngIf="ticketMessages.length">
              <div class="sup-message" *ngFor="let msg of ticketMessages" [class.admin]="msg.role === 'admin'">
                <div class="sup-message-author">{{ msg.senderName || (msg.first_name + ' ' + msg.last_name) }} <span class="sup-date">{{ msg.created_at | date:'dd/MM HH:mm' }}</span></div>
                <div class="sup-message-text">{{ msg.message }}</div>
              </div>
            </div>
          </div>
          <div class="sup-modal-footer">
            <button mat-button (click)="closeModals()">Fermer</button>
            <button mat-raised-button color="primary" (click)="replyTicket(selectedTicket)">
              <mat-icon>reply</mat-icon> Répondre
            </button>
          </div>
        </div>
      </div>

      <!-- Modale Réponse -->
      <div class="sup-modal-overlay" *ngIf="showReplyModal && selectedTicket" (click)="closeModals()">
        <div class="sup-modal sup-modal-sm" (click)="$event.stopPropagation()">
          <div class="sup-modal-header">
            <h3><mat-icon>reply</mat-icon> Répondre — {{ selectedTicket.ticket_number }}</h3>
            <button mat-icon-button (click)="closeModals()"><mat-icon>close</mat-icon></button>
          </div>
          <div class="sup-modal-body">
            <mat-form-field appearance="outline" class="sup-full">
              <mat-label>Votre réponse *</mat-label>
              <textarea matInput rows="5" [(ngModel)]="replyMessage" placeholder="Bonjour, …"></textarea>
            </mat-form-field>
          </div>
          <div class="sup-modal-footer">
            <button mat-button (click)="closeModals()">Annuler</button>
            <button mat-raised-button color="primary" [disabled]="!replyMessage.trim() || isSubmitting" (click)="submitReply()">
              <mat-icon *ngIf="!isSubmitting">send</mat-icon>
              {{ isSubmitting ? 'Envoi…' : 'Envoyer' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Modale Assignation -->
      <div class="sup-modal-overlay" *ngIf="showAssignModal && selectedTicket" (click)="closeModals()">
        <div class="sup-modal sup-modal-sm" (click)="$event.stopPropagation()">
          <div class="sup-modal-header">
            <h3><mat-icon>person_add</mat-icon> Assigner — {{ selectedTicket.ticket_number }}</h3>
            <button mat-icon-button (click)="closeModals()"><mat-icon>close</mat-icon></button>
          </div>
          <div class="sup-modal-body">
            <mat-form-field appearance="outline" class="sup-full">
              <mat-label>Agent</mat-label>
              <mat-select [(ngModel)]="selectedAgentId">
                <mat-option *ngFor="let agent of availableAgents" [value]="agent.id">
                  {{ agent.first_name }} {{ agent.last_name }} ({{ agent.email }})
                </mat-option>
              </mat-select>
            </mat-form-field>
            <p class="sup-hint" *ngIf="!availableAgents.length">Chargement des agents…</p>
          </div>
          <div class="sup-modal-footer">
            <button mat-button (click)="closeModals()">Annuler</button>
            <button mat-raised-button color="primary" [disabled]="!selectedAgentId || isSubmitting" (click)="submitAssign()">
              <mat-icon *ngIf="!isSubmitting">check</mat-icon>
              {{ isSubmitting ? 'Assignation…' : 'Assigner' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Modale Statut / Fermeture -->
      <div class="sup-modal-overlay" *ngIf="showStatusModal && selectedTicket" (click)="closeModals()">
        <div class="sup-modal sup-modal-sm" (click)="$event.stopPropagation()">
          <div class="sup-modal-header">
            <h3><mat-icon>update</mat-icon> Statut — {{ selectedTicket.ticket_number }}</h3>
            <button mat-icon-button (click)="closeModals()"><mat-icon>close</mat-icon></button>
          </div>
          <div class="sup-modal-body">
            <mat-form-field appearance="outline" class="sup-full">
              <mat-label>Nouveau statut</mat-label>
              <mat-select [(ngModel)]="newTicketStatus">
                <mat-option value="open">Ouvert</mat-option>
                <mat-option value="in_progress">En cours</mat-option>
                <mat-option value="resolved">Résolu</mat-option>
                <mat-option value="closed">Fermé</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="sup-modal-footer">
            <button mat-button (click)="closeModals()">Annuler</button>
            <button mat-raised-button color="primary" [disabled]="!newTicketStatus || isSubmitting" (click)="submitStatus()">
              <mat-icon *ngIf="!isSubmitting">check</mat-icon>
              {{ isSubmitting ? 'Mise à jour…' : 'Appliquer' }}
            </button>
          </div>
        </div>
      </div>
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

  // Modales d'action
  selectedTicket: AdminTicket | null = null;
  ticketMessages: any[] = [];
  showDetailsModal = false;
  showReplyModal = false;
  showAssignModal = false;
  showStatusModal = false;
  replyMessage = '';
  selectedAgentId = '';
  newTicketStatus = '';
  availableAgents: any[] = [];
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private adminTicketService: AdminTicketService,
    private router: Router,
    private dialog: MatDialog,
    private toastService: ToastService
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
          // Normaliser la réponse API (snake_case) vers le format du template
          this.tickets = (response.data || []).map((t: any) => ({
            ...t,
            ticketNumber: t.ticketNumber || t.ticket_number,
            createdAt: t.createdAt || t.created_at,
            customerName: t.customerName || `${t.first_name || ''} ${t.last_name || ''}`.trim(),
            customer: t.customer || {
              name: t.customerName || `${t.first_name || ''} ${t.last_name || ''}`.trim() || 'Client',
              email: t.email || '',
              phone: t.phone || ''
            },
            assignedTo: t.assignedTo || null,
            messages: t.messages || new Array(parseInt(t.messageCount ?? t.message_count ?? 0, 10)).fill(null).map(() => ({ createdAt: t.updated_at || t.created_at }))
          }));
          this.filteredTickets = [...this.tickets];
          
          if (response.pagination) {
            this.totalTickets = response.pagination.total;
          } else {
            this.totalTickets = this.tickets.length;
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
    if (!this.filteredTickets.length) {
      this.toastService.warning('Aucun ticket à exporter');
      return;
    }
    const rows = [
      ['N° ticket', 'Sujet', 'Client', 'Email', 'Catégorie', 'Priorité', 'Statut', 'Créé le'].join(';')
    ];
    this.filteredTickets.forEach(t => {
      rows.push([
        t.ticket_number,
        (t.subject || '').replace(/;/g, ','),
        t.customerName || `${t.first_name || ''} ${t.last_name || ''}`.trim(),
        t.email || '',
        t.category,
        this.getPriorityLabel(t.priority),
        this.getStatusLabel(t.status),
        new Date(t.created_at).toLocaleString('fr-FR')
      ].join(';'));
    });
    const blob = new Blob(['\ufeff' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `tickets-afrikmode-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    this.toastService.success(`${this.filteredTickets.length} ticket(s) exporté(s)`);
  }

  createTicket(): void {
    this.router.navigate(['/profile/tickets/new']);
  }

  viewTicket(ticket: AdminTicket): void {
    this.selectedTicket = ticket;
    this.ticketMessages = [];
    this.showDetailsModal = true;
    this.adminTicketService.getTicketDetail(ticket.id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.selectedTicket = response.data.ticket || ticket;
          this.ticketMessages = response.data.messages || [];
        }
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement du détail du ticket');
      }
    });
  }

  replyTicket(ticket: AdminTicket): void {
    this.selectedTicket = ticket;
    this.replyMessage = '';
    this.showDetailsModal = false;
    this.showReplyModal = true;
  }

  submitReply(): void {
    if (!this.selectedTicket || !this.replyMessage.trim()) return;
    this.isSubmitting = true;
    this.adminTicketService.replyToTicket(this.selectedTicket.id, this.replyMessage.trim()).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastService.success('Réponse envoyée au client');
        this.closeModals();
        this.loadTickets();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.toastService.error(error?.error?.message || 'Erreur lors de l\'envoi de la réponse');
      }
    });
  }

  assignTicket(ticket: AdminTicket): void {
    this.selectedTicket = ticket;
    this.selectedAgentId = '';
    this.showAssignModal = true;
    if (!this.availableAgents.length) {
      this.adminTicketService.getAvailableAgents().subscribe({
        next: (response) => {
          const data = response?.data?.users || response?.data || response?.users || [];
          this.availableAgents = Array.isArray(data) ? data : [];
        },
        error: () => {
          this.toastService.error('Impossible de charger la liste des agents');
        }
      });
    }
  }

  submitAssign(): void {
    if (!this.selectedTicket || !this.selectedAgentId) return;
    this.isSubmitting = true;
    this.adminTicketService.assignTicket(this.selectedTicket.id, this.selectedAgentId).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastService.success('Ticket assigné avec succès');
        this.closeModals();
        this.loadTickets();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.toastService.error(error?.error?.message || 'Erreur lors de l\'assignation');
      }
    });
  }

  updateStatus(ticket: AdminTicket): void {
    this.selectedTicket = ticket;
    this.newTicketStatus = '';
    this.showStatusModal = true;
  }

  submitStatus(): void {
    if (!this.selectedTicket || !this.newTicketStatus) return;
    this.isSubmitting = true;
    this.adminTicketService.updateTicketStatus(this.selectedTicket.id, this.newTicketStatus).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastService.success(`Ticket → ${this.getStatusLabel(this.newTicketStatus)}`);
        this.closeModals();
        this.loadTickets();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.toastService.error(error?.error?.message || 'Erreur lors de la mise à jour du statut');
      }
    });
  }

  closeTicket(ticket: AdminTicket): void {
    this.selectedTicket = ticket;
    this.newTicketStatus = 'closed';
    this.showStatusModal = true;
  }

  closeModals(): void {
    this.showDetailsModal = false;
    this.showReplyModal = false;
    this.showAssignModal = false;
    this.showStatusModal = false;
    this.selectedTicket = null;
    this.ticketMessages = [];
  }
}





































