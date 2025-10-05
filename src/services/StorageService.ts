/**
 * Storage Service - Handles file uploads to Supabase Storage
 * Supports organization documents, logos, and other assets
 */

import { supabase } from '@/lib/supabase'

export interface UploadResult {
  success: boolean
  url?: string
  path?: string
  error?: string
}

export class StorageService {
  private static readonly BUCKET_NAME = 'organization-assets'
  private static bucketChecked = false

  /**
   * Ensure bucket exists before uploading
   */
  private static async ensureBucket(): Promise<boolean> {
    if (this.bucketChecked) return true

    try {
      const { data: buckets, error } = await supabase.storage.listBuckets()

      if (error) {
        console.error('❌ Error checking buckets:', error)
        return false
      }

      const exists = buckets?.some(b => b.name === this.BUCKET_NAME)

      if (!exists) {
        console.error('⚠️ Storage bucket does not exist. Please run: npm run setup:storage')
        return false
      }

      this.bucketChecked = true
      return true
    } catch (err) {
      console.error('💥 Error checking bucket:', err)
      return false
    }
  }

  /**
   * Upload a file to Supabase Storage
   * @param file - File to upload
   * @param folder - Folder path (e.g., 'logos', 'certificates')
   * @param organizationId - Organization ID for file organization
   */
  static async uploadFile(
    file: File,
    folder: string,
    organizationId: string
  ): Promise<UploadResult> {
    try {
      // Ensure bucket exists
      const bucketReady = await this.ensureBucket()
      if (!bucketReady) {
        return {
          success: false,
          error: 'Storage bucket not configured. Please run: npm run setup:storage'
        }
      }

      // Validate file
      if (!file) {
        return { success: false, error: 'No file provided' }
      }

      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${organizationId}/${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

      console.log('📤 Uploading file:', fileName)
      console.log('📦 File size:', (file.size / 1024).toFixed(2), 'KB')
      console.log('📋 File type:', file.type)

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from(StorageService.BUCKET_NAME)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        console.error('❌ Upload error:', error)
        return { success: false, error: error.message }
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(StorageService.BUCKET_NAME)
        .getPublicUrl(fileName)

      console.log('✅ Upload successful:', urlData.publicUrl)

      return {
        success: true,
        url: urlData.publicUrl,
        path: fileName
      }
    } catch (err) {
      console.error('💥 Upload exception:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Upload failed'
      }
    }
  }

  /**
   * Delete a file from Supabase Storage
   * @param path - File path in storage
   */
  static async deleteFile(path: string): Promise<boolean> {
    try {
      const { error } = await supabase.storage
        .from(StorageService.BUCKET_NAME)
        .remove([path])

      if (error) {
        console.error('❌ Delete error:', error)
        return false
      }

      console.log('✅ File deleted:', path)
      return true
    } catch (err) {
      console.error('💥 Delete exception:', err)
      return false
    }
  }

  /**
   * Upload organization logo
   * @param file - Logo image file
   * @param organizationId - Organization ID
   */
  static async uploadLogo(file: File, organizationId: string): Promise<UploadResult> {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml', 'image/webp']
    if (!validTypes.includes(file.type)) {
      return {
        success: false,
        error: 'Invalid file type. Please upload a JPG, PNG, SVG, or WebP image.'
      }
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return {
        success: false,
        error: 'File too large. Maximum size is 5MB.'
      }
    }

    return this.uploadFile(file, 'logos', organizationId)
  }

  /**
   * Upload organization certificate
   * @param file - Certificate document file
   * @param organizationId - Organization ID
   */
  static async uploadCertificate(file: File, organizationId: string): Promise<UploadResult> {
    // Validate file type
    const validTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
    if (!validTypes.includes(file.type)) {
      return {
        success: false,
        error: 'Invalid file type. Please upload a PDF, JPG, PNG, DOC, or DOCX file.'
      }
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return {
        success: false,
        error: 'File too large. Maximum size is 10MB.'
      }
    }

    return this.uploadFile(file, 'certificates', organizationId)
  }

  /**
   * Get file URL from path
   * @param path - File path in storage
   */
  static getPublicUrl(path: string): string {
    const { data } = supabase.storage
      .from(StorageService.BUCKET_NAME)
      .getPublicUrl(path)

    return data.publicUrl
  }

  /**
   * Check if storage bucket exists, create if not
   */
  static async ensureBucketExists(): Promise<boolean> {
    try {
      // Try to get bucket
      const { data: buckets, error: listError } = await supabase.storage.listBuckets()

      if (listError) {
        console.error('❌ Error listing buckets:', listError)
        return false
      }

      const bucketExists = buckets?.some(b => b.name === StorageService.BUCKET_NAME)

      if (!bucketExists) {
        console.log('📦 Creating storage bucket:', StorageService.BUCKET_NAME)

        // Create bucket
        const { error: createError } = await supabase.storage.createBucket(
          StorageService.BUCKET_NAME,
          {
            public: true,
            fileSizeLimit: 10485760 // 10MB
          }
        )

        if (createError) {
          console.error('❌ Error creating bucket:', createError)
          return false
        }

        console.log('✅ Bucket created successfully')
      }

      return true
    } catch (err) {
      console.error('💥 Bucket check exception:', err)
      return false
    }
  }
}
