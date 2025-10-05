/**
 * Core Types for HMS Pro - Veterinary Management System
 * These types define the main entities and their relationships
 */

// Base interface for all platform entities
export interface PlatformEntity {
  platform_id: string
  created_at: string
  updated_at: string
}

// User roles and permissions
export type UserRole = 
  | 'super_admin'      // Platform super admin
  | 'org_admin'        // Organisation administrator
  | 'entity_admin'     // Hospital/clinic administrator
  | 'veterinarian'     // Doctor/vet
  | 'vet_technician'   // Veterinary technician
  | 'nurse'           // Veterinary nurse
  | 'receptionist'    // Front desk staff
  | 'pharmacist'      // Pharmacy staff
  | 'accountant'      // Finance staff
  | 'facility_manager' // Facility management
  | 'hr_manager'      // Human resources
  | 'pet_owner'       // Pet owner/customer

// Module permissions
export type ModulePermission = 
  | 'outpatient'
  | 'entity_configuration'
  | 'entity_administration'
  | 'inpatient'
  | 'consulting'
  | 'operation_theatre'
  | 'pharmacy'
  | 'facility_management'
  | 'purchasing'
  | 'finance'
  | 'rostering'
  | 'hr'

// Supporting types for org_master table
export interface LogoStorage {
  url?: string
  path?: string
  filename?: string
  size?: number
  mime_type?: string
}

export interface License {
  id: string
  name: string
  number: string
  issued_by: string
  issue_date: string
  expiry_date?: string
  status: 'active' | 'expired' | 'suspended'
  document_url?: string
}

export interface Accreditation {
  id: string
  name: string
  accrediting_body: string
  certificate_number?: string
  issue_date: string
  expiry_date?: string
  status: 'active' | 'expired' | 'pending'
  document_url?: string
}

// Organisation entity (matching actual org_master table)
export interface Organisation {
  // Primary identification
  id: string
  organization_id: string
  organization_name: string
  organization_platform_id?: string
  
  // Status and audit fields
  is_active: string
  created_at: string
  updated_at: string
  created_by?: string
  
  // Contact information
  email?: string
  phone?: string
  website?: string
  
  // Address information (separated fields)
  address?: string
  city?: string
  state?: string
  country?: string
  postal_code?: string
  
  // Business information
  business_registration_number?: string
  vat_gst_number?: string
  incorporation_date?: string
  certificate_of_incorporation_url?: string
  brand_name?: string
  currency?: string
  language?: string
  
  // Owner information
  owner_first_name?: string
  owner_last_name?: string
  owner_email?: string
  owner_user_id?: string
  owner_platform_id?: string
  
  // Manager information
  manager_id?: string
  manager_first_name?: string
  manager_last_name?: string
  manager_email?: string
  manager_platform_id?: string
  
  // Branding and customization
  primary_color?: string
  secondary_color: string
  accent_color?: string
  logo_storage?: LogoStorage
  
  // Regulatory and compliance
  is_regulated?: boolean
  licenses?: License[]
  accreditations?: Accreditation[]
  accreditation_details?: any
  
  // Additional fields
  notes?: string
  
  // Soft deletion
  deleted_at?: string
  deleted_by?: string
  deletion_reason?: string
}

// Hospital/Clinic entity
export interface Entity extends PlatformEntity {
  organisation_id: string
  name: string
  type: 'hospital' | 'clinic' | 'pharmacy' | 'store'
  license_number?: string
  address: Address
  contact_info: ContactInfo
  operating_hours: OperatingHours
  enabled_modules: ModulePermission[]
  settings: EntitySettings
}

// User profile
export interface User extends PlatformEntity {
  email: string
  first_name: string
  last_name: string
  phone?: string
  roles: UserRole[]
  organisation_ids: string[] // Can belong to multiple orgs
  entity_ids: string[] // Can work at multiple entities
  avatar_url?: string
  is_active: boolean
  last_login?: string
  preferences: UserPreferences
}

