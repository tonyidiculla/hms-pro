/**
 * Main App Router Component
 * Handles navigation between organization registration, entity creation, and dashboard
 */

'use client'

import { useState } from 'react'
import OrganizationRegistration from './OrganizationRegistration'
import EntityCreation from './EntityCreation'
import OrganizationDashboard from './OrganizationDashboard'

type AppState = 'registration' | 'entity-creation' | 'dashboard'

interface AppData {
  organizationId?: string
  step: AppState
}

export default function AppRouter() {
  const [appData, setAppData] = useState<AppData>({
    step: 'registration'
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

  // For demo purposes, you can skip to any step by changing the step value
  // In production, this would be handled by proper routing and authentication

  switch (appData.step) {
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
      return <OrganizationRegistration onSuccess={handleOrganizationCreated} />
  }
}