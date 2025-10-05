/**
 * Simple test to check deployed user role assignment functions
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRoleAssignments() {
    console.log('🔍 Checking Tony\'s Role Assignments');
    console.log('===================================\n');

    try {
        // Test the list function
        const { data: result, error } = await supabase.rpc('user_to_role_assignment_list', {
            p_limit: 50,
            p_offset: 0
        });

        if (error) {
            console.log('❌ Function error:', error.message);
            return;
        }

        console.log('✅ Function called successfully');
        console.log('Result:', JSON.stringify(result, null, 2));

        if (result && result.success && result.data) {
            console.log(`\n📊 Found ${result.total_count} total role assignments`);
            
            // Look for Tony's assignments
            const tonyUserId = '3748560f-d387-4c4e-808f-72f49798b881';
            const tonyPlatformId = 'H00000001';
            
            const tonyAssignments = result.data.filter(assignment => 
                assignment.user_id === tonyUserId || 
                assignment.user_platform_id === tonyPlatformId
            );

            if (tonyAssignments.length > 0) {
                console.log(`\n🎭 Tony's Role Assignments (${tonyAssignments.length}):`);
                tonyAssignments.forEach((assignment, i) => {
                    console.log(`\n${i + 1}. Assignment ID: ${assignment.id}`);
                    console.log(`   User Platform ID: ${assignment.user_platform_id}`);
                    console.log(`   Platform Role ID: ${assignment.platform_role_id}`);
                    console.log(`   Active: ${assignment.is_active}`);
                    console.log(`   Assigned At: ${assignment.assigned_at}`);
                });
            } else {
                console.log('\n⚪ No assignments found for Tony');
                console.log('Available assignments:');
                result.data.slice(0, 3).forEach((assignment, i) => {
                    console.log(`${i + 1}. User ID: ${assignment.user_id}`);
                    console.log(`   Platform ID: ${assignment.user_platform_id || 'null'}`);
                    console.log(`   Role ID: ${assignment.platform_role_id}`);
                });
            }
        } else {
            console.log('❌ No data returned or function failed');
        }

    } catch (err) {
        console.error('❌ Error:', err.message);
    }
}

checkRoleAssignments();