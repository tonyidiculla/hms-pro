/**
 * UserContext - Manages user authentication state and user information
 * Provides user data, role, and authentication methods across the app
 */

'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { RoleService } from '@/services/RoleService'
import { UserToRoleAssignment, PlatformRole } from '@/types/database'

export interface User {
  id: string
  name: string
  email: string
  role: string
  organizationId?: string
  organizationName?: string
  avatar?: string
  roleAssignments?: UserToRoleAssignment[]
  permissions?: Record<string, any>
}

interface UserContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  availableRoles: PlatformRole[]
  login: (userData: User) => void
  logout: () => void
  updateUser: (userData: Partial<User>) => void
  loadUserRoles: (userId: string) => Promise<void>
  hasPermission: (permission: string) => boolean
}

const UserContext = createContext<UserContextType | undefined>(undefined)

interface UserProviderProps {
  children: ReactNode
}

export function UserProvider({ children }: UserProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [availableRoles, setAvailableRoles] = useState<PlatformRole[]>([])

  // Initialize user from Supabase session and listen for auth changes
  useEffect(() => {
    const initializeUser = async () => {
      try {
        // Load available roles from database
        const roles = await RoleService.getAllRoles()
        setAvailableRoles(roles)

        // Check for existing Supabase session
        const { data: { session } } = await supabase.auth.getSession()

        if (session?.user) {
          console.log('✅ Found active Supabase session:', session.user.email)

          // Load user's role assignments
          const roleAssignments = await RoleService.getUserRoles(session.user.id)
          const primaryRole = RoleService.getPrimaryRole(roleAssignments)
          const permissions = RoleService.calculateEffectivePermissions(roleAssignments)

          const userData: User = {
            id: session.user.id,
            name: session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            role: primaryRole?.display_name || primaryRole?.role_name || 'No Role',
            roleAssignments,
            permissions
          }

          setUser(userData)
          localStorage.setItem('hms_user', JSON.stringify(userData))
        } else {
          // Try loading from localStorage as fallback
          const savedUser = localStorage.getItem('hms_user')
          if (savedUser) {
            const userData = JSON.parse(savedUser)
            setUser(userData)

            if (userData.id) {
              await loadUserRoles(userData.id)
            }
          }
        }
      } catch (error) {
        console.error('Error initializing user context:', error)
        localStorage.removeItem('hms_user')
      } finally {
        setIsLoading(false)
      }
    }

    initializeUser()

    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔄 Auth state changed:', event, session?.user?.email)

      if (event === 'SIGNED_IN' && session?.user) {
        // Only reload user data if we don't already have a user (initial sign in)
        // If user already exists, this is likely a re-authentication (e.g., password verification)
        if (!user) {
          const roleAssignments = await RoleService.getUserRoles(session.user.id)
          const primaryRole = RoleService.getPrimaryRole(roleAssignments)
          const permissions = RoleService.calculateEffectivePermissions(roleAssignments)

          const userData: User = {
            id: session.user.id,
            name: session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            role: primaryRole?.display_name || primaryRole?.role_name || 'No Role',
            roleAssignments,
            permissions
          }

          setUser(userData)
          localStorage.setItem('hms_user', JSON.stringify(userData))
        }
      } else if (event === 'USER_UPDATED' && session?.user) {
        // User data updated (e.g., password changed) - no need to reload everything
        console.log('✓ User updated, keeping existing session')
        // Keep existing user data, just update the session
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        localStorage.removeItem('hms_user')
      }
    })

    // Cleanup listener on unmount
    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  const loadUserRoles = async (userId: string) => {
    try {
      const roleAssignments = await RoleService.getUserRoles(userId)
      const permissions = RoleService.calculateEffectivePermissions(roleAssignments)
      const primaryRole = RoleService.getPrimaryRole(roleAssignments)

      if (user) {
        const updatedUser = {
          ...user,
          roleAssignments,
          permissions,
          role: primaryRole?.role_name || user.role
        }
        setUser(updatedUser)
        localStorage.setItem('hms_user', JSON.stringify(updatedUser))
      }
    } catch (error) {
      console.error('Error loading user roles:', error)
    }
  }

  const login = async (userData: User) => {
    setUser(userData)
    localStorage.setItem('hms_user', JSON.stringify(userData))
    
    // Load role assignments after login
    if (userData.id) {
      await loadUserRoles(userData.id)
    }
  }

  const logout = async () => {
    try {
      await supabase.auth.signOut()
    } catch (error) {
      console.error('Error signing out:', error)
    }
    setUser(null)
    localStorage.removeItem('hms_user')
    sessionStorage.clear()
  }

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData }
      setUser(updatedUser)
      localStorage.setItem('hms_user', JSON.stringify(updatedUser))
    }
  }

  const hasPermission = (permission: string): boolean => {
    if (!user?.permissions) return false
    return RoleService.hasPermission(user.permissions, permission)
  }

  const value: UserContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    availableRoles,
    login,
    logout,
    updateUser,
    loadUserRoles,
    hasPermission
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

