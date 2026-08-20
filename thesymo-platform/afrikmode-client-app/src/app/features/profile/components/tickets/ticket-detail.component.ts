import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../../../core/services/ticket.service';
import { Ticket, TicketMessage } from '../../../../core/models/ticket.model';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="ticket-detail-container">
      <!-- Chargement -->
      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Chargement du ticket...</p>
      </div>

      <!-- Contenu du ticket -->
      <div *ngIf="!loading && ticket" class="ticket-content">
        
        <!-- En-tête -->
        <div class="ticket-header">
          <button class="btn-back" (click)="goBack()">
            <i class="fas fa-arrow-left"></i> Retour à mes tickets
          </button>
          
          <div class="ticket-title-section">
            <div class="ticket-number-badge">
              <i class="fas fa-ticket-alt"></i>
              Ticket #{{ ticket.ticket_number }}
            </div>
            <h1>{{ ticket.subject }}</h1>
            <div class="ticket-meta-badges">
              <span class="badge badge-status" [class]="'status-' + ticket.status">
                {{ getStatusLabel(ticket.status) }}
              </span>
              <span class="badge badge-priority" [class]="'priority-' + ticket.priority">
                {{ getPriorityLabel(ticket.priority) }}
              </span>
              <span class="badge badge-category">
                <i class="fas fa-tag"></i>
                {{ getCategoryLabel(ticket.category) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Informations du ticket -->
        <div class="ticket-info-card">
          <div class="info-grid">
            <div class="info-item">
              <i class="far fa-clock"></i>
              <div>
                <span class="info-label">Créé le</span>
                <span class="info-value">{{ formatDate(ticket.created_at) }}</span>
              </div>
            </div>
            <div class="info-item" *ngIf="ticket.assigned_agent">
              <i class="fas fa-user-tie"></i>
              <div>
                <span class="info-label">Agent assigné</span>
                <span class="info-value">{{ ticket.assigned_agent.first_name }} {{ ticket.assigned_agent.last_name }}</span>
              </div>
            </div>
            <div class="info-item" *ngIf="ticket.resolved_at">
              <i class="fas fa-check-circle"></i>
              <div>
                <span class="info-label">Résolu le</span>
                <span class="info-value">{{ formatDate(ticket.resolved_at) }}</span>
              </div>
            </div>
          </div>

          <div class="description-section">
            <h3>Description initiale</h3>
            <p>{{ ticket.description }}</p>
          </div>
        </div>

        <!-- Messages/Conversation -->
        <div class="messages-section">
          <h2>
            <i class="fas fa-comments"></i>
            Conversation
            <span class="message-count">({{ messages.length }} messages)</span>
          </h2>

          <div class="messages-list" #messagesList>
            <!-- Message initial du client -->
            <div class="message message-customer initial-message">
              <div class="message-avatar">
                <i class="fas fa-user-circle"></i>
              </div>
              <div class="message-content">
                <div class="message-header">
                  <span class="message-author">Vous</span>
                  <span class="message-date">{{ formatDate(ticket.created_at) }}</span>
                </div>
                <div class="message-body">
                  <p>{{ ticket.description }}</p>
                </div>
              </div>
            </div>

            <!-- Messages de la conversation -->
            <div *ngFor="let message of messages" 
                 class="message"
                 [class.message-customer]="message.user_id === ticket.user_id"
                 [class.message-agent]="message.user_id !== ticket.user_id">
              <div class="message-avatar">
                <i class="fas" [class.fa-user-circle]="message.user_id === ticket.user_id" 
                   [class.fa-user-tie]="message.user_id !== ticket.user_id"></i>
              </div>
              <div class="message-content">
                <div class="message-header">
                  <span class="message-author">
                    {{ message.user_id === ticket.user_id ? 'Vous' : (message.user?.first_name || 'Agent') }}
                  </span>
                  <span class="message-date">{{ formatDate(message.created_at) }}</span>
                </div>
                <div class="message-body">
                  <p>{{ message.message }}</p>
                  <div *ngIf="message.attachments && message.attachments.length > 0" class="message-attachments">
                    <div class="attachment" *ngFor="let attachment of message.attachments">
                      <i class="fas fa-paperclip"></i>
                      <a [href]="attachment.url" target="_blank">{{ attachment.filename }}</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Formulaire de réponse (si ticket ouvert) -->
          <div *ngIf="canReply()" class="reply-section">
            <h3>Ajouter une réponse</h3>
            <form (ngSubmit)="sendMessage()" class="reply-form">
              <textarea 
                [(ngModel)]="newMessage"
                name="message"
                class="message-input"
                placeholder="Écrivez votre message..."
                rows="4"
                [disabled]="sendingMessage"
              ></textarea>

              <!-- Upload fichiers -->
              <div class="file-upload">
                <input 
                  type="file" 
                  #fileInput
                  (change)="onFileSelected($event)"
                  multiple
                  accept="image/*,.pdf,.doc,.docx"
                  style="display: none"
                >
                <button type="button" class="btn-upload" (click)="fileInput.click()" [disabled]="sendingMessage">
                  <i class="fas fa-paperclip"></i> Joindre des fichiers
                </button>

                <div class="uploaded-files" *ngIf="messageAttachments.length > 0">
                  <div class="file-item" *ngFor="let file of messageAttachments; let i = index">
                    <i class="fas fa-file"></i>
                    <span>{{ file.name }}</span>
                    <button type="button" (click)="removeAttachment(i)" [disabled]="sendingMessage">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>

              <div class="reply-actions">
                <button type="submit" class="btn btn-primary" [disabled]="!newMessage.trim() || sendingMessage">
                  <span *ngIf="!sendingMessage">
                    <i class="fas fa-paper-plane"></i> Envoyer
                  </span>
                  <span *ngIf="sendingMessage">
                    <i class="fas fa-spinner fa-spin"></i> Envoi...
                  </span>
                </button>
              </div>
            </form>
          </div>

          <!-- Message si ticket fermé -->
          <div *ngIf="ticket.status === 'closed'" class="closed-notice">
            <i class="fas fa-lock"></i>
            Ce ticket est fermé. Vous ne pouvez plus ajouter de messages.
          </div>
        </div>

        <!-- Actions du ticket -->
        <div class="ticket-actions">
          <h3>Actions</h3>
          <div class="actions-grid">
            
            <!-- Fermer le ticket -->
            <button 
              *ngIf="ticket.status !== 'closed' && ticket.status !== 'resolved'"
              class="action-btn btn-close"
              (click)="closeTicket()"
              [disabled]="actionInProgress">
              <i class="fas fa-times-circle"></i>
              <span>Fermer le ticket</span>
              <small>Si votre problème est résolu</small>
            </button>

            <!-- Évaluer la satisfaction -->
            <div 
              *ngIf="(ticket.status === 'resolved' || ticket.status === 'closed') && !ticket.satisfaction_rating"
              class="action-btn btn-rate"
              (click)="showRatingModal = true">
              <i class="fas fa-star"></i>
              <span>Évaluer le support</span>
              <small>Donnez votre avis sur notre service</small>
            </div>

            <!-- Satisfaction déjà donnée -->
            <div *ngIf="ticket.satisfaction_rating" class="satisfaction-display">
              <i class="fas fa-star"></i>
              <span>Évaluation donnée</span>
              <div class="rating-stars">
                <i *ngFor="let star of [1,2,3,4,5]" 
                   class="fas fa-star"
                   [class.star-filled]="star <= ticket.satisfaction_rating"></i>
              </div>
            </div>

            <!-- Rouvrir le ticket -->
            <button 
              *ngIf="ticket.status === 'closed'"
              class="action-btn btn-reopen"
              (click)="reopenTicket()"
              [disabled]="actionInProgress">
              <i class="fas fa-redo"></i>
              <span>Rouvrir le ticket</span>
              <small>Si le problème persiste</small>
            </button>
          </div>
        </div>
      </div>

      <!-- Modal d'évaluation -->
      <div *ngIf="showRatingModal" class="modal-overlay" (click)="showRatingModal = false">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <h3>Évaluer le support reçu</h3>
          <p>Comment évaluez-vous la qualité du support ?</p>
          
          <div class="rating-selector">
            <button 
              *ngFor="let star of [1,2,3,4,5]"
              class="star-btn"
              [class.selected]="selectedRating >= star"
              (click)="selectedRating = star">
              <i class="fas fa-star"></i>
            </button>
          </div>

          <textarea 
            [(ngModel)]="ratingComment"
            placeholder="Commentaire (optionnel)"
            class="rating-comment"
            rows="3"
          ></textarea>

          <div class="modal-actions">
            <button class="btn btn-secondary" (click)="showRatingModal = false">Annuler</button>
            <button class="btn btn-primary" (click)="submitRating()" [disabled]="!selectedRating">
              Envoyer l'évaluation
            </button>
          </div>
        </div>
      </div>

      <!-- Messages d'erreur/succès -->
      <div class="toast toast-error" *ngIf="errorMessage" [@fadeInOut]>
        <i class="fas fa-exclamation-circle"></i>
        {{ errorMessage }}
      </div>
      <div class="toast toast-success" *ngIf="successMessage" [@fadeInOut]>
        <i class="fas fa-check-circle"></i>
        {{ successMessage }}
      </div>
    </div>
  `,
  styles: [`
    .ticket-detail-container {
      max-width: 1000px;
      margin: 0 auto;
      padding: 20px;
    }

    .loading-state {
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
    }

    .ticket-header {
      margin-bottom: 30px;
    }

    .ticket-title-section {
      background: linear-gradient(135deg, #8B2E2E 0%, #D9744F 100%);
      color: white;
      padding: 30px;
      border-radius: 10px;
    }

    .ticket-number-badge {
      font-size: 0.9rem;
      margin-bottom: 10px;
      opacity: 0.9;
    }

    .ticket-title-section h1 {
      margin: 0 0 15px 0;
      font-size: 2rem;
    }

    .ticket-meta-badges {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .badge {
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
      background: rgba(255,255,255,0.2);
      backdrop-filter: blur(10px);
    }

    .ticket-info-card {
      background: white;
      border-radius: 10px;
      padding: 25px;
      margin-bottom: 30px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 25px;
    }

    .info-item {
      display: flex;
      gap: 15px;
      align-items: flex-start;
    }

    .info-item i {
      font-size: 1.5rem;
      color: #D9744F;
      margin-top: 3px;
    }

    .info-label {
      display: block;
      font-size: 0.85rem;
      color: #666;
      margin-bottom: 3px;
    }

    .info-value {
      display: block;
      font-weight: 600;
      color: #333;
    }

    .description-section {
      padding-top: 20px;
      border-top: 2px solid #F5E4D7;
    }

    .description-section h3 {
      color: #8B2E2E;
      margin: 0 0 15px 0;
    }

    .messages-section {
      background: white;
      border-radius: 10px;
      padding: 25px;
      margin-bottom: 30px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }

    .messages-section h2 {
      color: #8B2E2E;
      margin: 0 0 25px 0;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .message-count {
      font-size: 0.9rem;
      color: #666;
      font-weight: normal;
    }

    .messages-list {
      max-height: 600px;
      overflow-y: auto;
      margin-bottom: 25px;
      padding-right: 10px;
    }

    .message {
      display: flex;
      gap: 15px;
      margin-bottom: 25px;
    }

    .message-avatar {
      flex-shrink: 0;
    }

    .message-avatar i {
      font-size: 2.5rem;
    }

    .message-customer .message-avatar i {
      color: #D9744F;
    }

    .message-agent .message-avatar i {
      color: #8B2E2E;
    }

    .message-content {
      flex: 1;
    }

    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .message-author {
      font-weight: 600;
      color: #333;
    }

    .message-date {
      font-size: 0.85rem;
      color: #999;
    }

    .message-body {
      background: #F5E4D7;
      padding: 15px;
      border-radius: 10px;
    }

    .message-agent .message-body {
      background: #E8F4F8;
    }

    .message-body p {
      margin: 0;
      line-height: 1.6;
      color: #333;
    }

    .message-attachments {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid rgba(0,0,0,0.1);
    }

    .attachment {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 5px;
    }

    .attachment i {
      color: #D9744F;
    }

    .attachment a {
      color: #8B2E2E;
      text-decoration: none;
      font-weight: 500;
    }

    .reply-section {
      padding: 25px;
      background: #FFF9F6;
      border-radius: 10px;
    }

    .reply-section h3 {
      color: #8B2E2E;
      margin: 0 0 15px 0;
    }

    .message-input {
      width: 100%;
      padding: 15px;
      border: 2px solid #F5E4D7;
      border-radius: 8px;
      font-family: inherit;
      font-size: 1rem;
      resize: vertical;
      margin-bottom: 15px;
    }

    .message-input:focus {
      outline: none;
      border-color: #D9744F;
    }

    .file-upload {
      margin-bottom: 15px;
    }

    .btn-upload {
      background: white;
      border: 2px solid #D9744F;
      color: #D9744F;
      padding: 10px 20px;
      border-radius: 25px;
      cursor: pointer;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .uploaded-files {
      margin-top: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .file-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      background: white;
      border-radius: 5px;
    }

    .file-item button {
      background: transparent;
      border: none;
      color: #dc3545;
      cursor: pointer;
      margin-left: auto;
    }

    .reply-actions {
      display: flex;
      justify-content: flex-end;
    }

    .closed-notice {
      text-align: center;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
      color: #666;
    }

    .ticket-actions {
      background: white;
      border-radius: 10px;
      padding: 25px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }

    .ticket-actions h3 {
      color: #8B2E2E;
      margin: 0 0 20px 0;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 15px;
    }

    .action-btn {
      padding: 20px;
      border: 2px solid #F5E4D7;
      border-radius: 10px;
      background: white;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
    }

    .action-btn:hover:not(:disabled) {
      border-color: #D9744F;
      transform: translateY(-2px);
    }

    .action-btn i {
      font-size: 1.5rem;
      color: #D9744F;
    }

    .action-btn span {
      font-weight: 600;
      color: #333;
    }

    .action-btn small {
      color: #666;
      font-size: 0.85rem;
    }

    .satisfaction-display {
      padding: 20px;
      background: #d4edda;
      border-radius: 10px;
    }

    .rating-stars {
      display: flex;
      gap: 5px;
      margin-top: 10px;
    }

    .rating-stars i {
      font-size: 1.2rem;
      color: #ddd;
    }

    .rating-stars i.star-filled {
      color: #ffc107;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      padding: 30px;
      border-radius: 15px;
      max-width: 500px;
      width: 90%;
    }

    .modal-content h3 {
      color: #8B2E2E;
      margin: 0 0 10px 0;
    }

    .rating-selector {
      display: flex;
      gap: 10px;
      justify-content: center;
      margin: 25px 0;
    }

    .star-btn {
      background: transparent;
      border: none;
      font-size: 2.5rem;
      color: #ddd;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .star-btn.selected,
    .star-btn:hover {
      color: #ffc107;
      transform: scale(1.1);
    }

    .rating-comment {
      width: 100%;
      padding: 12px;
      border: 2px solid #F5E4D7;
      border-radius: 8px;
      font-family: inherit;
      margin-bottom: 20px;
    }

    .modal-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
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

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 15px 20px;
      border-radius: 8px;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
      display: flex;
      align-items: center;
      gap: 10px;
      z-index: 1001;
    }

    .toast-error {
      background: #dc3545;
      color: white;
    }

    .toast-success {
      background: #28a745;
      color: white;
    }

    @media (max-width: 768px) {
      .ticket-title-section h1 {
        font-size: 1.5rem;
      }

      .actions-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class TicketDetailComponent implements OnInit {
  ticketId: string = '';
  ticket: any = null;
  messages: TicketMessage[] = [];
  loading = true;
  
  newMessage = '';
  messageAttachments: File[] = [];
  sendingMessage = false;
  
  showRatingModal = false;
  selectedRating = 0;
  ratingComment = '';
  
  actionInProgress = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private ticketService: TicketService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.ticketId = this.route.snapshot.params['id'];
    this.loadTicket();
  }

  loadTicket() {
    this.loading = true;
    this.ticketService.getTicket(this.ticketId).subscribe({
      next: (response: any) => {
        const data = response.data || response;
        // L'API renvoie du camelCase (ticketNumber, createdAt, author) : normaliser
        this.ticket = {
          ...data,
          ticket_number: data.ticket_number || data.ticketNumber,
          created_at: data.created_at || data.createdAt,
          user_id: data.user_id || data.customer?.id
        };
        this.messages = (data.messages || []).map((m: any) => ({
          ...m,
          created_at: m.created_at || m.createdAt,
          user_id: m.user_id || m.author?.id,
          user: m.user || { first_name: (m.author?.name || 'Agent').split(' ')[0] }
        }));
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement ticket:', error);
        this.showError('Impossible de charger le ticket');
        this.loading = false;
      }
    });
  }

  canReply(): boolean {
    return this.ticket && 
           this.ticket.status !== 'closed' && 
           this.ticket.status !== 'resolved';
  }

  sendMessage() {
    if (!this.newMessage.trim()) return;

    this.sendingMessage = true;
    const data: any = {
      message: this.newMessage
    };

    if (this.messageAttachments.length > 0) {
      data.attachments = this.messageAttachments;
    }

    this.ticketService.addMessage(this.ticketId, data).subscribe({
      next: (response: any) => {
        const m = response.data || {};
        this.messages.push({
          ...m,
          created_at: m.created_at || m.createdAt || new Date().toISOString(),
          user_id: m.user_id || m.author?.id || this.ticket?.user_id
        });
        this.newMessage = '';
        this.messageAttachments = [];
        this.sendingMessage = false;
        this.showSuccess('Message envoyé');
      },
      error: (error) => {
        console.error('Erreur envoi message:', error);
        this.showError('Erreur lors de l\'envoi du message');
        this.sendingMessage = false;
      }
    });
  }

  onFileSelected(event: any) {
    const files = Array.from(event.target.files) as File[];
    this.messageAttachments.push(...files);
  }

  removeAttachment(index: number) {
    this.messageAttachments.splice(index, 1);
  }

  closeTicket() {
    if (!confirm('Êtes-vous sûr de vouloir fermer ce ticket ?')) return;

    this.actionInProgress = true;
    this.ticketService.closeTicket(this.ticketId).subscribe({
      next: () => {
        this.showSuccess('Ticket fermé avec succès');
        this.loadTicket();
        this.actionInProgress = false;
      },
      error: (error) => {
        console.error('Erreur fermeture ticket:', error);
        this.showError('Erreur lors de la fermeture du ticket');
        this.actionInProgress = false;
      }
    });
  }

  reopenTicket() {
    this.actionInProgress = true;
    this.ticketService.reopenTicket(this.ticketId).subscribe({
      next: () => {
        this.showSuccess('Ticket réouvert');
        this.loadTicket();
        this.actionInProgress = false;
      },
      error: (error) => {
        console.error('Erreur réouverture ticket:', error);
        this.showError('Erreur lors de la réouverture');
        this.actionInProgress = false;
      }
    });
  }

  submitRating() {
    if (!this.selectedRating) return;

    this.ticketService.rateTicket(this.ticketId, this.selectedRating, this.ratingComment).subscribe({
      next: () => {
        this.showSuccess('Merci pour votre évaluation !');
        this.showRatingModal = false;
        this.loadTicket();
      },
      error: (error) => {
        console.error('Erreur évaluation:', error);
        this.showError('Erreur lors de l\'évaluation');
      }
    });
  }

  goBack() {
    this.router.navigate(['/profile/tickets']);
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

  showError(message: string) {
    this.errorMessage = message;
    setTimeout(() => this.errorMessage = '', 5000);
  }

  showSuccess(message: string) {
    this.successMessage = message;
    setTimeout(() => this.successMessage = '', 3000);
  }
}
