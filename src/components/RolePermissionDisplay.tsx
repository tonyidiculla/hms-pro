/**
 * RolePermissionDisplay - Shows user roles and permissions
 * Uses platform_roles and user_to_role_assignment data
 */

'use client'

import { useUser } from '@/contexts/UserContext'
import { RoleService } from '@/services/RoleService'

interface RolePermissionDisplayProps {
    showPermissions?: boolean
    compact?: boolean
}

export default function RolePermissionDisplay({
    showPermissions = false,
    compact = false
}: RolePermissionDisplayProps) {
    const { user } = useUser()

    if (!user) {
        return (
            <div className="p-4 bg-gray-50 rounded-2xl">
                <p className="text-gray-500 text-sm">No user logged in</p>
            </div>
        )
    }

    const roleNames = user.roleAssignments ?
        RoleService.getRoleNames(user.roleAssignments) : [user.role]

    const permissions = user.permissions || {}
    const permissionCount = Object.keys(permissions).length

    if (compact) {
        return (
            <div className="flex items-center space-x-2">
                <div className="flex flex-wrap gap-1">
                    {roleNames.map((roleName, index) => (
                        <span
                            key={index}
                            className="px-2 py-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full text-xs font-medium"
                        >
                            {roleName}
                        </span>
                    ))}
                </div>
                {permissionCount > 0 && (
                    <span className="text-xs text-gray-500">
                        ({permissionCount} permissions)
                    </span>
                )}
            </div>
        )
    }

    return (
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 to-blue-600 px-8 py-6">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-white">User Roles & Permissions</h3>
                        <p className="text-indigo-100">Current user access level</p>
                    </div>
                </div>
            </div>
            <div className="px-8 py-8">
                {/* User Info */}
                <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <span className="text-white text-xl font-bold">
                                {user.name.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div>
                            <h4 className="text-xl font-bold text-gray-900">{user.name}</h4>
                            <p className="text-gray-600">{user.email}</p>
                            {user.organizationName && (
                                <p className="text-sm text-gray-500">{user.organizationName}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Roles */}
                <div className="mb-8">
                    <h5 className="text-lg font-bold text-gray-900 mb-4">Assigned Roles</h5>
                    <div className="flex flex-wrap gap-3">
                        {roleNames.map((roleName, index) => (
                            <div
                                key={index}
                                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-medium shadow-lg"
                            >
                                {roleName}
                            </div>
                        ))}
                    </div>
                    {roleNames.length === 0 && (
                        <p className="text-gray-500">No roles assigned</p>
                    )}
                </div>

                {/* Permissions */}
                {showPermissions && (
                    <div>
                        <h5 className="text-lg font-bold text-gray-900 mb-4">
                            Permissions ({permissionCount})
                        </h5>
                        {permissionCount > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Object.entries(permissions).map(([permission, hasAccess]) => (
                                    <div
                                        key={permission}
                                        className={`flex items-center justify-between p-3 rounded-xl border-2 ${hasAccess
                                                ? 'border-green-200 bg-green-50'
                                                : 'border-red-200 bg-red-50'
                                            }`}
                                    >
                                        <span className="font-medium text-gray-900 capitalize">
                                            {permission.replace(/_/g, ' ')}
                                        </span>
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${hasAccess ? 'bg-green-500' : 'bg-red-500'
                                            }`}>
                                            {hasAccess ? (
                                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                            ) : (
                                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500">No permissions defined</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}