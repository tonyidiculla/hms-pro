/**
 * Check roles_master table actual structure via SQL query
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRolesMasterStructure() {
    console.log('🔍 Checking roles_master Table Structure');
    console.log('========================================\n');

    try {
        // First, let's get the roles_master structure just like you did for user_to_role_assignment
        console.log('Run this SQL query in Supabase to get roles_master structure:');
        console.log('```sql');
        console.log('SELECT column_name, data_type, is_nullable, column_default');
        console.log('FROM information_schema.columns');
        console.log('WHERE table_schema = \'master_data\'');
        console.log('AND table_name = \'roles_master\'');
        console.log('ORDER BY ordinal_position;');
        console.log('```');
        console.log('');

        // Also, let's try to see if there's any data we can access
        console.log('Meanwhile, let me try to find what role-related functions work...');
        
        // Test if we can access any role data through existing working functions
        const roleFunctions = [
            'get_master_data_health',
            'get_master_data_table_counts',
            'verify_master_data_rpc_functions'
        ];

        for (const funcName of roleFunctions) {
            try {
                const { data, error } = await supabase.rpc(funcName);
                if (!error && data) {
                    console.log(`✅ ${funcName} result:`, JSON.stringify(data, null, 2));
                    
                    // If this is table counts, look for roles data
                    if (funcName === 'get_master_data_table_counts' && data.roles_master) {
                        console.log(`   📊 roles_master has ${data.roles_master} records`);
                    }
                }
            } catch (e) {
                console.log(`❌ ${funcName}: Not available`);
            }
        }

        console.log('\n💡 Once you provide the roles_master structure, I can:');
        console.log('1. Fix the get_user_with_roles function with correct column names');
        console.log('2. Deploy the corrected LIST function');
        console.log('3. Find your role assignments');

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkRolesMasterStructure();