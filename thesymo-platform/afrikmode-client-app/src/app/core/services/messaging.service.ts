import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, interval } from 'rxjs';
import { tap, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Conversation {
  id: string;
  status: 'active' | 'closed' | 'archived';
  priority: 'normal' | 'high' | 'urgent';
  tags: string[];
  unreadCount: number;
  lastMessageAt: string;
  lastMessagePreview: string;
  vendor: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
    email: string;
  };
  product?: {
    id: string;
    name: string;
    image: string;
    slug: string;
  };
  createdAt: string;
}

export interface Message {
  id: string;
  content: string;
  messageType: 'text' | 'image' | 'file';
  attachments?: Array<{ url: string; name: string; type: string }>;
  sender: {
    id: string;
    type: 'customer' | 'vendor';
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  is_read: boolean;
  readAt?: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class MessagingService {
  private apiUrl = `${environment.apiUrl}/messages`;
  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private http: HttpClient) {
    if (this.isAuthenticated()) {
      // Poll unread count every 30 seconds
      interval(30000).pipe(
        switchMap(() => this.getUnreadCount())
      ).subscribe();
    }
  }

  private isAuthenticated(): boolean {
    return !!(localStorage.getItem('auth_token') || localStorage.getItem('admin_token'));
  }

  /**
   * Démarrer une nouvelle conversation avec un vendeur
   */
  startConversation(vendorId: string, message: string, productId?: string): Observable<{ data: Conversation }> {
    return this.http.post<{ data: Conversation }>(`${this.apiUrl}/conversations`, {
      vendorId,
      message,
      productId
    });
  }

  /**
   * Récupérer toutes les conversations
   */
  getConversations(status?: string, page = 1, limit = 20): Observable<{
    data: Conversation[];
    pagination: any;
  }> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());
    
    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<{ data: Conversation[]; pagination: any }>(
      `${this.apiUrl}/conversations`,
      { params }
    );
  }

  /**
   * Récupérer les messages d'une conversation
   */
  getConversationMessages(conversationId: string, page = 1, limit = 50): Observable<{
    data: Message[];
    pagination: any;
  }> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<{ data: Message[]; pagination: any }>(
      `${this.apiUrl}/conversations/${conversationId}`,
      { params }
    );
  }

  /**
   * Envoyer un message dans une conversation
   */
  sendMessage(conversationId: string, content: string, attachments?: File[]): Observable<{ data: Message }> {
    const formData = new FormData();
    formData.append('content', content);
    
    if (attachments && attachments.length > 0) {
      attachments.forEach((file, index) => {
        formData.append('attachments', file, file.name);
      });
    }

    return this.http.post<{ data: Message }>(
      `${this.apiUrl}/conversations/${conversationId}/send`,
      formData
    ).pipe(
      tap(() => this.loadUnreadCount())
    );
  }

  /**
   * Fermer une conversation
   */
  closeConversation(conversationId: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/conversations/${conversationId}/close`, {});
  }

  /**
   * Archiver une conversation
   */
  archiveConversation(conversationId: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/conversations/${conversationId}/archive`, {});
  }

  /**
   * Supprimer une conversation
   */
  deleteConversation(conversationId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/conversations/${conversationId}`);
  }

  /**
   * Récupérer le nombre de messages non lus
   */
  getUnreadCount(): Observable<{ data: { unreadCount: number } }> {
    return this.http.get<{ data: { unreadCount: number } }>(
      `${this.apiUrl}/unread-count`
    ).pipe(
      tap(response => this.unreadCountSubject.next(response.data.unreadCount))
    );
  }

  /**
   * Charger le nombre de messages non lus
   */
  loadUnreadCount(): void {
    if (!this.isAuthenticated()) {
      this.unreadCountSubject.next(0);
      return;
    }
    this.getUnreadCount().subscribe();
  }

  /**
   * Réinitialiser le compteur
   */
  resetUnreadCount(): void {
    this.unreadCountSubject.next(0);
  }
}
