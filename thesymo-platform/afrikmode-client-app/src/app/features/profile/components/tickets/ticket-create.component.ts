import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TicketService } from '../../../../core/services/ticket.service';

@Component({
  selector: 'app-ticket-create',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="ticket-create-container">
      <div class="header-section">
        <button class="btn-back" (click)="goBack()">
          <i class="fas fa-arrow-left"></i> Retour à mes tickets
        </button>
        <h2>Créer un ticket de support</h2>
        <p class="subtitle">Décrivez votre problème et nous vous aiderons rapidement</p>
      </div>

      <form [formGroup]="ticketForm" (ngSubmit)="onSubmit()" class="ticket-form">
        
        <!-- Catégorie -->
        <div class="form-group">
          <label for="category">
            <i class="fas fa-tag"></i> Catégorie *
          </label>
          <select id="category" formControlName="category" class="form-control">
            <option value="">Sélectionnez une catégorie</option>
            <option value="order_issue">Problème de commande</option>
            <option value="payment_problem">Problème de paiement</option>
            <option value="product_question">Question sur un produit</option>
            <option value="account_help">Aide pour mon compte</option>
            <option value="technical_issue">Problème technique</option>
            <option value="refund_request">Demande de remboursement</option>
            <option value="shipping_inquiry">Question sur la livraison</option>
            <option value="general_support">Support général</option>
            <option value="bug_report">Signaler un bug</option>
            <option value="feature_request">Demande de fonctionnalité</option>
          </select>
          <div class="error-message" *ngIf="ticketForm.get('category')?.invalid && ticketForm.get('category')?.touched">
            La catégorie est requise
          </div>
        </div>

        <!-- Priorité -->
        <div class="form-group">
          <label for="priority">
            <i class="fas fa-exclamation-circle"></i> Priorité *
          </label>
          <select id="priority" formControlName="priority" class="form-control">
            <option value="low">Basse - Peut attendre</option>
            <option value="medium">Moyenne - Important</option>
            <option value="high">Haute - Très important</option>
            <option value="urgent">Urgente - Nécessite attention immédiate</option>
          </select>
          <div class="help-text">
            Sélectionnez la priorité en fonction de l'urgence de votre problème
          </div>
        </div>

        <!-- Sujet -->
        <div class="form-group">
          <label for="subject">
            <i class="fas fa-heading"></i> Sujet *
          </label>
          <input 
            type="text" 
            id="subject" 
            formControlName="subject" 
            class="form-control"
            placeholder="Ex: Ma commande n'est pas arrivée"
            maxlength="300"
          >
          <div class="char-count">
            {{ ticketForm.get('subject')?.value?.length || 0 }} / 300 caractères
          </div>
          <div class="error-message" *ngIf="ticketForm.get('subject')?.invalid && ticketForm.get('subject')?.touched">
            <span *ngIf="ticketForm.get('subject')?.errors?.['required']">Le sujet est requis</span>
            <span *ngIf="ticketForm.get('subject')?.errors?.['minlength']">Le sujet doit contenir au moins 5 caractères</span>
          </div>
        </div>

        <!-- Description -->
        <div class="form-group">
          <label for="description">
            <i class="fas fa-align-left"></i> Description détaillée *
          </label>
          <textarea 
            id="description" 
            formControlName="description" 
            class="form-control"
            rows="6"
            placeholder="Décrivez votre problème en détail. Plus vous donnez d'informations, plus nous pourrons vous aider rapidement."
          ></textarea>
          <div class="help-text">
            Minimum 10 caractères. Incluez tous les détails pertinents (dates, numéros de commande, etc.)
          </div>
          <div class="error-message" *ngIf="ticketForm.get('description')?.invalid && ticketForm.get('description')?.touched">
            <span *ngIf="ticketForm.get('description')?.errors?.['required']">La description est requise</span>
            <span *ngIf="ticketForm.get('description')?.errors?.['minlength']">La description doit contenir au moins 10 caractères</span>
          </div>
        </div>

        <!-- Informations supplémentaires -->
        <div class="additional-info">
          <h3>Informations supplémentaires (optionnel)</h3>
          
          <!-- Lien avec commande -->
          <div class="form-group">
            <label for="orderId">
              <i class="fas fa-shopping-bag"></i> Numéro de commande
            </label>
            <input 
              type="text" 
              id="orderId" 
              formControlName="orderId" 
              class="form-control"
              placeholder="Ex: ORD-2024-001234"
            >
            <div class="help-text">
              Si votre ticket concerne une commande spécifique, indiquez son numéro
            </div>
          </div>

          <!-- Lien avec produit -->
          <div class="form-group">
            <label for="productId">
              <i class="fas fa-box"></i> ID du produit
            </label>
            <input 
              type="text" 
              id="productId" 
              formControlName="productId" 
              class="form-control"
              placeholder="ID du produit concerné"
            >
            <div class="help-text">
              Si votre ticket concerne un produit spécifique
            </div>
          </div>

          <!-- Tags -->
          <div class="form-group">
            <label>
              <i class="fas fa-tags"></i> Tags (optionnel)
            </label>
            <div class="tags-input">
              <div class="tag" *ngFor="let tag of tags; let i = index">
                {{ tag }}
                <button type="button" class="tag-remove" (click)="removeTag(i)">
                  <i class="fas fa-times"></i>
                </button>
              </div>
              <input 
                type="text" 
                [(ngModel)]="newTag" 
                [ngModelOptions]="{standalone: true}"
                (keyup.enter)="addTag()"
                placeholder="Ajouter un tag..."
                class="tag-input"
              >
            </div>
            <div class="help-text">
              Ajoutez des mots-clés pour faciliter le traitement (appuyez sur Entrée)
            </div>
          </div>

          <!-- Pièces jointes -->
          <div class="form-group">
            <label>
              <i class="fas fa-paperclip"></i> Pièces jointes (optionnel)
            </label>
            <div class="file-upload-area" (click)="fileInput.click()">
              <input 
                type="file" 
                #fileInput
                (change)="onFileSelected($event)"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                style="display: none"
              >
              <div class="upload-placeholder">
                <i class="fas fa-cloud-upload-alt"></i>
                <p>Cliquez pour ajouter des fichiers</p>
                <small>Images, PDF, Word (max 5MB par fichier)</small>
              </div>
            </div>

            <div class="uploaded-files" *ngIf="attachments.length > 0">
              <div class="file-item" *ngFor="let file of attachments; let i = index">
                <i class="fas fa-file"></i>
                <span class="file-name">{{ file.name }}</span>
                <span class="file-size">{{ formatFileSize(file.size) }}</span>
                <button type="button" class="btn-remove-file" (click)="removeFile(i)">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Message d'erreur général -->
        <div class="alert alert-danger" *ngIf="errorMessage">
          <i class="fas fa-exclamation-triangle"></i>
          {{ errorMessage }}
        </div>

        <!-- Message de succès -->
        <div class="alert alert-success" *ngIf="successMessage">
          <i class="fas fa-check-circle"></i>
          {{ successMessage }}
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" (click)="goBack()" [disabled]="submitting">
            Annuler
          </button>
          <button type="submit" class="btn btn-primary" [disabled]="ticketForm.invalid || submitting">
            <span *ngIf="!submitting">
              <i class="fas fa-paper-plane"></i> Créer le ticket
            </span>
            <span *ngIf="submitting">
              <i class="fas fa-spinner fa-spin"></i> Création en cours...
            </span>
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .ticket-create-container {
      max-width: 900px;
      margin: 0 auto;
      padding: 20px;
    }

    .header-section {
      margin-bottom: 30px;
    }

    .btn-back {
      background: transparent;
      border: none;
      color: #D9744F;
      font-weight: 600;
      cursor: pointer;
      margin-bottom: 20px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: color 0.3s ease;
    }

    .btn-back:hover {
      color: #8B2E2E;
    }

    h2 {
      color: #8B2E2E;
      margin: 0 0 10px 0;
      font-size: 2rem;
    }

    .subtitle {
      color: #666;
      font-size: 1.1rem;
      margin: 0;
    }

    .ticket-form {
      background: white;
      border-radius: 10px;
      padding: 30px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }

    .form-group {
      margin-bottom: 25px;
    }

    .form-group label {
      display: block;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
      font-size: 1rem;
    }

    .form-group label i {
      color: #D9744F;
      margin-right: 8px;
    }

    .form-control {
      width: 100%;
      padding: 12px 15px;
      border: 2px solid #F5E4D7;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: #D9744F;
    }

    .form-control.ng-invalid.ng-touched {
      border-color: #dc3545;
    }

    textarea.form-control {
      resize: vertical;
      min-height: 120px;
    }

    .help-text {
      font-size: 0.85rem;
      color: #666;
      margin-top: 5px;
    }

    .char-count {
      font-size: 0.85rem;
      color: #999;
      text-align: right;
      margin-top: 5px;
    }

    .error-message {
      color: #dc3545;
      font-size: 0.85rem;
      margin-top: 5px;
      font-weight: 500;
    }

    .additional-info {
      background: #FFF9F6;
      padding: 25px;
      border-radius: 10px;
      margin: 30px 0;
    }

    .additional-info h3 {
      color: #8B2E2E;
      font-size: 1.3rem;
      margin: 0 0 20px 0;
    }

    .tags-input {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 10px;
      border: 2px solid #F5E4D7;
      border-radius: 8px;
      background: white;
      min-height: 46px;
    }

    .tag {
      background: #D9744F;
      color: white;
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .tag-remove {
      background: transparent;
      border: none;
      color: white;
      cursor: pointer;
      padding: 0;
      display: flex;
      align-items: center;
    }

    .tag-input {
      flex: 1;
      border: none;
      outline: none;
      min-width: 150px;
      font-size: 1rem;
    }

    .file-upload-area {
      border: 2px dashed #D9744F;
      border-radius: 8px;
      padding: 40px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background: #FFF9F6;
    }

    .file-upload-area:hover {
      background: #F5E4D7;
      border-color: #8B2E2E;
    }

    .upload-placeholder i {
      font-size: 3rem;
      color: #D9744F;
      margin-bottom: 15px;
    }

    .upload-placeholder p {
      color: #333;
      font-weight: 600;
      margin: 0 0 5px 0;
    }

    .upload-placeholder small {
      color: #666;
    }

    .uploaded-files {
      margin-top: 15px;
    }

    .file-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px;
      background: white;
      border: 1px solid #F5E4D7;
      border-radius: 8px;
      margin-bottom: 10px;
    }

    .file-item i {
      color: #D9744F;
      font-size: 1.2rem;
    }

    .file-name {
      flex: 1;
      color: #333;
      font-weight: 500;
    }

    .file-size {
      color: #666;
      font-size: 0.85rem;
    }

    .btn-remove-file {
      background: transparent;
      border: none;
      color: #dc3545;
      cursor: pointer;
      padding: 5px 10px;
      transition: color 0.3s ease;
    }

    .btn-remove-file:hover {
      color: #c82333;
    }

    .alert {
      padding: 15px 20px;
      border-radius: 8px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .alert-danger {
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .alert-success {
      background: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .form-actions {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
      padding-top: 20px;
      border-top: 2px solid #F5E4D7;
    }

    .btn {
      padding: 12px 30px;
      border-radius: 25px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 1rem;
    }

    .btn-primary {
      background: linear-gradient(135deg, #8B2E2E 0%, #D9744F 100%);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(139, 46, 46, 0.3);
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover:not(:disabled) {
      background: #5a6268;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .ticket-create-container {
        padding: 15px;
      }

      .ticket-form {
        padding: 20px;
      }

      .form-actions {
        flex-direction: column;
      }

      .btn {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class TicketCreateComponent implements OnInit {
  ticketForm: FormGroup;
  submitting = false;
  errorMessage = '';
  successMessage = '';
  
  tags: string[] = [];
  newTag = '';
  attachments: File[] = [];

  constructor(
    private fb: FormBuilder,
    private ticketService: TicketService,
    private router: Router
  ) {
    this.ticketForm = this.fb.group({
      category: ['', Validators.required],
      priority: ['medium', Validators.required],
      subject: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(300)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      orderId: [''],
      productId: ['']
    });
  }

  ngOnInit() {}

  addTag() {
    if (this.newTag.trim() && !this.tags.includes(this.newTag.trim())) {
      this.tags.push(this.newTag.trim());
      this.newTag = '';
    }
  }

  removeTag(index: number) {
    this.tags.splice(index, 1);
  }

  onFileSelected(event: any) {
    const files = Array.from(event.target.files) as File[];
    
    for (const file of files) {
      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = `Le fichier "${file.name}" est trop volumineux (max 5MB)`;
        setTimeout(() => this.errorMessage = '', 5000);
        continue;
      }
      
      this.attachments.push(file);
    }
  }

  removeFile(index: number) {
    this.attachments.splice(index, 1);
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  onSubmit() {
    if (this.ticketForm.invalid) {
      Object.keys(this.ticketForm.controls).forEach(key => {
        this.ticketForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formData = {
      ...this.ticketForm.value,
      tags: this.tags,
      attachments: this.attachments
    };

    // Nettoyer les champs optionnels vides
    if (!formData.orderId) delete formData.orderId;
    if (!formData.productId) delete formData.productId;

    this.ticketService.createTicket(formData).subscribe({
      next: (response: any) => {
        this.successMessage = 'Ticket créé avec succès ! Redirection...';
        setTimeout(() => {
          this.router.navigate(['/profile/tickets', response.data.id]);
        }, 1500);
      },
      error: (error) => {
        console.error('Erreur création ticket:', error);
        this.errorMessage = error.error?.message || 'Erreur lors de la création du ticket. Veuillez réessayer.';
        this.submitting = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/profile/tickets']);
  }
}
