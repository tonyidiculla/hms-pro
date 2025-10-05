/**
 * Organization Registration Component
 * Handles the initial organization setup and registration
 */

'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { generatePlatformId } from '@/utils/platform-id'
import { Organisation, Address, ContactInfo } from '@/types'

export default function OrganizationRegistration() {
  const [formData, setFormData] = useState({
    organizationName: '',
    businessType: '',
    registrationNumber: '',
    taxId: '',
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
    subscriptionTier: 'basic' as 'basic' | 'professional' | 'enterprise'
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev],
          [child]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      // Generate platform ID for organization
      const platformId = generatePlatformId('ORGANISATION', 'HOSPITAL')

      // Create organization object
      const organizationData: Partial<Organisation> = {
        platform_id: platformId,
        name: formData.organizationName,
        business_type: formData.businessType,
        registration_number: formData.registrationNumber || undefined,
        tax_id: formData.taxId || undefined,
        address: formData.address as Address,
        contact_info: formData.contactInfo as ContactInfo,
        subscription_tier: formData.subscriptionTier,
        subscribed_modules: ['outpatient'], // Start with core module
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      // Insert organization into Supabase
      const { data, error: supabaseError } = await supabase
        .from('organisations')
        .insert([organizationData])
        .select()

      if (supabaseError) {
        throw new Error(supabaseError.message)
      }

      // Success - redirect to entity creation
      console.log('Organization created:', data)
      // TODO: Redirect to entity creation page
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create organization')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow-xl rounded-lg">
          <div className="px-6 py-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Register Your Organization
              </h1>
              <p className="text-gray-600">
                Start your journey with HMS Pro - Professional Veterinary Management System
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Organization Details */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Organization Details
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Organization Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.organizationName}
                      onChange={(e) => handleInputChange('organizationName', e.target.value)}
                      className="hms-input w-full"
                      placeholder="ABC Veterinary Services"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Type *
                    </label>
                    <select
                      required
                      value={formData.businessType}
                      onChange={(e) => handleInputChange('businessType', e.target.value)}
                      className="hms-input w-full"
                    >
                      <option value="">Select Business Type</option>
                      <option value="veterinary_clinic">Veterinary Clinic</option>
                      <option value="animal_hospital">Animal Hospital</option>
                      <option value="veterinary_chain">Veterinary Chain</option>
                      <option value="pet_care_center">Pet Care Center</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Registration Number
                    </label>
                    <input
                      type="text"
                      value={formData.registrationNumber}
                      onChange={(e) => handleInputChange('registrationNumber', e.target.value)}
                      className="hms-input w-full"
                      placeholder="REG123456"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tax ID / GST Number
                    </label>
                    <input
                      type="text"
                      value={formData.taxId}
                      onChange={(e) => handleInputChange('taxId', e.target.value)}
                      className="hms-input w-full"
                      placeholder="GST123456789"
                    />
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Address Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      placeholder="123 Main Street"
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
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.address.state}
                      onChange={(e) => handleInputChange('address.state', e.target.value)}
                      className="hms-input w-full"
                      placeholder="Maharashtra"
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

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Country *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.address.country}
                      onChange={(e) => handleInputChange('address.country', e.target.value)}
                      className="hms-input w-full"
                      placeholder="India"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Contact Information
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
                      placeholder="contact@abcvet.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Website
                    </label>
                    <input
                      type="url"
                      value={formData.contactInfo.website}
                      onChange={(e) => handleInputChange('contactInfo.website', e.target.value)}
                      className="hms-input w-full"
                      placeholder="https://www.abcvet.com"
                    />
                  </div>
                </div>
              </div>

              {/* Subscription Tier */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Subscription Plan
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { value: 'basic', name: 'Basic', price: '₹2,999/month', features: ['Outpatient Module', 'Up to 2 entities', 'Basic support'] },
                    { value: 'professional', name: 'Professional', price: '₹7,999/month', features: ['All Basic features', 'Up to 10 entities', 'All modules', 'Priority support'] },
                    { value: 'enterprise', name: 'Enterprise', price: 'Custom pricing', features: ['All Professional features', 'Unlimited entities', 'Custom integrations', '24/7 support'] }
                  ].map((plan) => (
                    <div
                      key={plan.value}
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                        formData.subscriptionTier === plan.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleInputChange('subscriptionTier', plan.value)}
                    >
                      <div className="text-center">
                        <h3 className="font-semibold text-lg">{plan.name}</h3>
                        <p className="text-blue-600 font-bold text-xl mb-3">{plan.price}</p>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {plan.features.map((feature, index) => (
                            <li key={index}>• {feature}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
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
                  {isSubmitting ? 'Creating Organization...' : 'Create Organization'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}