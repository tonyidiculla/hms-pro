const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'http://13.204.36.83:8000',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
);

async function queryMasterDataWithRPC() {
  try {
    console.log('🔍 Querying master_data schema using RPC functions...');
    console.log('');

    // Step 1: Get all tables in master_data schema
    console.log('📋 Step 1: Getting all tables in master_data schema...');
    try {
      const { data: tables, error: tablesError } = await supabase
        .rpc('get_master_data_tables');

      if (tablesError) {
        console.log('❌ RPC function get_master_data_tables failed:', tablesError.message);
        console.log('💡 You need to create the RPC functions first by running rpc-functions-master-data.sql');
      } else if (tables && tables.length > 0) {
        console.log(`✅ Found ${tables.length} tables in master_data schema:`);
        tables.forEach((table, index) => {
          console.log(`   ${index + 1}. ${table.table_name} (${table.table_type})`);
          if (table.table_comment && table.table_comment !== 'No comment') {
            console.log(`      Comment: ${table.table_comment}`);
          }
        });
      } else {
        console.log('❌ No tables found in master_data schema');
      }
    } catch (e) {
      console.log('❌ Error calling get_master_data_tables:', e.message);
    }

    console.log('');

    // Step 2: Get table row counts
    console.log('📊 Step 2: Getting row counts for each table...');
    try {
      const { data: counts, error: countsError } = await supabase
        .rpc('get_master_data_table_counts');

      if (countsError) {
        console.log('❌ RPC function get_master_data_table_counts failed:', countsError.message);
      } else if (counts && counts.length > 0) {
        console.log('✅ Table row counts:');
        counts.forEach((count) => {
          console.log(`   ${count.table_name}: ${count.row_count} rows`);
        });
      } else {
        console.log('❌ No table counts returned');
      }
    } catch (e) {
      console.log('❌ Error calling get_master_data_table_counts:', e.message);
    }

    console.log('');

    // Step 3: Check profiles table structure if it exists
    console.log('📋 Step 3: Checking profiles table structure...');
    try {
      const { data: structure, error: structureError } = await supabase
        .rpc('get_master_data_table_structure', { table_name_param: 'profiles' });

      if (structureError) {
        console.log('❌ RPC function get_master_data_table_structure failed:', structureError.message);
      } else if (structure && structure.length > 0) {
        console.log('✅ Profiles table structure:');
        structure.forEach((col) => {
          console.log(`   ${col.column_name}: ${col.data_type}${col.is_nullable === 'NO' ? ' (NOT NULL)' : ''}`);
        });
      } else {
        console.log('❌ Profiles table does not exist or has no columns');
      }
    } catch (e) {
      console.log('❌ Error calling get_master_data_table_structure:', e.message);
    }

    console.log('');

    // Step 4: Search for user H00000001
    console.log('🔍 Step 4: Searching for user with platform_id H00000001...');
    try {
      const { data: user, error: userError } = await supabase
        .rpc('find_user_by_platform_id', { platform_id_param: 'H00000001' });

      if (userError) {
        console.log('❌ RPC function find_user_by_platform_id failed:', userError.message);
      } else if (user && user.length > 0) {
        console.log('✅ Found user H00000001:');
        const foundUser = user[0];
        console.log(`   Name: ${foundUser.first_name} ${foundUser.last_name}`);
        console.log(`   Email: ${foundUser.email}`);
        console.log(`   Role: ${foundUser.role}`);
        console.log(`   Active: ${foundUser.is_active}`);
        console.log(`   User ID: ${foundUser.user_id}`);
        console.log(`   Organization: ${foundUser.organization_id || 'None'}`);
        console.log(`   Created: ${foundUser.created_at}`);
      } else {
        console.log('❌ User H00000001 not found');
      }
    } catch (e) {
      console.log('❌ Error calling find_user_by_platform_id:', e.message);
    }

    console.log('');
    console.log('🎯 Summary:');
    console.log('   If you see "function does not exist" errors, you need to:');
    console.log('   1. Go to your Supabase SQL Editor');
    console.log('   2. Run the contents of rpc-functions-master-data.sql');
    console.log('   3. Then run this script again to query the master_data schema');

  } catch (error) {
    console.error('❌ Query failed:', error);
  }
}

queryMasterDataWithRPC();