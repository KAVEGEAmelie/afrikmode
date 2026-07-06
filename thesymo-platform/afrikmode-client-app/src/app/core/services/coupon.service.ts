// src/app/core/services/coupon.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseService } from './base.service';

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  discount_type: 'percentage' | 'fixed_amount' | 'free_shipping';
  discount_value: number;
  discount_amount: number;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class CouponService extends BaseService {

  /**
   * Valide un code coupon pour un montant de commande donné
   * POST /api/coupons/validate
   */
  validateCoupon(code: string, orderAmount: number): Observable<CouponValidationResult> {
    return this.post<CouponValidationResult>('/coupons/validate', {
      code: code.toUpperCase().trim(),
      order_amount: orderAmount
    });
  }

  /**
   * Récupère les coupons disponibles pour l'utilisateur
   * GET /api/coupons/available
   */
  getAvailableCoupons(): Observable<any[]> {
    return this.get<any[]>('/coupons/available');
  }
}
