// src/app/features/profile/components/address-form/address-form.component.ts
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SafeUrlPipe } from '../../../../core/pipes/safe-url.pipe';

@Component({
  selector: 'app-address-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SafeUrlPipe],
  templateUrl: './address-form.component.html',
  styleUrls: ['./address-form.component.scss']
})
export class AddressFormComponent implements OnInit {
  
  @Input() address: any = null; // Address to edit (null for new)
  @Output() onSave = new EventEmitter<any>();
  @Output() onCancel = new EventEmitter<void>();

  addressForm: FormGroup;
  isSaving = false;
  isLoadingLocation = false;
  mapUrl: string = '';

  countries = [
    'Togo', 'Bénin', 'Ghana', 'Nigeria', 'Côte d\'Ivoire', 
    'Burkina Faso', 'Sénégal', 'Mali', 'Niger', 'Cameroun'
  ];

  constructor(private fb: FormBuilder) {
    this.addressForm = this.fb.group({
      type: ['shipping', Validators.required],
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      company: [''],
      address_line_1: ['', Validators.required],
      address_line_2: [''],
      city: ['', Validators.required],
      state: [''],
      postal_code: [''],
      country: ['Togo', Validators.required],
      phone: ['', Validators.required],
      is_default: [false],
      location_url: [''],  // URL Google Maps ou coordonnées
      latitude: [null],
      longitude: [null]
    });
  }

  ngOnInit(): void {
    if (this.address) {
      this.addressForm.patchValue(this.address);
      if (this.address.latitude && this.address.longitude) {
        this.updateMapPreview(this.address.latitude, this.address.longitude);
      }
    }
  }

  getCurrentLocation(): void {
    if (!navigator.geolocation) {
      alert('La géolocalisation n\'est pas supportée par votre navigateur');
      return;
    }

    this.isLoadingLocation = true;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        this.addressForm.patchValue({
          latitude: lat,
          longitude: lng,
          location_url: `https://www.google.com/maps?q=${lat},${lng}`
        });
        
        this.updateMapPreview(lat, lng);
        this.isLoadingLocation = false;
      },
      (error) => {
        console.error('Erreur de géolocalisation:', error);
        alert('Impossible d\'obtenir votre position. Veuillez autoriser la géolocalisation.');
        this.isLoadingLocation = false;
      }
    );
  }

  updateMapPreview(lat: number, lng: number): void {
    // Générer l'URL de l'embed Google Maps
    this.mapUrl = `https://maps.google.com/maps?q=${lat},${lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }

  onLocationUrlChange(event: any): void {
    const url = event.target.value;
    if (!url) return;

    // Extraire les coordonnées depuis une URL Google Maps
    // Format: https://www.google.com/maps?q=6.1319,1.2225
    // ou: https://maps.google.com/?q=6.1319,1.2225
    const coordsMatch = url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
    
    if (coordsMatch) {
      const lat = parseFloat(coordsMatch[1]);
      const lng = parseFloat(coordsMatch[2]);
      
      this.addressForm.patchValue({
        latitude: lat,
        longitude: lng
      });
      
      this.updateMapPreview(lat, lng);
    }
  }

  saveAddress(): void {
    if (this.addressForm.valid) {
      this.isSaving = true;

      setTimeout(() => {
        const formValue = this.addressForm.value;
        this.onSave.emit({
          id: this.address?.id || Date.now().toString(),
          ...formValue
        });
        this.isSaving = false;
      }, 1000);
    }
  }

  cancel(): void {
    this.onCancel.emit();
  }

  get isEditMode(): boolean {
    return !!this.address;
  }
}