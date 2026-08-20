import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subscription } from 'rxjs';
import { AdminTicketService, AdminTicket, AdminTicketMessage } from '../../../../core/services/admin-ticket.service';
import { WebsocketService } from '../../../../core/services/websocket.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-admin-live-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatTooltipModule],
  template: `
    <div class="live-chat-page">
      <div class="chat-header-bar">
        <div>
          <h1><mat-icon>forum</mat-icon> Chat en Direct</h1>
          <p>Répondez aux clients en temps réel sur leurs tickets</p>
        </div>
        <div class="connection-badge" [class.online]="isConnected">
          <span class="dot"></span>
          {{ isConnected ? 'Connecté' : 'Hors ligne' }}
        </div>
      </div>

      <div class="chat-layout">
        <!-- Liste des conversations -->
        <aside class="conversations-panel">
          <div class="panel-header">
            <span>Conversations ({{ tickets.length }})</span>
            <button mat-icon-button (click)="loadTickets()" matTooltip="Actualiser">
              <mat-icon>refresh</mat-icon>
            </button>
          </div>
          @if (isLoadingTickets) {
            <div class="panel-empty">Chargement…</div>
          } @else if (tickets.length === 0) {
            <div class="panel-empty">
              <mat-icon>inbox</mat-icon>
              Aucun ticket ouvert
            </div>
          } @else {
            <div class="conversation-list">
              @for (t of tickets; track t.id) {
                <div class="conversation-item"
                     [class.active]="selectedTicket?.id === t.id"
                     (click)="selectTicket(t)">
                  <div class="conv-avatar">{{ initials(t) }}</div>
                  <div class="conv-info">
                    <div class="conv-top">
                      <span class="conv-name">{{ customerName(t) }}</span>
                      <span class="conv-date">{{ t.updated_at | date:'HH:mm' }}</span>
                    </div>
                    <div class="conv-subject">{{ t.subject }}</div>
                    <div class="conv-badges">
                      <span class="badge status" [attr.data-status]="t.status">{{ statusLabel(t.status) }}</span>
                      <span class="badge priority" [attr.data-priority]="t.priority">{{ t.priority }}</span>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </aside>

        <!-- Zone de chat -->
        <section class="chat-panel">
          @if (!selectedTicket) {
            <div class="chat-empty">
              <mat-icon>chat_bubble_outline</mat-icon>
              <h3>Sélectionnez une conversation</h3>
              <p>Choisissez un ticket à gauche pour discuter avec le client en temps réel.</p>
            </div>
          } @else {
            <div class="chat-top">
              <div>
                <h3>{{ selectedTicket.subject }}</h3>
                <span class="chat-meta">{{ selectedTicket.ticket_number }} — {{ customerName(selectedTicket) }}</span>
              </div>
              <span class="badge status" [attr.data-status]="selectedTicket.status">{{ statusLabel(selectedTicket.status) }}</span>
            </div>

            <div class="messages-area" #messagesArea>
              @if (isLoadingMessages) {
                <div class="panel-empty">Chargement des messages…</div>
              }
              @for (m of messages; track m.id) {
                <div class="message-row" [class.own]="isAgentMessage(m)">
                  <div class="bubble" [class.internal]="m.is_internal">
                    <div class="bubble-sender">{{ senderLabel(m) }}</div>
                    <div class="bubble-text">{{ m.message }}</div>
                    <div class="bubble-time">{{ m.created_at | date:'dd/MM HH:mm' }}</div>
                  </div>
                </div>
              }
              @if (typingUser) {
                <div class="typing-indicator">{{ typingUser }} est en train d'écrire…</div>
              }
            </div>

            <div class="composer">
              <textarea [(ngModel)]="draft"
                        (keydown.enter)="onEnter($any($event))"
                        (input)="onTyping()"
                        placeholder="Écrivez votre réponse… (Entrée pour envoyer)"
                        rows="2"></textarea>
              <button mat-fab color="primary" (click)="sendMessage()" [disabled]="!draft.trim()" matTooltip="Envoyer">
                <mat-icon>send</mat-icon>
              </button>
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .live-chat-page { padding: 1.5rem 2rem; height: calc(100vh - 120px); display: flex; flex-direction: column; }

    .chat-header-bar {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;
      h1 { display: flex; align-items: center; gap: 10px; font-size: 1.4rem; margin: 0; color: #1f2937; }
      p { margin: 2px 0 0; color: #6b7280; font-size: 0.9rem; }
    }

    .connection-badge {
      display: flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px;
      background: #fee2e2; color: #b91c1c; font-size: 0.85rem; font-weight: 600;
      .dot { width: 9px; height: 9px; border-radius: 50%; background: #b91c1c; }
      &.online { background: #d1fae5; color: #047857; .dot { background: #059669; } }
    }

    .chat-layout {
      flex: 1; display: grid; grid-template-columns: 340px 1fr; gap: 1rem; min-height: 0;
    }

    .conversations-panel {
      background: #fff; border-radius: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      display: flex; flex-direction: column; overflow: hidden;
    }
    .panel-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-weight: 600; color: #374151;
    }
    .panel-empty {
      flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
      color: #9ca3af; gap: 8px; padding: 2rem; text-align: center;
      mat-icon { font-size: 2.5rem; width: 2.5rem; height: 2.5rem; opacity: 0.5; }
    }
    .conversation-list { overflow-y: auto; flex: 1; }
    .conversation-item {
      display: flex; gap: 12px; padding: 12px 16px; cursor: pointer; border-bottom: 1px solid #f3f4f6;
      transition: background 0.15s;
      &:hover { background: #f9fafb; }
      &.active { background: #fdf2f2; border-left: 3px solid #8b2e2e; }
    }
    .conv-avatar {
      width: 42px; height: 42px; border-radius: 50%; background: linear-gradient(135deg, #8b2e2e, #6b1f1f);
      color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0;
    }
    .conv-info { flex: 1; min-width: 0; }
    .conv-top { display: flex; justify-content: space-between; }
    .conv-name { font-weight: 600; color: #1f2937; font-size: 0.9rem; }
    .conv-date { color: #9ca3af; font-size: 0.75rem; }
    .conv-subject { color: #6b7280; font-size: 0.82rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 2px 0 4px; }
    .conv-badges { display: flex; gap: 6px; }

    .badge {
      font-size: 0.68rem; padding: 2px 8px; border-radius: 999px; font-weight: 600; text-transform: capitalize;
      &.status[data-status="open"] { background: #dbeafe; color: #1d4ed8; }
      &.status[data-status="in_progress"] { background: #fef3c7; color: #b45309; }
      &.status[data-status="pending"] { background: #ede9fe; color: #6d28d9; }
      &.status[data-status="resolved"], &.status[data-status="closed"] { background: #d1fae5; color: #047857; }
      &.priority[data-priority="urgent"] { background: #fee2e2; color: #b91c1c; }
      &.priority[data-priority="high"] { background: #ffedd5; color: #c2410c; }
      &.priority[data-priority="medium"] { background: #e0f2fe; color: #0369a1; }
      &.priority[data-priority="low"] { background: #f3f4f6; color: #6b7280; }
    }

    .chat-panel {
      background: #fff; border-radius: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      display: flex; flex-direction: column; overflow: hidden;
    }
    .chat-empty {
      flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
      color: #9ca3af; text-align: center; padding: 2rem;
      mat-icon { font-size: 4rem; width: 4rem; height: 4rem; opacity: 0.4; margin-bottom: 1rem; }
      h3 { color: #6b7280; margin: 0 0 6px; }
      p { margin: 0; font-size: 0.9rem; }
    }
    .chat-top {
      display: flex; justify-content: space-between; align-items: center;
      padding: 14px 20px; border-bottom: 1px solid #e5e7eb;
      h3 { margin: 0; font-size: 1.05rem; color: #1f2937; }
      .chat-meta { color: #9ca3af; font-size: 0.8rem; }
    }

    .messages-area { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 12px; background: #fafafa; }
    .message-row { display: flex; &.own { justify-content: flex-end; } }
    .bubble {
      max-width: 70%; padding: 10px 14px; border-radius: 14px; background: #fff;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      .message-row.own & { background: #8b2e2e; color: #fff; }
      &.internal { background: #fef9c3; border: 1px dashed #ca8a04; }
    }
    .bubble-sender { font-size: 0.72rem; font-weight: 700; opacity: 0.75; margin-bottom: 3px; }
    .bubble-text { font-size: 0.92rem; white-space: pre-wrap; word-break: break-word; }
    .bubble-time { font-size: 0.68rem; opacity: 0.6; margin-top: 4px; text-align: right; }

    .typing-indicator { color: #8b2e2e; font-size: 0.82rem; font-style: italic; }

    .composer {
      display: flex; gap: 12px; align-items: flex-end; padding: 14px 20px; border-top: 1px solid #e5e7eb;
      textarea {
        flex: 1; resize: none; border: 1px solid #d1d5db; border-radius: 12px; padding: 10px 14px;
        font-family: inherit; font-size: 0.95rem; outline: none;
        &:focus { border-color: #8b2e2e; }
      }
    }

    @media (max-width: 900px) {
      .chat-layout { grid-template-columns: 1fr; }
      .conversations-panel { max-height: 260px; }
    }
  `]
})
export class AdminLiveChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesArea') messagesArea?: ElementRef<HTMLDivElement>;

  tickets: AdminTicket[] = [];
  selectedTicket: AdminTicket | null = null;
  messages: AdminTicketMessage[] = [];
  draft = '';
  typingUser: string | null = null;
  isConnected = false;
  isLoadingTickets = false;
  isLoadingMessages = false;

  private subs: Subscription[] = [];
  private typingTimeout: any = null;
  private lastTypingSent = 0;
  private shouldScroll = false;

  constructor(
    private ticketService: AdminTicketService,
    private ws: WebsocketService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadTickets();
    this.ws.connect();

    this.subs.push(
      this.ws.connectionStatus$.subscribe(status => this.isConnected = status),

      this.ws.on('message_received').subscribe((data: any) => this.onIncomingMessage(data)),
      this.ws.on('message_sent').subscribe((data: any) => this.onIncomingMessage(data)),
      this.ws.on('internal_message_received').subscribe((data: any) => this.onIncomingMessage(data)),

      this.ws.on('user_typing').subscribe((data: any) => {
        if (data?.ticketId === this.selectedTicket?.id && data?.userId) {
          this.typingUser = data.userName || 'Le client';
        }
      }),
      this.ws.on('user_stopped_typing').subscribe(() => this.typingUser = null)
    );
  }

  ngOnDestroy(): void {
    if (this.selectedTicket) {
      this.ws.send('leave_ticket', { ticketId: this.selectedTicket.id });
    }
    this.subs.forEach(s => s.unsubscribe());
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.messagesArea) {
      this.messagesArea.nativeElement.scrollTop = this.messagesArea.nativeElement.scrollHeight;
      this.shouldScroll = false;
    }
  }

  loadTickets(): void {
    this.isLoadingTickets = true;
    this.ticketService.getTickets({ limit: 50 }).subscribe({
      next: (res: any) => {
        const list = res?.data?.tickets || res?.data || [];
        // Seuls les tickets encore actifs sont proposés au chat
        this.tickets = list.filter((t: AdminTicket) => ['open', 'in_progress', 'pending', 'escalated'].includes(t.status));
        this.isLoadingTickets = false;
      },
      error: () => {
        this.isLoadingTickets = false;
        this.toast.error('Impossible de charger les tickets');
      }
    });
  }

  selectTicket(t: AdminTicket): void {
    if (this.selectedTicket?.id === t.id) return;
    if (this.selectedTicket) {
      this.ws.send('leave_ticket', { ticketId: this.selectedTicket.id });
    }
    this.selectedTicket = t;
    this.messages = [];
    this.typingUser = null;
    this.isLoadingMessages = true;

    this.ws.send('join_ticket', { ticketId: t.id });

    this.ticketService.getTicketDetail(t.id).subscribe({
      next: (res: any) => {
        this.messages = res?.data?.messages || [];
        this.isLoadingMessages = false;
        this.shouldScroll = true;
      },
      error: () => {
        this.isLoadingMessages = false;
        this.toast.error('Impossible de charger les messages');
      }
    });
  }

  sendMessage(): void {
    const text = this.draft.trim();
    if (!text || !this.selectedTicket) return;

    if (this.isConnected) {
      this.ws.send('send_message', {
        ticketId: this.selectedTicket.id,
        message: text,
        messageType: 'agent_response'
      });
      this.ws.send('typing_stop', { ticketId: this.selectedTicket.id });
    } else {
      // Repli HTTP si le temps réel est indisponible
      this.ticketService.replyToTicket(this.selectedTicket.id, text).subscribe({
        next: () => this.refreshMessages(),
        error: () => this.toast.error('Échec de l\'envoi du message')
      });
    }
    this.draft = '';
  }

  onEnter(event: KeyboardEvent): void {
    if (!event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  onTyping(): void {
    if (!this.selectedTicket || !this.isConnected) return;
    const now = Date.now();
    if (now - this.lastTypingSent > 2000) {
      this.ws.send('typing_start', { ticketId: this.selectedTicket.id });
      this.lastTypingSent = now;
    }
    clearTimeout(this.typingTimeout);
    this.typingTimeout = setTimeout(() => {
      this.ws.send('typing_stop', { ticketId: this.selectedTicket?.id });
    }, 2500);
  }

  private onIncomingMessage(data: any): void {
    const msg = data?.message || data;
    if (!msg || !this.selectedTicket) return;
    const ticketId = msg.ticket_id || data?.ticketId;
    if (ticketId !== this.selectedTicket.id) return;
    // Éviter les doublons
    if (msg.id && this.messages.some(m => m.id === msg.id)) return;
    this.messages.push({
      id: msg.id || `tmp-${Date.now()}`,
      ticket_id: ticketId,
      sender_id: msg.user_id || msg.sender_id || data?.userId,
      message: msg.message || msg.text || '',
      is_internal: msg.is_internal || false,
      created_at: msg.created_at || new Date().toISOString(),
      first_name: msg.first_name || data?.userName,
      role: msg.role || data?.userRole
    } as AdminTicketMessage);
    this.typingUser = null;
    this.shouldScroll = true;
  }

  private refreshMessages(): void {
    if (!this.selectedTicket) return;
    this.ticketService.getTicketDetail(this.selectedTicket.id).subscribe({
      next: (res: any) => {
        this.messages = res?.data?.messages || [];
        this.shouldScroll = true;
      }
    });
  }

  isAgentMessage(m: AdminTicketMessage): boolean {
    return m.role === 'admin' || m.role === 'agent' || (!!this.selectedTicket && m.sender_id !== this.selectedTicket.user_id);
  }

  customerName(t: AdminTicket): string {
    return t.customerName || `${t.first_name || ''} ${t.last_name || ''}`.trim() || t.email || 'Client';
  }

  initials(t: AdminTicket): string {
    const name = this.customerName(t);
    return name.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase();
  }

  senderLabel(m: AdminTicketMessage): string {
    if (m.is_internal) return '🔒 Note interne';
    const name = m.senderName || `${m.first_name || ''} ${m.last_name || ''}`.trim();
    return this.isAgentMessage(m) ? (name || 'Support AfrikMode') : (name || 'Client');
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      open: 'Ouvert', in_progress: 'En cours', pending: 'En attente',
      resolved: 'Résolu', closed: 'Fermé', escalated: 'Escaladé'
    };
    return labels[status] || status;
  }
}
