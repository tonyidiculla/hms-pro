const { createClient } = require('@supabase/supabase-js')
const { readFileSync } = require('fs')

// Load environment variables  
let supabaseUrl, supabaseKey
try {
    const envContent = readFileSync('.env.local', 'utf8')
    const lines = envContent.split('\n')
    for (const line of lines) {
        const [key, ...valueParts] = line.split('=')
        const value = valueParts.join('=').trim()
        if (key === 'NEXT_PUBLIC_SUPABASE_URL') supabaseUrl = value
        else if (key === 'NEXT_PUBLIC_SUPABASE_ANON_KEY') supabaseKey = value
    }
} catch (error) {
    console.error('❌ Env error:', error.message)
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function fixReplicaIdentity() {
    console.log('🔧 Fixing replica identity for profiles table...')
    console.log('='.repeat(50))

    try {
        // The issue is that we need to set replica identity to enable UPDATE/DELETE
        // Since we can't execute DDL via RPC easily, let's try a different approach

        console.log('📋 The profiles table needs REPLICA IDENTITY FULL setting')
        console.log('🔧 This must be done in Supabase SQL Editor with this command:')
        console.log('')
        console.log('   ALTER TABLE master_data.profiles REPLICA IDENTITY FULL;')
        console.log('')
        console.log('📍 Steps to fix:')
        console.log('   1. Go to Supabase Dashboard → SQL Editor')
        console.log('   2. Run: ALTER TABLE master_data.profiles REPLICA IDENTITY FULL;')
        console.log('   3. This enables UPDATE/DELETE operations by using all columns for row identification')
        console.log('')

        // Let's try to test if we can at least see the current setting
        console.log('🧪 Testing a simple profile update to confirm the issue...')

        // First get a test profile
        const { data: profiles, error: readError } = await supabase.rpc('profiles_list', {
            p_limit: 1,
            p_offset: 0
        })

        if (readError) {
            console.error('❌ Could not read profiles:', readError.message)
            return
        }

        if (!profiles || profiles.length === 0) {
            console.log('⚠️ No profiles found to test update')
            return
        }

        const testProfile = profiles[0]
        console.log(`📝 Testing update on profile: ${testProfile.platform_id}`)

        // Try to update it
        const { data: updateResult, error: updateError } = await supabase.rpc('profiles_update', {
            p_user_id: testProfile.user_id,
            p_name: testProfile.name + ' (test)',
            p_email: testProfile.email,
            p_phone: testProfile.phone,
            p_role: testProfile.role,
            p_platform_id: testProfile.platform_id
        })

        if (updateError) {
            console.log('❌ Update failed as expected:', updateError.message)
            console.log('✅ This confirms the replica identity issue')
        } else {
            console.log('✅ Update worked! The issue might be resolved already.')
        }

    } catch (error) {
        console.error('❌ Error:', error.message)
    }
}

fixReplicaIdentity()