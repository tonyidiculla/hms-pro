/**
 * HMS Pro Supabase Integration Module
 * 
 * This module provides a clean interface between HMS Pro and Supabase,
 * specifically designed to work with the Supabase VS Code extension.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'

export interface UserProfile {
    user_id: string
    first_name: string
    last_name: string
    email: string
    user_platform_id: string
    organization_id?: string
    is_active: boolean
    created_at: string
    updated_at?: string
}

export interface UserRole {
    user_id: string
    first_name: string
    last_name: string
    email: string
    user_platform_id: string
    organization_id?: string
    is_active: boolean
    role_name?: string
    role_id?: string
    assigned_at?: string
}

export interface DatabaseHealth {
    status: string
    timestamp: string
    tables_available: number
    total_key_records: number
    key_tables: {
        profiles_exist: boolean
        roles_exist: boolean
        assignments_exist: boolean
    }
}

export interface ProfileCreateData {
    first_name: string
    last_name: string
    email: string
    user_platform_id: string
    organization_id?: string
    is_active?: boolean
}

export interface ProfileUpdateData {
    first_name?: string
    last_name?: string
    email?: string
    organization_id?: string
    is_active?: boolean
}

export interface ProfileListOptions {
    limit?: number
    offset?: number
    search?: string
    is_active?: boolean
    organization_id?: string
}

export interface ProfileListResponse {
    success: boolean
    data: UserProfile[]
    pagination: {
        total_count: number
        limit: number
        offset: number
        has_more: boolean
    }
    filters: {
        search?: string
        is_active?: boolean
        organization_id?: string
    }
}

export interface CRUDResponse<T = any> {
    success?: boolean
    error?: string
    message?: string
    data?: T
}

export interface PlatformIdType {
    id: string
    category_code: string
    category_name: string
    category_description?: string
    is_active: boolean
    created_at: string
    updated_at: string
    type_code: string
    type_name: string
    type_description?: string
}

export interface PlatformIdTypeCreateData {
    category_code: string
    category_name: string
    type_code: string
    type_name: string
    category_description?: string
    is_active?: boolean
    type_description?: string
}

export interface PlatformIdTypeUpdateData {
    category_code?: string
    category_name?: string
    category_description?: string
    is_active?: boolean
    type_code?: string
    type_name?: string
    type_description?: string
}

export interface PlatformIdTypeListOptions {
    limit?: number
    offset?: number
    category_code?: string
    type_code?: string
    is_active?: boolean
    search?: string
}

export interface PlatformIdTypeListResponse {
    success: boolean
    data: PlatformIdType[]
    pagination: {
        total_count: number
        limit: number
        offset: number
        has_more: boolean
    }
}

export class SupabaseManager {
    private client: SupabaseClient

    constructor() {
        this.client = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://13.204.36.83:8000',
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
        )
    }

    /**
     * Get database health status
     */
    async getHealthStatus(): Promise<DatabaseHealth | null> {
        try {
            const { data, error } = await this.client.rpc('get_master_data_health')

            if (error) {
                console.error('Health check error:', error)
                return null
            }

            return data as DatabaseHealth
        } catch (error) {
            console.error('Health check failed:', error)
            return null
        }
    }

    /**
     * Find user by platform ID
     */
    async findUserByPlatformId(platformId: string): Promise<UserProfile[]> {
        try {
            const { data, error } = await this.client.rpc('find_user_by_platform_id', {
                platform_id_param: platformId
            })

            if (error) {
                console.error('User lookup error:', error)
                return []
            }

            return data as UserProfile[]
        } catch (error) {
            console.error('User lookup failed:', error)
            return []
        }
    }

    /**
     * Get user with role information
     */
    async getUserWithRoles(platformId: string): Promise<UserRole[]> {
        try {
            const { data, error } = await this.client.rpc('get_user_with_roles', {
                platform_id_param: platformId
            })

            if (error) {
                console.error('User roles lookup error:', error)
                return []
            }

            return data as UserRole[]
        } catch (error) {
            console.error('User roles lookup failed:', error)
            return []
        }
    }

    /**
     * List sample users
     */
    async getSampleUsers(limit: number = 10): Promise<UserProfile[]> {
        try {
            const { data, error } = await this.client.rpc('list_user_platform_ids', {
                limit_count: limit
            })

            if (error) {
                console.error('Sample users error:', error)
                return []
            }

            return data as UserProfile[]
        } catch (error) {
            console.error('Sample users failed:', error)
            return []
        }
    }

    /**
     * Get all tables in master_data schema
     */
    async getMasterDataTables() {
        try {
            const { data, error } = await this.client.rpc('get_master_data_tables')

            if (error) {
                console.error('Tables lookup error:', error)
                return []
            }

            return data
        } catch (error) {
            console.error('Tables lookup failed:', error)
            return []
        }
    }

    /**
     * Get table row counts
     */
    async getTableCounts() {
        try {
            const { data, error } = await this.client.rpc('get_master_data_table_counts')

            if (error) {
                console.error('Table counts error:', error)
                return []
            }

            return data
        } catch (error) {
            console.error('Table counts failed:', error)
            return []
        }
    }

    /**
     * Get raw Supabase client for advanced operations
     */
    getClient(): SupabaseClient {
        return this.client
    }

    // ==========================================================================
    // PROFILES CRUD OPERATIONS
    // ==========================================================================

    /**
     * Create a new profile
     */
    async createProfile(profileData: ProfileCreateData): Promise<CRUDResponse<UserProfile>> {
        try {
            const { data, error } = await this.client.rpc('profiles_create', {
                p_first_name: profileData.first_name,
                p_last_name: profileData.last_name,
                p_email: profileData.email,
                p_user_platform_id: profileData.user_platform_id,
                p_organization_id: profileData.organization_id || null,
                p_is_active: profileData.is_active ?? true
            })

            if (error) {
                console.error('Profile creation error:', error)
                return { error: error.message }
            }

            return data as CRUDResponse<UserProfile>
        } catch (error) {
            console.error('Profile creation failed:', error)
            return { error: 'Failed to create profile' }
        }
    }

    /**
     * Read a profile by user ID
     */
    async readProfile(userId: string): Promise<CRUDResponse<UserProfile>> {
        try {
            const { data, error } = await this.client.rpc('profiles_read', {
                p_user_id: userId
            })

            if (error) {
                console.error('Profile read error:', error)
                return { error: error.message }
            }

            return data as CRUDResponse<UserProfile>
        } catch (error) {
            console.error('Profile read failed:', error)
            return { error: 'Failed to read profile' }
        }
    }

    /**
     * Read a profile by platform ID
     */
    async readProfileByPlatformId(platformId: string): Promise<CRUDResponse<UserProfile>> {
        try {
            const { data, error } = await this.client.rpc('profiles_read_by_platform_id', {
                p_platform_id: platformId
            })

            if (error) {
                console.error('Profile read by platform ID error:', error)
                return { error: error.message }
            }

            return data as CRUDResponse<UserProfile>
        } catch (error) {
            console.error('Profile read by platform ID failed:', error)
            return { error: 'Failed to read profile' }
        }
    }

    /**
     * Update a profile
     */
    async updateProfile(userId: string, updateData: ProfileUpdateData): Promise<CRUDResponse<UserProfile>> {
        try {
            const { data, error } = await this.client.rpc('profiles_update', {
                p_user_id: userId,
                p_first_name: updateData.first_name || null,
                p_last_name: updateData.last_name || null,
                p_email: updateData.email || null,
                p_organization_id: updateData.organization_id || null,
                p_is_active: updateData.is_active ?? null
            })

            if (error) {
                console.error('Profile update error:', error)
                return { error: error.message }
            }

            return data as CRUDResponse<UserProfile>
        } catch (error) {
            console.error('Profile update failed:', error)
            return { error: 'Failed to update profile' }
        }
    }

    /**
     * Delete a profile (soft delete by default)
     */
    async deleteProfile(userId: string, hardDelete: boolean = false): Promise<CRUDResponse> {
        try {
            const { data, error } = await this.client.rpc('profiles_delete', {
                p_user_id: userId,
                p_hard_delete: hardDelete
            })

            if (error) {
                console.error('Profile delete error:', error)
                return { error: error.message }
            }

            return data as CRUDResponse
        } catch (error) {
            console.error('Profile delete failed:', error)
            return { error: 'Failed to delete profile' }
        }
    }

    /**
     * List profiles with pagination and filtering
     */
    async listProfiles(options: ProfileListOptions = {}): Promise<ProfileListResponse> {
        try {
            const { data, error } = await this.client.rpc('profiles_list', {
                p_limit: options.limit || 10,
                p_offset: options.offset || 0,
                p_search: options.search || null,
                p_is_active: options.is_active ?? null,
                p_organization_id: options.organization_id || null
            })

            if (error) {
                console.error('Profile list error:', error)
                return {
                    success: false,
                    data: [],
                    pagination: { total_count: 0, limit: 0, offset: 0, has_more: false },
                    filters: {}
                }
            }

            return data as ProfileListResponse
        } catch (error) {
            console.error('Profile list failed:', error)
            return {
                success: false,
                data: [],
                pagination: { total_count: 0, limit: 0, offset: 0, has_more: false },
                filters: {}
            }
        }
    }

    /**
     * Restore a soft-deleted profile
     */
    async restoreProfile(userId: string): Promise<CRUDResponse> {
        try {
            const { data, error } = await this.client.rpc('profiles_restore', {
                p_user_id: userId
            })

            if (error) {
                console.error('Profile restore error:', error)
                return { error: error.message }
            }

            return data as CRUDResponse
        } catch (error) {
            console.error('Profile restore failed:', error)
            return { error: 'Failed to restore profile' }
        }
    }

    // Platform ID Types CRUD Methods

    /**
     * Create a new platform ID type
     */
    async createPlatformIdType(data: PlatformIdTypeCreateData): Promise<CRUDResponse<PlatformIdType>> {
        try {
            const { data: result, error } = await this.client.rpc('platform_id_types_create', {
                p_category_code: data.category_code,
                p_category_name: data.category_name,
                p_type_code: data.type_code,
                p_type_name: data.type_name,
                p_category_description: data.category_description || null,
                p_is_active: data.is_active ?? true,
                p_type_description: data.type_description || null
            })

            if (error) {
                console.error('Platform ID type creation error:', error)
                return { error: error.message }
            }

            return result as CRUDResponse<PlatformIdType>
        } catch (error) {
            console.error('Platform ID type creation failed:', error)
            return { error: 'Failed to create platform ID type' }
        }
    }

    /**
     * Read a platform ID type by ID
     */
    async readPlatformIdType(id: string): Promise<CRUDResponse<PlatformIdType>> {
        try {
            const { data, error } = await this.client.rpc('platform_id_types_read', {
                p_id: id
            })

            if (error) {
                console.error('Platform ID type read error:', error)
                return { error: error.message }
            }

            return data as CRUDResponse<PlatformIdType>
        } catch (error) {
            console.error('Platform ID type read failed:', error)
            return { error: 'Failed to read platform ID type' }
        }
    }

    /**
     * Read a platform ID type by category and type codes
     */
    async readPlatformIdTypeByCodes(categoryCode: string, typeCode: string): Promise<CRUDResponse<PlatformIdType>> {
        try {
            const { data, error } = await this.client.rpc('platform_id_types_read_by_codes', {
                p_category_code: categoryCode,
                p_type_code: typeCode
            })

            if (error) {
                console.error('Platform ID type read by codes error:', error)
                return { error: error.message }
            }

            return data as CRUDResponse<PlatformIdType>
        } catch (error) {
            console.error('Platform ID type read by codes failed:', error)
            return { error: 'Failed to read platform ID type by codes' }
        }
    }

    /**
     * Update a platform ID type
     */
    async updatePlatformIdType(id: string, data: PlatformIdTypeUpdateData): Promise<CRUDResponse<PlatformIdType>> {
        try {
            const { data: result, error } = await this.client.rpc('platform_id_types_update', {
                p_id: id,
                p_category_code: data.category_code || null,
                p_category_name: data.category_name || null,
                p_category_description: data.category_description || null,
                p_is_active: data.is_active ?? null,
                p_type_code: data.type_code || null,
                p_type_name: data.type_name || null,
                p_type_description: data.type_description || null
            })

            if (error) {
                console.error('Platform ID type update error:', error)
                return { error: error.message }
            }

            return result as CRUDResponse<PlatformIdType>
        } catch (error) {
            console.error('Platform ID type update failed:', error)
            return { error: 'Failed to update platform ID type' }
        }
    }

    /**
     * Delete a platform ID type (soft delete by default)
     */
    async deletePlatformIdType(id: string, hardDelete: boolean = false): Promise<CRUDResponse<PlatformIdType>> {
        try {
            const { data, error } = await this.client.rpc('platform_id_types_delete', {
                p_id: id,
                p_hard_delete: hardDelete
            })

            if (error) {
                console.error('Platform ID type delete error:', error)
                return { error: error.message }
            }

            return data as CRUDResponse<PlatformIdType>
        } catch (error) {
            console.error('Platform ID type delete failed:', error)
            return { error: 'Failed to delete platform ID type' }
        }
    }

    /**
     * List platform ID types with pagination and filtering
     */
    async listPlatformIdTypes(options: PlatformIdTypeListOptions = {}): Promise<PlatformIdTypeListResponse> {
        try {
            const { data, error } = await this.client.rpc('platform_id_types_list', {
                p_limit: options.limit || 50,
                p_offset: options.offset || 0,
                p_category_code: options.category_code || null,
                p_type_code: options.type_code || null,
                p_is_active: options.is_active ?? null,
                p_search: options.search || null
            })

            if (error) {
                console.error('Platform ID types list error:', error)
                return {
                    success: false,
                    data: [],
                    pagination: { total_count: 0, limit: 0, offset: 0, has_more: false }
                }
            }

            return data as PlatformIdTypeListResponse
        } catch (error) {
            console.error('Platform ID types list failed:', error)
            return {
                success: false,
                data: [],
                pagination: { total_count: 0, limit: 0, offset: 0, has_more: false }
            }
        }
    }
}

