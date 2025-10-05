/**
 * New Organization Page
 * Route: /organization/new
 */

'use client'

import { useRouter } from 'next/navigation'
import OrganizationRegistration from '@/components/OrganizationRegistration'

export default function NewOrganizationPage() {
  const router = useRouter()

  const handleSuccess = (organizationId: string) => {
    console.log('✅ Organization created:', organizationId)
    // Redirect handled by OrganizationRegistration component
  }

  return <OrganizationRegistration onSuccess={handleSuccess} />
}
