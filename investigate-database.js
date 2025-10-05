/**
 * Direct database investigation using working functions
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function investigateDatabase() {
    console.log('🔍 Database Investigation');
    console.log('========================\n');

    try {
        // Check what RPC functions we have available
        console.log('1. Testing available RPC functions...');
        
        const functions = [
            'get_master_data_health',
            'get_master_data_tables',
            'get_master_data_table_counts'
        ];

        for (const func of functions) {
            try {
                const { data, error } = await supabase.rpc(func);
                if (!error) {
                    console.log(`✅ ${func}:`, JSON.stringify(data, null, 2));
                } else {
                    console.log(`❌ ${func}: ${error.message}`);
                }
            } catch (e) {
                console.log(`❌ ${func}: Not available`);
            }
        }

        // Check if we can get any data via SQL query approach
        console.log('\n2. Using SQL query to check roles_master structure...');
        
        const { data: roleTableInfo, error: roleTableError } = await supabase.rpc('sql_query', {
            query: "SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'master_data' AND table_name = 'roles_master' ORDER BY ordinal_position"
        });

        if (roleTableError) {
            console.log('❌ SQL query function not available:', roleTableError.message);
        } else {
            console.log('✅ roles_master structure:', roleTableInfo);
        }

        // Let's try to create a working role lookup based on what we know
        console.log('\n3. Testing simplified approach...');
        
        // Use migration knowledge: roles_master should have role_id as primary key
        // Based on migration: role_id UUID PRIMARY KEY
        const { data: testResult, error: testError } = await supabase.rpc('test_role_lookup', {
            user_platform_id: 'H00000001'
        });

        if (testError) {
            console.log('❌ test_role_lookup not available:', testError.message);
        } else {
            console.log('✅ test_role_lookup result:', testResult);
        }

    } catch (error) {
        console.error('❌ Investigation error:', error.message);
    }
}

investigateDatabase();