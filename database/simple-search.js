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

async function findUserSimpleWay() {
    console.log('🎯 Searching for H00000001 with simple approach')
    console.log('='.repeat(50))

    try {
        // First, let's try the JSON-based search function which might work
        console.log('🔍 Using search_user_by_platform_id...')
        const { data: searchData, error: searchError } = await supabase.rpc('search_user_by_platform_id', {
            search_id: 'H00000001'
        })

        if (!searchError && searchData && searchData.length > 0) {
            const user = searchData[0]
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
            return
        }

        // Try the sample platform IDs function to see what IDs exist
        console.log('📋 Getting sample platform IDs to see format...')
        const { data: sampleData, error: sampleError } = await supabase.rpc('get_sample_platform_ids')

        if (!sampleError && sampleData && sampleData.length > 0) {
            console.log('✅ Found sample platform IDs:')
            sampleData.forEach(user => {
                const isH1 = user.user_platform_id === 'H00000001'
                const marker = isH1 ? '🎯 ' : '   • '
                console.log(`${marker}${user.user_platform_id}: ${user.first_name} ${user.last_name}`)
            })

            // Check if H00000001 is in the samples
            const h1User = sampleData.find(u => u.user_platform_id === 'H00000001')
            if (h1User) {
                console.log('')
                console.log('🎯 H00000001 found in samples!')
                console.log(`   Name: ${h1User.first_name} ${h1User.last_name}`)
                console.log(`   Email: ${h1User.email}`)
            }
        } else {
            console.log('❌ No sample data available')
        }

        if (searchError) {
            console.log('❌ Search error:', searchError.message)
        } else if (!searchData || searchData.length === 0) {
            console.log('❌ H00000001 not found in search results')
        }

    } catch (error) {
        console.error('❌ Query failed:', error.message)
    }
}

findUserSimpleWay()