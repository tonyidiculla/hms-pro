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

async function findUserByPlatformId(platformId) {
    console.log(`🔍 Searching for user with platform_id: ${platformId}`)
    console.log('='.repeat(50))

    try {
        // Try using direct table query first
        const { data: directData, error: directError } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_platform_id', platformId)
            .single()

        if (!directError && directData) {
            console.log('✅ User found (direct query):')
            console.log(`   Name: ${directData.first_name} ${directData.last_name}`)
            console.log(`   Email: ${directData.email}`)
            console.log(`   Platform ID: ${directData.user_platform_id}`)
            console.log(`   User ID: ${directData.user_id}`)
            console.log(`   Active: ${directData.is_active}`)
            console.log(`   Created: ${directData.created_at}`)
            return
        }

        // Try RPC function if available
        const { data: rpcData, error: rpcError } = await supabase.rpc('find_user_by_platform_id', {
            platform_id_param: platformId
        })

        if (!rpcError && rpcData && rpcData.length > 0) {
            const user = rpcData[0]
            console.log('✅ User found (RPC function):')
            console.log(`   Name: ${user.first_name} ${user.last_name}`)
            console.log(`   Email: ${user.email}`)
            console.log(`   Platform ID: ${user.user_platform_id}`)
            console.log(`   User ID: ${user.user_id}`)
            console.log(`   Active: ${user.is_active}`)
            console.log(`   Created: ${user.created_at}`)
            return
        }

        // Try searching in master_data schema
        const { data: masterData, error: masterError } = await supabase
            .schema('master_data')
            .from('profiles')
            .select('*')
            .eq('user_platform_id', platformId)
            .single()

        if (!masterError && masterData) {
            console.log('✅ User found (master_data schema):')
            console.log(`   Name: ${masterData.first_name} ${masterData.last_name}`)
            console.log(`   Email: ${masterData.email}`)
            console.log(`   Platform ID: ${masterData.user_platform_id}`)
            console.log(`   User ID: ${masterData.user_id}`)
            console.log(`   Active: ${masterData.is_active}`)
            console.log(`   Created: ${masterData.created_at}`)
            return
        }

        console.log('❌ User not found')
        console.log('   Tried:')
        console.log('   • Direct public.profiles query')
        console.log('   • RPC function find_user_by_platform_id')
        console.log('   • master_data.profiles query')

        // Show available platform IDs for reference
        console.log('')
        console.log('🔍 Available platform IDs (first 5):')
        const { data: sampleData } = await supabase
            .from('profiles')
            .select('user_platform_id, first_name, last_name')
            .limit(5)

        if (sampleData && sampleData.length > 0) {
            sampleData.forEach(user => {
                console.log(`   • ${user.user_platform_id}: ${user.first_name} ${user.last_name}`)
            })
        }

    } catch (error) {
        console.error('❌ Query failed:', error.message)
    }
}

// Get platform ID from command line or use default
const platformId = process.argv[2] || 'H00000001'
findUserByPlatformId(platformId)