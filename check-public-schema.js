/**
 * Check what's actually available in public schema
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPublicSchema() {
    console.log('🔍 Checking Public Schema and RPC Functions');
    console.log('============================================\n');

    try {
        // Test our platform_id_types functions that should work
        console.log('1. Testing platform_id_types functions...');
        
        const { data: platformTypes, error: platformError } = await supabase.rpc('platform_id_types_list', {
            p_limit: 5,
            p_offset: 0
        });

        if (platformError) {
            console.log('❌ platform_id_types_list failed:', platformError.message);
        } else {
            console.log('✅ platform_id_types_list works:');
            console.log(`   Found ${platformTypes.total_count} platform ID types`);
            if (platformTypes.data && platformTypes.data.length > 0) {
                console.log(`   Sample: ${platformTypes.data[0].category_name} - ${platformTypes.data[0].type_name}`);
            }
        }

        // Try to get profile via RPC if available
        console.log('\n2. Testing profile lookup functions...');
        
        const profileFunctions = [
            'get_profile_by_platform_id',
            'profiles_read',
            'profile_lookup'
        ];

        for (const funcName of profileFunctions) {
            try {
                const { data, error } = await supabase.rpc(funcName, { platform_id: 'H00000001' });
                if (!error) {
                    console.log(`✅ ${funcName} works:`, data);
                    break;
                }
            } catch (e) {
                console.log(`❌ ${funcName} not available`);
            }
        }

        // Test all our user role assignment functions
        console.log('\n3. Testing user role assignment functions...');
        
        const roleFunctions = [
            'user_to_role_assignment_list',
            'user_to_role_assignment_read',
            'user_to_role_assignment_create'
        ];

        for (const funcName of roleFunctions) {
            console.log(`\nTesting ${funcName}...`);
            
            if (funcName === 'user_to_role_assignment_list') {
                const { data, error } = await supabase.rpc(funcName, { p_limit: 1 });
                if (error) {
                    console.log(`❌ ${funcName}: ${error.message}`);
                } else {
                    console.log(`✅ ${funcName}: ${JSON.stringify(data)}`);
                }
            } else if (funcName === 'user_to_role_assignment_read') {
                // This will fail because we don't have an ID, but it tells us if function exists
                const { data, error } = await supabase.rpc(funcName, { p_id: '00000000-0000-0000-0000-000000000000' });
                if (error && error.message.includes('function') && error.message.includes('does not exist')) {
                    console.log(`❌ ${funcName}: Function not deployed`);
                } else {
                    console.log(`✅ ${funcName}: Function exists (${error ? error.message : 'Success'})`);
                }
            }
        }

    } catch (err) {
        console.error('❌ Unexpected error:', err.message);
    }
}

checkPublicSchema();