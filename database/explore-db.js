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

async function exploreDatabaseStructure() {
    console.log('🔍 Exploring HMS Pro Database Structure')
    console.log('='.repeat(50))

    try {
        // Check available schemas and tables
        console.log('📋 Checking available tables...')

        // Try to get table information
        const { data: tables, error: tablesError } = await supabase
            .rpc('get_master_data_tables')

        if (!tablesError && tables) {
            console.log(`✅ Found ${tables.length} tables in master_data schema:`)
            tables.forEach(table => {
                console.log(`   • ${table.table_name} (${table.table_type})`)
            })
            console.log('')
        } else {
            console.log('⚠️  RPC function not available, trying direct queries...')
        }

        // Try to query profiles table directly
        console.log('👥 Checking profiles data...')

        // First try master_data schema
        const { data: masterProfiles, error: masterError } = await supabase
            .schema('master_data')
            .from('profiles')
            .select('user_platform_id, first_name, last_name, email, is_active')
            .limit(10)

        if (!masterError && masterProfiles && masterProfiles.length > 0) {
            console.log(`✅ Found ${masterProfiles.length} profiles in master_data.profiles:`)
            masterProfiles.forEach(user => {
                console.log(`   • ${user.user_platform_id}: ${user.first_name} ${user.last_name} (${user.email}) - Active: ${user.is_active}`)
            })

            // Check specifically for H00000001
            const h1User = masterProfiles.find(u => u.user_platform_id === 'H00000001')
            if (h1User) {
                console.log('')
                console.log('🎯 Found H00000001:')
                console.log(`   Name: ${h1User.first_name} ${h1User.last_name}`)
                console.log(`   Email: ${h1User.email}`)
                console.log(`   Active: ${h1User.is_active}`)
            }
            return
        }

        // Try public schema
        const { data: publicProfiles, error: publicError } = await supabase
            .from('profiles')
            .select('user_platform_id, first_name, last_name, email, is_active')
            .limit(10)

        if (!publicError && publicProfiles && publicProfiles.length > 0) {
            console.log(`✅ Found ${publicProfiles.length} profiles in public.profiles:`)
            publicProfiles.forEach(user => {
                console.log(`   • ${user.user_platform_id}: ${user.first_name} ${user.last_name} (${user.email}) - Active: ${user.is_active}`)
            })

            // Check specifically for H00000001
            const h1User = publicProfiles.find(u => u.user_platform_id === 'H00000001')
            if (h1User) {
                console.log('')
                console.log('🎯 Found H00000001:')
                console.log(`   Name: ${h1User.first_name} ${h1User.last_name}`)
                console.log(`   Email: ${h1User.email}`)
                console.log(`   Active: ${h1User.is_active}`)
            }
            return
        }

        console.log('❌ No profiles found in either schema')
        console.log('   This might indicate:')
        console.log('   • Database connection issues')
        console.log('   • Missing table permissions')
        console.log('   • Empty tables')
        console.log('   • RPC functions not deployed yet')

    } catch (error) {
        console.error('❌ Database exploration failed:', error.message)
    }
}

exploreDatabaseStructure()