/**
 * Check roles_master table structure and get Tony's roles directly
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function findTonyRolesDirect() {
    console.log('🔍 Finding Tony\'s Roles - Direct Investigation');
    console.log('=============================================\n');

    try {
        // First, let's see what's in roles_master
        console.log('1. Checking roles_master table structure...');
        const { data: rolesStructure, error: rolesStructError } = await supabase.rpc('get_master_data_table_structure', {
            table_name_param: 'roles_master'
        });

        if (rolesStructError) {
            console.log('❌ Cannot get roles_master structure:', rolesStructError.message);
        } else if (rolesStructure) {
            console.log('✅ roles_master columns:');
            rolesStructure.forEach(col => {
                console.log(`   • ${col.column_name} (${col.data_type})`);
            });
        }

        // Let's try to use a working RPC to get some role data
        console.log('\n2. Getting sample roles from roles_master...');
        
        // Try different function names that might exist
        const roleFunctions = [
            'get_all_roles',
            'list_roles',
            'roles_master_list',
            'get_roles'
        ];

        let rolesFound = false;
        for (const funcName of roleFunctions) {
            try {
                const { data, error } = await supabase.rpc(funcName, { p_limit: 5 });
                if (!error && data) {
                    console.log(`✅ ${funcName} works:`, data);
                    rolesFound = true;
                    break;
                }
            } catch (e) {
                // Continue to next function
            }
        }

        if (!rolesFound) {
            console.log('❌ No working role listing functions found');
        }

        // Try to manually check what role assignments exist
        console.log('\n3. Checking role assignments for Tony directly...');
        
        // Since we know Tony's user_id, let's see if we can find any assignments
        const tonyUserId = '3748560f-d387-4c4e-808f-72f49798b881';
        
        // Try using a simple read function if it exists
        try {
            const { data: directAssignment, error: directError } = await supabase.rpc('user_to_role_assignment_read', {
                p_id: 'any-uuid-here'  // This will fail but tell us if function exists
            });
            
            if (directError && !directError.message.includes('function') && !directError.message.includes('does not exist')) {
                console.log('✅ user_to_role_assignment_read function exists');
                console.log('   (Error was expected - we need a valid ID)');
            } else {
                console.log('❌ user_to_role_assignment_read function not available');
            }
        } catch (e) {
            console.log('❌ Could not test read function');
        }

        console.log('\n4. What we know so far:');
        console.log('   • Tony exists: H00000001 → 3748560f-d387-4c4e-808f-72f49798b881');
        console.log('   • user_to_role_assignment table has platform_role_id column');
        console.log('   • roles_master table structure needs to be confirmed');
        console.log('   • Need to find correct primary key column name for roles_master');

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

findTonyRolesDirect();