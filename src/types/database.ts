/**
 * Database Types for Supabase Integration
 * Defines types for profiles and organization tables
 */

export interface Profile {
    id: string
    user_id: string
    organization_id?: string
    first_name: string
    last_name: string
    email: string
    phone?: string
    avatar_url?: string
    role: 'admin' | 'manager' | 'veterinarian' | 'technician' | 'receptionist' | 'staff'
    department?: string
    job_title?: string
    employee_id?: string
    license_number?: string
    is_active: boolean
    permissions?: Record<string, any>
    last_login_at?: string
    address?: string
    city?: string
    state?: string
    country?: string
    postal_code?: string
    created_at: string
    updated_at: string
    created_by?: string
    updated_by?: string
}

export interface Organization {
    organization_id: string
    organization_name: string
    brand_name?: string
    email: string
    phone: string
    website?: string
    address: string
    city: string
    state: string
    country: string
    postal_code: string
    business_registration_number?: string
    vat_gst_number?: string
    incorporation_date?: string
    owner_first_name?: string
    owner_last_name?: string
    owner_email?: string
    manager_first_name?: string
    manager_last_name?: string
    manager_email?: string
    primary_color: string
    secondary_color: string
    accent_color: string
    currency: string
    language: string
    is_regulated: boolean
    notes?: string
    created_at: string
    updated_at: string
}

export interface ProfileWithOrganization extends Profile {
    org_master?: Organization
}

export interface PlatformRole {
    role_id: string
    role_name: string
    role_description?: string
    is_active: boolean
    permissions: Record<string, any>
    created_at: string
    updated_at: string
    created_by?: string
    updated_by?: string
}

export interface UserToRoleAssignment {
    assignment_id: string
    user_id: string
    role_id: string
    organization_id?: string
    assigned_by: string
    assigned_at: string
    is_active: boolean
    valid_from?: string
    valid_until?: string
    created_at: string
    updated_at: string
    platform_roles?: PlatformRole
}

export interface UserWithRoles extends Profile {
    platform_roles?: PlatformRole[]
    role_assignments?: UserToRoleAssignment[]
    effective_permissions?: Record<string, any>
}