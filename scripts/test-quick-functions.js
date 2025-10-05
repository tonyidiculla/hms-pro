/**
 * HMS Pro Quick Test Script
 * 
 * Tests the quick fix functions we just created
 */

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
    'http://13.204.36.83:8000',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MVAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
);

async function testQuickFunctions() {
    console.log('🧪 HMS Pro Quick Function Test\n');

    // Test 1: Find user H00000001
    console.log('🔍 Test 1: Searching for user H00000001...');
    try {
        const { data, error } = await supabase.rpc('hms_find_user', {
            search_platform_id: 'H00000001'
        });

        if (error) {
            console.log('❌ Function not created yet:', error.message);
            console.log('💡 Execute quick-fix-functions.sql in Supabase SQL Editor first');
        } else {
            if (data && data.length > 0) {
                console.log('✅ User H00000001 found!');
                data.forEach(user => {
                    console.log(`   Name: ${user.first_name} ${user.last_name}`);
                    console.log(`   Email: ${user.email}`);
                    console.log(`   Platform ID: ${user.user_platform_id}`);
                    console.log(`   Status: ${user.is_active ? 'Active' : 'Inactive'}`);
                });
            } else {
                console.log('❌ User H00000001 not found in database');
            }
        }
    } catch (e) {
        console.log('❌ Test error:', e.message);
    }

    console.log('');

    // Test 2: Get sample users
    console.log('📋 Test 2: Getting sample users...');
    try {
        const { data, error } = await supabase.rpc('hms_sample_users', {
            limit_count: 5
        });

        if (error) {
            console.log('❌ Function not created yet:', error.message);
        } else {
            if (data && data.length > 0) {
                console.log(`✅ Found ${data.length} sample users:`);
                data.forEach((user, index) => {
                    console.log(`   ${index + 1}. ${user.user_platform_id} - ${user.first_name} ${user.last_name} (${user.email})`);
                });
            } else {
                console.log('❌ No sample users found');
            }
        }
    } catch (e) {
        console.log('❌ Sample users error:', e.message);
    }

    console.log('');

    // Test 3: Get user with roles
    console.log('🎭 Test 3: Getting user H00000001 with roles...');
    try {
        const { data, error } = await supabase.rpc('hms_user_roles', {
            search_platform_id: 'H00000001'
        });

        if (error) {
            console.log('❌ Function not created yet:', error.message);
        } else {
            if (data && data.length > 0) {
                const user = data[0];
                console.log('✅ User with roles:');
                console.log(`   User: ${user.first_name} ${user.last_name} (${user.email})`);
                console.log(`   Platform ID: ${user.user_platform_id}`);

                const roles = data.filter(entry => entry.role_name);
                if (roles.length > 0) {
                    console.log('   Roles:');
                    roles.forEach(role => {
                        console.log(`     - ${role.role_name} (assigned: ${new Date(role.assigned_at).toLocaleDateString()})`);
                    });
                } else {
                    console.log('   Roles: None assigned');
                }
            } else {
                console.log('❌ User H00000001 not found');
            }
        }
    } catch (e) {
        console.log('❌ User roles error:', e.message);
    }

    console.log('');

    // Test 4: Health check using existing function
    console.log('🏥 Test 4: Database health check...');
    try {
        const { data: tables, error } = await supabase.rpc('get_master_data_tables');

        if (error) {
            console.log('❌ Health check failed:', error.message);
        } else {
            console.log(`✅ Database healthy: ${tables.length} tables accessible`);
        }
    } catch (e) {
        console.log('❌ Health check error:', e.message);
    }

    console.log('\n🎯 Implementation Status:');
    console.log('1. Execute quick-fix-functions.sql in Supabase SQL Editor');
    console.log('2. Run this script again to test the functions');
    console.log('3. Use the TypeScript integration module for production code');
    console.log('');
    console.log('📁 Files ready for production:');
    console.log('   • src/lib/supabase-integration.ts - TypeScript module');
    console.log('   • database/queries/master-query-tool.js - CLI tool');
    console.log('   • .vscode/* - VS Code integration');
}

testQuickFunctions().catch(console.error);