const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'http://13.204.36.83:8000',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
);

async function findUserByPlatformId() {
  try {
    console.log('🔍 Searching for user with user_platform_id: H00000001...');
    console.log('');

    // Method 1: Try RPC function (if it exists)
    console.log('📞 Attempting RPC function call...');
    try {
      const { data: rpcData, error: rpcError } = await supabase
        .rpc('get_user_by_platform_id', { platform_id_param: 'H00000001' });
      
      if (!rpcError && rpcData && rpcData.length > 0) {
        console.log('✅ Found user via RPC function:');
        console.log(JSON.stringify(rpcData[0], null, 2));
        return;
      } else if (rpcError) {
        console.log('❌ RPC function failed:', rpcError.message);
      } else {
        console.log('❌ RPC function returned no results');
      }
    } catch (e) {
      console.log('❌ RPC function not available:', e.message);
    }

    console.log('');
    console.log('📋 Trying direct table access methods...');

    // Method 2: Try accessing profiles table directly (may fail if custom schema)
    const directAccessMethods = [
      // Try public schema
      { table: 'profiles', schema: 'public' },
      // Try if exposed as view
      { table: 'user_profiles', schema: 'public' },
      // Try master_data (will likely fail)
      { table: 'master_data.profiles', schema: 'master_data' }
    ];

    for (const method of directAccessMethods) {
      try {
        console.log(`🔍 Trying ${method.table}...`);
        
        const { data, error } = await supabase
          .from(method.table)
          .select('*')
          .eq('user_platform_id', 'H00000001')
          .limit(1);

        if (!error && data && data.length > 0) {
          console.log(`✅ Found user in ${method.table}:`);
          console.log('📋 User Details:');
          const user = data[0];
          console.log(`   Platform ID: ${user.user_platform_id || 'N/A'}`);
          console.log(`   Name: ${user.first_name || 'N/A'} ${user.last_name || 'N/A'}`);
          console.log(`   Email: ${user.email || 'N/A'}`);
          console.log(`   Role: ${user.role || 'N/A'}`);
          console.log(`   Active: ${user.is_active || 'N/A'}`);
          console.log(`   User ID: ${user.user_id || user.id || 'N/A'}`);
          console.log(`   Organization: ${user.organization_id || 'N/A'}`);
          console.log('');
          console.log('🎭 Checking role assignments...');
          
          // Try to get role assignments
          try {
            const { data: roles, error: roleError } = await supabase
              .from('user_to_role_assignment')
              .select(`
                *,
                platform_roles (
                  role_name,
                  role_description,
                  permissions
                )
              `)
              .eq('user_id', user.user_id || user.id);

            if (!roleError && roles && roles.length > 0) {
              console.log('✅ Role assignments found:');
              roles.forEach((role, index) => {
                console.log(`   ${index + 1}. Role: ${role.platform_roles?.role_name || 'Unknown'}`);
                console.log(`      Active: ${role.is_active}`);
                console.log(`      Assigned: ${role.assigned_at}`);
              });
            } else {
              console.log('❌ No role assignments found or error:', roleError?.message);
            }
          } catch (roleErr) {
            console.log('❌ Could not check role assignments:', roleErr.message);
          }
          
          return;
        } else if (error) {
          console.log(`❌ ${method.table} failed:`, error.message);
        } else {
          console.log(`❌ ${method.table}: No user found`);
        }
      } catch (e) {
        console.log(`❌ ${method.table} access failed:`, e.message);
      }
    }

    console.log('');
    console.log('🔍 Checking if any users exist in accessible tables...');
    
    // Check if any users exist at all
    const { data: anyUsers, error: anyError } = await supabase
      .from('profiles')
      .select('*')
      .limit(5);

    if (!anyError && anyUsers && anyUsers.length > 0) {
      console.log(`✅ Found ${anyUsers.length} users in profiles table (sample):`);
      anyUsers.forEach((user, index) => {
        console.log(`   ${index + 1}. ${user.first_name || 'N/A'} ${user.last_name || 'N/A'} (${user.email || 'N/A'})`);
        console.log(`      Platform ID: ${user.user_platform_id || 'Not set'}`);
        console.log(`      User ID: ${user.user_id || user.id || 'N/A'}`);
      });
    } else {
      console.log('❌ No users found in any accessible table');
      console.log('💡 This suggests the database tables may not be created yet');
    }

  } catch (error) {
    console.error('❌ Search failed:', error);
  }
}

findUserByPlatformId();