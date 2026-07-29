// src/app/features/profile/components/profile-layout/profile-layout.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { UserService } from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';

interface MenuItem {
  path: string;
  label: string;
  icon: string;
  badge?: number;
}

@Component({
  selector: 'app-profile-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './profile-layout.component.html',
  styleUrls: ['./profile-layout.component.scss']
})
export class ProfileLayoutComponent implements OnInit, OnDestroy {
  
  isSidebarOpen = false;
  currentRoute = '';
  isEditing = false;
  isSaving = false;
  personalForm: FormGroup;
  
  user: any = null;
  loading = true;
  private subscriptions = new Subscription();

  menuItems: MenuItem[] = [
    {
      path: '/profile',
      label: 'Vue d\'ensemble',
      icon: 'fa-home'
    },
    {
      path: '/profile/personal-info',
      label: 'Informations personnelles',
      icon: 'fa-user'
    },
    {
      path: '/profile/addresses',
      label: 'Mes adresses',
      icon: 'fa-map-marker-alt'
    },
    {
      path: '/profile/order-history',
      label: 'Mes commandes',
      icon: 'fa-shopping-bag'
    },
    {
      path: '/profile/wishlist',
      label: 'Ma liste de souhaits',
      icon: 'fa-heart'
    },
    {
      path: '/profile/reviews',
      label: 'Mes avis',
      icon: 'fa-star'
    },
    {
      path: '/messages',
      label: 'Mes messages',
      icon: 'fa-comment-dots'
    },
    {
      path: '/profile/tickets',
      label: 'Support client',
      icon: 'fa-life-ring'
    },
    {
      path: '/profile/notifications',
      label: 'Notifications',
      icon: 'fa-bell'
    },
    {
      path: '/profile/security',
      label: 'Sécurité',
      icon: 'fa-shield-alt'
    },
    {
      path: '/profile/delete-account',
      label: 'Supprimer mon compte',
      icon: 'fa-trash-alt'
    }
  ];

  constructor(
    private router: Router, 
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService
  ) {
    this.personalForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    // Track current route
    this.currentRoute = this.router.url;
    
    const routerSub = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
        this.closeSidebar();
      });
    this.subscriptions.add(routerSub);

    const userSub = this.authService.currentUser$.subscribe((user) => {
      if (!user) {
        return;
      }
      this.applyUserToView(user);
      this.loading = false;
    });
    this.subscriptions.add(userSub);
    
    // Load user data
    this.loadUserData();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadUserData(): void {
    this.loading = true;
    
    this.userService.getProfile().subscribe({
      next: (response) => {
        console.log('🔍 Données utilisateur reçues (layout):', JSON.stringify(response, null, 2));
        
        const user = response.data || response;
        this.applyUserToView(user);
        console.log('✅ Utilisateur formaté (layout):', JSON.stringify(this.user, null, 2));
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement du profil:', error);
        this.loading = false;
        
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

  private applyUserToView(user: any): void {
    const firstName = user.firstName || user.first_name || '';
    const lastName = user.lastName || user.last_name || '';
    const fullName = user.fullName || user.full_name || `${firstName} ${lastName}`.trim();

    const avatarRaw = user.avatar || user.avatarUrl || user.avatar_url || null;
    const avatarUrl = avatarRaw ? this.normalizeImageUrl(avatarRaw) : null;

    this.user = {
      name: fullName || 'Utilisateur',
      email: user.email || '',
      avatar: avatarUrl || 'assets/images/avatar-placeholder.png',
      memberSince: this.getMemberSince(user.createdAt || user.created_at)
    };

    this.personalForm.patchValue({
      name: this.user.name,
      email: this.user.email
    });
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  isActive(path: string): boolean {
    if (path === '/profile') {
      return this.currentRoute === '/profile';
    }
    return this.currentRoute.startsWith(path);
  }

  enableEdit(): void {
    this.isEditing = true;
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.personalForm.patchValue({
      name: this.user.name,
      email: this.user.email
    });
  }

  saveChanges(): void {
    if (this.personalForm.valid) {
      this.isSaving = true;
      
      // Simuler la sauvegarde
      setTimeout(() => {
        const formValue = this.personalForm.value;
        this.user.name = formValue.name;
        this.user.email = formValue.email;
        
        this.isSaving = false;
        this.isEditing = false;
        console.log('Profil mis à jour:', this.user);
      }, 1000);
    }
  }

  /**
   * Normalise une URL d'image (backslashes Windows + anciennes URLs ngrok → localhost)
   */
  normalizeImageUrl(url: string | null): string | null {
    if (!url) return null;
    let normalized = url.replace(/\\/g, '/');
    // Réécrire les anciennes URLs ngrok vers le serveur local (ngrok bloque les images)
    normalized = normalized.replace(/https?:\/\/[^/]*ngrok[^/]*\//, 'http://localhost:3001/');
    return normalized;
  }

  /**
   * Obtient la date d'inscription formatée
   */
  getMemberSince(createdAt: any): string {
    // Vérifier si createdAt est valide (pas un objet vide, null, ou undefined)
    if (!createdAt || typeof createdAt === 'object' && Object.keys(createdAt).length === 0) {
      return 'Novembre 2024'; // Date par défaut
    }
    
    return this.formatMemberSince(createdAt);
  }

  /**
   * Formate la date d'inscription au format "Mois Année"
   */
  formatMemberSince(dateString: string): string {
    try {
      const date = new Date(dateString);
      
      // Vérifier si la date est valide
      if (isNaN(date.getTime())) {
        return 'Novembre 2024';
      }
      
      const months = [
        'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
      ];
      const month = months[date.getMonth()];
      const year = date.getFullYear();
      return `${month} ${year}`;
    } catch (error) {
      console.error('❌ Erreur formatage date:', error);
      return 'Novembre 2024';
    }
  }

  logout(): void {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      this.authService.logout().subscribe({
        next: () => this.router.navigate(['/login']),
        error: () => this.router.navigate(['/login'])
      });
    }
  }
}