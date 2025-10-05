/**
 * Organization Registration - Production Ready
 * Modern design with Tailwind CSS for veterinary practice setup
 */

'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import StandardHeader from './StandardHeader'
import { LocationCurrencyService, LocationCurrency } from '@/services/LocationCurrencyService'
import { StorageService } from '@/services/StorageService'

interface OrganizationRegistrationProps {
  onSuccess: (organizationId: string) => void
}

interface Profile {
  id: string
  user_id: string
  first_name: string
  last_name: string
  email: string
  phone?: string
}

export default function OrganizationRegistration({ onSuccess }: OrganizationRegistrationProps) {
  const [formData, setFormData] = useState({
    organization_name: '',
    brand_name: '',
    email: '',
    phone: '',
    website: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postal_code: '',
    business_registration_number: '',
    vat_gst_number: '',
    incorporation_date: '',
    certificate_of_incorporation_url: '',
    owner_user_id: '',
    manager_user_id: '',
    primary_color: '#006FEE',
    secondary_color: '#17C964',
    accent_color: '#F31260',
    currency: '',
    language: '',
    is_regulated: true,
    licenses: [] as string[],
    accreditations: [] as string[],
    accreditation_details: '',
    logo_url: '',
    notes: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [createdPlatformId, setCreatedPlatformId] = useState<string | null>(null)
  const [currencies, setCurrencies] = useState<Array<{ code: string; name: string; symbol: string }>>([])
  const [countries, setCountries] = useState<Array<{ code: string; name: string }>>([])
  const [languages, setLanguages] = useState<Array<{ code: string; name: string }>>([])
  const [isLoadingData, setIsLoadingData] = useState(true)

  // File upload states
  const [certificateFile, setCertificateFile] = useState<File | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [isUploadingCertificate, setIsUploadingCertificate] = useState(false)
  const [isUploadingLogo, setIsUploadingLogo] = useState(false)

  // User search and selection
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [isLoadingProfiles, setIsLoadingProfiles] = useState(false)
  const [ownerSearchTerm, setOwnerSearchTerm] = useState('')
  const [managerSearchTerm, setManagerSearchTerm] = useState('')
  const [showOwnerDropdown, setShowOwnerDropdown] = useState(false)
  const [showManagerDropdown, setShowManagerDropdown] = useState(false)
  const [selectedOwner, setSelectedOwner] = useState<Profile | null>(null)
  const [selectedManager, setSelectedManager] = useState<Profile | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  // Load location/currency data on mount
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

  // Load current user ID on mount
  useEffect(() => {
    const loadCurrentUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setCurrentUserId(session.user.id)
      }
    }
    loadCurrentUser()
  }, [])

  // Load profiles on mount
  useEffect(() => {
    const loadProfiles = async () => {
      try {
        setIsLoadingProfiles(true)
        console.log('📋 Loading profiles from database...')

        const { data: response, error } = await (supabase as any).rpc('profiles_list', {
          p_limit: 100,
          p_offset: 0
        })

        console.log('👥 Profiles response:', { response, error })

        if (error) throw error
        if (!response || !response.success) {
          throw new Error(response?.message || 'Failed to load profiles')
        }

        setProfiles(response.data || [])
        console.log(`✅ Loaded ${response.data?.length || 0} profiles`)
      } catch (err) {
        console.error('Error loading profiles:', err)
        setError('Failed to load user profiles')
      } finally {
        setIsLoadingProfiles(false)
      }
    }

    loadProfiles()
  }, [])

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

  // Filter profiles based on search term
  const filterProfiles = (searchTerm: string): Profile[] => {
    if (!searchTerm || searchTerm.trim() === '') return profiles
    const term = searchTerm.toLowerCase().trim()
    return profiles.filter(p =>
      p.first_name.toLowerCase().includes(term) ||
      p.last_name.toLowerCase().includes(term) ||
      p.email.toLowerCase().includes(term)
    )
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Handle certificate file upload
  const handleCertificateUpload = async (file: File) => {
    setIsUploadingCertificate(true)
    setError(null)

    try {
      // Use temporary org ID before actual creation
      const tempOrgId = 'temp-' + Date.now()
      const result = await StorageService.uploadCertificate(file, tempOrgId)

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
      // Use temporary org ID before actual creation
      const tempOrgId = 'temp-' + Date.now()
      const result = await StorageService.uploadLogo(file, tempOrgId)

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
      // Validate owner is selected
      if (!selectedOwner || !formData.owner_user_id) {
        throw new Error('Please select an owner from the profiles list')
      }

      const organizationId = crypto.randomUUID()

      console.log('🚀 Creating organization via RPC function...')
      console.log('📋 Organization ID:', organizationId)
      console.log('📝 Form Data:', formData)
      console.log('👤 Selected Owner:', selectedOwner)
      console.log('👤 Selected Manager:', selectedManager)

      // Use RPC function instead of direct table insert
      console.log('⏳ Calling supabase.rpc...')
      const { data, error: rpcError } = await (supabase as any).rpc('org_master_create', {
        p_organization_id: organizationId,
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
        p_owner_user_id: formData.owner_user_id || null,
        p_manager_id: formData.manager_user_id || null,
        p_licenses: formData.licenses.length > 0 ? formData.licenses : [],
        p_accreditations: formData.accreditations.length > 0 ? formData.accreditations : [],
        p_accreditation_details: formData.accreditation_details ? { details: formData.accreditation_details } : null,
        p_is_regulated: formData.is_regulated,
        p_notes: formData.notes || null,
        p_is_active: 'active',
        p_created_by: formData.owner_user_id || null,
        // Color fields
        p_primary_color: formData.primary_color,
        p_secondary_color: formData.secondary_color,
        p_accent_color: formData.accent_color,
        // Logo storage as JSONB
        p_logo_storage: formData.logo_url ? { url: formData.logo_url, type: 'url' } : {}
      })

      console.log('📊 RPC response received')
      console.log('✅ Data:', data)
      console.log('❌ Error:', rpcError)

      if (rpcError) {
        console.error('💥 RPC Error details:', rpcError)
        throw new Error(rpcError.message)
      }
      if (!data || !data.success) {
        console.error('💥 Data validation failed:', data)
        throw new Error(data?.message || 'Failed to create organization')
      }

      console.log('🎉 Organization created successfully!')
      console.log('📧 Organization owner:', selectedOwner?.email || formData.email)
      console.log('👤 Organization manager:', selectedManager?.email || 'None')

      // Capture the platform_id from response
      const platformId = data?.data?.organization_platform_id || null
      setCreatedPlatformId(platformId)
      console.log('🆔 Platform ID:', platformId)

      // Assign Organization Admin role to the owner
      console.log('🔐 Assigning Organization Admin role to owner...')
      const orgAdminRoleId = '4d0f320f-0b01-4680-b20b-fd5d161daf93' // organization_admin role

      const { data: roleAssignmentResponse, error: roleError } = await (supabase as any).rpc('user_to_role_assignment_create', {
        p_user_id: formData.owner_user_id,
        p_platform_role_id: orgAdminRoleId,
        p_assigned_by: formData.owner_user_id,
        p_is_active: true,
        p_expires_at: null,
        p_is_immutable: false
      })

      console.log('👔 Role assignment response:', { roleAssignmentResponse, roleError })

      if (roleError) {
        console.error('❌ Failed to assign role:', roleError)
        throw new Error(`Organization created but failed to assign admin role: ${roleError.message}`)
      }

      if (!roleAssignmentResponse || !roleAssignmentResponse.success) {
        console.error('❌ Role assignment failed:', roleAssignmentResponse)
        throw new Error(`Organization created but failed to assign admin role: ${roleAssignmentResponse?.message || 'Unknown error'}`)
      }

      console.log('✅ Organization Admin role assigned successfully!')

      // Check if the current user is the owner
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        console.log('⚠️ No active session. User needs to sign in.')
        setShowSuccess(true)
        // Don't auto-redirect, let user see the success message
      } else if (session.user.id === formData.owner_user_id) {
        console.log('🔄 Current user is the owner, redirecting to organization page...')
        setIsRedirecting(true)
        // The UserContext will pick up the new role automatically via the auth state change listener
        // Redirect back to organization page
        setTimeout(() => {
          window.location.href = '/organization'
        }, 1500)
        return // Don't set showSuccess, we're redirecting
      } else {
        console.log('ℹ️ Current user is not the owner')
        setShowSuccess(true)
        setTimeout(() => onSuccess(organizationId), 2000)
      }
      
    } catch (err) {
      console.error('💥 Caught error in handleSubmit:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create organization'
      console.error('💥 Error message:', errorMessage)
      setError(errorMessage)
    } finally {
      console.log('🏁 Finished organization creation attempt')
      setIsSubmitting(false)
    }
  }

  if (isRedirecting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-12 text-center max-w-lg w-full border border-gray-200/50">
          <div className="w-20 h-20 mx-auto bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mb-8 animate-spin shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
            🎉 Success!
          </h2>
          <p className="text-gray-600 mb-6 text-lg">
            Organization created and you've been assigned as Organization Admin!
          </p>
          <p className="text-gray-500 text-sm">Redirecting to your organization dashboard...</p>
        </div>
      </div>
    )
  }

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-12 text-center max-w-lg w-full border border-gray-200/50">
          <div className="w-20 h-20 mx-auto bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-8 animate-pulse shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            🎉 Organization Created!
          </h2>
          <p className="text-gray-600 mb-6 text-lg">Your organization has been registered successfully!</p>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-100 mb-6">
            <p className="text-sm font-medium text-gray-700 mb-3">Organization Details:</p>
            {createdPlatformId && (
              <div className="mb-3 p-3 bg-white rounded-lg border-2 border-blue-200">
                <p className="text-xs font-medium text-blue-700 mb-1">Platform ID (Immutable)</p>
                <p className="text-lg font-mono font-bold text-blue-900">{createdPlatformId}</p>
                <p className="text-xs text-gray-500 mt-1">This ID is permanent and cannot be changed</p>
              </div>
            )}
            <p className="text-sm text-gray-600 mb-2">
              <strong>Name:</strong> {formData.organization_name}
            </p>
            <p className="text-sm text-gray-600 mb-2">
              <strong>Owner:</strong> {selectedOwner ? `${selectedOwner.first_name} ${selectedOwner.last_name} (${selectedOwner.email})` : 'Not assigned'}
            </p>
            {selectedManager && (
              <p className="text-sm text-gray-600">
                <strong>Manager:</strong> {selectedManager.first_name} {selectedManager.last_name} ({selectedManager.email})
              </p>
            )}
          </div>
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
            <p className="text-sm font-semibold text-green-800 mb-2">✅ What's Next?</p>
            <p className="text-sm text-green-700 text-left">
              You can now proceed to create entities under this organization and assign modules.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Standardized Header */}
      <StandardHeader showHomeButton={true} context="organization" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <section className="text-center mb-16">
          <h2 className="text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent mb-6">
            Organization Registration
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Create your healthcare organization with a modern, beautiful, and accessible interface
          </p>
        </section>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information Card */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Basic Information</h3>
                  <p className="text-blue-100">Organization details and contact information</p>
                </div>
              </div>
            </div>
            <div className="px-8 py-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    Organization Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.organization_name}
                    onChange={(e) => handleInputChange('organization_name', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="ABC Veterinary Services"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">Brand Name</label>
                  <input
                    type="text"
                    value={formData.brand_name}
                    onChange={(e) => handleInputChange('brand_name', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="ABC Vet"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="contact@abcvet.com"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div className="md:col-span-2 space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">Website URL</label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="https://www.abcvet.com"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Location Information Card */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-8 py-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Location Information</h3>
                  <p className="text-green-100">Physical address and location details</p>
                </div>
              </div>
            </div>
            <div className="px-8 py-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="md:col-span-2 space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    Street Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-green-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="123 Main Street, Suite 100"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-green-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="New York"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    State/Province <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-green-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="NY"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    Postal Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.postal_code}
                    onChange={(e) => handleInputChange('postal_code', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-green-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="10001"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    Country <span className="text-red-500">*</span>
                  </label>
                  {isLoadingData ? (
                    <div className="w-full px-4 py-4 bg-gray-100 border-2 border-gray-200 rounded-2xl flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="ml-2 text-sm text-gray-600">Loading countries...</span>
                    </div>
                  ) : (
                    <select
                      required
                      value={formData.country}
                      onChange={(e) => handleInputChange('country', e.target.value)}
                      className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-green-500 focus:bg-white transition-all duration-300"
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
          </div>

          {/* Business Registration */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-violet-600 px-8 py-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Business Registration</h3>
                  <p className="text-purple-100">Legal and regulatory information</p>
                </div>
              </div>
            </div>
            <div className="px-8 py-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">Business Registration Number</label>
                  <input
                    type="text"
                    value={formData.business_registration_number}
                    onChange={(e) => handleInputChange('business_registration_number', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="REG123456"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">VAT/GST Number</label>
                  <input
                    type="text"
                    value={formData.vat_gst_number}
                    onChange={(e) => handleInputChange('vat_gst_number', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    placeholder="GST123456789"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">Incorporation Date</label>
                  <input
                    type="date"
                    value={formData.incorporation_date}
                    onChange={(e) => handleInputChange('incorporation_date', e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all duration-300"
                  />
                </div>

                <div className="md:col-span-2 space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">Certificate of Incorporation</label>

                  {/* File Upload Section */}
                  <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-6 hover:border-purple-400 transition-all">
                    <div className="text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <div className="mt-4">
                        <label htmlFor="certificate-upload" className="cursor-pointer">
                          <span className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            {isUploadingCertificate ? 'Uploading...' : 'Upload Certificate'}
                          </span>
                          <input
                            id="certificate-upload"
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
                      </div>
                      <p className="mt-2 text-xs text-gray-500">
                        PDF, JPG, PNG, DOC, or DOCX (max 10MB)
                      </p>
                    </div>
                  </div>

                  {/* Show uploaded file or manual URL input */}
                  {certificateFile && (
                    <div className="mt-3 p-4 bg-green-50 border-2 border-green-200 rounded-2xl">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                          className="text-red-600 hover:text-red-800 font-medium text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Or manual URL input */}
                  <div className="mt-3">
                    <p className="text-xs text-gray-600 mb-2">Or enter URL manually:</p>
                    <input
                      type="url"
                      value={formData.certificate_of_incorporation_url}
                      onChange={(e) => handleInputChange('certificate_of_incorporation_url', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all placeholder:text-gray-400"
                      placeholder="https://example.com/documents/certificate.pdf"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">Currency</label>
                  {isLoadingData ? (
                    <div className="w-full px-4 py-4 bg-gray-100 border-2 border-gray-200 rounded-2xl flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="ml-2 text-sm text-gray-600">Loading currencies...</span>
                    </div>
                  ) : (
                    <select
                      value={formData.currency}
                      onChange={(e) => handleInputChange('currency', e.target.value)}
                      className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all duration-300"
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

                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">Language</label>
                  {isLoadingData ? (
                    <div className="w-full px-4 py-4 bg-gray-100 border-2 border-gray-200 rounded-2xl flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="ml-2 text-sm text-gray-600">Loading languages...</span>
                    </div>
                  ) : (
                    <select
                      value={formData.language}
                      onChange={(e) => handleInputChange('language', e.target.value)}
                      className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all duration-300"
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
          </div>

          {/* Compliance & Regulation */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 px-8 py-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Compliance & Regulation</h3>
                  <p className="text-amber-100">Licenses, accreditations, and regulatory information</p>
                </div>
              </div>
            </div>
            <div className="px-8 py-8">
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_regulated}
                      onChange={(e) => handleInputChange('is_regulated', e.target.checked)}
                      className="w-5 h-5 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                    />
                    <span className="text-sm font-semibold text-gray-700">This organization is subject to regulatory oversight</span>
                  </label>
                  <p className="text-xs text-gray-500 ml-8">Check this if your organization requires licenses or regulatory approvals to operate</p>
                </div>

                {formData.is_regulated && (
                  <>
                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-gray-700">Licenses</label>
                      <textarea
                        value={formData.licenses.join('\n')}
                        onChange={(e) => handleInputChange('licenses', e.target.value.split('\n').filter(l => l.trim()))}
                        rows={4}
                        className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-amber-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400 resize-none"
                        placeholder="Enter licenses (one per line)&#10;Example:&#10;Veterinary Practice License - VL123456&#10;Animal Health Permit - AHP789012"
                      />
                      <p className="text-xs text-gray-500">Enter each license on a new line</p>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-gray-700">Accreditations</label>
                      <textarea
                        value={formData.accreditations.join('\n')}
                        onChange={(e) => handleInputChange('accreditations', e.target.value.split('\n').filter(a => a.trim()))}
                        rows={4}
                        className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-amber-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400 resize-none"
                        placeholder="Enter accreditations (one per line)&#10;Example:&#10;American Animal Hospital Association (AAHA)&#10;International Cat Care (iCatCare)"
                      />
                      <p className="text-xs text-gray-500">Enter each accreditation on a new line</p>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-gray-700">Accreditation Details</label>
                      <textarea
                        value={formData.accreditation_details}
                        onChange={(e) => handleInputChange('accreditation_details', e.target.value)}
                        rows={4}
                        className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-amber-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400 resize-none"
                        placeholder="Additional details about accreditations, certifications, or regulatory compliance..."
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Logo & Branding */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Logo & Branding</h3>
                  <p className="text-cyan-100">Organization logo and visual identity</p>
                </div>
              </div>
            </div>
            <div className="px-8 py-8">
              <div className="space-y-6">
                {/* File Upload Section */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Upload Logo</label>
                  <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-6 hover:border-cyan-400 transition-all">
                    <div className="text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div className="mt-4">
                        <label htmlFor="logo-upload" className="cursor-pointer">
                          <span className="inline-flex items-center px-4 py-2 bg-cyan-600 text-white rounded-xl font-medium hover:bg-cyan-700 transition-colors">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            {isUploadingLogo ? 'Uploading...' : 'Upload Logo'}
                          </span>
                          <input
                            id="logo-upload"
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
                      </div>
                      <p className="mt-2 text-xs text-gray-500">
                        JPG, PNG, SVG, or WebP (max 5MB)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Show uploaded file info */}
                {logoFile && (
                  <div className="p-4 bg-green-50 border-2 border-green-200 rounded-2xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                        className="text-red-600 hover:text-red-800 font-medium text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                {/* Logo Preview */}
                {formData.logo_url && (
                  <div className="p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl">
                    <p className="text-sm font-semibold text-gray-700 mb-3">Logo Preview:</p>
                    <div className="flex items-center justify-center p-6 bg-white rounded-xl border-2 border-gray-200">
                      <img
                        src={formData.logo_url}
                        alt="Organization Logo"
                        className="max-h-32 max-w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                          e.currentTarget.parentElement!.innerHTML = '<p class="text-red-500 text-sm">Failed to load logo. Please check the URL.</p>'
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Or manual URL input */}
                <div>
                  <p className="text-xs text-gray-600 mb-2">Or enter logo URL manually:</p>
                  <input
                    type="url"
                    value={formData.logo_url}
                    onChange={(e) => handleInputChange('logo_url', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:bg-white transition-all placeholder:text-gray-400"
                    placeholder="https://example.com/logo.png"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Key Personnel */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 to-blue-600 px-8 py-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Key Personnel</h3>
                  <p className="text-indigo-100">Owner and manager information</p>
                </div>
              </div>
            </div>
            <div className="px-8 py-8 space-y-10">
              {/* Owner */}
              <div>
                <div className="flex items-center mb-6">
                  <div className="w-4 h-4 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-full mr-4"></div>
                  <h4 className="text-xl font-bold text-gray-800">Owner (Required)</h4>
                </div>
                <div className="space-y-3 relative owner-search-container">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-semibold text-gray-700">Search for Owner from Profiles</label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        onChange={(e) => {
                          if (!currentUserId) return

                          const currentUserProfile = profiles.find(p => p.user_id === currentUserId)
                          if (!currentUserProfile) return

                          if (e.target.checked) {
                            setSelectedOwner(currentUserProfile)
                            setOwnerSearchTerm(`${currentUserProfile.first_name} ${currentUserProfile.last_name}`)
                            handleInputChange('owner_user_id', currentUserProfile.user_id)
                            setShowOwnerDropdown(false)
                          } else {
                            setSelectedOwner(null)
                            setOwnerSearchTerm('')
                            handleInputChange('owner_user_id', '')
                          }
                        }}
                        checked={!!selectedOwner && !!currentUserId && selectedOwner.user_id === currentUserId}
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-sm text-indigo-600 font-medium">Assign myself</span>
                    </label>
                  </div>
                  {isLoadingProfiles ? (
                    <div className="w-full px-4 py-4 bg-gray-100 border-2 border-gray-200 rounded-2xl flex items-center justify-center">
                      <span className="text-gray-500">Loading profiles...</span>
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={ownerSearchTerm}
                      onChange={(e) => {
                        setOwnerSearchTerm(e.target.value)
                        setShowOwnerDropdown(true)
                      }}
                      onFocus={() => setShowOwnerDropdown(true)}
                      placeholder="Type name or email..."
                      className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    />
                  )}
                  {selectedOwner && (
                    <div className="mt-2 p-4 bg-indigo-50 border-2 border-indigo-200 rounded-2xl">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-indigo-900">{selectedOwner.first_name} {selectedOwner.last_name}</p>
                          <p className="text-sm text-indigo-600">{selectedOwner.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOwner(null)
                            setOwnerSearchTerm('')
                            handleInputChange('owner_user_id', '')
                          }}
                          className="text-red-500 hover:text-red-700 font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                  {showOwnerDropdown && !selectedOwner && (
                    <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-200 rounded-2xl shadow-xl max-h-64 overflow-y-auto">
                      {filterProfiles(ownerSearchTerm).length === 0 ? (
                        <div className="p-4 text-center text-gray-500">No profiles found</div>
                      ) : (
                        filterProfiles(ownerSearchTerm).map(profile => (
                          <button
                            key={profile.id}
                            type="button"
                            onClick={() => {
                              setSelectedOwner(profile)
                              setOwnerSearchTerm(`${profile.first_name} ${profile.last_name}`)
                              setShowOwnerDropdown(false)
                              handleInputChange('owner_user_id', profile.user_id)
                            }}
                            className="w-full text-left p-4 hover:bg-indigo-50 transition-colors border-b border-gray-100 last:border-b-0"
                          >
                            <p className="font-semibold text-gray-900">{profile.first_name} {profile.last_name}</p>
                            <p className="text-sm text-gray-600">{profile.email}</p>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Manager */}
              <div>
                <div className="flex items-center mb-6">
                  <div className="w-4 h-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full mr-4"></div>
                  <h4 className="text-xl font-bold text-gray-800">Manager (Optional)</h4>
                </div>
                <div className="space-y-3 relative manager-search-container">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-semibold text-gray-700">Search for Manager from Profiles</label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        onChange={(e) => {
                          if (!currentUserId) return

                          const currentUserProfile = profiles.find(p => p.user_id === currentUserId)
                          if (!currentUserProfile) return

                          if (e.target.checked) {
                            setSelectedManager(currentUserProfile)
                            setManagerSearchTerm(`${currentUserProfile.first_name} ${currentUserProfile.last_name}`)
                            handleInputChange('manager_user_id', currentUserProfile.user_id)
                            setShowManagerDropdown(false)
                          } else {
                            setSelectedManager(null)
                            setManagerSearchTerm('')
                            handleInputChange('manager_user_id', '')
                          }
                        }}
                        checked={!!selectedManager && !!currentUserId && selectedManager.user_id === currentUserId}
                        className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                      />
                      <span className="text-sm text-green-600 font-medium">Assign myself</span>
                    </label>
                  </div>
                  {isLoadingProfiles ? (
                    <div className="w-full px-4 py-4 bg-gray-100 border-2 border-gray-200 rounded-2xl flex items-center justify-center">
                      <span className="text-gray-500">Loading profiles...</span>
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={managerSearchTerm}
                      onChange={(e) => {
                        setManagerSearchTerm(e.target.value)
                        setShowManagerDropdown(true)
                      }}
                      onFocus={() => setShowManagerDropdown(true)}
                      placeholder="Type name or email... (optional)"
                      className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-green-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
                    />
                  )}
                  {selectedManager && (
                    <div className="mt-2 p-4 bg-green-50 border-2 border-green-200 rounded-2xl">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-green-900">{selectedManager.first_name} {selectedManager.last_name}</p>
                          <p className="text-sm text-green-600">{selectedManager.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedManager(null)
                            setManagerSearchTerm('')
                            handleInputChange('manager_user_id', '')
                          }}
                          className="text-red-500 hover:text-red-700 font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                  {showManagerDropdown && !selectedManager && (
                    <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-200 rounded-2xl shadow-xl max-h-64 overflow-y-auto">
                      {filterProfiles(managerSearchTerm).length === 0 ? (
                        <div className="p-4 text-center text-gray-500">No profiles found</div>
                      ) : (
                        filterProfiles(managerSearchTerm).map(profile => (
                          <button
                            key={profile.id}
                            type="button"
                            onClick={() => {
                              setSelectedManager(profile)
                              setManagerSearchTerm(`${profile.first_name} ${profile.last_name}`)
                              setShowManagerDropdown(false)
                              handleInputChange('manager_user_id', profile.user_id)
                            }}
                            className="w-full text-left p-4 hover:bg-green-50 transition-colors border-b border-gray-100 last:border-b-0"
                          >
                            <p className="font-semibold text-gray-900">{profile.first_name} {profile.last_name}</p>
                            <p className="text-sm text-gray-600">{profile.email}</p>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Brand Colors */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 px-8 py-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 3v18m0-18a2 2 0 00-2-2h-4a2 2 0 00-2 2v18m8-18v18a2 2 0 01-2 2h-4a2 2 0 01-2-2V3" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Brand Identity</h3>
                  <p className="text-pink-100">Colors and visual identity</p>
                </div>
              </div>
            </div>
            <div className="px-8 py-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {[
                  { label: 'Primary Color', field: 'primary_color', value: formData.primary_color, desc: 'Main brand color' },
                  { label: 'Secondary Color', field: 'secondary_color', value: formData.secondary_color, desc: 'Supporting color' },
                  { label: 'Accent Color', field: 'accent_color', value: formData.accent_color, desc: 'Highlight color' }
                ].map((color) => (
                  <div key={color.field} className="text-center">
                    <label className="block text-lg font-bold text-gray-700 mb-2">{color.label}</label>
                    <p className="text-sm text-gray-500 mb-6">{color.desc}</p>
                    <div className="space-y-6">
                      <div 
                        className="w-24 h-24 rounded-3xl mx-auto border-4 border-white shadow-2xl transition-all duration-300 hover:scale-110 hover:shadow-3xl"
                        style={{ backgroundColor: color.value }}
                      ></div>
                      <input
                        type="color"
                        value={color.value}
                        onChange={(e) => handleInputChange(color.field, e.target.value)}
                        className="w-full h-14 rounded-2xl border-4 border-gray-200 cursor-pointer transition-all duration-300 hover:border-gray-300"
                      />
                      <input
                        type="text"
                        value={color.value}
                        onChange={(e) => handleInputChange(color.field, e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-pink-500 focus:bg-white transition-all duration-300 text-center font-mono text-sm bg-gray-50"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-700 to-gray-800 px-8 py-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Additional Information</h3>
                  <p className="text-gray-300">Notes and special requirements</p>
                </div>
              </div>
            </div>
            <div className="px-8 py-8">
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700">Notes & Comments</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={6}
                  className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-gray-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400 resize-none"
                  placeholder="Any additional information about your organization..."
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50/80 backdrop-blur-xl border-2 border-red-200 rounded-3xl p-8">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-red-500 rounded-2xl flex items-center justify-center">
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-xl font-bold text-red-800">Registration Error</h3>
                  <p className="text-red-700 mt-2">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-6 pb-12">
            <button
              type="button"
              onClick={() => window.location.href = '/organization'}
              disabled={isSubmitting}
              className="px-12 py-5 bg-white border-2 border-gray-300 text-gray-700 text-xl font-bold rounded-3xl hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-4 focus:ring-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <div className="flex items-center justify-center">
                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel
              </div>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative px-16 py-5 bg-gradient-to-r from-blue-500 via-purple-600 to-pink-500 text-white text-xl font-bold rounded-3xl hover:from-blue-600 hover:via-purple-700 hover:to-pink-600 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-500 shadow-2xl transform hover:scale-105 hover:shadow-3xl"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-700 to-pink-600 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative flex items-center justify-center">
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-4 h-7 w-7 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Organization...
                  </>
                ) : (
                  <>
                    <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Create Organization
                  </>
                )}
              </div>
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}