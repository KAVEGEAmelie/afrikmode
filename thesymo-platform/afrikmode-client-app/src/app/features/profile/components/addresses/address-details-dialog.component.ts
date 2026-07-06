import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { SafeUrlPipe } from '../../../../core/pipes/safe-url.pipe';
import { Address } from '../../../../core/models/address.model';

@Component({
  selector: 'app-address-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatChipsModule,
    SafeUrlPipe
  ],
  template: `
    <div class="address-details-dialog">
      <h2 mat-dialog-title>
        <mat-icon>location_on</mat-icon>
        Détails de l'adresse
      </h2>

      <mat-dialog-content>
        <!-- Type et statut -->
        <div class="header-section">
          <mat-chip [class]="'type-' + data.address.type">
            {{ data.address.type === 'shipping' ? 'Livraison' : 'Facturation' }}
          </mat-chip>
          @if (data.address.is_default) {
            <mat-chip class="default-chip">
              <mat-icon>star</mat-icon>
              Par défaut
            </mat-chip>
          }
          @if (data.address.label) {
            <mat-chip class="label-chip">
              {{ data.address.label }}
            </mat-chip>
          }
        </div>

        <mat-divider></mat-divider>

        <!-- Informations de contact -->
        <div class="info-section">
          <h3><mat-icon>person</mat-icon> Contact</h3>
          <div class="info-grid">
            <div class="info-item">
              <label>Nom complet</label>
              <span>{{ data.address.first_name }} {{ data.address.last_name }}</span>
            </div>
            <div class="info-item">
              <label>Téléphone</label>
              <span>
                <mat-icon>phone</mat-icon>
                {{ data.address.phone }}
              </span>
            </div>
            @if (data.address.email) {
              <div class="info-item">
                <label>Email</label>
                <span>
                  <mat-icon>email</mat-icon>
                  {{ data.address.email }}
                </span>
              </div>
            }
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- Adresse complète -->
        <div class="info-section">
          <h3><mat-icon>home</mat-icon> Adresse</h3>
          <div class="address-block">
            <p class="address-line">{{ data.address.address_line_1 }}</p>
            @if (data.address.address_line_2) {
              <p class="address-line">{{ data.address.address_line_2 }}</p>
            }
            <p class="address-line">
              <strong>{{ data.address.city }}</strong>
              @if (data.address.postal_code) {
                <span>, {{ data.address.postal_code }}</span>
              }
            </p>
            @if (data.address.state) {
              <p class="address-line">{{ data.address.state }}</p>
            }
            <p class="address-country">
              <mat-icon>public</mat-icon>
              {{ getCountryName(data.address.country) }}
            </p>
          </div>
        </div>

        <!-- Localisation GPS -->
        @if (data.address.latitude && data.address.longitude) {
          <mat-divider></mat-divider>
          <div class="info-section location-section">
            <h3><mat-icon>my_location</mat-icon> Localisation GPS</h3>
            
            <!-- Carte Google Maps -->
            <div class="map-container">
              <iframe 
                [src]="getMapEmbedUrl() | safeUrl" 
                title="Localisation de l'adresse sur Google Maps"
                width="100%" 
                height="300"
                frameborder="0"
                style="border:0; border-radius: 8px;"
                allowfullscreen>
              </iframe>
            </div>

            <!-- Coordonnées -->
            <div class="coordinates-info">
              <mat-icon>place</mat-icon>
              <span>Latitude: {{ data.address.latitude }}</span>
              <span>•</span>
              <span>Longitude: {{ data.address.longitude }}</span>
            </div>

            <!-- Bouton Google Maps -->
            <a 
              [href]="'https://www.google.com/maps?q=' + data.address.latitude + ',' + data.address.longitude" 
              target="_blank" 
              mat-raised-button 
              color="accent"
              class="map-btn">
              <mat-icon>map</mat-icon>
              Ouvrir dans Google Maps
            </a>

            @if (data.address.location_url && data.address.location_url !== 'https://www.google.com/maps?q=' + data.address.latitude + ',' + data.address.longitude) {
              <a 
                [href]="data.address.location_url" 
                target="_blank" 
                mat-stroked-button 
                class="original-link-btn">
                <mat-icon>link</mat-icon>
                Lien original
              </a>
            }
          </div>
        }

        <!-- Métadonnées -->
        @if (data.address.created_at) {
          <mat-divider></mat-divider>
          <div class="metadata-section">
            <p class="metadata-item">
              <mat-icon>schedule</mat-icon>
              Créée le {{ data.address.created_at | date:'dd/MM/yyyy à HH:mm' }}
            </p>
            @if (data.address.updated_at && data.address.updated_at !== data.address.created_at) {
              <p class="metadata-item">
                <mat-icon>update</mat-icon>
                Modifiée le {{ data.address.updated_at | date:'dd/MM/yyyy à HH:mm' }}
              </p>
            }
          </div>
        }
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="close()">Fermer</button>
        <button mat-raised-button color="primary" (click)="edit()">
          <mat-icon>edit</mat-icon>
          Modifier
        </button>
        @if (!data.address.is_default) {
          <button mat-raised-button color="accent" (click)="setAsDefault()">
            <mat-icon>star</mat-icon>
            Définir par défaut
          </button>
        }
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .address-details-dialog {
      min-width: 500px;
      max-width: 700px;
    }

    h2[mat-dialog-title] {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #333;
      margin: 0 0 16px 0;
      font-size: 1.5rem;

      mat-icon {
        color: #8B4513;
      }
    }

    mat-dialog-content {
      padding: 0 24px;
      max-height: 70vh;
      overflow-y: auto;
    }

    /* Header avec badges */
    .header-section {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 16px 0;

      mat-chip {
        font-weight: 500;

        &.type-shipping {
          background: #e3f2fd;
          color: #1976d2;
        }

        &.type-billing {
          background: #fff3e0;
          color: #e65100;
        }

        &.default-chip {
          background: #fff9c4;
          color: #f57f17;

          mat-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
            margin-right: 4px;
          }
        }

        &.label-chip {
          background: #f3e5f5;
          color: #6a1b9a;
        }
      }
    }

    /* Sections */
    .info-section {
      padding: 20px 0;

      h3 {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.1rem;
        font-weight: 600;
        color: #333;
        margin: 0 0 16px 0;

        mat-icon {
          color: #8B4513;
          font-size: 22px;
          width: 22px;
          height: 22px;
        }
      }
    }

    /* Grille d'infos */
    .info-grid {
      display: grid;
      gap: 16px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 6px;

      label {
        font-size: 0.85rem;
        color: #666;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      span {
        font-size: 1rem;
        color: #333;
        display: flex;
        align-items: center;
        gap: 8px;

        mat-icon {
          font-size: 18px;
          width: 18px;
          height: 18px;
          color: #8B4513;
        }
      }
    }

    /* Bloc adresse */
    .address-block {
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      padding: 20px;
      border-radius: 12px;
      border-left: 4px solid #8B4513;

      .address-line {
        margin: 8px 0;
        font-size: 1rem;
        color: #333;
        line-height: 1.6;

        strong {
          font-weight: 600;
          color: #222;
        }
      }

      .address-country {
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px dashed #dee2e6;
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 500;
        color: #555;

        mat-icon {
          color: #8B4513;
        }
      }
    }

    /* Section localisation GPS */
    .location-section {
      background: linear-gradient(135deg, #f0f4ff 0%, #e6f0ff 100%);
      padding: 24px;
      margin: 0 -24px;
      border-radius: 0;

      h3 mat-icon {
        color: #4285f4;
      }

      .map-container {
        margin: 16px 0;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      .coordinates-info {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        background: white;
        border-radius: 8px;
        margin: 16px 0;
        font-size: 0.9rem;
        color: #555;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

        mat-icon {
          color: #4caf50;
          font-size: 20px;
          width: 20px;
          height: 20px;
        }

        span {
          &:not(:last-child) {
            margin-right: 4px;
          }
        }
      }

      .map-btn {
        width: 100%;
        height: 48px;
        margin-top: 8px;
        background: linear-gradient(135deg, #4285f4 0%, #34a853 100%);
        color: white;
        font-size: 1rem;
        font-weight: 500;

        mat-icon {
          margin-right: 8px;
        }

        &:hover {
          background: linear-gradient(135deg, #3367d6 0%, #2d8e47 100%);
        }
      }

      .original-link-btn {
        width: 100%;
        margin-top: 8px;
        border-color: #4285f4;
        color: #4285f4;

        mat-icon {
          margin-right: 8px;
        }
      }
    }

    /* Métadonnées */
    .metadata-section {
      padding: 16px 0;

      .metadata-item {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0;
        font-size: 0.85rem;
        color: #888;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
          color: #aaa;
        }
      }
    }

    mat-divider {
      margin: 0;
    }

    /* Actions */
    mat-dialog-actions {
      padding: 16px 24px;
      gap: 12px;
      border-top: 1px solid #e0e0e0;

      button {
        mat-icon {
          margin-right: 8px;
        }
      }
    }

    /* Responsive */
    @media (max-width: 600px) {
      .address-details-dialog {
        min-width: 100%;
      }

      .location-section {
        padding: 16px;
        margin: 0 -16px;
      }
    }
  `]
})
export class AddressDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<AddressDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { address: Address }
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  edit(): void {
    this.dialogRef.close({ action: 'edit', address: this.data.address });
  }

  setAsDefault(): void {
    this.dialogRef.close({ action: 'setDefault', address: this.data.address });
  }

  getMapEmbedUrl(): string {
    if (this.data.address.latitude && this.data.address.longitude) {
      return `https://maps.google.com/maps?q=${this.data.address.latitude},${this.data.address.longitude}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }
    return '';
  }

  getCountryName(code: string): string {
    const countries: { [key: string]: string } = {
      'CI': 'Côte d\'Ivoire',
      'SN': 'Sénégal',
      'ML': 'Mali',
      'BF': 'Burkina Faso',
      'NE': 'Niger',
      'TG': 'Togo',
      'BJ': 'Bénin',
      'CM': 'Cameroun',
      'FR': 'France',
      'US': 'États-Unis',
      'GN': 'Guinée',
      'TD': 'Tchad',
      'CF': 'République centrafricaine',
      'GA': 'Gabon',
      'CG': 'Congo',
      'CD': 'RD Congo',
      'AO': 'Angola',
      'ZM': 'Zambie',
      'ZW': 'Zimbabwe',
      'ZA': 'Afrique du Sud',
      'MG': 'Madagascar',
      'MU': 'Maurice',
      'RE': 'Réunion'
    };
    return countries[code] || code;
  }
}
