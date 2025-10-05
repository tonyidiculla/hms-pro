const { createClient } = require('@supabase/supabase-js')
const { readFileSync } = require('fs')
const { join } = require('path')

// Load environment variables
let supabaseUrl, supabaseKey

try {
    const envPath = join(process.cwd(), '.env.local')
    const envContent = readFileSync(envPath, 'utf8')

    const lines = envContent.split('\n')
    for (const line of lines) {
        const [key, ...valueParts] = line.split('=')
        const value = valueParts.join('=').trim()

        if (key === 'NEXT_PUBLIC_SUPABASE_URL') {
            supabaseUrl = value
        } else if (key === 'NEXT_PUBLIC_SUPABASE_ANON_KEY') {
            supabaseKey = value
        }
    }
} catch (error) {
    console.error('❌ Could not load environment variables:', error.message)
    process.exit(1)
}

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials in .env.local')
    process.exit(1)
}

// Initialize Supabase client
const supabase = createClient(supabaseUrl, supabaseKey)

async function findH00000001() {
    console.log('🎯 Searching for H00000001 using RPC functions')
    console.log('='.repeat(50))

    try {
        // Use the RPC function to find the user
        console.log('🔍 Searching with find_user_by_platform_id...')
        const { data: userData, error: userError } = await supabase.rpc('find_user_by_platform_id', {
            platform_id_param: 'H00000001'
        })

        if (!userError && userData && userData.length > 0) {
            const user = userData[0]
            console.log('✅ FOUND H00000001!')
            console.log('')
            console.log('👤 User Details:')
            console.log(`   Name: ${user.first_name} ${user.last_name}`)
            console.log(`   Email: ${user.email}`)
            console.log(`   Platform ID: ${user.user_platform_id}`)
            console.log(`   User ID: ${user.user_id}`)
            console.log(`   Organization ID: ${user.organization_id || 'None'}`)
            console.log(`   Active: ${user.is_active}`)
            console.log(`   Created: ${user.created_at}`)
            console.log(`   Updated: ${user.updated_at}`)

            // Get role information
            console.log('')
            console.log('🎭 Role Information:')
            const { data: roleData, error: roleError } = await supabase.rpc('get_user_with_roles', {
                platform_id_param: 'H00000001'
            })

            if (!roleError && roleData && roleData.length > 0) {
                roleData.forEach(role => {
                    if (role.role_name) {
                        console.log(`   • Role: ${role.role_name} (ID: ${role.role_id})`)
                        console.log(`     Assigned: ${role.assigned_at}`)
                    }
                })
            } else {
                console.log('   • No roles assigned')
            }

        } else if (userError) {
            console.log('❌ RPC function error:', userError.message)
        } else {
            console.log('❌ H00000001 not found in the database')

            // Show some sample platform IDs
            console.log('')
            console.log('📋 Sample platform IDs in database:')
            const { data: sampleData, error: sampleError } = await supabase.rpc('get_sample_platform_ids')

            if (!sampleError && sampleData && sampleData.length > 0) {
                sampleData.forEach(user => {
                    console.log(`   • ${user.user_platform_id}: ${user.first_name} ${user.last_name}`)
                })
            }
        }

    } catch (error) {
        console.error('❌ Search failed:', error.message)
    }
}

findH00000001()