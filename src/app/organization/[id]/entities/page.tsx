/**
 * Entities Landing Page - Shows all entities for a specific organization
 * Features: Entity list, create new entity
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useUser } from '@/contexts/UserContext'
import StandardHeader from '@/components/StandardHeader'

interface Entity {
  id: string
  entity_id: string
  organization_id: string
  name: string
  hospital_type: string
  address: string
  country: string
  is_active: boolean
  created_at: string
}

interface Organization {
  id: string
  organization_id: string
  organization_name: string
  organization_platform_id?: string
}

export default function OrganizationEntitiesPage() {
  const router = useRouter()
  const params = useParams()
  const { user, isLoading: userLoading } = useUser()
  const organizationId = params.id as string

  const [organization, setOrganization] = useState<Organization | null>(null)
  const [entities, setEntities] = useState<Entity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/')
      return
    }

    if (user && organizationId) {
      loadData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, userLoading, organizationId])

  const loadData = async () => {
    try {
      setIsLoading(true)
      setError(null)

      console.log('📊 Loading entities for organization:', organizationId)

      // Load organization details first
      const { data: orgsResponse, error: orgError } = await (supabase as any).rpc('org_master_list', {
        p_limit: 1000,
        p_offset: 0
      })

      console.log('🏢 Orgs response:', { orgsResponse, orgError })

      if (orgError) {
        console.error('Organization load error:', orgError)
        throw new Error(`Failed to load organization: ${orgError.message}`)
      }

      if (!orgsResponse || !orgsResponse.success) {
        throw new Error('Failed to load organizations')
      }

      const org = orgsResponse.data.find((o: any) => o.organization_id === organizationId)
      console.log('🔍 Found org:', org)

      if (!org) {
        setError('Organization not found')
        setIsLoading(false)
        return
      }

      setOrganization({
        id: org.id,
        organization_id: org.organization_id,
        organization_name: org.organization_name,
        organization_platform_id: org.organization_platform_id
      })

      // Load entities for this organization
      const { data: entitiesResponse, error: entitiesError } = await (supabase as any).rpc('hospital_master_list', {
        p_limit: 1000,
        p_offset: 0
      })

      console.log('🏥 Entities response:', { entitiesResponse, entitiesError })

      if (entitiesError) {
        console.error('Entities load error:', entitiesError)
        // Don't throw, just set empty entities
        setEntities([])
      } else if (entitiesResponse && entitiesResponse.success) {
        // Filter entities for this organization
        const orgEntities = (entitiesResponse.data || []).filter((entity: any) =>
          entity.organization_id === organizationId && (entity.is_active === 'active' || entity.is_active === true)
        )
        setEntities(orgEntities)
        console.log(`✅ Loaded ${orgEntities.length} entities for organization`)
      } else {
        setEntities([])
      }
    } catch (err) {
      console.error('💥 Error loading data:', err)
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setIsLoading(false)
    }
  }

  if (userLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <StandardHeader context="organization" />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading entities...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <StandardHeader context="organization" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
            <p className="text-red-700">{error}</p>
            <button
              onClick={() => router.push('/organization')}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all"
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
      <StandardHeader context="organization" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/organization')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>Back to Organizations</span>
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                {organization?.organization_name || 'Organization'} - Entities
              </h1>
              {organization?.organization_platform_id && (
                <p className="text-sm text-gray-600">
                  Platform ID: <span className="font-mono font-semibold text-blue-900">{organization.organization_platform_id}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Entities Content */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden p-6">
          {entities.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No Entities Yet</h3>
              <p className="text-gray-500">Entities will appear here once created for this organization</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Entities ({entities.length})</h2>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {entities.map((entity) => (
                      <tr key={entity.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
                              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                              </svg>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{entity.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{entity.hospital_type || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{entity.address || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{entity.country || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            entity.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {entity.is_active ? 'active' : 'inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              alert('Edit functionality coming soon')
                            }}
                            className="text-indigo-600 hover:text-indigo-900 mr-4"
                            title="Edit entity"
                          >
                            <svg className="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              if (confirm(`Are you sure you want to delete "${entity.name}"?`)) {
                                alert('Delete functionality coming soon')
                              }
                            }}
                            className="text-red-600 hover:text-red-900"
                            title="Delete entity"
                          >
                            <svg className="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
