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

async function getProfilesTableStructure() {
    console.log('🔍 Getting profiles table structure...')

    // Try direct query to see what columns are available
    const { data, error } = await supabase
        .schema('public')
        .from('')  // Empty table name to get schema info
        .select()
        .limit(0)

    console.log('Direct query result:', { data, error })

    // Try the health function to see what data structure it returns
    const { data: healthData, error: healthError } = await supabase.rpc('get_master_data_health')
    console.log('')
    console.log('🏥 Health data structure:')
    console.log(JSON.stringify(healthData, null, 2))
}

getProfilesTableStructure()