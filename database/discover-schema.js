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

async function getActualSchemaFromData() {
    console.log('🔍 Discovering ACTUAL schema from working data')
    console.log('='.repeat(50))

    try {
        // We know get_sample_platform_ids works, let's see what it returns
        const { data: sampleData, error: sampleError } = await supabase.rpc('get_sample_platform_ids')

        if (!sampleError && sampleData && sampleData.length > 0) {
            console.log('✅ Sample data structure from working RPC:')
            const firstUser = sampleData[0]
            console.log('📋 Available fields in the data:')
            Object.keys(firstUser).forEach((key, index) => {
                console.log(`   ${index + 1}. ${key}: ${typeof firstUser[key]} = "${firstUser[key]}"`)
            })

            console.log('')
            console.log('🔍 Full sample record:')
            console.log(JSON.stringify(firstUser, null, 2))

            // Check if organization_id or org_id exists
            const hasOrgId = 'org_id' in firstUser
            const hasOrganizationId = 'organization_id' in firstUser

            console.log('')
            console.log('🏢 Organization field analysis:')
            console.log(`   • org_id exists: ${hasOrgId}`)
            console.log(`   • organization_id exists: ${hasOrganizationId}`)

            if (hasOrgId) {
                console.log(`   • org_id value: ${firstUser.org_id}`)
            }
            if (hasOrganizationId) {
                console.log(`   • organization_id value: ${firstUser.organization_id}`)
            }

            if (!hasOrgId && !hasOrganizationId) {
                console.log('   ❌ NO organization-related fields found!')
                console.log('   ⚠️  This explains why our RPC functions fail!')
            }

        } else {
            console.error('❌ Failed to get sample data:', sampleError?.message)
        }

    } catch (error) {
        console.error('❌ Schema discovery failed:', error.message)
    }
}

getActualSchemaFromData()