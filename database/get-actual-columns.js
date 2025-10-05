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

async function getActualTableStructure() {
    console.log('🔍 Getting ACTUAL column names in profiles table')
    console.log('='.repeat(50))

    try {
        // Use the working table structure function
        const { data: structure, error: structError } = await supabase.rpc('get_master_data_table_structure', {
            table_name_param: 'profiles'
        })

        if (!structError && structure) {
            console.log('✅ ACTUAL columns in profiles table:')
            structure.forEach((col, index) => {
                console.log(`   ${index + 1}. ${col.column_name} (${col.data_type})${col.is_nullable === 'NO' ? ' NOT NULL' : ''}`)
            })

            // Check specifically for organization-related columns
            const orgColumns = structure.filter(col =>
                col.column_name.toLowerCase().includes('org') ||
                col.column_name.toLowerCase().includes('organization')
            )

            console.log('')
            if (orgColumns.length > 0) {
                console.log('🏢 Organization-related columns found:')
                orgColumns.forEach(col => {
                    console.log(`   • ${col.column_name} (${col.data_type})`)
                })
            } else {
                console.log('❌ NO organization-related columns found!')
            }

        } else {
            console.error('❌ Failed to get table structure:', structError?.message)
        }

    } catch (error) {
        console.error('❌ Query failed:', error.message)
    }
}

getActualTableStructure()