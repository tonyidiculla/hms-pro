/**
 * Dashboard Landing Page - For Organization Owners and Managers
 * Features: Tabbed interface for Organizations and Entities
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useUser } from '@/contexts/UserContext'
import StandardHeader from '@/components/StandardHeader'
import EditOrganizationModal from '@/components/EditOrganizationModal'

interface Organization {
  id: string
  organization_id: string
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
  owner_user_id?: string
  manager_id?: string
  primary_color?: string
  secondary_color?: string
  accent_color?: string
  notes?: string
  is_active: string
  created_at: string
}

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

type TabType = 'organizations' | 'entities'

export default function DashboardPage() {
  const router = useRouter()
  const { user, isLoading: userLoading } = useUser()

  const [activeTab, setActiveTab] = useState<TabType>('organizations')
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [entities, setEntities] = useState<Entity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Edit modal state at page level
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/')
      return
    }

    if (user) {
      loadDashboardData()
    }
  }, [user, userLoading, router])

  const loadDashboardData = async () => {
    try {
      setIsLoading(true)
      setError(null)

      console.log('📊 Loading dashboard data...')

      // Load organizations
      const { data: orgsResponse, error: orgsError } = await (supabase as any).rpc('org_master_list', {
        p_limit: 100,
        p_offset: 0
      })

      console.log('🏢 Organizations response:', { orgsResponse, orgsError })

      if (orgsError) throw orgsError
      if (orgsResponse && orgsResponse.success) {
        // Filter to show only 'active' and 'inactive' organizations
        // Hide 'suspended' and 'deleted' (admin-only states)
        const visibleOrgs = (orgsResponse.data || []).filter((org: Organization) =>
          org.is_active === 'active' || org.is_active === 'inactive'
        )
        setOrganizations(visibleOrgs)
        console.log(`✅ Loaded ${visibleOrgs.length} visible organizations (${orgsResponse.data?.length || 0} total)`)
      }

      // Load entities (hospitals)
      const { data: entitiesResponse, error: entitiesError } = await (supabase as any).rpc('hospital_master_list', {
        p_limit: 100,
        p_offset: 0
      })

      console.log('🏥 Entities response:', { entitiesResponse, entitiesError })

      if (entitiesError) throw entitiesError
      if (entitiesResponse && entitiesResponse.success) {
        // Filter out deleted/inactive entities
        const activeEntities = (entitiesResponse.data || []).filter((entity: any) =>
          entity.is_active === 'active' || entity.is_active === true
        )
        setEntities(activeEntities)
        console.log(`✅ Loaded ${activeEntities.length} active entities (${entitiesResponse.data?.length || 0} total)`)
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err)
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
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
            <p className="text-gray-600">Loading dashboard...</p>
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Welcome back, {user?.name ? user.name.charAt(0).toUpperCase() + user.name.slice(1) : ''}!
          </h1>
          <p className="text-gray-600">Manage your organizations and entities</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
          {/* Tab Headers */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('organizations')}
              className={`flex-1 px-6 py-4 text-sm font-semibold transition-all ${
                activeTab === 'organizations'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span>Organizations ({organizations.length})</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('entities')}
              className={`flex-1 px-6 py-4 text-sm font-semibold transition-all ${
                activeTab === 'entities'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span>Entities ({entities.length})</span>
              </div>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'organizations' ? (
              <OrganizationsTab
                organizations={organizations}
                onRefresh={loadDashboardData}
                router={router}
                onEdit={(org) => {
                  setEditingOrg(org)
                  setShowEditModal(true)
                }}
              />
            ) : (
              <EntitiesTab
                entities={entities}
                onRefresh={loadDashboardData}
                router={router}
              />
            )}
          </div>
        </div>
      </main>

      {/* Edit Modal - Rendered at page level, outside all containers */}
      {showEditModal && editingOrg && (
        <EditOrganizationModal
          organization={editingOrg}
          onClose={() => {
            setShowEditModal(false)
            setEditingOrg(null)
          }}
          onSuccess={() => {
            setShowEditModal(false)
            setEditingOrg(null)
            loadDashboardData()
          }}
        />
      )}
    </div>
  )
}

