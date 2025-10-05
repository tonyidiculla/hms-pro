/**
 * Inpatient Module Types
 * Residential treatment module
 */

import { PlatformEntity } from '../index'

export interface InpatientAdmission extends PlatformEntity {
  entity_id: string
  pet_id: string
  owner_id: string
  attending_veterinarian_id: string
  admission_date: string
  admission_time: string
  estimated_discharge_date?: string
  actual_discharge_date?: string
  admission_reason: string
  admission_type: 'elective' | 'emergency' | 'observation' | 'surgery' | 'intensive_care'
  status: 'admitted' | 'under_treatment' | 'recovery' | 'discharged' | 'transferred'
  room_id: string
  bed_number?: string
  special_requirements?: string[]
}

export interface InpatientRoom extends PlatformEntity {
  entity_id: string
  room_number: string
  room_type: 'standard' | 'isolation' | 'icu' | 'surgical_recovery' | 'quarantine'
  capacity: number
  current_occupancy: number
  amenities: string[]
  daily_rate: number
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning'
  temperature_controlled: boolean
  oxygen_supply: boolean
}

export interface InpatientTreatmentPlan extends PlatformEntity {
  admission_id: string
  veterinarian_id: string
  treatment_goals: string[]
  medications: InpatientMedication[]
  procedures: PlannedProcedure[]
  diet_instructions: string
  exercise_restrictions: string
  monitoring_schedule: MonitoringSchedule[]
  estimated_duration: number // in days
}

export interface InpatientMedication {
  medication_name: string
  dosage: string
  frequency: string
  route: 'oral' | 'injection' | 'topical' | 'intravenous'
  start_date: string
  end_date?: string
  administered_by: string[]
  special_instructions?: string
}

export interface PlannedProcedure {
  procedure_name: string
  scheduled_date: string
  scheduled_time: string
  veterinarian_id: string
  estimated_duration: number
  preparation_required: string[]
  equipment_needed: string[]
}

export interface MonitoringSchedule {
  parameter: string // e.g., 'temperature', 'heart_rate', 'blood_pressure'
  frequency: string // e.g., 'every 4 hours', 'twice daily'
  normal_range: {
    min: number
    max: number
    unit: string
  }
  alert_thresholds: {
    low: number
    high: number
  }
}

export interface InpatientDailyRecord extends PlatformEntity {
  admission_id: string
  record_date: string
  recorded_by: string
  vital_signs: VitalSigns
  medications_administered: MedicationRecord[]
  procedures_performed: ProcedureRecord[]
  food_intake: string
  behavior_notes: string
  overall_condition: 'improving' | 'stable' | 'declining' | 'critical'
  next_assessment_due: string
}

export interface VitalSigns {
  temperature: number
  heart_rate: number
  respiratory_rate: number
  blood_pressure?: {
    systolic: number
    diastolic: number
  }
  weight: number
  recorded_at: string
}

export interface MedicationRecord {
  medication_name: string
  dosage_given: string
  time_administered: string
  administered_by: string
  pet_response: 'normal' | 'adverse' | 'no_response'
  notes?: string
}

export interface ProcedureRecord {
  procedure_name: string
  performed_at: string
  performed_by: string
  duration: number
  outcome: string
  complications?: string
  notes?: string
}