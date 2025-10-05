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

async function investigatePlatformIds() {
    console.log('🔍 Investigating Platform ID System in HMS Pro')
    console.log('='.repeat(50))

    try {
        // Check platform_id_types table
        console.log('📋 Platform ID Types:')
        const { data: idTypes, error: typesError } = await supabase
            .schema('master_data')
            .from('platform_id_types')
            .select('*')

        if (!typesError && idTypes) {
            console.log(`✅ Found ${idTypes.length} platform ID types:`)
            idTypes.forEach(type => {
                console.log(`   • ${JSON.stringify(type)}`)
            })
            console.log('')
        }

        // Check if profiles table has different column names
        console.log('🏗️  Detailed profiles table structure:')
        const { data: structure, error: structError } = await supabase.rpc('get_master_data_table_structure', {
            table_name_param: 'profiles'
        })

        if (!structError && structure) {
            console.log('✅ All columns in profiles table:')
            structure.forEach(col => {
                console.log(`   • ${col.column_name} (${col.data_type})${col.column_default ? ' DEFAULT: ' + col.column_default : ''}`)
            })
            console.log('')
        }

        // Try to bypass RLS by using a service role query or admin access
        console.log('🔐 Attempting to access profiles data with current permissions...')

        // Try selecting just the platform ID column to see what format they use
        const { data: platformIds, error: platformError } = await supabase
            .schema('master_data')
            .from('profiles')
            .select('user_platform_id')
            .limit(5)

        if (platformIds && platformIds.length > 0) {
            console.log('✅ Sample platform IDs:')
            platformIds.forEach(row => {
                console.log(`   • ${row.user_platform_id}`)
            })
        } else if (platformError) {
            console.log('❌ Platform ID query failed:', platformError.message)
            console.log('   This might be due to Row Level Security policies')
        }

        // Check user_to_role_assignment table for any user references
        console.log('')
        console.log('👥 Checking user_to_role_assignment table for user references:')
        const { data: assignments, error: assignError } = await supabase
            .schema('master_data')
            .from('user_to_role_assignment')
            .select('*')
            .limit(5)

        if (!assignError && assignments) {
            console.log(`✅ Found ${assignments.length} role assignments:`)
            assignments.forEach(assignment => {
                console.log(`   • User ID: ${assignment.user_id} -> Role ID: ${assignment.role_id}`)
            })
        }

    } catch (error) {
        console.error('❌ Investigation failed:', error.message)
    }
}

investigatePlatformIds()