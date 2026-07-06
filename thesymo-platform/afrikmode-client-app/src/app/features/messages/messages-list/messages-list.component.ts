import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { Subject, takeUntil } from 'rxjs';
import { MessagingService, Conversation } from '../../../core/services/messaging.service';

@Component({
  selector: 'app-messages-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatTabsModule,
    MatBadgeModule,
    MatChipsModule
  ],
  templateUrl: './messages-list.component.html',
  styleUrls: ['./messages-list.component.scss']
})
export class MessagesListComponent implements OnInit, OnDestroy {
  conversations: Conversation[] = [];
  isLoading = true;
  selectedTab = 'active';
  private destroy$ = new Subject<void>();

  constructor(private messagingService: MessagingService) {}

  ngOnInit(): void {
    this.loadConversations();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadConversations(status?: string): void {
    this.isLoading = true;
    this.messagingService
      .getConversations(status || this.selectedTab)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.conversations = response.data;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Erreur chargement conversations:', error);
          this.isLoading = false;
        }
      });
  }

  onTabChange(index: number): void {
    const tabs = ['active', 'closed', 'archived'];
    this.selectedTab = tabs[index];
    this.loadConversations(this.selectedTab);
  }

  getVendorFullName(conversation: Conversation): string {
    return `${conversation.vendor.firstName} ${conversation.vendor.lastName}`;
  }

  getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'À l\'instant';
    if (seconds < 3600) return `Il y a ${Math.floor(seconds / 60)} min`;
    if (seconds < 86400) return `Il y a ${Math.floor(seconds / 3600)}h`;
    if (seconds < 604800) return `Il y a ${Math.floor(seconds / 86400)}j`;
    
    return date.toLocaleDateString('fr-FR');
  }

  get totalUnreadCount(): number {
    return this.conversations.reduce((sum, conversation) => sum + (conversation.unreadCount || 0), 0);
  }

  get statusCounter(): { active: number; closed: number; archived: number } {
    return this.conversations.reduce(
      (acc, conversation) => {
        if (conversation.status === 'active') {
          acc.active += 1;
        } else if (conversation.status === 'closed') {
          acc.closed += 1;
        } else if (conversation.status === 'archived') {
          acc.archived += 1;
        }
        return acc;
      },
      { active: 0, closed: 0, archived: 0 }
    );
  }

  getStatusLabel(status: Conversation['status']): string {
    if (status === 'active') {
      return 'Active';
    }

    if (status === 'closed') {
      return 'Fermee';
    }

    return 'Archivee';
  }

  archiveConversation(event: Event, conversationId: string): void {
    event.stopPropagation();
    if (confirm('Voulez-vous vraiment archiver cette conversation ?')) {
      this.messagingService.archiveConversation(conversationId).subscribe({
        next: () => {
          this.loadConversations();
        },
        error: (error) => {
          console.error('Erreur archivage:', error);
        }
      });
    }
  }
}
