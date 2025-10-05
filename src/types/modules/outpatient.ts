/**
 * Outpatient Module Types
 * Core module - includes appointments, billing, invoicing, payment collection, administration
 */

import { PlatformEntity } from '../index'

export interface OutpatientAppointment extends PlatformEntity {
  entity_id: string
  pet_id: string
  owner_id: string
  veterinarian_id?: string
  appointment_date: string
  appointment_time: string
  duration: number
  reason_for_visit: string
  status: 'scheduled' | 'confirmed' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled' | 'no_show'
  priority: 'low' | 'medium' | 'high' | 'emergency'
  notes?: string
  check_in_time?: string
  check_out_time?: string
  waiting_time?: number
  service_time?: number
}

export interface WaitingQueue extends PlatformEntity {
  entity_id: string
  appointment_id: string
  queue_number: number
  estimated_wait_time: number
  status: 'waiting' | 'called' | 'in_service' | 'completed'
  called_time?: string
}

export interface OutpatientBilling {
  consultation_fee: number
  examination_fee: number
  procedure_fees: BillingItem[]
  medication_fees: BillingItem[]
  additional_charges: BillingItem[]
  discount: {
    type: 'percentage' | 'fixed'
    value: number
    reason?: string
  }
}

export interface BillingItem {
  item_id: string
  description: string
  quantity: number
  unit_price: number
  total_price: number
  category: string
  tax_applicable: boolean
}

export interface OutpatientPayment extends PlatformEntity {
  appointment_id: string
  invoice_id: string
  amount: number
  payment_method: 'cash' | 'card' | 'upi' | 'net_banking' | 'wallet'
  payment_status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded'
  transaction_id?: string
  payment_gateway?: string
  refund_amount?: number
  refund_reason?: string
}