// Organizations Tab Component
function OrganizationsTab({
  organizations,
  onRefresh,
  router,
  onEdit
}: {
  organizations: Organization[]
  onRefresh: () => void
  router: any
  onEdit: (org: Organization) => void
}) {
  const [deletingOrg, setDeletingOrg] = useState<Organization | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [togglingOrgId, setTogglingOrgId] = useState<string | null>(null)
  if (organizations.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Organizations Yet</h3>
        <p className="text-gray-500 mb-6">Get started by creating your first organization</p>
        <button
          onClick={() => router.push('/organization/new')}
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-semibold hover:shadow-lg transition-all"
        >
          Create Organization
        </button>
      </div>
    )
  }


  const handleDelete = (org: Organization) => {
    setDeletingOrg(org)
    setShowDeleteModal(true)
    setDeleteError(null)
  }

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false)
    setDeletingOrg(null)
    setDeleteError(null)
  }

  const toggleStatus = async (org: Organization) => {
    setTogglingOrgId(org.id)

    try {
      const newStatus = org.is_active === 'active' ? 'inactive' : 'active'
      console.log(`🔄 Toggling organization status: ${org.is_active} → ${newStatus}`)

      const { data, error: rpcError } = await supabase.rpc('org_master_update', {
        p_organization_id: org.organization_id,
        p_is_active: newStatus
      })

      if (rpcError) {
        throw new Error(rpcError.message)
      }
      if (!data || !data.success) {
        throw new Error(data?.message || 'Failed to update status')
      }

      console.log('✅ Status toggled successfully')
      onRefresh()
    } catch (err) {
      console.error('💥 Error toggling status:', err)
      alert(err instanceof Error ? err.message : 'Failed to toggle status')
    } finally {
      setTogglingOrgId(null)
    }
  }

  const confirmDelete = async () => {
    if (!deletingOrg) return

    setIsDeleting(true)
    setDeleteError(null)

    try {
      console.log('🗑️ Deleting organization:', {
        id: deletingOrg.id,
        organization_id: deletingOrg.organization_id,
        name: deletingOrg.organization_name
      })

      // Delete sets status to 'deleted' (admin-only state)
      const { data, error: rpcError } = await supabase.rpc('org_master_update', {
        p_organization_id: deletingOrg.organization_id,
        p_is_active: 'deleted'
      })

      console.log('📊 Delete response:', { data, rpcError })

      if (rpcError) {
        throw new Error(rpcError.message)
      }
      if (!data || !data.success) {
        throw new Error(data?.message || 'Failed to delete organization')
      }

      console.log('✅ Organization marked as deleted successfully')
      handleCloseDeleteModal()
      onRefresh()
    } catch (err) {
      console.error('💥 Error deleting organization:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete organization'
      setDeleteError(errorMessage)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Your Organizations</h2>
        <button
          onClick={() => router.push('/organization/new')}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>New Organization</span>
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deletingOrg && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8">
            {/* Warning Icon */}
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            {/* Content */}
            <h3 className="text-2xl font-bold text-gray-900 text-center mb-3">Delete Organization?</h3>
            <p className="text-gray-600 text-center mb-2">
              Are you sure you want to delete <span className="font-semibold text-gray-900">"{deletingOrg.organization_name}"</span>?
            </p>
            <p className="text-sm text-gray-500 text-center mb-6">
              This will deactivate the organization. You can reactivate it later if needed.
            </p>

            {/* Error Message */}
            {deleteError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-700 text-sm">{deleteError}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={handleCloseDeleteModal}
                disabled={isDeleting}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-xl hover:from-red-600 hover:to-red-700 transition-all disabled:opacity-50 flex items-center justify-center"
              >
                {isDeleting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organization</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Platform ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {organizations.map((org) => (
              <tr key={org.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {org.logo_storage && typeof org.logo_storage === 'object' && (org.logo_storage as any).url ? (
                      <img
                        src={(org.logo_storage as any).url}
                        alt={org.organization_name}
                        className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                        onError={(e) => {
                          // Fallback to gradient icon if image fails to load
                          e.currentTarget.style.display = 'none';
                          const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ display: org.logo_storage && typeof org.logo_storage === 'object' && (org.logo_storage as any).url ? 'none' : 'flex' }}
                    >
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{org.organization_name}</div>
                      {org.brand_name && (
                        <div className="text-xs text-gray-500">{org.brand_name}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-xs font-mono font-semibold text-blue-900 bg-blue-50 px-2 py-1 rounded">
                    {(org as any).organization_platform_id || '-'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{org.email}</div>
                  <div className="text-sm text-gray-500">{org.phone}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{org.city}</div>
                  <div className="text-sm text-gray-500">{org.country}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      org.is_active === 'active'
                        ? 'bg-green-100 text-green-800'
                        : org.is_active === 'inactive'
                        ? 'bg-yellow-100 text-yellow-800'
                        : org.is_active === 'suspended'
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {org.is_active}
                    </span>
                    {/* Toggle button for active/inactive only */}
                    {(org.is_active === 'active' || org.is_active === 'inactive') && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleStatus(org)
                        }}
                        disabled={togglingOrgId === org.id}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium disabled:opacity-50"
                        title={org.is_active === 'active' ? 'Deactivate' : 'Activate'}
                      >
                        {togglingOrgId === org.id ? (
                          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(`/organization/${org.organization_id}/entities`)
                    }}
                    className="text-purple-600 hover:text-purple-900 mr-4"
                    title="View entities"
                  >
                    <svg className="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onEdit(org)
                    }}
                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                    title="Edit organization"
                  >
                    <svg className="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(org)
                    }}
                    className="text-red-600 hover:text-red-900 transition-colors"
                    title="Delete organization"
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
  )
}

// Entities Tab Component
function EntitiesTab({
  entities,
  onRefresh,
  router
}: {
  entities: Entity[]
  onRefresh: () => void
  router: any
}) {
  if (entities.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Entities Yet</h3>
        <p className="text-gray-500">Entities will appear here once created within your organizations</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Your Entities</h2>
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
  )
}