// Export singleton instance
export const supabaseManager = new SupabaseManager()

// Export convenience functions for VS Code extension integration
export const hmsSupabase = {
    // Query functions
    health: () => supabaseManager.getHealthStatus(),
    findUser: (platformId: string) => supabaseManager.findUserByPlatformId(platformId),
    getUserRoles: (platformId: string) => supabaseManager.getUserWithRoles(platformId),
    sampleUsers: (limit?: number) => supabaseManager.getSampleUsers(limit),
    tables: () => supabaseManager.getMasterDataTables(),
    counts: () => supabaseManager.getTableCounts(),

    // CRUD functions
    createProfile: (data: ProfileCreateData) => supabaseManager.createProfile(data),
    readProfile: (userId: string) => supabaseManager.readProfile(userId),
    readProfileByPlatformId: (platformId: string) => supabaseManager.readProfileByPlatformId(platformId),
    updateProfile: (userId: string, data: ProfileUpdateData) => supabaseManager.updateProfile(userId, data),
    deleteProfile: (userId: string, hardDelete?: boolean) => supabaseManager.deleteProfile(userId, hardDelete),
    listProfiles: (options?: ProfileListOptions) => supabaseManager.listProfiles(options),
    restoreProfile: (userId: string) => supabaseManager.restoreProfile(userId),

    // Platform ID Types CRUD functions
    createPlatformIdType: (data: PlatformIdTypeCreateData) => supabaseManager.createPlatformIdType(data),
    readPlatformIdType: (id: string) => supabaseManager.readPlatformIdType(id),
    readPlatformIdTypeByCodes: (categoryCode: string, typeCode: string) => supabaseManager.readPlatformIdTypeByCodes(categoryCode, typeCode),
    updatePlatformIdType: (id: string, data: PlatformIdTypeUpdateData) => supabaseManager.updatePlatformIdType(id, data),
    deletePlatformIdType: (id: string, hardDelete?: boolean) => supabaseManager.deletePlatformIdType(id, hardDelete),
    listPlatformIdTypes: (options?: PlatformIdTypeListOptions) => supabaseManager.listPlatformIdTypes(options),

    // Raw client access
    client: supabaseManager.getClient()
}