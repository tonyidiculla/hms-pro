/**
 * Organization Dashboard Component
 * Shows organization overview, entities, and module management
 */

'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Organisation, Entity, ModulePermission } from '@/types'
import { useUser } from '@/contexts/UserContext'
import RoleDisplay from './RoleDisplay'

interface DashboardProps {
  organizationId: string
}

export default function OrganizationDashboard({ organizationId }: DashboardProps) {
  const { user } = useUser()
  const [organization, setOrganization] = useState<Organisation | null>(null)
  const [entities, setEntities] = useState<Entity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [organizationId])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      console.log('📊 Fetching dashboard data via RPC functions for org:', organizationId)

      // Fetch organization details using RPC function
      const { data: orgResponse, error: orgError } = await supabase
        .rpc('org_master_read', { p_id: organizationId })

      console.log('🏢 Organization RPC response:', { data: orgResponse, error: orgError })

      if (orgError) throw orgError
      if (!orgResponse || !orgResponse.success) {
        throw new Error(orgResponse?.message || 'Failed to load organization')
      }
      setOrganization(orgResponse.data)

      // Fetch entities for this organization using RPC function
      const { data: entitiesResponse, error: entitiesError } = await supabase
        .rpc('entity_master_list', {
          p_limit: 100,
          p_offset: 0,
          p_active_only: true
        })

      console.log('🏭 Entities RPC response:', { data: entitiesResponse, error: entitiesError })

      if (entitiesError) throw entitiesError

      // Filter entities by organization_id (since list returns all)
      const allEntities = entitiesResponse?.data || []
      const orgEntities = allEntities.filter((e: any) => e.organization_id === organizationId)
      setEntities(orgEntities)

    } catch (err) {
      console.error('❌ Dashboard data fetch error:', err)
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const getModuleName = (moduleId: ModulePermission): string => {
    const moduleNames: Record<ModulePermission, string> = {
      outpatient: 'Outpatient',
      inpatient: 'Inpatient',
      consulting: 'Consulting',
      operation_theatre: 'Operation Theatre',
      pharmacy: 'Pharmacy',
      facility_management: 'Facility Management',
      purchasing: 'Purchasing',
      finance: 'Finance',
      rostering: 'Rostering',
      hr: 'Human Resources'
    }
    return moduleNames[moduleId] || moduleId
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error || !organization) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Dashboard</h1>
          <p className="text-gray-600">{error || 'Organization not found'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{organization.name}</h1>
              <p className="text-gray-600">
                Organization ID: {organization.platform_id} | 
                Subscription: <span className="capitalize font-semibold">{organization.subscription_tier}</span>
              </p>
            </div>
            <div className="flex space-x-4">
              <button className="hms-button">
                + Create New Entity
              </button>
              <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                Manage Subscription
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="text-3xl mr-4">🏥</div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Entities</p>
                <p className="text-2xl font-bold text-gray-900">{entities.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="text-3xl mr-4">📦</div>
              <div>
                <p className="text-sm font-medium text-gray-600">Subscribed Modules</p>
                <p className="text-2xl font-bold text-gray-900">{organization.subscribed_modules?.length || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="text-3xl mr-4">👥</div>
              <div>
                <p className="text-sm font-medium text-gray-600">Active Users</p>
                <p className="text-2xl font-bold text-gray-900">-</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="text-3xl mr-4">📈</div>
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹-</p>
              </div>
            </div>
          </div>
        </div>

        {/* Current User Roles */}
        {user && (
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Your Roles & Permissions</h2>
            </div>
            <div className="p-6">
              <RoleDisplay
                email={user.email}
                className="max-w-4xl"
              />
            </div>
          </div>
        )}

        {/* Subscribed Modules */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Subscribed Modules</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {organization.subscribed_modules?.map((moduleId) => (
                <div key={moduleId} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">{getModuleName(moduleId)}</h3>
                    <span className="text-green-500 text-sm">Active</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Available to all entities
                  </p>
                </div>
              )) || (
                <div className="col-span-3 text-center py-8 text-gray-500">
                  No modules subscribed yet
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Entities List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Your Entities</h2>
            <button className="hms-button">
              + Add New Entity
            </button>
          </div>
          <div className="p-6">
            {entities.length > 0 ? (
              <div className="grid gap-6">
                {entities.map((entity) => (
                  <div key={entity.platform_id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 mr-3">{entity.name}</h3>
                          <span className="capitalize bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                            {entity.type}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-2">
                          📍 {entity.address?.street}, {entity.address?.city}
                        </p>
                        <p className="text-gray-600 mb-4">
                          📞 {entity.contact_info?.phone} | 📧 {entity.contact_info?.email}
                        </p>
                        
                        {/* Enabled Modules */}
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">Enabled Modules:</p>
                          <div className="flex flex-wrap gap-2">
                            {entity.enabled_modules?.map((moduleId) => (
                              <span key={moduleId} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                                {getModuleName(moduleId)}
                              </span>
                            )) || (
                              <span className="text-gray-500 text-sm">No modules enabled</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">
                          Manage
                        </button>
                        <button className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 text-sm">
                          Settings
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🏥</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No entities created yet</h3>
                <p className="text-gray-600 mb-6">
                  Create your first hospital or clinic entity to start using HMS Pro
                </p>
                <button className="hms-button">
                  Create Your First Entity
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}