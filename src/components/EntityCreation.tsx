/**
 * Entity Creation Component
 * Handles creation of hospital/clinic entities and module subscription
 */

'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { generatePlatformId } from '@/utils/platform-id'
import { Entity, Organisation, ModulePermission, Address } from '@/types'

interface EntityCreationProps {
  organizationId: string
  onSuccess?: () => void
  onSkip?: () => void
}

const AVAILABLE_MODULES = [
  {
    id: 'outpatient' as ModulePermission,
    name: 'Outpatient Management',
    description: 'Core module for appointments, billing, invoicing, and payment collection',
    icon: '🏥',
    isCore: true,
    price: 0 // Included in all plans
  },
  {
    id: 'inpatient' as ModulePermission,
    name: 'Inpatient Care',
    description: 'Residential treatment management with detailed monitoring',
    icon: '🏩',
    price: 1999
  },
  {
    id: 'consulting' as ModulePermission,
    name: 'Doctor Consulting',
    description: 'SOAP notes, surgery notes, vaccinations, and discharge summaries',
    icon: '👨‍⚕️',
    price: 1499
  },
  {
    id: 'operation_theatre' as ModulePermission,
    name: 'Operation Theatre',
    description: 'OT management and surgery scheduling',
    icon: '🏥',
    price: 2999
  },
  {
    id: 'pharmacy' as ModulePermission,
    name: 'Pharmacy',
    description: 'Medication inventory and prescription management',
    icon: '💊',
    price: 1999
  },
  {
    id: 'facility_management' as ModulePermission,
    name: 'Facility Management',
    description: 'Housekeeping and facility maintenance',
    icon: '🏢',
    price: 999
  },
  {
    id: 'purchasing' as ModulePermission,
    name: 'Purchasing',
    description: 'Procurement and vendor management',
    icon: '🛒',
    price: 1499
  },
  {
    id: 'finance' as ModulePermission,
    name: 'Finance',
    description: 'Accounting and financial management',
    icon: '💰',
    price: 2499
  },
  {
    id: 'rostering' as ModulePermission,
    name: 'Staff Rostering',
    description: '24x7 staff assignment and scheduling',
    icon: '📅',
    price: 1299
  },
  {
    id: 'hr' as ModulePermission,
    name: 'Human Resources',
    description: 'Staffing, performance management, and learning',
    icon: '👥',
    price: 1799
  }
]

