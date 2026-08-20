import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../../../core/services/api.service';

interface VendorContact {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar: string | null;
  conversationId?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
}

@Component({
  selector: 'app-admin-messages',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatIconModule, MatButtonModule,
    MatFormFieldModule, MatInputModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatTooltipModule
  ],
  template: `
    <div class="admin-messages-page">
      <div class="page-header">
        <h1><mat-icon>forum</mat-icon> Messagerie Vendeurs</h1>
        <p>Échangez directement avec les vendeurs de la plateforme</p>
      </div>

      <div class="messages-layout">
        <!-- Colonne vendeurs -->
        <aside class="contacts-panel">
          <div class="contacts-search">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Rechercher un vendeur..."
                   [(ngModel)]="search" (input)="filterVendors()">
          </div>

          @if (loadingVendors) {
            <div class="panel-loading"><mat-spinner diameter="30"></mat-spinner></div>
          } @else if (filteredVendors.length === 0) {
            <div class="panel-empty">Aucun vendeur trouvé</div>
          } @else {
            <div class="contacts-list">
              @for (v of filteredVendors; track v.id) {
                <div class="contact-item"
                     [class.active]="selected?.id === v.id"
                     (click)="select(v)">
                  <div class="contact-avatar">
                    @if (v.avatar) {
                      <img [src]="v.avatar" [alt]="v.first_name">
                    } @else {
                      <span>{{ (v.first_name || '?').charAt(0) }}{{ (v.last_name || '').charAt(0) }}</span>
                    }
                  </div>
                  <div class="contact-info">
                    <div class="contact-name">{{ v.first_name }} {{ v.last_name }}</div>
                    <div class="contact-preview">
                      {{ v.lastMessage || v.email }}
                    </div>
                  </div>
                  @if (v.unreadCount) {
                    <span class="unread-badge">{{ v.unreadCount }}</span>
                  }
                </div>
              }
            </div>
          }
        </aside>

        <!-- Panneau conversation -->
        <section class="chat-panel">
          @if (!selected) {
            <div class="chat-placeholder">
              <mat-icon>chat_bubble_outline</mat-icon>
              <h3>Sélectionnez un vendeur</h3>
              <p>Choisissez un vendeur dans la liste pour démarrer ou poursuivre une conversation.</p>
            </div>
          } @else {
            <div class="chat-header">
              <div class="contact-avatar small">
                @if (selected.avatar) {
                  <img [src]="selected.avatar" [alt]="selected.first_name">
                } @else {
                  <span>{{ (selected.first_name || '?').charAt(0) }}{{ (selected.last_name || '').charAt(0) }}</span>
                }
              </div>
              <div>
                <div class="chat-title">{{ selected.first_name }} {{ selected.last_name }}</div>
                <div class="chat-subtitle">{{ selected.email }}</div>
              </div>
              <button mat-icon-button class="refresh-btn" (click)="loadMessages()" matTooltip="Actualiser">
                <mat-icon>refresh</mat-icon>
              </button>
            </div>

            <div class="chat-body" #chatBody>
              @if (loadingMessages) {
                <div class="panel-loading"><mat-spinner diameter="30"></mat-spinner></div>
              } @else if (messages.length === 0) {
                <div class="chat-empty">
                  <mat-icon>waving_hand</mat-icon>
                  <p>Aucun échange pour l'instant.<br>Envoyez le premier message à ce vendeur.</p>
                </div>
              } @else {
                @for (m of messages; track m.id) {
                  <div class="bubble-row" [class.own]="m.sender_id !== selected.id">
                    <div class="bubble" [class.own]="m.sender_id !== selected.id">
                      <div class="bubble-text">{{ m.content }}</div>
                      <div class="bubble-time">{{ m.created_at | date:'dd/MM HH:mm' }}</div>
                    </div>
                  </div>
                }
              }
            </div>

            <div class="chat-input">
              <input type="text" placeholder="Écrivez votre message..."
                     [(ngModel)]="draft"
                     (keyup.enter)="send()"
                     [disabled]="sending">
              <button mat-fab color="primary" (click)="send()" [disabled]="sending || !draft.trim()">
                <mat-icon>send</mat-icon>
              </button>
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .admin-messages-page { padding: 24px; height: calc(100vh - 120px); display: flex; flex-direction: column; }
    .page-header h1 { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 24px; }
    .page-header p { margin: 4px 0 16px; color: #6b7280; }

    .messages-layout {
      flex: 1; display: grid; grid-template-columns: 320px 1fr;
      background: #fff; border-radius: 16px; overflow: hidden;
      box-shadow: 0 2px 12px rgba(0,0,0,0.08); min-height: 0;
    }

    /* --- Contacts --- */
    .contacts-panel { border-right: 1px solid #e5e7eb; display: flex; flex-direction: column; min-height: 0; }
    .contacts-search {
      display: flex; align-items: center; gap: 8px; padding: 14px 16px;
      border-bottom: 1px solid #e5e7eb; color: #9ca3af;
    }
    .contacts-search input { border: none; outline: none; flex: 1; font-size: 14px; background: transparent; }
    .contacts-list { overflow-y: auto; flex: 1; }
    .contact-item {
      display: flex; align-items: center; gap: 12px; padding: 12px 16px;
      cursor: pointer; transition: background .15s ease; border-bottom: 1px solid #f3f4f6;
    }
    .contact-item:hover { background: #f9fafb; }
    .contact-item.active { background: #fdf2f2; border-right: 3px solid #8b2e2e; }
    .contact-avatar {
      width: 42px; height: 42px; border-radius: 50%; overflow: hidden; flex-shrink: 0;
      background: linear-gradient(135deg, #8b2e2e, #6b1f1f); color: #fff;
      display: grid; place-items: center; font-weight: 700; font-size: 14px;
    }
    .contact-avatar.small { width: 38px; height: 38px; }
    .contact-avatar img { width: 100%; height: 100%; object-fit: cover; }
    .contact-info { flex: 1; min-width: 0; }
    .contact-name { font-weight: 600; color: #1f2937; font-size: 14px; }
    .contact-preview { color: #9ca3af; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .unread-badge {
      background: #8b2e2e; color: #fff; border-radius: 999px;
      font-size: 11px; font-weight: 700; padding: 2px 8px;
    }

    /* --- Chat --- */
    .chat-panel { display: flex; flex-direction: column; min-height: 0; background: #faf9f7; }
    .chat-placeholder, .chat-empty {
      flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
      color: #9ca3af; text-align: center; padding: 40px;
    }
    .chat-placeholder mat-icon, .chat-empty mat-icon { font-size: 3rem; width: 3rem; height: 3rem; margin-bottom: 10px; }
    .chat-header {
      display: flex; align-items: center; gap: 12px; padding: 12px 20px;
      background: #fff; border-bottom: 1px solid #e5e7eb;
    }
    .chat-title { font-weight: 700; color: #1f2937; }
    .chat-subtitle { font-size: 12.5px; color: #9ca3af; }
    .refresh-btn { margin-left: auto; }

    .chat-body { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 10px; }
    .bubble-row { display: flex; }
    .bubble-row.own { justify-content: flex-end; }
    .bubble {
      max-width: 65%; padding: 10px 14px; border-radius: 16px 16px 16px 4px;
      background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    .bubble.own {
      background: linear-gradient(135deg, #8b2e2e, #6b1f1f); color: #fff;
      border-radius: 16px 16px 4px 16px;
    }
    .bubble-text { font-size: 14px; line-height: 1.45; white-space: pre-line; }
    .bubble-time { font-size: 10.5px; opacity: .65; margin-top: 4px; text-align: right; }

    .chat-input {
      display: flex; align-items: center; gap: 12px; padding: 12px 16px;
      background: #fff; border-top: 1px solid #e5e7eb;
    }
    .chat-input input {
      flex: 1; border: 1px solid #e5e7eb; border-radius: 999px;
      padding: 12px 18px; font-size: 14px; outline: none; transition: border-color .15s;
    }
    .chat-input input:focus { border-color: #8b2e2e; }
    .chat-input button { transform: scale(.85); }

    .panel-loading { display: flex; justify-content: center; padding: 40px; }
    .panel-empty { padding: 30px; text-align: center; color: #9ca3af; }

    @media (max-width: 900px) {
      .messages-layout { grid-template-columns: 1fr; }
      .contacts-panel { display: none; }
    }
  `]
})
export class AdminMessagesComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('chatBody') chatBody?: ElementRef<HTMLDivElement>;

  vendors: VendorContact[] = [];
  filteredVendors: VendorContact[] = [];
  selected: VendorContact | null = null;
  messages: any[] = [];
  search = '';
  draft = '';
  loadingVendors = true;
  loadingMessages = false;
  sending = false;
  private shouldScroll = false;
  private refreshTimer: any = null;

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadVendorsAndConversations();
    // Rafraîchit la conversation ouverte toutes les 15 s
    this.refreshTimer = setInterval(() => {
      if (this.selected?.conversationId && !this.sending) this.loadMessages(true);
    }, 15000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) clearInterval(this.refreshTimer);
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.chatBody) {
      this.chatBody.nativeElement.scrollTop = this.chatBody.nativeElement.scrollHeight;
      this.shouldScroll = false;
    }
  }

  loadVendorsAndConversations(): void {
    this.loadingVendors = true;
    this.api.get<any>('admin/users', { role: 'vendor', status: 'active', limit: 100 }).subscribe({
      next: (res: any) => {
        this.vendors = (res?.data || []).map((u: any) => ({
          id: u.id,
          first_name: u.first_name || u.firstName || '',
          last_name: u.last_name || u.lastName || '',
          email: u.email,
          avatar: u.avatar || null
        }));
        this.mergeConversations();
      },
      error: () => { this.loadingVendors = false; }
    });
  }

  private mergeConversations(): void {
    this.api.get<any>('messages/conversations').subscribe({
      next: (res: any) => {
        const convs = res?.data || [];
        for (const v of this.vendors) {
          const conv = convs.find((c: any) => c.vendor_id === v.id || c.customer_id === v.id);
          if (conv) {
            v.conversationId = conv.id;
            v.lastMessage = conv.last_message || conv.lastMessagePreview || '';
            v.lastMessageAt = conv.lastMessageAt;
            v.unreadCount = conv.unreadCount || 0;
          }
        }
        // Vendeurs avec conversation récente en premier
        this.vendors.sort((a, b) => (b.lastMessageAt || '').localeCompare(a.lastMessageAt || ''));
        this.filterVendors();
        this.loadingVendors = false;
      },
      error: () => { this.filterVendors(); this.loadingVendors = false; }
    });
  }

  filterVendors(): void {
    const q = this.search.trim().toLowerCase();
    this.filteredVendors = !q ? [...this.vendors] : this.vendors.filter(v =>
      `${v.first_name} ${v.last_name}`.toLowerCase().includes(q) ||
      (v.email || '').toLowerCase().includes(q)
    );
  }

  select(v: VendorContact): void {
    this.selected = v;
    this.messages = [];
    if (v.conversationId) {
      this.loadMessages();
      v.unreadCount = 0;
    }
  }

  loadMessages(silent = false): void {
    if (!this.selected?.conversationId) return;
    if (!silent) this.loadingMessages = true;
    this.api.get<any>(`messages/conversations/${this.selected.conversationId}`).subscribe({
      next: (res: any) => {
        this.messages = res?.data || [];
        this.loadingMessages = false;
        this.shouldScroll = true;
      },
      error: () => { this.loadingMessages = false; }
    });
  }

  send(): void {
    const text = this.draft.trim();
    if (!text || !this.selected) return;
    this.sending = true;

    if (this.selected.conversationId) {
      this.api.post<any>(`messages/conversations/${this.selected.conversationId}/send`, { message: text, content: text }).subscribe({
        next: () => {
          this.draft = '';
          this.sending = false;
          this.loadMessages(true);
        },
        error: (e: any) => {
          this.sending = false;
          this.snackBar.open(e?.error?.message || 'Erreur lors de l\'envoi', 'Fermer', { duration: 4000 });
        }
      });
    } else {
      // Première prise de contact : créer la conversation
      this.api.post<any>('messages/conversations', { vendorId: this.selected.id, message: text }).subscribe({
        next: (res: any) => {
          this.selected!.conversationId = res?.data?.id;
          this.draft = '';
          this.sending = false;
          this.loadMessages();
        },
        error: (e: any) => {
          this.sending = false;
          this.snackBar.open(e?.error?.message || 'Erreur lors de la création de la conversation', 'Fermer', { duration: 4000 });
        }
      });
    }
  }
}
