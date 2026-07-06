// src/app/features/profile/components/profile-overview/profile-overview.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';
import { OrderService } from '../../../../core/services/order.service';
import { WishlistService } from '../../../../core/services/wishlist.service';

@Component({
  selector: 'app-profile-overview',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './profile-overview.component.html',
  styleUrls: ['./profile-overview.component.scss']
})
export class ProfileOverviewComponent implements OnInit {
  
  user: any = null;
  loading = true;
  errorMessage = '';

  recentOrders: any[] = [];
  wishlistCount = 0;
  notificationsCount = 0;

  quickLinks = [
    {
      title: 'Mes Commandes',
      description: 'Voir toutes mes commandes',
      icon: 'fa-shopping-bag',
      path: '/profile/order-history',
      color: '#8B2E2E',
      badge: 0
    },
    {
      title: 'Mes Adresses',
      description: 'Gérer mes adresses de livraison',
      icon: 'fa-map-marker-alt',
      path: '/profile/addresses',
      color: '#D9744F'
    },
    {
      title: 'Liste de Souhaits',
      description: 'Articles dans ma liste',
      icon: 'fa-heart',
      path: '/profile/wishlist',
      color: '#A63A3A',
      badge: 0
    },
    {
      title: 'Mes Avis',
      description: 'Voir mes avis et notes',
      icon: 'fa-star',
      path: '/profile/reviews',
      color: '#D4AF37'
    }
  ];

  constructor(
    private router: Router,
    private userService: UserService,
    private authService: AuthService,
    private orderService: OrderService,
    private wishlistService: WishlistService
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.loadRecentOrders();
    this.loadWishlistCount();
    this.loadNotificationsCount();
  }

  loadRecentOrders(): void {
    this.orderService.getOrders({ page: 1, limit: 3 }).subscribe({
      next: (response: any) => {
        const ordersData = Array.isArray(response) ? response : response.data || [];
        this.recentOrders = ordersData.slice(0, 3).map((order: any) => {
          const createdAt = order.createdAt || order.created_at;
          return {
            id: order.id,
            order_number: order.orderNumber || order.order_number || '',
            date: createdAt ? new Date(createdAt).toLocaleDateString('fr-FR') : '',
            total: order.totalAmount ?? order.total_amount ?? order.total ?? 0,
            status: order.status,
            items_count: order.items?.length || 0
          };
        });

        // Mettre à jour le badge dans quickLinks
        const ordersLink = this.quickLinks.find(link => link.path === '/profile/order-history');
        if (ordersLink) {
          ordersLink.badge = ordersData.length;
        }
      },
      error: (error) => {
        console.error('Erreur chargement commandes récentes:', error);
      }
    });
  }

  loadWishlistCount(): void {
    this.wishlistService.getWishlist().subscribe({
      next: (response: any) => {
        // L'API renvoie data = { items: [...], count } ; on gère aussi le cas tableau direct.
        const data: any = response?.data ?? response;
        const items = Array.isArray(data) ? data : (data?.items ?? []);
        this.wishlistCount = Array.isArray(items) ? items.length : (data?.count ?? 0);

        // Mettre à jour le badge et la description
        const wishlistLink = this.quickLinks.find(link => link.path === '/profile/wishlist');
        if (wishlistLink) {
          wishlistLink.badge = this.wishlistCount;
          wishlistLink.description = `${this.wishlistCount} article${this.wishlistCount > 1 ? 's' : ''} dans ma liste`;
        }
      },
      error: (error) => {
        console.error('Erreur chargement wishlist:', error);
      }
    });
  }

  loadNotificationsCount(): void {
    // Charger les notifications depuis l'API via UserService
    this.userService.getNotifications({ unread_only: true }).subscribe({
      next: (response: any) => {
        const notifications: any[] = response.data || response || [];
        // Mettre à jour le count avec les notifications non lues
        this.notificationsCount = notifications.filter((n: any) => !n.read || n.read === false).length;
      },
      error: (error: any) => {
        console.error('Erreur chargement notifications:', error);
      }
    });
  }

  loadUserData(): void {
    this.loading = true;
    this.errorMessage = '';
    
    this.userService.getProfile().subscribe({
      next: (response) => {
        console.log('🔍 Données utilisateur reçues:', JSON.stringify(response, null, 2));
        
        // L'API retourne les données dans response.data
        const user = response.data || response;
        
        this.user = {
          name: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Utilisateur',
          email: user.email || '',
          phone: user.phone || '',
          memberSince: this.formatMemberSince(user.createdAt),
          totalOrders: user.stats?.totalOrders || 0,
          totalSpent: user.stats?.totalSpent || 0,
          currency: user.preferences?.currency || 'FCFA'
        };
        console.log('✅ Utilisateur formaté:', JSON.stringify(this.user, null, 2));
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement du profil:', error);
        this.loading = false;
        this.errorMessage = 'Impossible de charger les données du profil';
        
        // Si erreur d'authentification, rediriger vers la connexion
        if (error.status === 401 || error.status === 403) {
          this.authService.logout().subscribe({
            next: () => this.router.navigate(['/login']),
            error: () => this.router.navigate(['/login'])
          });
        }
      }
    });
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  viewAllOrders(): void {
    this.router.navigate(['/profile/order-history']);
  }

  getStatusLabel(status: string): string {
    const labels: any = {
      'pending': 'En attente',
      'processing': 'En préparation',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée'
    };
    return labels[status] || status;
  }

  getStatusColor(status: string): string {
    const colors: any = {
      'pending': '#ffc107',
      'processing': '#17a2b8',
      'shipped': '#007bff',
      'delivered': '#28a745',
      'cancelled': '#dc3545'
    };
    return colors[status] || '#6c757d';
  }

  /**
   * Formate la date d'inscription au format "Mois Année"
   */
  formatMemberSince(createdAt: any): string {
    try {
      // Vérifier si createdAt est valide (pas un objet vide, null, ou undefined)
      if (!createdAt || typeof createdAt === 'object' && Object.keys(createdAt).length === 0) {
        return 'Novembre 2024'; // Date par défaut
      }
      
      const date = new Date(createdAt);
      
      // Vérifier si la date est valide
      if (isNaN(date.getTime())) {
        return 'Novembre 2024';
      }
      
      return date.toLocaleDateString('fr-FR', { 
        year: 'numeric', 
        month: 'long' 
      });
    } catch (error) {
      console.error('❌ Erreur formatage date:', error);
      return 'Novembre 2024';
    }
  }
}