const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'http://13.204.36.83:8000',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk'
);

async function checkMasterDataSchema() {
  try {
    console.log('🔍 Checking master_data schema tables...');
    console.log('');

    // Method 1: Try to query information_schema to get table counts
    console.log('📊 Method 1: Querying information_schema...');
    try {
      const { data: schemaInfo, error: schemaError } = await supabase
        .from('information_schema.tables')
        .select('table_name, table_schema')
        .eq('table_schema', 'master_data');

      if (!schemaError && schemaInfo) {
        console.log(`✅ Found ${schemaInfo.length} tables in master_data schema:`);
        schemaInfo.forEach((table, index) => {
          console.log(`   ${index + 1}. ${table.table_name}`);
        });
      } else {
        console.log('❌ Could not access information_schema:', schemaError?.message);
      }
    } catch (e) {
      console.log('❌ information_schema query failed:', e.message);
    }

    console.log('');
    console.log('📊 Method 2: Trying direct schema queries...');
    
    // Method 2: Try to access specific known tables that should be in master_data
    const expectedTables = [
      'profiles',
      'platform_roles', 
      'user_to_role_assignment',
      'organizations',
      'entities',
      'modules',
      'entity_modules',
      'permissions'
    ];

    let foundTables = 0;
    const accessibleTables = [];

    for (const tableName of expectedTables) {
      try {
        // Try querying the table with limit 0 just to check if it exists
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(0);

        if (!error) {
          foundTables++;
          accessibleTables.push(tableName);
          console.log(`✅ ${tableName} - accessible`);
        } else {
          console.log(`❌ ${tableName} - ${error.message}`);
        }
      } catch (e) {
        console.log(`❌ ${tableName} - ${e.message}`);
      }
    }

    console.log('');
    console.log(`📋 Summary: ${foundTables} out of ${expectedTables.length} expected tables are accessible`);
    
    if (foundTables > 0) {
      console.log('✅ Accessible tables:', accessibleTables.join(', '));
      
      // Check if we can get table structure for accessible tables
      console.log('');
      console.log('🔍 Checking table structures...');
      
      for (const table of accessibleTables.slice(0, 3)) { // Check first 3 tables
        try {
          const { data, error } = await supabase
            .from(table)
            .select('*')
            .limit(1);

          if (!error && data && data.length > 0) {
            console.log(`📋 ${table} columns:`, Object.keys(data[0]).join(', '));
          } else if (!error) {
            console.log(`📋 ${table}: Table exists but empty`);
          }
        } catch (e) {
          console.log(`❌ Could not check ${table} structure`);
        }
      }
    } else {
      console.log('❌ No tables found - master_data schema may not exist or not be accessible');
    }

    console.log('');
    console.log('🔍 Method 3: Checking all accessible schemas...');
    
    // Method 3: See what schemas are available
    try {
      const { data: schemas, error: schemaListError } = await supabase
        .from('information_schema.schemata')
        .select('schema_name');

      if (!schemaListError && schemas) {
        console.log('📋 Available schemas:');
        schemas.forEach((schema, index) => {
          console.log(`   ${index + 1}. ${schema.schema_name}`);
        });
      } else {
        console.log('❌ Could not list schemas:', schemaListError?.message);
      }
    } catch (e) {
      console.log('❌ Schema listing failed:', e.message);
    }

    console.log('');
    console.log('🔍 Method 4: Testing RPC function access...');
    
    // Method 4: Check if there are any RPC functions that might give us access
    try {
      const { data: functions, error: funcError } = await supabase
        .from('information_schema.routines')
        .select('routine_name, routine_schema')
        .eq('routine_schema', 'public')
        .eq('routine_type', 'FUNCTION');

      if (!funcError && functions && functions.length > 0) {
        console.log(`✅ Found ${functions.length} RPC functions in public schema:`);
        functions.slice(0, 10).forEach((func, index) => { // Show first 10
          console.log(`   ${index + 1}. ${func.routine_name}`);
        });
        if (functions.length > 10) {
          console.log(`   ... and ${functions.length - 10} more`);
        }
      } else {
        console.log('❌ No RPC functions found or could not access:', funcError?.message);
      }
    } catch (e) {
      console.log('❌ RPC function check failed:', e.message);
    }

  } catch (error) {
    console.error('❌ Schema check failed:', error);
  }
}

checkMasterDataSchema();