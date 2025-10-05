/**
 * Operation Theatre Module Types
 * OT management, surgery scheduling
 */

import { PlatformEntity } from '../index'

export interface OperationTheatre extends PlatformEntity {
  entity_id: string
  ot_number: string
  name: string
  type: 'general' | 'specialized' | 'emergency'
  capacity: number
  equipment: OTEquipment[]
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning'
  temperature_range: {
    min: number
    max: number
  }
  sterilization_status: 'sterile' | 'pending' | 'in_process'
}

export interface OTEquipment {
  equipment_id: string
  name: string
  type: string
  status: 'functional' | 'maintenance' | 'out_of_order'
  last_maintenance: string
  next_maintenance: string
}

export interface SurgerySchedule extends PlatformEntity {
  ot_id: string
  pet_id: string
  surgeon_id: string
  procedure_name: string
  scheduled_date: string
  scheduled_time: string
  estimated_duration: number
  priority: 'elective' | 'urgent' | 'emergency'
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  pre_op_requirements: string[]
  equipment_needed: string[]
}

// Placeholder - to be expanded
export interface OTManagement {
  schedule: SurgerySchedule[]
  equipment_status: OTEquipment[]
  staff_assignments: string[]
}