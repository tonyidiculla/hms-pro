/**
 * Direct table query to check role assignments
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function directTableQuery() {
    console.log('🔍 Direct Table Query for Role Assignments');
    console.log('==========================================\n');

    try {
        // Try direct table access
        console.log('1. Testing direct table access...');
        const { data: directData, error: directError } = await supabase
            .from('user_to_role_assignment')
            .select('*')
            .limit(5);

        if (directError) {
            console.log('❌ Direct table access failed:', directError.message);
            console.log('   This is expected if RLS is enabled\n');
        } else {
            console.log('✅ Direct table access successful');
            console.log(`   Found ${directData.length} assignments via direct access\n`);
        }

        // Try with schema prefix
        console.log('2. Testing with schema prefix...');
        const { data: schemaData, error: schemaError } = await supabase
            .from('master_data.user_to_role_assignment')
            .select('*')
            .limit(5);

        if (schemaError) {
            console.log('❌ Schema prefixed access failed:', schemaError.message);
            console.log('   Expected if schema is not exposed\n');
        } else {
            console.log('✅ Schema prefixed access successful');
            console.log(`   Found ${schemaData.length} assignments\n`);
        }

        // Try using the broken RPC function to see exact error
        console.log('3. Testing RPC function error details...');
        const { data: rpcData, error: rpcError } = await supabase.rpc('user_to_role_assignment_list', {
            p_limit: 1,
            p_offset: 0
        });

        if (rpcError) {
            console.log('❌ RPC Error:', rpcError.message);
            console.log('   Error details:', JSON.stringify(rpcError, null, 2));
        } else {
            console.log('✅ RPC Success:', JSON.stringify(rpcData, null, 2));
        }

        // Try a simple count function if available
        console.log('\n4. Testing if any count functions exist...');
        const { data: countData, error: countError } = await supabase.rpc('user_to_role_assignment_count');

        if (countError) {
            console.log('❌ Count function not available:', countError.message);
        } else {
            console.log('✅ Count function result:', countData);
        }

    } catch (err) {
        console.error('❌ Unexpected error:', err.message);
    }
}

directTableQuery();