// src/app/features/profile/components/reviews/reviews.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ReviewService } from '../../../../core/services/review.service';
import { SafeImagePipe } from '../../../../core/pipes/safe-image.pipe';

interface Review {
  id: string;
  product_id: number;
  product_name?: string;
  product_image?: string;
  rating: number;
  comment: string;
  title?: string;
  media_urls?: string;
  images?: string[];
  verified_purchase: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  product?: {
    id: number;
    name: string;
    main_image?: string;
  };
}

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgIf, NgFor, SafeImagePipe],
  templateUrl: './reviews.component.html',
  styleUrls: ['./reviews.component.scss']
})
export class ReviewsComponent implements OnInit {
  
  reviews: Review[] = [];
  isLoading = true;
  selectedFilter = 'all';

  filterOptions = [
    { value: 'all', label: 'Tous les avis' },
    { value: 'published', label: 'Publiés' },
    { value: 'pending', label: 'En attente' }
  ];

  constructor(
    private reviewService: ReviewService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadReviews();
  }

  loadReviews(): void {
    this.isLoading = true;
    
    console.log('📥 Chargement des avis utilisateur...');
    
    this.reviewService.getMyReviews().subscribe({
      next: (response) => {
        console.log('✅ Avis reçus:', response);
        
        if (response.success && response.data) {
          this.reviews = response.data.map((review: any) => ({
            id: review.id,
            product_id: review.product_id,
            product_name: review.product?.name || 'Produit',
            product_image: review.product?.image || null,
            rating: review.rating,
            comment: review.comment,
            title: review.title,
            images: review.images || [],
            media_urls: JSON.stringify(review.images || []),
            verified_purchase: review.verified_purchase || false,
            status: review.status,
            created_at: review.created_at,
            updated_at: review.updated_at,
            product: {
              id: review.product_id,
              name: review.product?.name || 'Produit',
              main_image: review.product?.image
            }
          }));
        } else {
          this.reviews = [];
        }
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Erreur chargement avis:', error);
        this.reviews = [];
        this.isLoading = false;
      }
    });
  }

  get filteredReviews(): Review[] {
    if (this.selectedFilter === 'all') {
      return this.reviews;
    }
    if (this.selectedFilter === 'published') {
      return this.reviews.filter(review => review.status === 'published');
    }
    if (this.selectedFilter === 'pending') {
      return this.reviews.filter(review => review.status === 'pending');
    }
    return this.reviews;
  }

  get publishedReviewsCount(): number {
    return this.reviews.filter(review => review.status === 'published').length;
  }

  getStarArray(rating: number): number[] {
    return Array.from({length: 5}, (_, i) => i + 1);
  }

  editReview(reviewId: string): void {
    console.log('Modifier avis:', reviewId);
    const review = this.reviews.find(r => r.id === reviewId);
    if (!review) return;

    const newComment = prompt('Modifier votre commentaire:', review.comment);
    if (newComment === null) return; // Annulé

    const newRating = prompt('Modifier votre note (1-5):', review.rating.toString());
    if (newRating === null) return; // Annulé

    const rating = parseInt(newRating);
    if (isNaN(rating) || rating < 1 || rating > 5) {
      alert('La note doit être entre 1 et 5');
      return;
    }

    this.reviewService.updateReview(reviewId, {
      comment: newComment,
      rating: rating
    }).subscribe({
      next: (response) => {
        console.log('✅ Avis modifié:', response);
        alert('Avis modifié avec succès !');
        this.loadReviews();
      },
      error: (error) => {
        console.error('❌ Erreur modification avis:', error);
        alert('Erreur lors de la modification de l\'avis');
      }
    });
  }

  deleteReview(reviewId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) {
      console.log('🗑️ Suppression avis:', reviewId);
      
      this.reviewService.deleteReview(reviewId).subscribe({
        next: (response) => {
          console.log('✅ Avis supprimé:', response);
          this.reviews = this.reviews.filter(review => review.id !== reviewId);
        },
        error: (error) => {
          console.error('❌ Erreur suppression avis:', error);
          alert('Erreur lors de la suppression de l\'avis');
        }
      });
    }
  }

  viewProduct(productId: number): void {
    console.log('Voir produit:', productId);
    this.router.navigate(['/products', productId]);
  }
}
