/**
 * Edit Organization Modal - Full-featured edit form for organizations
 * Mirrors all fields from the organization registration form
 */

'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { LocationCurrencyService } from '@/services/LocationCurrencyService'
import { StorageService } from '@/services/StorageService'

interface Organization {
  id: string
  organization_id: string
  organization_platform_id?: string
  organization_name: string
  brand_name?: string
  email: string
  phone: string
  website?: string
  address?: string
  city: string
  state?: string
  postal_code?: string
  country: string
  currency?: string
  language?: string
  business_registration_number?: string
  vat_gst_number?: string
  incorporation_date?: string
  certificate_of_incorporation_url?: string
  owner_user_id?: string
  manager_id?: string
  primary_color?: string
  secondary_color?: string
  accent_color?: string
  is_regulated?: boolean
  licenses?: any
  accreditations?: any
  accreditation_details?: any
  logo_storage?: any
  notes?: string
  is_active: string
  created_at: string
}

interface EditOrganizationModalProps {
  organization: Organization
  onClose: () => void
  onSuccess: () => void
}

export default function EditOrganizationModal({
  organization,
  onClose,
  onSuccess
}: EditOrganizationModalProps) {
  const [formData, setFormData] = useState({
    organization_name: organization.organization_name || '',
    brand_name: organization.brand_name || '',
    email: organization.email || '',
    phone: organization.phone || '',
    website: organization.website || '',
    address: organization.address || '',
    city: organization.city || '',
    state: organization.state || '',
    country: organization.country || '',
    postal_code: organization.postal_code || '',
    business_registration_number: organization.business_registration_number || '',
    vat_gst_number: organization.vat_gst_number || '',
    incorporation_date: organization.incorporation_date || '',
    certificate_of_incorporation_url: organization.certificate_of_incorporation_url || '',
    currency: organization.currency || '',
    language: organization.language || '',
    is_regulated: organization.is_regulated || false,
    licenses: Array.isArray(organization.licenses) ? organization.licenses : [],
    accreditations: Array.isArray(organization.accreditations) ? organization.accreditations : [],
    accreditation_details: typeof organization.accreditation_details === 'object' ? organization.accreditation_details?.details || '' : '',
    logo_url: typeof organization.logo_storage === 'object' ? organization.logo_storage?.url || '' : '',
    primary_color: organization.primary_color || '#3b82f6',
    secondary_color: organization.secondary_color || '#64748b',
    accent_color: organization.accent_color || '#8b5cf6',
    notes: organization.notes || ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currencies, setCurrencies] = useState<Array<{ code: string; name: string; symbol: string }>>([])
  const [countries, setCountries] = useState<Array<{ code: string; name: string }>>([])
  const [languages, setLanguages] = useState<Array<{ code: string; name: string }>>([])
  const [isLoadingData, setIsLoadingData] = useState(true)

  // File upload states
  const [certificateFile, setCertificateFile] = useState<File | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [isUploadingCertificate, setIsUploadingCertificate] = useState(false)
  const [isUploadingLogo, setIsUploadingLogo] = useState(false)

  // User search and selection for owner/manager
  const [profiles, setProfiles] = useState<any[]>([])
  const [isLoadingProfiles, setIsLoadingProfiles] = useState(false)
  const [ownerSearchTerm, setOwnerSearchTerm] = useState('')
  const [managerSearchTerm, setManagerSearchTerm] = useState('')
  const [showOwnerDropdown, setShowOwnerDropdown] = useState(false)
  const [showManagerDropdown, setShowManagerDropdown] = useState(false)
  const [selectedOwner, setSelectedOwner] = useState<any>(null)
  const [selectedManager, setSelectedManager] = useState<any>(null)
  const [ownerUserId, setOwnerUserId] = useState<string>(organization.owner_user_id || '')
  const [managerUserId, setManagerUserId] = useState<string>(organization.manager_id || '')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  // Load location/currency data
  useEffect(() => {
    const loadLocationData = async () => {
      try {
        setIsLoadingData(true)
        const [currenciesData, countriesData, languagesData] = await Promise.all([
          LocationCurrencyService.getCurrencies(),
          LocationCurrencyService.getCountries(),
          LocationCurrencyService.getLanguages()
        ])
        setCurrencies(currenciesData)
        setCountries(countriesData)
        setLanguages(languagesData)
      } catch (err) {
        console.error('Error loading location data:', err)
      } finally {
        setIsLoadingData(false)
      }
    }

    loadLocationData()
  }, [])

  // Load current user ID
  useEffect(() => {
    const loadCurrentUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setCurrentUserId(session.user.id)
      }
    }
    loadCurrentUser()
  }, [])

  // Load profiles
  useEffect(() => {
    const loadProfiles = async () => {
      try {
        setIsLoadingProfiles(true)
        const { data: response, error } = await (supabase as any).rpc('profiles_list', {
          p_limit: 100,
          p_offset: 0
        })

        if (error) throw error
        if (!response || !response.success) {
          throw new Error(response?.message || 'Failed to load profiles')
        }

        setProfiles(response.data || [])

        // Set initial selected owner/manager if they exist
        if (organization.owner_user_id) {
          const owner = response.data?.find((p: any) => p.user_id === organization.owner_user_id)
          if (owner) {
            setSelectedOwner(owner)
            setOwnerSearchTerm('')
          }
        }
        if (organization.manager_id) {
          const manager = response.data?.find((p: any) => p.user_id === organization.manager_id)
          if (manager) {
            setSelectedManager(manager)
            setManagerSearchTerm('')
          }
        }
      } catch (err) {
        console.error('Error loading profiles:', err)
      } finally {
        setIsLoadingProfiles(false)
      }
    }

    loadProfiles()
  }, [organization.owner_user_id, organization.manager_id])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('.owner-search-container')) {
        setShowOwnerDropdown(false)
      }
      if (!target.closest('.manager-search-container')) {
        setShowManagerDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Handle certificate file upload
  const handleCertificateUpload = async (file: File) => {
    setIsUploadingCertificate(true)
    setError(null)

    try {
      const result = await StorageService.uploadCertificate(file, organization.organization_id)

      if (result.success && result.url) {
        setCertificateFile(file)
        handleInputChange('certificate_of_incorporation_url', result.url)
        console.log('✅ Certificate uploaded:', result.url)
      } else {
        setError(result.error || 'Failed to upload certificate')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Certificate upload failed')
    } finally {
      setIsUploadingCertificate(false)
    }
  }

  // Handle logo file upload
  const handleLogoUpload = async (file: File) => {
    setIsUploadingLogo(true)
    setError(null)

    try {
      const result = await StorageService.uploadLogo(file, organization.organization_id)

      if (result.success && result.url) {
        setLogoFile(file)
        handleInputChange('logo_url', result.url)
        console.log('✅ Logo uploaded:', result.url)
      } else {
        setError(result.error || 'Failed to upload logo')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Logo upload failed')
    } finally {
      setIsUploadingLogo(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      console.log('🔄 Updating organization:', organization.id)

      const { data, error: rpcError } = await (supabase as any).rpc('org_master_update', {
        p_id: organization.id,
        p_organization_name: formData.organization_name,
        p_brand_name: formData.brand_name || null,
        p_email: formData.email,
        p_phone: formData.phone,
        p_website: formData.website || null,
        p_address: formData.address,
        p_city: formData.city,
        p_state: formData.state,
        p_postal_code: formData.postal_code,
        p_country: formData.country,
        p_currency: formData.currency || 'USD',
        p_language: formData.language || 'English',
        p_business_registration_number: formData.business_registration_number || null,
        p_vat_gst_number: formData.vat_gst_number || null,
        p_incorporation_date: formData.incorporation_date || null,
        p_certificate_of_incorporation_url: formData.certificate_of_incorporation_url || null,
        p_is_regulated: formData.is_regulated,
        p_licenses: formData.licenses.length > 0 ? formData.licenses : [],
        p_accreditations: formData.accreditations.length > 0 ? formData.accreditations : [],
        p_accreditation_details: formData.accreditation_details ? { details: formData.accreditation_details } : null,
        p_logo_storage: formData.logo_url ? { url: formData.logo_url, type: 'url' } : {},
        p_notes: formData.notes || null,
        p_primary_color: formData.primary_color,
        p_secondary_color: formData.secondary_color,
        p_accent_color: formData.accent_color,
        p_owner_user_id: ownerUserId || null,
        p_manager_id: managerUserId || null
      })

      console.log('📊 Update response:', { data, rpcError })

      if (rpcError) {
        throw new Error(rpcError.message)
      }
      if (!data || !data.success) {
        throw new Error(data?.message || 'Failed to update organization')
      }

      console.log('✅ Organization updated successfully!')
      onSuccess()
    } catch (err) {
      console.error('💥 Error updating organization:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to update organization'
      setError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-start justify-center z-50 py-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full mx-4 relative">
        {/* Header - Sticky with rounded top corners */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-6 flex items-center justify-between rounded-t-3xl z-10 shadow-lg">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Edit Organization</h2>
              <p className="text-blue-100">{organization.organization_name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-xl p-2 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Platform ID Display */}
          {organization.organization_platform_id && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border-2 border-blue-200">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-blue-700 mb-1">PLATFORM ID (IMMUTABLE)</p>
                  <p className="text-2xl font-mono font-bold text-blue-900">{organization.organization_platform_id}</p>
                  <p className="text-xs text-gray-600 mt-2">
                    ⚠️ This ID is permanent and cannot be changed
                  </p>
                </div>
                <div className="bg-blue-600 p-2 rounded-lg">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* Basic Information */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Organization Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.organization_name}
                  onChange={(e) => handleInputChange('organization_name', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Brand Name</label>
                <input
                  type="text"
                  value={formData.brand_name}
                  onChange={(e) => handleInputChange('brand_name', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Website</label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
              </div>
              Location Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  State/Province <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Postal Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.postal_code}
                  onChange={(e) => handleInputChange('postal_code', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Country <span className="text-red-500">*</span>
                </label>
                {isLoadingData ? (
                  <div className="w-full px-4 py-3 bg-gray-100 border-2 border-gray-200 rounded-xl flex items-center justify-center">
                    <span className="text-sm text-gray-600">Loading...</span>
                  </div>
                ) : (
                  <select
                    required
                    value={formData.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition-all"
                  >
                    <option value="">Select Country</option>
                    {countries.map((country) => (
                      <option key={country.code} value={country.name}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>

          {/* Business Registration */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              Business Registration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Business Registration Number</label>
                <input
                  type="text"
                  value={formData.business_registration_number}
                  onChange={(e) => handleInputChange('business_registration_number', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">VAT/GST Number</label>
                <input
                  type="text"
                  value={formData.vat_gst_number}
                  onChange={(e) => handleInputChange('vat_gst_number', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Incorporation Date</label>
                <input
                  type="date"
                  value={formData.incorporation_date}
                  onChange={(e) => handleInputChange('incorporation_date', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Currency</label>
                {isLoadingData ? (
                  <div className="w-full px-4 py-3 bg-gray-100 border-2 border-gray-200 rounded-xl flex items-center justify-center">
                    <span className="text-sm text-gray-600">Loading...</span>
                  </div>
                ) : (
                  <select
                    value={formData.currency}
                    onChange={(e) => handleInputChange('currency', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
                  >
                    <option value="">Select Currency</option>
                    {currencies.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name} ({currency.symbol})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Language</label>
                {isLoadingData ? (
                  <div className="w-full px-4 py-3 bg-gray-100 border-2 border-gray-200 rounded-xl flex items-center justify-center">
                    <span className="text-sm text-gray-600">Loading...</span>
                  </div>
                ) : (
                  <select
                    value={formData.language}
                    onChange={(e) => handleInputChange('language', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
                  >
                    <option value="en">English (Default)</option>
                    {languages.map((language) => (
                      <option key={language.code} value={language.code}>
                        {language.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>

          {/* Key Personnel */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              Key Personnel
            </h3>
            <div className="space-y-8">
              {/* Owner */}
              <div className="owner-search-container">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Organization Owner <span className="text-red-500">*</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (!currentUserId) return

                        const currentUserProfile = profiles.find(p => p.user_id === currentUserId)
                        if (!currentUserProfile) return

                        if (e.target.checked) {
                          setSelectedOwner(currentUserProfile)
                          setOwnerUserId(currentUserProfile.user_id)
                          setOwnerSearchTerm('')
                          setShowOwnerDropdown(false)
                        } else {
                          setSelectedOwner(null)
                          setOwnerUserId('')
                          setOwnerSearchTerm('')
                        }
                      }}
                      checked={!!selectedOwner && !!currentUserId && selectedOwner.user_id === currentUserId}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-indigo-600 font-medium">Assign myself</span>
                  </label>
                </div>
                <div className="relative">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={ownerSearchTerm}
                      onChange={(e) => setOwnerSearchTerm(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          setShowOwnerDropdown(true)
                        }
                      }}
                      placeholder="Search by name or email..."
                      className="flex-1 px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOwnerDropdown(true)}
                      className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all"
                    >
                      Go
                    </button>
                  </div>

                  {selectedOwner && (
                    <div className="mt-3 p-4 bg-indigo-50 border-2 border-indigo-200 rounded-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-indigo-900">{selectedOwner.first_name} {selectedOwner.last_name}</p>
                          <p className="text-sm text-indigo-600">{selectedOwner.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOwner(null)
                            setOwnerUserId('')
                            setOwnerSearchTerm('')
                          }}
                          className="text-indigo-600 hover:text-indigo-800"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}

                  {showOwnerDropdown && !selectedOwner && (
                    <div className="absolute z-10 w-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto">
                      {profiles
                        .filter(p =>
                          !ownerSearchTerm ||
                          p.first_name?.toLowerCase().includes(ownerSearchTerm.toLowerCase()) ||
                          p.last_name?.toLowerCase().includes(ownerSearchTerm.toLowerCase()) ||
                          p.email?.toLowerCase().includes(ownerSearchTerm.toLowerCase())
                        )
                        .map((profile) => (
                          <button
                            key={profile.user_id}
                            type="button"
                            onClick={() => {
                              setSelectedOwner(profile)
                              setOwnerUserId(profile.user_id)
                              setOwnerSearchTerm('')
                              setShowOwnerDropdown(false)
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors border-b border-gray-100 last:border-0"
                          >
                            <p className="font-semibold text-gray-900">{profile.first_name} {profile.last_name}</p>
                            <p className="text-sm text-gray-600">{profile.email}</p>
                          </button>
                        ))}
                      {profiles.filter(p =>
                        !ownerSearchTerm ||
                        p.first_name?.toLowerCase().includes(ownerSearchTerm.toLowerCase()) ||
                        p.last_name?.toLowerCase().includes(ownerSearchTerm.toLowerCase()) ||
                        p.email?.toLowerCase().includes(ownerSearchTerm.toLowerCase())
                      ).length === 0 && (
                        <p className="px-4 py-3 text-gray-500 text-center">No profiles found</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Manager */}
              <div className="manager-search-container">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Organization Manager (Optional)
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (!currentUserId) return

                        const currentUserProfile = profiles.find(p => p.user_id === currentUserId)
                        if (!currentUserProfile) return

                        if (e.target.checked) {
                          setSelectedManager(currentUserProfile)
                          setManagerUserId(currentUserProfile.user_id)
                          setManagerSearchTerm('')
                          setShowManagerDropdown(false)
                        } else {
                          setSelectedManager(null)
                          setManagerUserId('')
                          setManagerSearchTerm('')
                        }
                      }}
                      checked={!!selectedManager && !!currentUserId && selectedManager.user_id === currentUserId}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-indigo-600 font-medium">Assign myself</span>
                  </label>
                </div>
                <div className="relative">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={managerSearchTerm}
                      onChange={(e) => setManagerSearchTerm(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          setShowManagerDropdown(true)
                        }
                      }}
                      placeholder="Search by name or email..."
                      className="flex-1 px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowManagerDropdown(true)}
                      className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all"
                    >
                      Go
                    </button>
                  </div>

                  {selectedManager && (
                    <div className="mt-3 p-4 bg-indigo-50 border-2 border-indigo-200 rounded-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-indigo-900">{selectedManager.first_name} {selectedManager.last_name}</p>
                          <p className="text-sm text-indigo-600">{selectedManager.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedManager(null)
                            setManagerUserId('')
                            setManagerSearchTerm('')
                          }}
                          className="text-indigo-600 hover:text-indigo-800"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}

                  {showManagerDropdown && !selectedManager && (
                    <div className="absolute z-10 w-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto">
                      {profiles
                        .filter(p =>
                          !managerSearchTerm ||
                          p.first_name?.toLowerCase().includes(managerSearchTerm.toLowerCase()) ||
                          p.last_name?.toLowerCase().includes(managerSearchTerm.toLowerCase()) ||
                          p.email?.toLowerCase().includes(managerSearchTerm.toLowerCase())
                        )
                        .map((profile) => (
                          <button
                            key={profile.user_id}
                            type="button"
                            onClick={() => {
                              setSelectedManager(profile)
                              setManagerUserId(profile.user_id)
                              setManagerSearchTerm('')
                              setShowManagerDropdown(false)
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors border-b border-gray-100 last:border-0"
                          >
                            <p className="font-semibold text-gray-900">{profile.first_name} {profile.last_name}</p>
                            <p className="text-sm text-gray-600">{profile.email}</p>
                          </button>
                        ))}
                      {profiles.filter(p =>
                        !managerSearchTerm ||
                        p.first_name?.toLowerCase().includes(managerSearchTerm.toLowerCase()) ||
                        p.last_name?.toLowerCase().includes(managerSearchTerm.toLowerCase()) ||
                        p.email?.toLowerCase().includes(managerSearchTerm.toLowerCase())
                      ).length === 0 && (
                        <p className="px-4 py-3 text-gray-500 text-center">No profiles found</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Certificate & Compliance */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              Certificate & Compliance
            </h3>
            <div className="space-y-6">
              {/* Certificate Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Certificate of Incorporation</label>
                <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-amber-400 transition-all">
                  <div className="text-center">
                    <label htmlFor="cert-upload-edit" className="cursor-pointer">
                      <span className="inline-flex items-center px-3 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        {isUploadingCertificate ? 'Uploading...' : 'Upload New Certificate'}
                      </span>
                      <input
                        id="cert-upload-edit"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleCertificateUpload(file)
                        }}
                        className="hidden"
                        disabled={isUploadingCertificate}
                      />
                    </label>
                    <p className="mt-2 text-xs text-gray-500">PDF, JPG, PNG, DOC, or DOCX (max 10MB)</p>
                  </div>
                </div>

                {certificateFile && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-sm font-semibold text-green-900">{certificateFile.name}</p>
                          <p className="text-xs text-green-600">{(certificateFile.size / 1024).toFixed(2)} KB</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCertificateFile(null)
                          handleInputChange('certificate_of_incorporation_url', '')
                        }}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                {formData.certificate_of_incorporation_url && !certificateFile && (
                  <div className="mt-3">
                    <input
                      type="url"
                      value={formData.certificate_of_incorporation_url}
                      onChange={(e) => handleInputChange('certificate_of_incorporation_url', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500"
                      placeholder="Or enter certificate URL"
                    />
                  </div>
                )}
              </div>

              {/* Regulated Checkbox */}
              <div className="space-y-3">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_regulated}
                    onChange={(e) => handleInputChange('is_regulated', e.target.checked)}
                    className="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                  />
                  <span className="text-sm font-semibold text-gray-700">This organization is subject to regulatory oversight</span>
                </label>
              </div>

              {formData.is_regulated && (
                <>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">Licenses</label>
                    <textarea
                      value={formData.licenses.join('\n')}
                      onChange={(e) => handleInputChange('licenses', e.target.value.split('\n').filter((l: string) => l.trim()))}
                      rows={3}
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 resize-none"
                      placeholder="Enter licenses (one per line)"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">Accreditations</label>
                    <textarea
                      value={formData.accreditations.join('\n')}
                      onChange={(e) => handleInputChange('accreditations', e.target.value.split('\n').filter((a: string) => a.trim()))}
                      rows={3}
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 resize-none"
                      placeholder="Enter accreditations (one per line)"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">Accreditation Details</label>
                    <textarea
                      value={formData.accreditation_details}
                      onChange={(e) => handleInputChange('accreditation_details', e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 resize-none"
                      placeholder="Additional compliance details..."
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Logo & Branding */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              Logo & Branding
            </h3>
            <div className="space-y-4">
              {/* Logo Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Organization Logo</label>
                <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-cyan-400 transition-all">
                  <div className="text-center">
                    <label htmlFor="logo-upload-edit" className="cursor-pointer">
                      <span className="inline-flex items-center px-3 py-2 bg-cyan-600 text-white rounded-lg text-sm font-medium hover:bg-cyan-700 transition-colors">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        {isUploadingLogo ? 'Uploading...' : 'Upload New Logo'}
                      </span>
                      <input
                        id="logo-upload-edit"
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/svg+xml,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleLogoUpload(file)
                        }}
                        className="hidden"
                        disabled={isUploadingLogo}
                      />
                    </label>
                    <p className="mt-2 text-xs text-gray-500">JPG, PNG, SVG, or WebP (max 5MB)</p>
                  </div>
                </div>

                {logoFile && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-sm font-semibold text-green-900">{logoFile.name}</p>
                          <p className="text-xs text-green-600">{(logoFile.size / 1024).toFixed(2)} KB</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setLogoFile(null)
                          handleInputChange('logo_url', '')
                        }}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                {formData.logo_url && (
                  <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-xs font-semibold text-gray-700 mb-2">Logo Preview:</p>
                    <div className="flex items-center justify-center p-4 bg-white rounded-lg border border-gray-200">
                      <img
                        src={formData.logo_url}
                        alt="Organization Logo"
                        className="max-h-24 max-w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    </div>
                  </div>
                )}

                {!logoFile && (
                  <div className="mt-3">
                    <input
                      type="url"
                      value={formData.logo_url}
                      onChange={(e) => handleInputChange('logo_url', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-cyan-500"
                      placeholder="Or enter logo URL"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Brand Colors */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 3v18m0-18a2 2 0 00-2-2h-4a2 2 0 00-2 2v18m8-18v18a2 2 0 01-2 2h-4a2 2 0 01-2-2V3" />
                </svg>
              </div>
              Brand Colors
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Primary', field: 'primary_color', value: formData.primary_color },
                { label: 'Secondary', field: 'secondary_color', value: formData.secondary_color },
                { label: 'Accent', field: 'accent_color', value: formData.accent_color }
              ].map((color) => (
                <div key={color.field} className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700 text-center">{color.label}</label>
                  <div
                    className="w-20 h-20 rounded-2xl mx-auto border-4 border-white shadow-lg"
                    style={{ backgroundColor: color.value }}
                  ></div>
                  <input
                    type="color"
                    value={color.value}
                    onChange={(e) => handleInputChange(color.field, e.target.value)}
                    className="w-full h-12 rounded-xl border-2 border-gray-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={color.value}
                    onChange={(e) => handleInputChange(color.field, e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-500 text-center font-mono text-sm bg-gray-50"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              Additional Notes
            </h3>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-500 focus:bg-white transition-all resize-none"
              placeholder="Any additional information..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-8 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 focus:outline-none focus:ring-4 focus:ring-gray-300 disabled:opacity-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-50 transition-all flex items-center"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
