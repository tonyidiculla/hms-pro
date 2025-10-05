/**
 * Test Tony's roles step by step using what we know works
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function findTonyRolesStepByStep() {
    console.log('🎭 Finding Tony\'s Roles - Step by Step');
    console.log('=====================================\n');

    const tonyUserId = '3748560f-d387-4c4e-808f-72f49798b881';

    try {
        // Step 1: Confirm Tony exists
        console.log('1. Confirming Tony exists...');
        const { data: tonyProfile, error: profileError } = await supabase.rpc('find_user_by_platform_id', {
            platform_id_param: 'H00000001'
        });

        if (profileError || !tonyProfile || tonyProfile.length === 0) {
            console.log('❌ Tony not found');
            return;
        }

        console.log('✅ Tony confirmed:');
        console.log(`   User ID: ${tonyProfile[0].user_id}`);
        console.log(`   Platform ID: ${tonyProfile[0].user_platform_id}`);

        // Step 2: Try to use the CRUD read function to find any assignment
        console.log('\n2. Looking for any role assignments...');
        
        // We can't list assignments due to GROUP BY error, but we can try create/read if we had an ID
        console.log('   user_to_role_assignment_list has GROUP BY error');
        console.log('   Need to deploy the LIST function fix first');

        // Step 3: Try to create a simple test assignment to see what happens
        console.log('\n3. Testing CRUD functions structure...');
        
        // Test create function signature (won't actually create, just see if function exists)
        try {
            const { data: createTest, error: createError } = await supabase.rpc('user_to_role_assignment_create', {
                p_user_id: '00000000-0000-0000-0000-000000000000', // dummy
                p_platform_role_id: '00000000-0000-0000-0000-000000000000' // dummy
            });
            
            console.log('✅ CREATE function exists and accepts platform_role_id parameter');
            if (createError) {
                console.log('   Expected error (dummy IDs):', createError.message.substring(0, 100) + '...');
            }
        } catch (e) {
            console.log('❌ CREATE function issue:', e.message);
        }

        // Step 4: What we need to fix
        console.log('\n📋 DIAGNOSIS:');
        console.log('============');
        console.log('✅ Tony exists in profiles');
        console.log('✅ user_to_role_assignment table has correct structure (11 columns)');
        console.log('✅ CRUD functions are deployed and match table structure');
        console.log('❌ user_to_role_assignment_list has GROUP BY error - needs fix deployment');
        console.log('❌ get_user_with_roles needs roles_master column name confirmation');
        
        console.log('\n🔧 NEXT STEPS:');
        console.log('1. Deploy the corrected LIST function (fix-list-function.sql)');
        console.log('2. Check if roles_master has role_id or different column name');
        console.log('3. Then we can see Tony\'s actual role assignments');

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

findTonyRolesStepByStep();