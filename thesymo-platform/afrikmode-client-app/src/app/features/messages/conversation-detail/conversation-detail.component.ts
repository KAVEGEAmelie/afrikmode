import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { Subject, takeUntil, interval } from 'rxjs';
import { MessagingService, Conversation, Message } from '../../../core/services/messaging.service';

@Component({
  selector: 'app-conversation-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatMenuModule
  ],
  templateUrl: './conversation-detail.component.html',
  styleUrls: ['./conversation-detail.component.scss']
})
export class ConversationDetailComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  
  conversationId: string = '';
  conversation: Conversation | null = null;
  messages: Message[] = [];
  isLoading = true;
  isSending = false;
  newMessage = '';
  selectedFiles: File[] = [];
  filePreviewUrls: { [key: string]: string } = {};
  
  private destroy$ = new Subject<void>();
  private refreshInterval$ = interval(10000); // Refresh every 10 seconds

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private messagingService: MessagingService
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.conversationId = params['id'];
      this.loadConversation();
      this.loadMessages();
      
      // Auto-refresh messages
      this.refreshInterval$
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => this.loadMessages(false));
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    // Libérer les URLs d'objets
    Object.values(this.filePreviewUrls).forEach(url => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });
  }

  loadConversation(): void {
    this.messagingService
      .getConversations()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.conversation = response.data.find(c => c.id === this.conversationId) || null;
        },
        error: (error) => {
          console.error('Erreur chargement conversation:', error);
        }
      });
  }

  loadMessages(showLoading = true): void {
    if (showLoading) {
      this.isLoading = true;
    }
    
    this.messagingService
      .getConversationMessages(this.conversationId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.messages = response.data;
          this.isLoading = false;
          setTimeout(() => this.scrollToBottom(), 100);
        },
        error: (error) => {
          console.error('Erreur chargement messages:', error);
          this.isLoading = false;
        }
      });
  }

  sendMessage(): void {
    if ((!this.newMessage.trim() && this.selectedFiles.length === 0) || this.isSending) {
      return;
    }

    this.isSending = true;
    const messageContent = this.newMessage.trim();
    this.newMessage = '';

    // Si des fichiers sont sélectionnés, inclure les attachments
    const attachments = this.selectedFiles.length > 0 ? this.selectedFiles : undefined;

    this.messagingService
      .sendMessage(this.conversationId, messageContent, attachments)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.messages.push(response.data);
          this.selectedFiles = [];
          this.filePreviewUrls = {};
          this.isSending = false;
          setTimeout(() => this.scrollToBottom(), 100);
        },
        error: (error) => {
          console.error('Erreur envoi message:', error);
          this.isSending = false;
          this.newMessage = messageContent; // Restore message on error
        }
      });
  }

  scrollToBottom(): void {
    if (this.messagesContainer) {
      const element = this.messagesContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    }
  }

  getMessageTime(dateString: string): string {
    if (!dateString) return '';
    try {
      // Convertir en nombre si c'est un timestamp
      let date: Date;
      if (typeof dateString === 'number' || !isNaN(Number(dateString))) {
        date = new Date(Number(dateString) * 1000); // Multiplier par 1000 si timestamp en secondes
      } else {
        date = new Date(dateString);
      }
      
      if (isNaN(date.getTime()) || date.getFullYear() < 2020) {
        // Si date invalide ou avant 2020, utiliser maintenant
        date = new Date();
      }
      
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }
  }

  getMessageDate(dateString: string): string {
    if (!dateString) return '';
    try {
      // Convertir en nombre si c'est un timestamp
      let date: Date;
      if (typeof dateString === 'number' || !isNaN(Number(dateString))) {
        date = new Date(Number(dateString) * 1000); // Multiplier par 1000 si timestamp en secondes
      } else {
        date = new Date(dateString);
      }
      
      if (isNaN(date.getTime()) || date.getFullYear() < 2020) {
        // Si date invalide ou avant 2020, utiliser aujourd'hui
        return 'Aujourd\'hui';
      }
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      const messageDate = new Date(date);
      messageDate.setHours(0, 0, 0, 0);

      if (messageDate.getTime() === today.getTime()) {
        return 'Aujourd\'hui';
      } else if (messageDate.getTime() === yesterday.getTime()) {
        return 'Hier';
      } else {
        const options: Intl.DateTimeFormatOptions = { 
          day: 'numeric', 
          month: 'long', 
          year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined 
        };
        return date.toLocaleDateString('fr-FR', options);
      }
    } catch {
      return 'Aujourd\'hui';
    }
  }

  shouldShowDateSeparator(index: number): boolean {
    if (index === 0) return true;
    
    if (!this.messages[index]?.createdAt || !this.messages[index - 1]?.createdAt) {
      return false;
    }
    
    try {
      const currentDate = new Date(this.messages[index].createdAt);
      const previousDate = new Date(this.messages[index - 1].createdAt);
      
      if (isNaN(currentDate.getTime()) || isNaN(previousDate.getTime())) {
        return false;
      }
      
      currentDate.setHours(0, 0, 0, 0);
      previousDate.setHours(0, 0, 0, 0);
      
      return currentDate.getTime() !== previousDate.getTime();
    } catch {
      return false;
    }
  }

  isMyMessage(message: Message): boolean {
    return message.sender.type === 'customer';
  }

  getInitials(user: any): string {
    if (!user) return '';
    const first = user.firstName?.charAt(0) || '';
    const last = user.lastName?.charAt(0) || '';
    return (first + last).toUpperCase();
  }

  onFileSelected(event: any): void {
    const files = Array.from(event.target.files || []) as File[];
    this.selectedFiles.push(...files);
    
    // Générer les previews pour les images
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.filePreviewUrls[file.name] = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  removeFile(index: number): void {
    const file = this.selectedFiles[index];
    delete this.filePreviewUrls[file.name];
    this.selectedFiles.splice(index, 1);
  }

  getFilePreview(file: File): string {
    return this.filePreviewUrls[file.name] || '';
  }

  isImage(type: string): boolean {
    return type.startsWith('image/');
  }

  openImage(url: string): void {
    window.open(url, '_blank');
  }

  adjustTextareaHeight(event: any): void {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  }

  closeConversation(): void {
    if (confirm('Voulez-vous fermer cette conversation ?')) {
      this.messagingService.closeConversation(this.conversationId).subscribe({
        next: () => {
          this.router.navigate(['/messages']);
        },
        error: (error) => {
          console.error('Erreur fermeture conversation:', error);
          alert('Erreur lors de la fermeture de la conversation');
        }
      });
    }
  }

  archiveConversation(): void {
    if (confirm('Voulez-vous archiver cette conversation ?')) {
      this.messagingService.archiveConversation(this.conversationId).subscribe({
        next: () => {
          this.router.navigate(['/messages']);
        },
        error: (error) => {
          console.error('Erreur archivage conversation:', error);
          alert('Erreur lors de l\'archivage de la conversation');
        }
      });
    }
  }

  deleteConversation(): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer définitivement cette conversation ? Cette action est irréversible.')) {
      this.messagingService.deleteConversation(this.conversationId).subscribe({
        next: () => {
          this.router.navigate(['/messages']);
        },
        error: (error) => {
          console.error('Erreur suppression conversation:', error);
          alert('Erreur lors de la suppression de la conversation');
        }
      });
    }
  }
}
