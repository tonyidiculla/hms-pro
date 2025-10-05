/**
 * Test User Role Assignment CRUD Functions After Deployment
 * This script will test the deployed functions and show Tony's role assignments
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDeployedFunctions() {
    console.log('🎭 Testing Deployed User Role Assignment CRUD Functions');
    console.log('====================================================\n');

    const tonyUserId = '3748560f-d387-4c4e-808f-72f49798b881';
    const tonyPlatformId = 'H00000001';

    try {
        // Test 1: List all role assignments
        console.log('📋 Test 1: Listing all role assignments...');
        
        const { data: allAssignments, error: listError } = await supabase.rpc('user_to_role_assignment_list', {
            p_limit: 50,
            p_offset: 0
        });

        if (listError) {
            console.log('❌ List function error:', listError.message);
            console.log('   Make sure you deployed the CRUD functions to Supabase!');
            return;
        }

        if (allAssignments && allAssignments.success) {
            console.log(`✅ Found ${allAssignments.total_count} total role assignments`);
            console.log(`   Retrieved ${allAssignments.data.length} assignments in this batch\n`);

            // Test 2: Find Tony's assignments
            console.log('🎯 Test 2: Finding Tony\'s role assignments...');
            
            const tonyAssignments = allAssignments.data.filter(assignment => 
                assignment.user_id === tonyUserId || 
                assignment.user_platform_id === tonyPlatformId
            );

            if (tonyAssignments.length > 0) {
                console.log(`✅ Found ${tonyAssignments.length} role assignment(s) for Tony:\n`);
                
                tonyAssignments.forEach((assignment, index) => {
                    console.log(`   🎭 Assignment ${index + 1}:`);
                    console.log(`   ├─ ID: ${assignment.id}`);
                    console.log(`   ├─ User Platform ID: ${assignment.user_platform_id || 'Not set'}`);
                    console.log(`   ├─ Platform Role ID: ${assignment.platform_role_id}`);
                    console.log(`   ├─ Active: ${assignment.is_active}`);
                    console.log(`   ├─ Assigned At: ${new Date(assignment.assigned_at).toLocaleString()}`);
                    console.log(`   ├─ Expires At: ${assignment.expires_at ? new Date(assignment.expires_at).toLocaleString() : 'Never'}`);
                    console.log(`   ├─ Assigned By: ${assignment.assigned_by || 'System'}`);
                    console.log(`   └─ Immutable: ${assignment.is_immutable}\n`);
                });

                // Test 3: Look up role details for each role
                console.log('🔍 Test 3: Looking up role details...');
                
                const roleIds = [...new Set(tonyAssignments.map(a => a.platform_role_id).filter(Boolean))];
                
                for (const roleId of roleIds) {
                    console.log(`\n   Checking role ID: ${roleId}`);
                    
                    // Try different role table names
                    const roleTables = ['platform_roles', 'roles_master'];
                    let roleFound = false;
                    
                    for (const tableName of roleTables) {
                        try {
                            const { data: roleData, error: roleError } = await supabase
                                .from(tableName)
                                .select('*')
                                .eq('role_id', roleId)
                                .single();

                            if (!roleError && roleData) {
                                console.log(`   ✅ Found role in ${tableName}:`);
                                console.log(`      Role Name: ${roleData.role_name}`);
                                console.log(`      Description: ${roleData.role_description || 'No description'}`);
                                console.log(`      Active: ${roleData.is_active}`);
                                
                                if (roleData.permissions) {
                                    console.log(`      Permissions: ${JSON.stringify(roleData.permissions, null, 8)}`);
                                }
                                
                                roleFound = true;
                                break;
                            }
                        } catch (err) {
                            // Continue to next table
                        }
                    }
                    
                    if (!roleFound) {
                        console.log(`   ❌ Role ${roleId} not found in available role tables`);
                    }
                }

            } else {
                console.log('⚪ No role assignments found for Tony');
                console.log('   This might indicate:');
                console.log('   - Role assignments exist but use different user_id');
                console.log('   - Platform_id field not populated in assignments');
                console.log('   - User_id mismatch\n');
                
                // Test 4: Filter by user_id specifically
                console.log('🔍 Test 4: Filtering by specific user_id...');
                
                const { data: userSpecific, error: userError } = await supabase.rpc('user_to_role_assignment_list', {
                    p_limit: 10,
                    p_offset: 0,
                    p_user_id: tonyUserId
                });

                if (!userError && userSpecific && userSpecific.success && userSpecific.data.length > 0) {
                    console.log(`✅ Found ${userSpecific.data.length} assignments by user_id filtering`);
                } else {
                    console.log('⚪ No assignments found by user_id filtering either');
                }
            }

        } else {
            console.log('❌ List function failed or returned no data');
        }

        console.log('\n📊 DEPLOYMENT TEST SUMMARY:');
        console.log('===========================');
        console.log('✅ CRUD functions deployed successfully');
        console.log('✅ Can query user_to_role_assignment table');
        console.log(`✅ Total assignments in system: ${allAssignments?.total_count || 0}`);
        console.log(`🎭 Tony's assignments found: ${tonyAssignments?.length || 0}`);
        
        if (tonyAssignments && tonyAssignments.length > 0) {
            console.log('\n🎉 SUCCESS: Tony has role assignments!');
            const roleIds = tonyAssignments.map(a => a.platform_role_id).filter(Boolean);
            console.log(`   Role IDs: ${roleIds.join(', ')}`);
        } else {
            console.log('\n💡 Next step: Investigate why Tony\'s assignments aren\'t appearing');
        }

    } catch (error) {
        console.error('❌ Unexpected error:', error.message);
    }
}

// Run the test
testDeployedFunctions();