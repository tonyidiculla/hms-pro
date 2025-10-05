/**
 * Main App Router Component
 * Handles navigation between organization registration, entity creation, and dashboard
 */

'use client'

import { useState } from 'react'
import { useUser } from '@/contexts/UserContext'
import OrganizationRegistration from './OrganizationRegistration'
import EntityCreation from './EntityCreation'
import OrganizationDashboard from './OrganizationDashboard'
import AuthPage from './AuthPage'

type AppState = 'auth' | 'registration' | 'entity-creation' | 'dashboard'

interface AppData {
  organizationId?: string
  step: AppState
}

export default function AppRouter() {
  const { user, isAuthenticated, isLoading } = useUser()
  const [appData, setAppData] = useState<AppData>({
    step: 'auth'
  })

  const handleOrganizationCreated = (organizationId: string) => {
    setAppData({
      organizationId,
      step: 'entity-creation'
    })
  }

  const handleEntityCreated = () => {
    setAppData(prev => ({
      ...prev,
      step: 'dashboard'
    }))
  }

  const handleNavigateToDashboard = () => {
    setAppData(prev => ({
      ...prev,
      step: 'dashboard'
    }))
  }

  const handleAuthSuccess = () => {
    // Redirect to organization page after login
    window.location.href = '/organization'
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl mb-6 animate-pulse">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-2">
            HMS Pro
          </h2>
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    )
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />
  }

  // For demo purposes, you can skip to any step by changing the step value
  // In production, this would be handled by proper routing and authentication

  switch (appData.step) {
    case 'auth':
      return <AuthPage onAuthSuccess={handleAuthSuccess} />
    
    case 'registration':
      return <OrganizationRegistration onSuccess={handleOrganizationCreated} />
    
    case 'entity-creation':
      return (
        <EntityCreation 
          organizationId={appData.organizationId!}
          onSuccess={handleEntityCreated}
          onSkip={handleNavigateToDashboard}
        />
      )
    
    case 'dashboard':
      return (
        <OrganizationDashboard 
          organizationId={appData.organizationId!}
        />
      )
    
    default:
      return <AuthPage onAuthSuccess={handleAuthSuccess} />
  }
}