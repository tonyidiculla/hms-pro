/**
 * Role Service - Handles role management and privilege checking
 * 
 * IMPORTANT: This service accesses master_data schema tables:
 * - master_data.platform_roles (role definitions)
 * - master_data.user_to_role_assignment (user role mappings)
 * 
 * Note: Custom schemas are accessed through exposed views or RPC functions
 * Platform ID format for users: user_platform_id (e.g., H00000001)
 */

import { supabase } from '@/lib/supabase'
import { PlatformRole, UserToRoleAssignment, UserWithRoles } from '@/types/database'

export class RoleService {
  /**
   * Fetch all available platform roles
   * Accesses: master_data.platform_roles (via exposed view/table)
   */
  static async getAllRoles(): Promise<PlatformRole[]> {
    try {
      console.log('📋 Fetching all roles via RPC...')

      const { data: response, error } = await supabase
        .rpc('roles_master_list', {
          p_limit: 100,
          p_offset: 0
        })

      console.log('🎭 Roles list RPC response:', { data: response, error })

      if (error) throw error
      if (!response || !response.success) {
        throw new Error(response?.message || 'Failed to fetch roles')
      }

      // Filter active roles on the client side
      const roles = response.data || []
      return roles.filter((role: any) => role.is_active !== false)
    } catch (error) {
      console.error('Error fetching platform roles:', error)
      return []
    }
  }

  /**
   * Get user's role assignments with role details using correct RPC function
   * Uses profiles.user_id to match with user_to_role_assignment.user_id
   */
  static async getUserRoles(userId: string): Promise<UserToRoleAssignment[]> {
    try {
      // Use the new RPC function that correctly joins profiles -> user_to_role_assignment -> roles_master
      const { data, error } = await supabase.rpc('get_user_roles_by_user_id', {
        p_user_id: userId
      })

      if (error) throw error

      if (!data || data.error) {
        console.error('Error in getUserRoles RPC:', data?.error)
        return []
      }

      // Transform the response to match UserToRoleAssignment type
      return data.roles || []
    } catch (error) {
      console.error('Error fetching user roles:', error)
      return []
    }
  }

  /**
   * Get user roles by profile ID
   */
  static async getUserRolesByProfileId(profileId: string): Promise<UserToRoleAssignment[]> {
    try {
      const { data, error } = await supabase.rpc('get_user_roles_by_profile_id', {
        p_profile_id: profileId
      })

      if (error) throw error

      if (!data || data.error) {
        console.error('Error in getUserRolesByProfileId RPC:', data?.error)
        return []
      }

      return data.roles || []
    } catch (error) {
      console.error('Error fetching user roles by profile ID:', error)
      return []
    }
  }

  /**
   * Get user roles by platform ID (e.g., H00000001)
   */
  static async getUserRolesByPlatformId(platformId: string): Promise<any> {
    try {
      const { data, error } = await supabase.rpc('get_user_roles_by_platform_id', {
        p_platform_id: platformId
      })

      if (error) throw error

      if (!data || data.error) {
        console.error('Error in getUserRolesByPlatformId RPC:', data?.error)
        return { profile: null, roles: [] }
      }

      return data
    } catch (error) {
      console.error('Error fetching user roles by platform ID:', error)
      return { profile: null, roles: [] }
    }
  }

  /**
   * Get user roles by email
   */
  static async getUserRolesByEmail(email: string): Promise<any> {
    try {
      const { data, error } = await supabase.rpc('get_user_roles_by_email', {
        p_email: email
      })

      if (error) throw error

      if (!data || data.error) {
        console.error('Error in getUserRolesByEmail RPC:', data?.error)
        return { profile: null, roles: [] }
      }

      return data
    } catch (error) {
      console.error('Error fetching user roles by email:', error)
      return { profile: null, roles: [] }
    }
  }

