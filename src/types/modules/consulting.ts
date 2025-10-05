/**
 * Consulting Module Types
 * SOAP notes, surgery notes, vaccinations, discharge summaries
 */

import { PlatformEntity } from '../index'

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

export interface ConsultationRecord extends PlatformEntity {
  entity_id: string
  appointment_id?: string
  pet_id: string
  owner_id: string
  veterinarian_id: string
  consultation_date: string
  consultation_type: 'routine_checkup' | 'follow_up' | 'emergency' | 'pre_surgery' | 'post_surgery' | 'vaccination'
  chief_complaint: string
  soap_notes: SOAPNotes
  diagnosis: Diagnosis[]
  treatment_plan: TreatmentPlan
  follow_up_required: boolean
  follow_up_date?: string
  files_attached: string[]
}

export interface SOAPNotes {
  subjective: {
    owner_concerns: string
    history_of_present_illness: string
    past_medical_history: string
    medications: string
    diet: string
    environment: string
  }
  objective: {
    physical_examination: PhysicalExamination
    vital_signs: VitalSigns
    diagnostic_tests: DiagnosticTest[]
  }
  assessment: {
    primary_diagnosis: string
    differential_diagnosis: string[]
    prognosis: 'excellent' | 'good' | 'fair' | 'poor' | 'grave'
  }
  plan: {
    treatment: string
    medications: PrescribedMedication[]
    follow_up: string
    client_education: string
  }
}

export interface PhysicalExamination {
  general_appearance: string
  body_condition_score: number // 1-9 scale
  hydration_status: string
  mucous_membranes: string
  lymph_nodes: string
  cardiovascular: string
  respiratory: string
  gastrointestinal: string
  urogenital: string
  neurological: string
  musculoskeletal: string
  skin_coat: string
  eyes: string
  ears: string
  oral_cavity: string
}

export interface DiagnosticTest {
  test_name: string
  test_date: string
  results: string
  interpretation: string
  normal_range?: string
  performed_by?: string
  lab_reference?: string
}

export interface Diagnosis {
  primary: boolean
  condition: string
  icd_code?: string
  severity: 'mild' | 'moderate' | 'severe'
  confidence: 'definitive' | 'probable' | 'possible' | 'rule_out'
  notes?: string
}

export interface TreatmentPlan {
  immediate_treatment: TreatmentItem[]
  ongoing_treatment: TreatmentItem[]
  home_care_instructions: string
  activity_restrictions: string
  diet_recommendations: string
  medication_instructions: string
}

export interface TreatmentItem {
  treatment: string
  frequency: string
  duration: string
  instructions: string
  expected_outcome: string
}

export interface PrescribedMedication {
  medication_name: string
  generic_name?: string
  strength: string
  dosage: string
  frequency: string
  duration: string
  quantity: number
  refills: number
  instructions: string
  side_effects: string[]
  contraindications: string[]
}

export interface VaccinationRecord extends PlatformEntity {
  pet_id: string
  veterinarian_id: string
  entity_id: string
  vaccine_name: string
  manufacturer: string
  batch_number: string
  expiry_date: string
  vaccination_date: string
  administration_site: string
  dose_volume: string
  next_due_date: string
  adverse_reactions?: string
  notes?: string
}

export interface SurgeryNote extends PlatformEntity {
  pet_id: string
  surgeon_id: string
  assistant_ids: string[]
  surgery_date: string
  procedure_name: string
  indication: string
  pre_operative_assessment: string
  anesthesia_protocol: AnesthesiaDetails
  surgical_procedure: SurgicalProcedureDetails
  post_operative_instructions: string
  complications?: string
  prognosis: string
  follow_up_plan: string
}

export interface AnesthesiaDetails {
  anesthetic_agent: string
  pre_medication: string
  induction: string
  maintenance: string
  monitoring: string[]
  complications?: string
  recovery_notes: string
}

export interface SurgicalProcedureDetails {
  approach: string
  findings: string
  procedure_steps: string[]
  materials_used: string[]
  closure_technique: string
  estimated_blood_loss: string
  duration: number // in minutes
}

export interface DischargeSummary extends PlatformEntity {
  admission_id?: string
  consultation_id?: string
  pet_id: string
  owner_id: string
  veterinarian_id: string
  discharge_date: string
  admission_date?: string
  length_of_stay?: number
  admission_diagnosis: string
  discharge_diagnosis: string
  procedures_performed: string[]
  medications_at_discharge: PrescribedMedication[]
  home_care_instructions: string
  activity_restrictions: string
  diet_instructions: string
  follow_up_appointments: FollowUpAppointment[]
  warning_signs: string[]
  emergency_contact: string
}

export interface FollowUpAppointment {
  appointment_type: string
  recommended_date: string
  purpose: string
  urgency: 'routine' | 'important' | 'urgent'
}