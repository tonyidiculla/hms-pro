const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'http://13.204.36.83:8000',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
);

async function findUser() {
  try {
    console.log('🔍 Searching for user with user_platform_id H00000001...');
    
    // Use RPC call to query custom schema tables
    // This is how we access master_data schema tables
    try {
      // First, let's see if we can query profiles via RPC
      const { data: profileData, error: profileError } = await supabase
        .rpc('get_user_by_platform_id', { platform_id_param: 'H00000001' });
      
      if (profileError) {
        console.log('RPC method not available, trying direct schema access...');
        
        // Try alternative approaches for accessing custom schema
        // Method 1: Raw SQL query 
        const { data: rawData, error: rawError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_platform_id', 'H00000001')
          .limit(1);
          
        if (rawError) {
          console.log('❌ Direct access failed:', rawError.message);
          
          // Method 2: Check what we can access
          console.log('📋 Checking accessible tables...');
          const accessibleTables = ['platform_roles', 'user_to_role_assignment', 'profiles'];
          
          for (const table of accessibleTables) {
            const { data, error } = await supabase
              .from(table)
              .select('*')
              .limit(1);
            
            if (!error) {
              console.log(`✅ Can access "${table}":`, data?.length ? 'Has data' : 'Empty');
              if (data?.length > 0) {
                console.log(`   ${table} columns:`, Object.keys(data[0]).join(', '));
              }
            } else {
              console.log(`❌ Cannot access "${table}":`, error.message);
            }
          }
        } else {
          console.log('✅ Found user data:', rawData);
        }
      } else {
        console.log('✅ Found user via RPC:', profileData);
      }
      
    } catch (error) {
      console.error('❌ Query failed:', error.message);
    }
    

    
  } catch (error) {
    console.error('❌ Database query failed:', error);
  }
}

findUser();