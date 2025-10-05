const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'http://13.204.36.83:8000',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MVAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
);

async function testFixedRPCFunctions() {
  try {
    console.log('🔍 Testing fixed RPC functions...');
    console.log('');

    // Step 1: Check profiles table structure
    console.log('📋 Step 1: Getting profiles table structure...');
    try {
      const { data: structure, error: structureError } = await supabase
        .rpc('get_master_data_table_structure', { table_name_param: 'profiles' });

      if (structureError) {
        console.log('❌ get_master_data_table_structure failed:', structureError.message);
        console.log('💡 You need to run rpc-functions-master-data-fixed.sql first');
      } else if (structure && structure.length > 0) {
        console.log('✅ Profiles table structure:');
        structure.forEach((col, index) => {
          console.log(`   ${index + 1}. ${col.column_name} (${col.data_type}${col.is_nullable === 'NO' ? ' NOT NULL' : ''})`);
        });
      }
    } catch (e) {
      console.log('❌ Error getting table structure:', e.message);
    }

    console.log('');

    // Step 2: List some user platform IDs to see the format
    console.log('📋 Step 2: Listing some user platform IDs...');
    try {
      const { data: users, error: usersError } = await supabase
        .rpc('list_user_platform_ids', { limit_count: 10 });

      if (usersError) {
        console.log('❌ list_user_platform_ids failed:', usersError.message);
      } else if (users && users.length > 0) {
        console.log('✅ Sample user platform IDs:');
        users.forEach((user, index) => {
          console.log(`   ${index + 1}. ${user.user_platform_id} - ${user.first_name} ${user.last_name} (${user.email})`);
        });
      }
    } catch (e) {
      console.log('❌ Error listing users:', e.message);
    }

    console.log('');

    // Step 3: Search for specific user H00000001
    console.log('🔍 Step 3: Searching for user H00000001...');
    try {
      const { data: userData, error: userError } = await supabase
        .rpc('find_user_by_platform_id', { platform_id_param: 'H00000001' });

      if (userError) {
        console.log('❌ find_user_by_platform_id failed:', userError.message);
      } else if (userData && userData.length > 0) {
        console.log('✅ Found user H00000001:');
        userData.forEach((user) => {
          console.log(`   User ID: ${user.user_id}`);
          console.log(`   Name: ${user.first_name} ${user.last_name}`);
          console.log(`   Email: ${user.email}`);
          console.log(`   Platform ID: ${user.user_platform_id}`);
          console.log(`   Organization ID: ${user.organization_id}`);
          console.log(`   Active: ${user.is_active}`);
          console.log(`   Created: ${user.created_at}`);
        });
      } else {
        console.log('❌ User H00000001 not found');
      }
    } catch (e) {
      console.log('❌ Error searching for user:', e.message);
    }

    console.log('');

    // Step 4: Get user with role information
    console.log('🎭 Step 4: Getting user H00000001 with role information...');
    try {
      const { data: roleData, error: roleError } = await supabase
        .rpc('get_user_with_roles', { platform_id_param: 'H00000001' });

      if (roleError) {
        console.log('❌ get_user_with_roles failed:', roleError.message);
      } else if (roleData && roleData.length > 0) {
        console.log('✅ User H00000001 with roles:');
        roleData.forEach((entry, index) => {
          if (index === 0) {
            console.log(`   User: ${entry.first_name} ${entry.last_name} (${entry.email})`);
            console.log(`   Platform ID: ${entry.user_platform_id}`);
            console.log(`   Roles:`);
          }
          if (entry.role_name) {
            console.log(`     - ${entry.role_name} (assigned: ${entry.assigned_at})`);
          } else {
            console.log(`     - No roles assigned`);
          }
        });
      } else {
        console.log('❌ User H00000001 not found or has no role data');
      }
    } catch (e) {
      console.log('❌ Error getting user roles:', e.message);
    }

    console.log('');
    console.log('🎯 Summary:');
    console.log('   If you see "function does not exist" errors, you need to:');
    console.log('   1. Go to your Supabase SQL Editor');
    console.log('   2. Run the contents of rpc-functions-master-data-fixed.sql');
    console.log('   3. Then run this script again');

  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

testFixedRPCFunctions();