// Pet (Patient) entity
export interface Pet extends PlatformEntity {
  name: string
  species: 'dog' | 'cat' | 'bird' | 'rabbit' | 'hamster' | 'guinea_pig' | 'ferret' | 'other'
  breed?: string
  color?: string
  gender: 'male' | 'female' | 'unknown'
  date_of_birth?: string
  weight?: number
  microchip_id?: string
  owner_id: string // References User platform_id
  medical_history: MedicalRecord[]
  allergies: string[]
  medications: string[]
  photo_url?: string
}

// Supporting interfaces
export interface Address {
  street: string
  city: string
  state: string
  postal_code: string
  country: string
  coordinates?: {
    latitude: number
    longitude: number
  }
}

export interface ContactInfo {
  phone: string
  email: string
  website?: string
  social_media?: {
    facebook?: string
    instagram?: string
    twitter?: string
  }
}

export interface BillingInfo {
  billing_address: Address
  payment_method: 'credit_card' | 'bank_transfer' | 'digital_wallet'
  billing_contact: string
  tax_registration?: string
  billing_email?: string
  billing_phone?: string
  subscription_start_date?: string
  subscription_end_date?: string
  payment_terms?: string
  currency?: string
}

export interface OperatingHours {
  monday: DayHours
  tuesday: DayHours
  wednesday: DayHours
  thursday: DayHours
  friday: DayHours
  saturday: DayHours
  sunday: DayHours
  holidays: string[] // Array of holiday dates
}

export interface DayHours {
  is_open: boolean
  open_time?: string // Format: "HH:MM"
  close_time?: string // Format: "HH:MM"
  break_time?: {
    start: string
    end: string
  }
}

export interface EntitySettings {
  appointment_duration: number // in minutes
  max_appointments_per_day: number
  advance_booking_days: number
  cancellation_policy: string
  payment_terms: string
  tax_rate: number
  currency: string
  language: string
  timezone: string
}

export interface UserPreferences {
  language: string
  timezone: string
  notification_settings: {
    email: boolean
    sms: boolean
    push: boolean
  }
  dashboard_layout: string
  theme: 'light' | 'dark' | 'auto'
}

export interface MedicalRecord {
  date: string
  type: 'checkup' | 'vaccination' | 'surgery' | 'treatment' | 'emergency'
  description: string
  veterinarian_id: string
  entity_id: string
  files?: string[] // File URLs
}

// Appointment related types
export interface Appointment extends PlatformEntity {
  entity_id: string
  pet_id: string
  owner_id: string
  veterinarian_id?: string
  appointment_date: string
  appointment_time: string
  duration: number // in minutes
  type: 'consultation' | 'checkup' | 'vaccination' | 'surgery' | 'emergency'
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show'
  notes?: string
  reminder_sent: boolean
}

// Billing and Payment types
export interface Invoice extends PlatformEntity {
  entity_id: string
  pet_id: string
  owner_id: string
  appointment_id?: string
  invoice_number: string
  items: InvoiceItem[]
  subtotal: number
  tax_amount: number
  discount_amount: number
  total_amount: number
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
  due_date: string
  paid_date?: string
}

export interface InvoiceItem {
  description: string
  quantity: number
  unit_price: number
  total_price: number
  category: 'consultation' | 'treatment' | 'medication' | 'surgery' | 'accommodation' | 'other'
}

export interface Payment extends PlatformEntity {
  invoice_id: string
  amount: number
  payment_method: 'cash' | 'credit_card' | 'debit_card' | 'bank_transfer' | 'digital_wallet'
  payment_date: string
  transaction_id?: string
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  notes?: string
}

// Module-specific types will be defined in their respective module files
export * from './modules/outpatient'
export * from './modules/inpatient'
export * from './modules/consulting'
export * from './modules/operation-theatre'
export * from './modules/pharmacy'
export * from './modules/facility-management'
export * from './modules/purchasing'
export * from './modules/finance'
export * from './modules/rostering'
export * from './modules/hr'