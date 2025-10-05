/**
 * RoleDisplay - Display user roles with proper privilege hierarchy
 */

'use client'

import { useEffect, useState } from 'react'
import { RoleService } from '@/services/RoleService'

interface RoleDisplayProps {
  userId?: string
  profileId?: string
  platformId?: string
  email?: string
  className?: string
}

export default function RoleDisplay({ userId, profileId, platformId, email, className = '' }: RoleDisplayProps) {
  const [userRoles, setUserRoles] = useState<any>({ profile: null, roles: [] })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setIsLoading(true)
        setError(null)

        let data: any = null

        if (platformId) {
          data = await RoleService.getUserRolesByPlatformId(platformId)
        } else if (email) {
          data = await RoleService.getUserRolesByEmail(email)
        } else if (profileId) {
          const roles = await RoleService.getUserRolesByProfileId(profileId)
          data = { profile: null, roles }
        } else if (userId) {
          const roles = await RoleService.getUserRoles(userId)
          data = { profile: null, roles }
        }

        if (data) {
          setUserRoles(data)
        }
      } catch (err) {
        console.error('Error fetching roles:', err)
        setError('Failed to load roles')
      } finally {
        setIsLoading(false)
      }
    }

    if (userId || profileId || platformId || email) {
      fetchRoles()
    }
  }, [userId, profileId, platformId, email])

  if (isLoading) {
    return (
      <div className={`${className}`}>
        <div className="flex items-center space-x-2 text-gray-500">
          <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-sm">Loading roles...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`${className}`}>
        <div className="text-red-600 text-sm">
          ⚠️ {error}
        </div>
      </div>
    )
  }

  if (!userRoles.roles || userRoles.roles.length === 0) {
    return (
      <div className={`${className}`}>
        <div className="text-gray-500 text-sm italic">
          No roles assigned
        </div>
      </div>
    )
  }

  const primaryRole = RoleService.getPrimaryRole(userRoles.roles)
  const allRoleNames = RoleService.getRoleNames(userRoles.roles)

  const getPrivilegeColor = (level: string) => {
    const colorMap: Record<string, string> = {
      'platform_admin': 'from-purple-500 to-pink-600',
      'organization_admin': 'from-blue-500 to-indigo-600',
      'entity_admin': 'from-green-500 to-emerald-600',
      'department_manager': 'from-teal-500 to-cyan-600',
      'management': 'from-orange-500 to-amber-600',
      'medical_practitioner': 'from-red-500 to-rose-600',
      'licensed_professional': 'from-violet-500 to-purple-600',
      'clinical_staff': 'from-blue-400 to-blue-600',
      'operational_staff': 'from-gray-500 to-gray-700',
      'technical_specialist': 'from-indigo-400 to-indigo-600',
      'support_staff': 'from-gray-400 to-gray-600',
      'external_access': 'from-slate-400 to-slate-600'
    }
    return colorMap[level] || 'from-gray-400 to-gray-600'
  }

  const getPrivilegeIcon = (level: string) => {
    if (level === 'platform_admin') return '👑'
    if (level === 'organization_admin') return '🏢'
    if (level === 'entity_admin') return '🏥'
    if (level === 'department_manager') return '📋'
    if (level === 'management') return '💼'
    if (level === 'medical_practitioner') return '🩺'
    if (level === 'licensed_professional') return '⚕️'
    if (level === 'clinical_staff') return '🔬'
    if (level === 'operational_staff') return '⚙️'
    if (level === 'technical_specialist') return '🔧'
    return '👤'
  }

  return (
    <div className={`${className}`}>
      {/* Profile Info */}
      {userRoles.profile && (
        <div className="mb-4 pb-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
              {userRoles.profile.first_name?.[0]}{userRoles.profile.last_name?.[0]}
            </div>
            <div>
              <div className="font-semibold text-gray-900">
                {userRoles.profile.first_name} {userRoles.profile.last_name}
              </div>
              <div className="text-sm text-gray-600">{userRoles.profile.email}</div>
              <div className="text-xs text-gray-500">Platform ID: {userRoles.profile.user_platform_id}</div>
            </div>
          </div>
        </div>
      )}

      {/* Primary Role */}
      {primaryRole && (
        <div className="mb-4">
          <div className={`bg-gradient-to-r ${getPrivilegeColor(primaryRole.privilege_level)} rounded-2xl p-6 text-white shadow-xl`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-3xl">{getPrivilegeIcon(primaryRole.privilege_level)}</span>
              <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold uppercase tracking-wide">
                Primary Role
              </span>
            </div>
            <h3 className="text-2xl font-bold mb-2">{primaryRole.display_name}</h3>
            <div className="text-white/90 text-sm space-y-1">
              <div>Category: {primaryRole.category}</div>
              <div>Privilege: {primaryRole.privilege_level}</div>
              {primaryRole.permissions && Array.isArray(primaryRole.permissions) && (
                <div className="mt-2">
                  <span className="text-white/80 text-xs">
                    {primaryRole.permissions.length} permissions
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* All Roles */}
      {userRoles.roles.length > 1 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">All Assigned Roles ({userRoles.roles.length})</h4>
          <div className="space-y-2">
            {userRoles.roles.map((role: any, index: number) => (
              <div
                key={role.assignment_id || index}
                className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:border-blue-300 transition-all duration-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-lg">{getPrivilegeIcon(role.privilege_level)}</span>
                      <span className="font-semibold text-gray-900">{role.display_name}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {role.role_name}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {role.category} • {role.privilege_level}
                    </div>
                  </div>
                  {role.is_active && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                      Active
                    </span>
                  )}
                </div>
                {role.assigned_at && (
                  <div className="text-xs text-gray-400 mt-2">
                    Assigned: {new Date(role.assigned_at).toLocaleDateString()}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Permissions Summary */}
      {primaryRole && primaryRole.permissions && Array.isArray(primaryRole.permissions) && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <details className="cursor-pointer">
            <summary className="text-sm font-semibold text-gray-700 hover:text-blue-600">
              View Permissions ({primaryRole.permissions.length})
            </summary>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {primaryRole.permissions.slice(0, 20).map((permission: string) => (
                <div key={permission} className="text-xs bg-gray-100 px-2 py-1 rounded">
                  {permission}
                </div>
              ))}
              {primaryRole.permissions.length > 20 && (
                <div className="text-xs text-gray-500 italic col-span-2">
                  +{primaryRole.permissions.length - 20} more...
                </div>
              )}
            </div>
          </details>
        </div>
      )}
    </div>
  )
}
