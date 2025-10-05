/**
 * Setup Supabase Storage Buckets
 * Creates the organization-assets bucket for file uploads
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables:')
  console.error('   NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✓' : '✗')
  console.error('   SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '✓' : '✗')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function setupStorage() {
  console.log('🚀 Setting up Supabase Storage...\n')

  try {
    // Check if bucket exists
    const { data: buckets, error: listError } = await supabase.storage.listBuckets()

    if (listError) {
      console.error('❌ Error listing buckets:', listError)
      process.exit(1)
    }

    console.log('📦 Existing buckets:', buckets.map(b => b.name).join(', '))

    const bucketName = 'organization-assets'
    const bucketExists = buckets.some(b => b.name === bucketName)

    if (bucketExists) {
      console.log(`\n✅ Bucket "${bucketName}" already exists`)
    } else {
      console.log(`\n📦 Creating bucket "${bucketName}"...`)

      const { data, error: createError } = await supabase.storage.createBucket(bucketName, {
        public: true,
        fileSizeLimit: 10485760, // 10MB
        allowedMimeTypes: [
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/svg+xml',
          'image/webp',
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]
      })

      if (createError) {
        console.error('❌ Error creating bucket:', createError)
        process.exit(1)
      }

      console.log('✅ Bucket created successfully:', data)
    }

    // Test upload to verify bucket is working (using a valid image type)
    console.log('\n🧪 Testing bucket upload...')
    // Create a minimal valid PNG (1x1 transparent pixel)
    const testFile = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    const testPath = `test-${Date.now()}.png`

    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(testPath, testFile, {
        contentType: 'image/png'
      })

    if (uploadError) {
      console.error('❌ Test upload failed:', uploadError)
      process.exit(1)
    }

    console.log('✅ Test upload successful')

    // Clean up test file
    await supabase.storage.from(bucketName).remove([testPath])
    console.log('✅ Test file cleaned up')

    console.log('\n🎉 Storage setup complete!')
    console.log('\nBucket details:')
    console.log('  Name:', bucketName)
    console.log('  Public:', 'Yes')
    console.log('  Max file size:', '10MB')
    console.log('  Allowed types:', 'Images, PDFs, Word documents')

  } catch (err) {
    console.error('💥 Unexpected error:', err)
    process.exit(1)
  }
}

setupStorage()
