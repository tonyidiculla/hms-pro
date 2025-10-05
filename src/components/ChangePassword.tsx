/**
 * ChangePassword - Component for users to change their password
 * Integrates with Supabase Auth
 */

'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useUser } from '@/contexts/UserContext'

interface ChangePasswordProps {
  onSuccess?: () => void
  onCancel?: () => void
}

export default function ChangePassword({ onSuccess, onCancel }: ChangePasswordProps) {
  const { user } = useUser()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(null)

    // Validation
    if (!formData.currentPassword) {
      setError('Please enter your current password')
      setIsLoading(false)
      return
    }

    if (formData.newPassword.length < 6) {
      setError('New password must be at least 6 characters')
      setIsLoading(false)
      return
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('New passwords do not match')
      setIsLoading(false)
      return
    }

    if (formData.currentPassword === formData.newPassword) {
      setError('New password must be different from current password')
      setIsLoading(false)
      return
    }

    try {
      // Check if user has an active session first
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()

      if (sessionError || !session) {
        throw new Error('No active session. Please log in again.')
      }

      console.log('📝 Attempting password update for user:', session.user.email)

      // Update password directly
      const { data, error: updateError } = await supabase.auth.updateUser({
        password: formData.newPassword
      })

      console.log('🔄 Update response:', { data, error: updateError })

      if (updateError) {
        console.error('❌ Password update error:', updateError)

        // Better error messages
        if (updateError.message.includes('session')) {
          throw new Error('Session expired. Please log in again.')
        } else if (updateError.message.includes('not enabled') || updateError.message.includes('disabled')) {
          throw new Error('Password update is disabled on this Supabase instance. Please contact your administrator.')
        } else if (updateError.message.includes('email')) {
          throw new Error('Email confirmation required. Please check your email.')
        }

        throw new Error(updateError.message || 'Failed to update password')
      }

      console.log('✅ Password updated successfully')

      setSuccess('Password changed successfully!')
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })

      // Note: No navigation or callbacks - user can continue using the page

    } catch (err) {
      console.error('💥 Caught error:', err)
      setError(err instanceof Error ? err.message : 'Failed to change password')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError(null)
  }

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/50 overflow-hidden max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 px-8 py-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Change Password</h2>
            <p className="text-purple-100">Update your account password securely</p>
          </div>
        </div>
      </div>

      <div className="px-8 py-8">
        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border-2 border-green-200 rounded-2xl">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-green-700 font-medium">{success}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Current Password */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">
              Current Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              value={formData.currentPassword}
              onChange={(e) => handleInputChange('currentPassword', e.target.value)}
              className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
              placeholder="Enter current password"
              disabled={isLoading}
            />
          </div>

          {/* New Password */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">
              New Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              value={formData.newPassword}
              onChange={(e) => handleInputChange('newPassword', e.target.value)}
              className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
              placeholder="Enter new password (min 6 characters)"
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500">Password must be at least 6 characters long</p>
          </div>

          {/* Confirm New Password */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">
              Confirm New Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 focus:bg-white transition-all duration-300 placeholder:text-gray-400"
              placeholder="Confirm new password"
              disabled={isLoading}
            />
          </div>

          {/* Password Strength Indicator */}
          {formData.newPassword && (
            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-2xl">
              <p className="text-sm text-blue-700 font-medium mb-2">Password Strength:</p>
              <div className="space-y-1">
                <div className="flex items-center text-xs">
                  {formData.newPassword.length >= 6 ? (
                    <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  <span className={formData.newPassword.length >= 6 ? 'text-green-700' : 'text-gray-600'}>
                    At least 6 characters
                  </span>
                </div>
                <div className="flex items-center text-xs">
                  {/[A-Z]/.test(formData.newPassword) ? (
                    <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  <span className={/[A-Z]/.test(formData.newPassword) ? 'text-green-700' : 'text-gray-600'}>
                    Contains uppercase letter (recommended)
                  </span>
                </div>
                <div className="flex items-center text-xs">
                  {/[0-9]/.test(formData.newPassword) ? (
                    <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  <span className={/[0-9]/.test(formData.newPassword) ? 'text-green-700' : 'text-gray-600'}>
                    Contains number (recommended)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-2xl hover:from-purple-600 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Changing Password...
                </div>
              ) : (
                'Change Password'
              )}
            </button>

            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isLoading}
                className="px-8 py-4 bg-gray-200 text-gray-700 font-bold rounded-2xl hover:bg-gray-300 focus:outline-none focus:ring-4 focus:ring-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Security Tips */}
        <div className="mt-8 p-4 bg-gray-50 rounded-2xl">
          <p className="text-xs font-semibold text-gray-700 mb-2">🔒 Security Tips:</p>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Use a unique password that you don't use elsewhere</li>
            <li>• Include a mix of letters, numbers, and symbols</li>
            <li>• Avoid using personal information in your password</li>
            <li>• Consider using a password manager</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
