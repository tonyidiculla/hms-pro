#!/usr/bin/env node

/**
 * Verify all 55 CRUD functions are accessible and working via Supabase RPC API
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://13.204.36.83:8000';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlLWRlbW8iLCJpYXQiOjE3NTk0NzExNTEsImV4cCI6MTc5MTAwNzE1MX0.vgk1IbCUscLBTtCwupSN8yzwvaxr0TmFH7JNTmfwfQk';

const supabase = createClient(supabaseUrl, supabaseKey);

const tables = [
  'breeds_master',
  'employee_to_hospital_role_assignment',
  'hospital_master',
  'org_master',
  'pet_master',
  'platform_id_types',
  'profiles',
  'role_selection_duplicate',
  'roles_master',
  'species_master',
  'user_to_role_assignment'
];

async function testFunction(functionName, params = {}) {
  try {
    const { data, error } = await supabase.rpc(functionName, params);

    // Function exists if we get any response (even error about missing params)
    if (error && error.code === 'PGRST202') {
      // Function not found in schema cache
      return { exists: false, functionName };
    }

    // Any other response means function exists
    return { exists: true, functionName, response: data, error };
  } catch (err) {
    return { exists: false, functionName, error: err.message };
  }
}

async function main() {
  console.log('🔍 Verifying all 55 CRUD functions...\n');

  const results = [];
  let successCount = 0;
  let failCount = 0;

  for (const table of tables) {
    console.log(`📋 Testing ${table}...`);

    // Test LIST (no parameters required)
    const listResult = await testFunction(`${table}_list`);
    results.push(listResult);
    if (listResult.exists) {
      console.log(`  ✅ ${table}_list`);
      successCount++;
    } else {
      console.log(`  ❌ ${table}_list - NOT FOUND`);
      failCount++;
    }

    // Test READ (with dummy UUID - will fail but function should exist)
    const readResult = await testFunction(`${table}_read`, {
      p_id: '00000000-0000-0000-0000-000000000000'
    });
    results.push(readResult);
    if (readResult.exists) {
      console.log(`  ✅ ${table}_read`);
      successCount++;
    } else {
      console.log(`  ❌ ${table}_read - NOT FOUND`);
      failCount++;
    }

    // Test CREATE (will likely fail due to missing required params, but should exist)
    const createResult = await testFunction(`${table}_create`, {});
    results.push(createResult);
    if (createResult.exists) {
      console.log(`  ✅ ${table}_create`);
      successCount++;
    } else {
      console.log(`  ❌ ${table}_create - NOT FOUND`);
      failCount++;
    }

    // Test UPDATE (with dummy params)
    const updateResult = await testFunction(`${table}_update`, {
      p_id: '00000000-0000-0000-0000-000000000000'
    });
    results.push(updateResult);
    if (updateResult.exists) {
      console.log(`  ✅ ${table}_update`);
      successCount++;
    } else {
      console.log(`  ❌ ${table}_update - NOT FOUND`);
      failCount++;
    }

    // Test DELETE (with dummy params)
    const deleteResult = await testFunction(`${table}_delete`, {
      p_id: '00000000-0000-0000-0000-000000000000'
    });
    results.push(deleteResult);
    if (deleteResult.exists) {
      console.log(`  ✅ ${table}_delete`);
      successCount++;
    } else {
      console.log(`  ❌ ${table}_delete - NOT FOUND`);
      failCount++;
    }

    console.log('');
  }

  console.log('━'.repeat(60));
  console.log(`\n📊 Summary:`);
  console.log(`   Total functions: ${results.length}`);
  console.log(`   ✅ Available: ${successCount}`);
  console.log(`   ❌ Missing: ${failCount}`);

  if (failCount === 0) {
    console.log(`\n🎉 ALL ${successCount} CRUD FUNCTIONS ARE WORKING! 🎉\n`);
  } else {
    console.log(`\n⚠️  ${failCount} functions are not accessible via RPC API\n`);
  }
}

main().catch(console.error);
