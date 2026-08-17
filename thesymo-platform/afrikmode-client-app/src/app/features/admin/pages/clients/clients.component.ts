// src/app/features/admin/pages/clients/clients.component.ts
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../../../../core/services/admin.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';

interface Client {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'suspended';
  orders: number;
  totalSpent: number;
  registeredAt: Date;
  avatar?: string;
}

@Component({
  selector: 'app-admin-clients',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatPaginatorModule,
    MatSortModule,
    MatCardModule,
    MatMenuModule,
    MatTooltipModule,
    MatDividerModule,
    MatDialogModule,
    FormsModule
  ],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss']
})
export class ClientsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['avatar', 'name', 'email', 'phone', 'orders', 'totalSpent', 'status', 'registeredAt', 'actions'];
  
  clients: Client[] = [];
  filteredClients: Client[] = [];
  dataSource = new MatTableDataSource<Client>([]);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  searchQuery: string = '';
  filterStatus: string = 'all';
  isLoading = false;

  // Stats
  stats = {
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0
  };

  constructor(
    private adminService: AdminService,
    private router: Router,
    private toastService: ToastService,
    private dialog: MatDialog
  ) {}

  /**
   * Parse une date de manière sécurisée
   * Retourne undefined si la date est invalide ou null
   */
  private parseDate(dateValue: any): Date | undefined {
    if (!dateValue) return undefined;
    
    const date = new Date(dateValue);
    // Vérifier si la date est valide
    if (isNaN(date.getTime())) {
      return undefined;
    }
    
    return date;
  }

  ngOnInit(): void {
    this.loadClients();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  loadClients(): void {
    this.isLoading = true;
    
    const params: any = {
      role: 'customer',
      page: 1,
      limit: 100
    };

    if (this.filterStatus !== 'all') {
      params.status = this.filterStatus;
    }

    if (this.searchQuery) {
      params.search = this.searchQuery;
    }

    this.adminService.getUsers(params).subscribe({
      next: (response: any) => {
        const usersData = response.data || [];
        this.clients = usersData.map((user: any) => {
          // Parser la date de manière sécurisée
          const registeredAt = this.parseDate(user.created_at) || new Date();
          
          return {
            id: parseInt(user.id) || user.id,
            name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.name || 'N/A',
            email: user.email || '',
            phone: user.phone || '',
            status: user.status === 'active' ? 'active' : user.status === 'suspended' ? 'suspended' : 'inactive',
            orders: parseInt(user.total_orders ?? user.stats?.total_orders ?? 0),
            totalSpent: Number(user.total_spent ?? user.stats?.total_spent ?? 0),
            registeredAt: registeredAt,
            avatar: user.avatar_url || user.profile_picture
          };
        });

        // Calculer les stats
        this.stats.total = this.clients.length;
        this.stats.active = this.clients.filter(c => c.status === 'active').length;
        this.stats.inactive = this.clients.filter(c => c.status === 'inactive').length;
        this.stats.suspended = this.clients.filter(c => c.status === 'suspended').length;

        // Le serveur a déjà filtré (role/status/search)
        this.filteredClients = [...this.clients];
        this.dataSource.data = this.filteredClients;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur chargement clients:', error);
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    // Recharger depuis l'API si recherche ou filtre change
    if (this.searchQuery || this.filterStatus !== 'all') {
      this.loadClients();
    } else {
      this.filteredClients = [...this.clients];
      this.dataSource.data = this.filteredClients;
    }
  }

  viewClient(client: Client): void {
    // Fallback pragmatique: ouvrir la page utilisateurs avec recherche ciblée.
    this.router.navigate(['/admin/users'], {
      queryParams: { search: client.email }
    });
    this.toastService.info(`Ouverture du profil de ${client.name}`);
  }

  editClient(client: Client): void {
    const userId = String(client.id);
    this.router.navigate(['/admin/users'], {
      queryParams: {
        search: client.email,
        edit: userId
      }
    });
    this.toastService.info(`Redirection vers l'édition de ${client.name}`);
  }

  suspendClient(client: Client): void {
    const nextStatus: 'active' | 'suspended' = client.status === 'suspended' ? 'active' : 'suspended';
    const actionLabel = nextStatus === 'suspended' ? 'Suspendre' : 'Réactiver';

    const confirmData: ConfirmDialogData = {
      title: `${actionLabel} le client`,
      message: `Voulez-vous vraiment ${actionLabel.toLowerCase()} ${client.name} ?`,
      confirmText: actionLabel,
      cancelText: 'Annuler',
      type: nextStatus === 'suspended' ? 'warning' : 'success',
      icon: nextStatus === 'suspended' ? 'block' : 'check_circle'
    };

    this.dialog.open(ConfirmDialogComponent, {
      width: '460px',
      disableClose: false,
      data: confirmData
    }).afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) {
        return;
      }

      this.adminService.updateUserStatus(String(client.id), nextStatus).subscribe({
        next: () => {
          client.status = nextStatus;
          this.applyFiltersLocal();
          this.computeStats();
          this.toastService.success(`Client ${nextStatus === 'suspended' ? 'suspendu' : 'réactivé'} avec succès`);
        },
        error: (error) => {
          console.error('Erreur mise à jour statut client:', error);
          this.toastService.handleError(error, 'Impossible de modifier le statut du client');
        }
      });
    });
  }

  deleteClient(client: Client): void {
    const confirmData: ConfirmDialogData = {
      title: 'Supprimer le client',
      message: `Êtes-vous sûr de vouloir supprimer définitivement ${client.name} ? Cette action est irréversible.`,
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      type: 'danger',
      icon: 'delete'
    };

    this.dialog.open(ConfirmDialogComponent, {
      width: '480px',
      disableClose: false,
      data: confirmData
    }).afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) {
        return;
      }

      this.adminService.deleteUser(String(client.id)).subscribe({
        next: () => {
          this.clients = this.clients.filter((existing) => String(existing.id) !== String(client.id));
          this.applyFiltersLocal();
          this.computeStats();
          this.toastService.success('Client supprimé avec succès');
        },
        error: (error) => {
          console.error('Erreur suppression client:', error);
          this.toastService.handleError(error, 'Impossible de supprimer le client');
        }
      });
    });
  }

  exportClients(): void {
    const rows = this.filteredClients.length ? this.filteredClients : this.clients;
    if (!rows.length) {
      this.toastService.info('Aucun client à exporter');
      return;
    }

    const headers = ['Nom', 'Email', 'Telephone', 'Commandes', 'DepensesTotalFCFA', 'Statut', 'InscritLe'];
    const lines = rows.map((client) => {
      const date = client.registeredAt instanceof Date ? client.registeredAt.toISOString().split('T')[0] : '';
      const values = [
        client.name,
        client.email,
        client.phone || '',
        String(client.orders || 0),
        this.formatCfa(client.totalSpent || 0),
        this.getStatusLabel(client.status),
        date
      ];
      return values.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',');
    });

    const csv = [headers.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fileDate = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `clients-${fileDate}.csv`;
    link.click();

    URL.revokeObjectURL(url);
    this.toastService.success('Export des clients terminé');
  }

  private applyFiltersLocal(): void {
    const query = this.searchQuery.trim().toLowerCase();
    this.filteredClients = this.clients.filter((client) => {
      const statusMatch = this.filterStatus === 'all' || client.status === this.filterStatus;
      if (!statusMatch) {
        return false;
      }

      if (!query) {
        return true;
      }

      const haystack = `${client.name} ${client.email} ${client.phone || ''}`.toLowerCase();
      return haystack.includes(query);
    });
    this.dataSource.data = this.filteredClients;
  }

  private computeStats(): void {
    this.stats.total = this.clients.length;
    this.stats.active = this.clients.filter(c => c.status === 'active').length;
    this.stats.inactive = this.clients.filter(c => c.status === 'inactive').length;
    this.stats.suspended = this.clients.filter(c => c.status === 'suspended').length;
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'active': 'success',
      'inactive': 'warning',
      'suspended': 'error'
    };
    return colors[status] || 'default';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Actif',
      'inactive': 'Inactif',
      'suspended': 'Suspendu'
    };
    return labels[status] || status;
  }

  formatCfa(amount: number): string {
    const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(safeAmount)} FCFA`;
  }
}
