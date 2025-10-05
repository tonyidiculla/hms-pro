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

async function deepSearchForH00000001() {
    console.log('🔍 Deep Search for H00000001 in HMS Pro Database')
    console.log('='.repeat(50))

    try {
        // Get table counts
        console.log('📊 Getting table counts...')
        const { data: counts, error: countsError } = await supabase.rpc('get_master_data_table_counts')

        if (!countsError && counts) {
            console.log('✅ Table row counts:')
            counts.forEach(table => {
                console.log(`   • ${table.table_name}: ${table.row_count} records`)
            })
            console.log('')
        }

        // Check profiles table structure
        console.log('🏗️  Checking profiles table structure...')
        const { data: structure, error: structError } = await supabase.rpc('get_master_data_table_structure', {
            table_name_param: 'profiles'
        })

        if (!structError && structure) {
            console.log('✅ Profiles table columns:')
            structure.forEach(col => {
                console.log(`   • ${col.column_name} (${col.data_type}) - Nullable: ${col.is_nullable}`)
            })
            console.log('')
        }

        // Try raw SQL query through RPC if available
        console.log('🔎 Searching for H00000001 across all possible locations...')

        // Check if there are any profiles with platform ID starting with H
        const { data: hUsers, error: hError } = await supabase
            .schema('master_data')
            .from('profiles')
            .select('*')
            .ilike('user_platform_id', 'H%')
            .limit(20)

        if (!hError && hUsers && hUsers.length > 0) {
            console.log(`✅ Found ${hUsers.length} users with platform IDs starting with 'H':`)
            hUsers.forEach(user => {
                const isTarget = user.user_platform_id === 'H00000001'
                const marker = isTarget ? '🎯 ' : '   • '
                console.log(`${marker}${user.user_platform_id}: ${user.first_name} ${user.last_name} (${user.email})`)
                if (isTarget) {
                    console.log(`     🏥 Organization ID: ${user.organization_id || 'None'}`)
                    console.log(`     ✅ Active: ${user.is_active}`)
                    console.log(`     📅 Created: ${user.created_at}`)
                    console.log(`     🔄 Updated: ${user.updated_at}`)
                }
            })
        } else {
            console.log('❌ No users found with platform IDs starting with H')
        }

        // Try searching all platform IDs for any pattern
        console.log('')
        console.log('🔍 Sample of all platform IDs in database:')
        const { data: allUsers, error: allError } = await supabase
            .schema('master_data')
            .from('profiles')
            .select('user_platform_id, first_name, last_name')
            .limit(10)

        if (!allError && allUsers && allUsers.length > 0) {
            allUsers.forEach(user => {
                console.log(`   • ${user.user_platform_id}: ${user.first_name} ${user.last_name}`)
            })
        } else {
            console.log('❌ No users found in profiles table - table appears to be empty')
        }

    } catch (error) {
        console.error('❌ Deep search failed:', error.message)
    }
}

deepSearchForH00000001()