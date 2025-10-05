/**
 * Edit Organization Page - Full page edit form
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import StandardHeader from '@/components/StandardHeader'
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

export default function EditOrganizationPage() {
  const router = useRouter()
  const params = useParams()
  const organizationId = params.id as string

  const [organization, setOrganization] = useState<Organization | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadOrganization()
  }, [organizationId])

  const loadOrganization = async () => {
    try {
      setIsLoading(true)
      const { data: orgsResponse, error: orgsError } = await (supabase as any).rpc('org_master_list', {
        p_limit: 100,
        p_offset: 0
      })

      if (orgsError) throw orgsError
      if (!orgsResponse || !orgsResponse.success) {
        throw new Error('Failed to load organizations')
      }

      const org = orgsResponse.data?.find((o: Organization) => o.id === organizationId)
      if (!org) {
        throw new Error('Organization not found')
      }

      setOrganization(org)
    } catch (err) {
      console.error('Error loading organization:', err)
      setError(err instanceof Error ? err.message : 'Failed to load organization')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <StandardHeader context="organization" />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading organization...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !organization) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <StandardHeader context="organization" />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
            <p className="text-gray-600 mb-6">{error || 'Organization not found'}</p>
            <button
              onClick={() => router.push('/organization')}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Back to Organizations
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <StandardHeader
        context="organization"
        showHomeButton={true}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/organization')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Organizations
          </button>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Edit Organization
          </h1>
          <p className="text-gray-600">{organization.organization_name}</p>
        </div>

        {/* Platform ID Display */}
        {organization.organization_platform_id && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border-2 border-blue-200 mb-8">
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

        {/* Edit Form Component - Reuse the modal component content */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 p-8">
          <p className="text-center text-gray-600 py-12">
            Edit form coming soon. For now, please use the inline edit modal.
          </p>
        </div>
      </main>
    </div>
  )
}
