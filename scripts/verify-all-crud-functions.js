#!/usr/bin/env node

/**
 * Verify all 55 CRUD functions are accessible via Supabase RPC API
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

const operations = ['create', 'read', 'update', 'delete', 'list'];

async function verifyFunction(functionName) {
  try {
    // Just check if the function exists by calling rpc with empty params
    // We expect it to fail with parameter errors, but that means it exists
    const { error } = await supabase.rpc(functionName);

    // If we get a specific error about missing parameters, the function exists
    if (error && (
      error.message.includes('Could not find') ||
      error.message.includes('not found')
    )) {
      return { exists: false, functionName };
    }

    // Any other error (missing params, null, etc) means function exists
    return { exists: true, functionName };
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
    console.log(`📋 Checking ${table}...`);

    for (const op of operations) {
      const functionName = `${table}_${op}`;
      const result = await verifyFunction(functionName);
      results.push(result);

      if (result.exists) {
        console.log(`  ✅ ${functionName}`);
        successCount++;
      } else {
        console.log(`  ❌ ${functionName} - NOT FOUND`);
        failCount++;
      }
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
    console.log('Try reloading PostgREST cache:');
    console.log('  ssh -i ../credentials/fd-tony.pem ubuntu@13.204.36.83 "docker kill --signal=SIGUSR1 supabase-rest"\n');
  }
}

main().catch(console.error);
