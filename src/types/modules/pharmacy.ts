/**
 * Pharmacy Module Types
 * Medication management, inventory, prescriptions
 */

import { PlatformEntity } from '../index'

export interface Medication extends PlatformEntity {
  name: string
  generic_name?: string
  brand_name?: string
  type: 'tablet' | 'capsule' | 'liquid' | 'injection' | 'topical' | 'other'
  strength: string
  manufacturer: string
  ndc_number?: string
  category: string
  storage_requirements: string
  prescription_required: boolean
}

export interface PharmacyInventory extends PlatformEntity {
  entity_id: string
  medication_id: string
  batch_number: string
  expiry_date: string
  quantity_in_stock: number
  unit: string
  cost_price: number
  selling_price: number
  minimum_stock_level: number
  supplier_id: string
  storage_location: string
}

// Placeholder - to be expanded
export interface PharmacyManagement {
  inventory: PharmacyInventory[]
  prescriptions: string[]
  suppliers: string[]
}