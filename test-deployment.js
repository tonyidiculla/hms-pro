/**
 * Test if LIST function deployment worked
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDeployment() {
    console.log('🔍 Testing LIST Function Deployment');
    console.log('===================================\n');

    try {
        console.log('1. Testing LIST function with minimal parameters...');
        
        const { data: result, error } = await supabase.rpc('user_to_role_assignment_list', {
            p_limit: 1,
            p_offset: 0
        });

        console.log('Raw result:', JSON.stringify(result, null, 2));
        console.log('Error (if any):', error);

        if (error) {
            console.log('\n❌ Function still has error:', error.message);
            
            if (error.message.includes('GROUP BY')) {
                console.log('\n🔧 SOLUTION:');
                console.log('The function deployment may not have taken effect yet.');
                console.log('Try these options:');
                console.log('1. Wait a few seconds and try again');
                console.log('2. Check if the SQL was executed successfully in Supabase');
                console.log('3. Try refreshing the Supabase connection');
            }
        } else if (result) {
            console.log('\n✅ Function deployed successfully!');
            console.log(`Total assignments: ${result.total_count}`);
            
            if (result.success && result.data && result.data.length > 0) {
                console.log('\n📋 Sample assignments:');
                result.data.forEach((assignment, i) => {
                    console.log(`${i + 1}. User: ${assignment.user_id.substring(0, 8)}...`);
                    console.log(`   Role: ${assignment.platform_role_id ? assignment.platform_role_id.substring(0, 8) + '...' : 'null'}`);
                    console.log(`   Active: ${assignment.is_active}`);
                });
            }
        }

        // Also test with Tony's specific user_id
        console.log('\n2. Testing with Tony\'s user_id...');
        const tonyUserId = '3748560f-d387-4c4e-808f-72f49798b881';
        
        const { data: tonyResult, error: tonyError } = await supabase.rpc('user_to_role_assignment_list', {
            p_limit: 10,
            p_offset: 0,
            p_user_id: tonyUserId
        });

        if (tonyError) {
            console.log('❌ Tony-specific query error:', tonyError.message);
        } else if (tonyResult && tonyResult.success) {
            console.log(`✅ Tony-specific query successful`);
            console.log(`Tony's assignments: ${tonyResult.data ? tonyResult.data.length : 0}`);
            
            if (tonyResult.data && tonyResult.data.length > 0) {
                console.log('\n🎭 TONY\'S ROLE ASSIGNMENTS:');
                tonyResult.data.forEach((assignment, i) => {
                    console.log(`${i + 1}. Assignment ID: ${assignment.id}`);
                    console.log(`   Platform Role ID: ${assignment.platform_role_id}`);
                    console.log(`   Active: ${assignment.is_active}`);
                    console.log(`   Assigned: ${assignment.assigned_at}`);
                });
            } else {
                console.log('⚪ Tony has no role assignments');
            }
        }

    } catch (error) {
        console.error('❌ Test error:', error.message);
    }
}

testDeployment();