export default function EntityCreation({ organizationId, onSuccess, onSkip }: EntityCreationProps) {
  const [organization, setOrganization] = useState<Organisation | null>(null)
  const [formData, setFormData] = useState({
    entityName: '',
    entityType: 'hospital' as 'hospital' | 'clinic' | 'pharmacy' | 'store',
    licenseNumber: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    },
    contactInfo: {
      phone: '',
      email: '',
      website: ''
    },
    operatingHours: {
      monday: { is_open: true, open_time: '09:00', close_time: '18:00' },
      tuesday: { is_open: true, open_time: '09:00', close_time: '18:00' },
      wednesday: { is_open: true, open_time: '09:00', close_time: '18:00' },
      thursday: { is_open: true, open_time: '09:00', close_time: '18:00' },
      friday: { is_open: true, open_time: '09:00', close_time: '18:00' },
      saturday: { is_open: true, open_time: '09:00', close_time: '17:00' },
      sunday: { is_open: false, open_time: '', close_time: '' },
      holidays: []
    }
  })

  const [selectedModules, setSelectedModules] = useState<ModulePermission[]>(['outpatient'])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchOrganization()
  }, [organizationId])

  const fetchOrganization = async () => {
    try {
      console.log('📊 Fetching organization via RPC:', organizationId)

      const { data: response, error } = await supabase
        .rpc('org_master_read', { p_id: organizationId })

      console.log('🏢 Organization fetch response:', { data: response, error })

      if (error) throw error
      if (!response || !response.success) {
        throw new Error(response?.message || 'Failed to load organization')
      }

      setOrganization(response.data)

      // Set available modules based on organization's subscription
      if (response.data?.subscribed_modules) {
        const availableModules = AVAILABLE_MODULES.filter(module =>
          response.data.subscribed_modules.includes(module.id) || module.isCore
        )
        // Auto-select core modules and any already subscribed
        setSelectedModules(availableModules.filter(m => m.isCore).map(m => m.id))
      }
    } catch (err) {
      setError('Failed to load organization details')
    }
  }

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const keys = field.split('.')
      setFormData(prev => {
        const updated = { ...prev }
        let current = updated as any
        for (let i = 0; i < keys.length - 1; i++) {
          current = current[keys[i]]
        }
        current[keys[keys.length - 1]] = value
        return updated
      })
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const handleModuleToggle = (moduleId: ModulePermission) => {
    if (moduleId === 'outpatient') return // Core module cannot be deselected

    setSelectedModules(prev => 
      prev.includes(moduleId)
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    )
  }

  const calculateTotalCost = () => {
    return selectedModules.reduce((total, moduleId) => {
      const module = AVAILABLE_MODULES.find(m => m.id === moduleId)
      return total + (module?.price || 0)
    }, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      // Generate platform ID for entity
      const platformId = generatePlatformId('ENTITY', 'HOSPITAL')

      // Create entity object
      const entityData: Partial<Entity> = {
        platform_id: platformId,
        organisation_id: organizationId,
        name: formData.entityName,
        type: formData.entityType,
        license_number: formData.licenseNumber || undefined,
        address: {
          ...formData.address,
          postal_code: formData.address.postalCode
        } as Address,
        contact_info: formData.contactInfo,
        operating_hours: formData.operatingHours,
        enabled_modules: selectedModules,
        settings: {
          appointment_duration: 30,
          max_appointments_per_day: 50,
          advance_booking_days: 90,
          cancellation_policy: 'Cancellations allowed up to 24 hours before appointment',
          payment_terms: 'Payment due at time of service',
          tax_rate: 18, // GST in India
          currency: 'INR',
          language: 'en',
          timezone: 'Asia/Kolkata'
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      console.log('🚀 Creating entity via RPC function...')

      // Insert entity using RPC function
      const { data: createResponse, error: createError } = await supabase
        .rpc('entity_master_create', {
          p_entity_id: platformId,
          p_organization_id: organizationId,
          p_entity_name: formData.entityName,
          p_entity_type: formData.entityType,
          p_license_number: formData.licenseNumber || null,
          p_address: formData.address.street,
          p_city: formData.address.city,
          p_state: formData.address.state,
          p_postal_code: formData.address.postalCode,
          p_country: formData.address.country,
          p_email: formData.contactInfo.email,
          p_phone: formData.contactInfo.phone,
          p_secondary_phone: formData.contactInfo.alternatePhone || null,
          p_website: formData.contactInfo.website || null,
          p_enabled_modules: selectedModules,
          p_operating_hours: formData.operatingHours,
          p_settings: {
            appointment_duration: 30,
            max_appointments_per_day: 50,
            advance_booking_days: 90,
            cancellation_policy: 'Cancellations allowed up to 24 hours before appointment',
            payment_terms: 'Payment due at time of service',
            tax_rate: 18,
            currency: 'INR',
            language: 'en',
            timezone: 'Asia/Kolkata'
          }
        })

      console.log('📊 Entity creation RPC response:', { data: createResponse, error: createError })

      if (createError) throw new Error(createError.message)
      if (!createResponse || !createResponse.success) {
        throw new Error(createResponse?.message || 'Failed to create entity')
      }

      // Update organization's subscribed modules if new modules were selected
      const newModules = [...new Set([...organization?.subscribed_modules || [], ...selectedModules])]

      if (newModules.length > (organization?.subscribed_modules?.length || 0)) {
        console.log('🔄 Updating organization modules via RPC...')

        const { data: updateResponse, error: updateError } = await supabase
          .rpc('org_master_update', {
            p_id: organizationId,
            p_subscribed_modules: newModules
          })

        if (updateError) {
          console.warn('Failed to update organization modules:', updateError)
        } else {
          console.log('✅ Organization modules updated')
        }
      }

      console.log('✅ Entity created successfully:', createResponse.data)
      onSuccess?.()
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create entity')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!organization) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading organization details...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-xl rounded-lg">
          <div className="px-6 py-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Create Hospital/Clinic Entity
              </h1>
              <p className="text-gray-600">
                Set up your first hospital or clinic under <strong>{organization.name}</strong>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Entity Details */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Entity Details
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Entity Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.entityName}
                      onChange={(e) => handleInputChange('entityName', e.target.value)}
                      className="hms-input w-full"
                      placeholder="Main Branch Hospital"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Entity Type *
                    </label>
                    <select
                      required
                      value={formData.entityType}
                      onChange={(e) => handleInputChange('entityType', e.target.value)}
                      className="hms-input w-full"
                    >
                      <option value="hospital">Hospital</option>
                      <option value="clinic">Clinic</option>
                      <option value="pharmacy">Pharmacy</option>
                      <option value="store">Pet Store</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      License Number
                    </label>
                    <input
                      type="text"
                      value={formData.licenseNumber}
                      onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                      className="hms-input w-full"
                      placeholder="VET-LIC-123456"
                    />
                  </div>
                </div>
              </div>

              {/* Module Selection */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Select Modules for This Entity
                </h2>
                <p className="text-gray-600 mb-6">
                  Choose which modules this entity will have access to. You can add more modules later.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {AVAILABLE_MODULES.map((module) => {
                    const isAvailable = organization.subscribed_modules?.includes(module.id) || module.isCore
                    const isSelected = selectedModules.includes(module.id)
                    
                    return (
                      <div
                        key={module.id}
                        className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                          !isAvailable
                            ? 'border-gray-200 bg-gray-100 cursor-not-allowed opacity-50'
                            : isSelected
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => isAvailable && handleModuleToggle(module.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-2xl">{module.icon}</span>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={!isAvailable || module.isCore}
                            readOnly
                            className="h-4 w-4 text-blue-600"
                          />
                        </div>
                        <h3 className="font-semibold text-sm mb-1">
                          {module.name}
                          {module.isCore && <span className="ml-1 text-xs bg-green-500 text-white px-1 py-0.5 rounded">CORE</span>}
                        </h3>
                        <p className="text-xs text-gray-600 mb-2">{module.description}</p>
                        <p className="text-xs font-semibold">
                          {module.price === 0 ? 'Included' : `₹${module.price}/month`}
                        </p>
                        {!isAvailable && (
                          <p className="text-xs text-red-500 mt-1">
                            Not included in your subscription
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Total Monthly Cost for Selected Modules:</span>
                    <span className="text-xl font-bold text-green-600">
                      ₹{calculateTotalCost().toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    * Pricing shown is for additional modules only. Core modules included in organization subscription.
                  </p>
                </div>
              </div>

              {/* Contact & Address (simplified for entity) */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Entity Contact Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.contactInfo.phone}
                      onChange={(e) => handleInputChange('contactInfo.phone', e.target.value)}
                      className="hms-input w-full"
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.contactInfo.email}
                      onChange={(e) => handleInputChange('contactInfo.email', e.target.value)}
                      className="hms-input w-full"
                      placeholder="mainbranch@abcvet.com"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.address.street}
                      onChange={(e) => handleInputChange('address.street', e.target.value)}
                      className="hms-input w-full"
                      placeholder="123 Main Street, Area Name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.address.city}
                      onChange={(e) => handleInputChange('address.city', e.target.value)}
                      className="hms-input w-full"
                      placeholder="Mumbai"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.address.postalCode}
                      onChange={(e) => handleInputChange('address.postalCode', e.target.value)}
                      className="hms-input w-full"
                      placeholder="400001"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`hms-button ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isSubmitting ? 'Creating Entity...' : 'Create Entity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}