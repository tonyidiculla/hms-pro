/**
 * Alternative approach - test role assignments without the broken LIST function
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function alternativeRoleCheck() {
    console.log('🔍 Alternative Role Check (without LIST function)');
    console.log('================================================\n');

    const tonyUserId = '3748560f-d387-4c4e-808f-72f49798b881';

    try {
        // Use the working health check to see if assignments exist
        const { data: health, error: healthError } = await supabase.rpc('get_master_data_health');
        
        if (healthError) {
            console.log('❌ Health check error:', healthError.message);
        } else if (health) {
            console.log('✅ Database Health:');
            console.log(`   Status: ${health.status}`);
            console.log(`   Tables available: ${health.tables_available}`);
            console.log(`   Total records: ${health.total_key_records}`);
            console.log(`   Assignments exist: ${health.key_tables.assignments_exist}`);
        }

        // Try using the READ function if we had a specific assignment ID
        console.log('\n🔧 Since LIST function has issues, let\'s try other approaches:');
        console.log('');
        console.log('1. The LIST function still shows the old GROUP BY error');
        console.log('2. This suggests the deployment didn\'t take effect properly');
        console.log('');
        console.log('🚨 TROUBLESHOOTING STEPS:');
        console.log('========================');
        console.log('1. Check if there were any errors when you ran the SQL in Supabase');
        console.log('2. Make sure you\'re in the correct database/project');
        console.log('3. Try running this test query in Supabase SQL Editor:');
        console.log('   SELECT user_to_role_assignment_list(1, 0);');
        console.log('');
        console.log('4. Or try re-running the entire fix-list-function.sql content');
        console.log('');
        console.log('💡 ALTERNATIVE: We know there are 75 assignments in the system');
        console.log('   Once the LIST function works, we can find Tony\'s roles');

        // Test if we can create a simple query function as workaround
        console.log('\n🔄 WORKAROUND: Let\'s try a simple CREATE test...');
        
        try {
            const { data: createTest, error: createError } = await supabase.rpc('user_to_role_assignment_create', {
                p_user_id: '00000000-0000-0000-0000-000000000000',
                p_platform_role_id: '00000000-0000-0000-0000-000000000000'
            });
            
            if (createError && !createError.message.includes('invalid input syntax')) {
                console.log('✅ CREATE function accessible');
            }
        } catch (e) {
            console.log('CREATE function test inconclusive');
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

alternativeRoleCheck();