  /**
   * Assign a role to a user
   */
  static async assignRoleToUser(
    userId: string,
    roleId: string,
    organizationId?: string,
    assignedBy?: string
  ): Promise<UserToRoleAssignment | null> {
    try {
      console.log('🎯 Assigning role via RPC:', { userId, roleId, organizationId, assignedBy })

      const { data: response, error } = await supabase
        .rpc('user_to_role_assignment_create', {
          p_user_id: userId,
          p_role_id: roleId,
          p_organization_id: organizationId || null,
          p_entity_id: null,
          p_department_id: null,
          p_assigned_by: assignedBy || userId,
          p_is_primary: false,
          p_effective_from: new Date().toISOString(),
          p_effective_to: null
        })

      console.log('✅ Role assignment RPC response:', { data: response, error })

      if (error) throw error
      if (!response || !response.success) {
        throw new Error(response?.message || 'Failed to assign role')
      }

      return response.data
    } catch (error) {
      console.error('Error assigning role to user:', error)
      return null
    }
  }

  /**
   * Calculate effective permissions for a user based on their roles
   * Works with both old and new role data structures
   */
  static calculateEffectivePermissions(roleAssignments: any[]): Record<string, boolean> {
    const effectivePermissions: Record<string, boolean> = {}

    roleAssignments.forEach(assignment => {
      let permissions: string[] = []

      // Handle new RPC response format
      if (assignment.permissions && Array.isArray(assignment.permissions)) {
        permissions = assignment.permissions
      }
      // Handle old format
      else if (assignment.platform_roles?.permissions) {
        if (Array.isArray(assignment.platform_roles.permissions)) {
          permissions = assignment.platform_roles.permissions
        } else if (typeof assignment.platform_roles.permissions === 'object') {
          permissions = Object.keys(assignment.platform_roles.permissions).filter(
            key => assignment.platform_roles.permissions[key] === true
          )
        }
      }

      // Convert array of permission strings to object with boolean values
      permissions.forEach(permission => {
        effectivePermissions[permission] = true
      })
    })

    return effectivePermissions
  }

  /**
   * Check if user has a specific permission
   */
  static hasPermission(permissions: Record<string, boolean>, permission: string): boolean {
    return permissions[permission] === true
  }

  /**
   * Get user's primary role (highest privilege level)
   */
  static getPrimaryRole(roleAssignments: any[]): any {
    if (!roleAssignments.length) return null

    // Privilege level priority (higher is more important)
    const privilegePriority: Record<string, number> = {
      'platform_admin': 100,
      'organization_admin': 90,
      'entity_admin': 80,
      'department_manager': 70,
      'management': 60,
      'medical_practitioner': 50,
      'licensed_professional': 45,
      'clinical_staff': 40,
      'operational_staff': 30,
      'technical_specialist': 25,
      'support_staff': 20,
      'external_access': 10
    }

    // Sort by privilege level
    const sortedAssignments = [...roleAssignments].sort((a, b) => {
      const aLevel = a.privilege_level || 'support_staff'
      const bLevel = b.privilege_level || 'support_staff'
      return (privilegePriority[bLevel] || 0) - (privilegePriority[aLevel] || 0)
    })

    return sortedAssignments[0] || null
  }

  /**
   * Get all user roles as display names
   */
  static getRoleNames(roleAssignments: any[]): string[] {
    if (!Array.isArray(roleAssignments) || roleAssignments.length === 0) {
      return []
    }

    return roleAssignments
      .map(assignment => {
        // Try display_name first, then role_name, then nested formats
        return assignment.display_name ||
               assignment.role_name ||
               assignment.platform_roles?.display_name ||
               assignment.platform_roles?.role_name ||
               'Unknown Role'
      })
      .filter(name => name && name !== 'Unknown Role') as string[]
  }

  /**
   * Check if user has any of the specified roles
   */
  static hasAnyRole(roleAssignments: any[], roles: string[]): boolean {
    const userRoles = this.getRoleNames(roleAssignments).map(role => role.toLowerCase())
    return roles.some(role => userRoles.includes(role.toLowerCase()))
  }

}