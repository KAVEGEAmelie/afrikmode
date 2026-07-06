import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminTicket {
  id: string;
  ticket_number: string;
  user_id: string;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  assigned_to?: string;
  customerName?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  message_count?: number;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  satisfaction_rating?: number;
}

export interface AdminTicketDetail {
  ticket: AdminTicket;
  messages: AdminTicketMessage[];
}

export interface AdminTicketMessage {
  id: string;
  ticket_id: string;
  sender_id: string;
  message: string;
  attachments?: any[];
  is_internal: boolean;
  created_at: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  senderName?: string;
}

export interface AdminTicketStats {
  overview: {
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    avgResponseTimeHours: number;
  };
  byCategory: Array<{
    category: string;
    count: number;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class AdminTicketService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders() {
    const token = localStorage.getItem('auth_token');
    const headers: any = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private buildParams(params?: any): HttpParams {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key];
        if (value !== null && value !== undefined && value !== '') {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return httpParams;
  }

  /**
   * Obtenir tous les tickets (admin)
   */
  getTickets(params?: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    category?: string;
  }): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/admin/tickets`, {
      headers: this.getHeaders(),
      params: params ? this.buildParams(params) : undefined
    });
  }

  /**
   * Obtenir détail d'un ticket
   */
  getTicketDetail(id: string): Observable<{ success: boolean; data: AdminTicketDetail }> {
    return this.http.get<{ success: boolean; data: AdminTicketDetail }>(
      `${this.baseUrl}/admin/tickets/${id}`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Obtenir statistiques tickets
   */
  getTicketStats(): Observable<{ success: boolean; data: AdminTicketStats }> {
    return this.http.get<{ success: boolean; data: AdminTicketStats }>(
      `${this.baseUrl}/admin/tickets/stats`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Changer le statut d'un ticket
   */
  updateTicketStatus(id: string, status: string): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/admin/tickets/${id}/status`,
      { status },
      { headers: this.getHeaders() }
    );
  }

  /**
   * Assigner un ticket à un agent
   */
  assignTicket(id: string, adminId: string): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/admin/tickets/${id}/assign`,
      { admin_id: adminId },
      { headers: this.getHeaders() }
    );
  }

  /**
   * Répondre à un ticket
   */
  replyToTicket(id: string, message: string, attachments?: any[]): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/admin/tickets/${id}/reply`,
      { message, attachments },
      { headers: this.getHeaders() }
    );
  }

  /**
   * Obtenir liste des agents disponibles
   */
  getAvailableAgents(): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/admin/users?role=admin`,
      { headers: this.getHeaders() }
    );
  }
}
