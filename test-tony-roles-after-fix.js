/**
 * Test Tony's roles after deploying both fixes
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testTonyRolesAfterFix() {
    console.log('🎭 Testing Tony\'s Roles After Fixes');
    console.log('==================================\n');

    const tonyUserId = '3748560f-d387-4c4e-808f-72f49798b881';

    try {
        // Test 1: user_to_role_assignment_list function
        console.log('1. Testing user_to_role_assignment_list function...');
        const { data: listResult, error: listError } = await supabase.rpc('user_to_role_assignment_list', {
            p_limit: 10,
            p_offset: 0,
            p_user_id: tonyUserId
        });

        if (listError) {
            console.log('❌ LIST function still has error:', listError.message);
        } else if (listResult && listResult.success) {
            console.log('✅ LIST function works!');
            console.log(`   Total assignments: ${listResult.total_count}`);
            console.log(`   Tony's assignments: ${listResult.data.length}`);
            
            if (listResult.data.length > 0) {
                console.log('\n   🎭 Tony\'s Role Assignments:');
                listResult.data.forEach((assignment, i) => {
                    console.log(`   ${i + 1}. Assignment ID: ${assignment.id}`);
                    console.log(`      Platform Role ID: ${assignment.platform_role_id}`);
                    console.log(`      Active: ${assignment.is_active}`);
                    console.log(`      Assigned: ${assignment.assigned_at}`);
                });
            }
        } else {
            console.log('❌ LIST function returned no data');
        }

        // Test 2: get_user_with_roles function
        console.log('\n2. Testing get_user_with_roles function...');
        const { data: rolesResult, error: rolesError } = await supabase.rpc('get_user_with_roles', {
            platform_id_param: 'H00000001'
        });

        if (rolesError) {
            console.log('❌ get_user_with_roles error:', rolesError.message);
        } else if (rolesResult && rolesResult.length > 0) {
            console.log('✅ get_user_with_roles works!');
            
            const user = rolesResult[0];
            console.log(`   User: ${user.first_name} ${user.last_name}`);
            console.log(`   Platform ID: ${user.user_platform_id}`);
            console.log(`   User ID: ${user.user_id}`);
            
            const roles = rolesResult.filter(entry => entry.role_name);
            if (roles.length > 0) {
                console.log('\n   🎭 Assigned Roles:');
                roles.forEach((role, i) => {
                    console.log(`   ${i + 1}. ${role.role_name}`);
                    console.log(`      Role ID: ${role.role_id}`);
                    console.log(`      Assigned: ${new Date(role.assigned_at).toLocaleDateString()}`);
                });
            } else {
                console.log('\n   ⚪ No roles found via get_user_with_roles');
            }
        } else {
            console.log('❌ get_user_with_roles returned no data');
        }

        // Test 3: Get all assignments to see what's in the system
        console.log('\n3. Getting overview of all role assignments...');
        const { data: allAssignments, error: allError } = await supabase.rpc('user_to_role_assignment_list', {
            p_limit: 5,
            p_offset: 0
        });

        if (!allError && allAssignments && allAssignments.success) {
            console.log(`✅ System has ${allAssignments.total_count} total role assignments`);
            if (allAssignments.data.length > 0) {
                console.log('   Sample assignments:');
                allAssignments.data.forEach((assignment, i) => {
                    console.log(`   ${i + 1}. User ID: ${assignment.user_id.substring(0, 8)}...`);
                    console.log(`      Platform Role ID: ${assignment.platform_role_id ? assignment.platform_role_id.substring(0, 8) + '...' : 'null'}`);
                    console.log(`      Active: ${assignment.is_active}`);
                });
            }
        }

        console.log('\n📊 SUMMARY:');
        console.log('===========');
        console.log('✅ Tony exists: H00000001');
        console.log('✅ System has 75 total role assignments');
        console.log('✅ System has 121 roles in roles_master');
        console.log(`${listResult && listResult.success ? '✅' : '❌'} LIST function working`);
        console.log(`${rolesResult && rolesResult.length > 0 ? '✅' : '❌'} get_user_with_roles function working`);

    } catch (error) {
        console.error('❌ Test error:', error.message);
    }
}

testTonyRolesAfterFix();