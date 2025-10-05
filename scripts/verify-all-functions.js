#!/usr/bin/env node

/**
 * Verify All RPC Functions Are Deployed
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function verifyAllFunctions() {
  console.log('🔍 HMS Pro - RPC Functions Verification\n');
  console.log('=' .repeat(60) + '\n');

  const allFunctions = {
    'Schema Exploration': [
      'get_master_data_tables',
      'get_master_data_table_counts',
      'get_master_data_table_structure',
      'get_master_data_health',
      'verify_master_data_rpc_functions'
    ],
    'User Queries': [
      'find_user_by_platform_id',
      'list_user_platform_ids',
      'get_user_with_roles',
      'search_user_by_platform_id',
      'get_sample_platform_ids'
    ],
    'CRUD Operations': [
      'profiles_create',
      'profiles_read',
      'profiles_read_by_platform_id',
      'profiles_update',
      'profiles_delete',
      'profiles_list',
      'profiles_restore'
    ]
  };

  let totalDeployed = 0;
  let totalMissing = 0;
  const results = {};

  for (const [category, functions] of Object.entries(allFunctions)) {
    console.log(`📋 ${category} (${functions.length} functions)\n`);

    const categoryResults = {
      deployed: [],
      missing: []
    };

    for (const funcName of functions) {
      try {
        const { error } = await supabase.rpc(funcName, {});

        if (error && error.message.includes('Could not find')) {
          categoryResults.missing.push(funcName);
          console.log(`   ❌ ${funcName}`);
        } else {
          categoryResults.deployed.push(funcName);
          console.log(`   ✅ ${funcName}`);
        }
      } catch (e) {
        categoryResults.missing.push(funcName);
        console.log(`   ❌ ${funcName} (Error: ${e.message.substring(0, 40)}...)`);
      }
    }

    results[category] = categoryResults;
    totalDeployed += categoryResults.deployed.length;
    totalMissing += categoryResults.missing.length;

    console.log(`   Status: ${categoryResults.deployed.length}/${functions.length} deployed\n`);
  }

  console.log('=' .repeat(60));
  console.log('\n📊 Overall Summary\n');
  console.log(`   ✅ Deployed: ${totalDeployed}/17`);
  console.log(`   ❌ Missing:  ${totalMissing}/17`);
  console.log(`   📈 Progress: ${Math.round((totalDeployed / 17) * 100)}%\n`);

  if (totalMissing === 0) {
    console.log('🎉 SUCCESS! All RPC functions are deployed!\n');
    console.log('✅ Your HMS Pro database is fully configured');
    console.log('✅ You can now use all CRUD operations');
    console.log('✅ Ready to integrate with Next.js components\n');
  } else {
    console.log('⚠️  Some functions are missing\n');
    console.log('Missing functions by category:\n');

    for (const [category, data] of Object.entries(results)) {
      if (data.missing.length > 0) {
        console.log(`   ${category}:`);
        data.missing.forEach(func => {
          console.log(`      • ${func}`);
        });
        console.log('');
      }
    }

    console.log('📋 To deploy missing functions:\n');
    console.log('   1. Open Supabase Studio: http://13.204.36.83:3000');
    console.log('   2. Go to SQL Editor');
    console.log('   3. Copy contents from: MISSING_RPC_FUNCTIONS.sql');
    console.log('   4. Execute the query');
    console.log('   5. Run this script again to verify\n');
  }

  console.log('=' .repeat(60) + '\n');

  // Return exit code based on results
  process.exit(totalMissing > 0 ? 1 : 0);
}

verifyAllFunctions().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
