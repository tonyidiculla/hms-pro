#!/usr/bin/env node

/**
 * Deploy Missing RPC Functions to Supabase
 *
 * This script deploys the 6 missing CRUD RPC functions to Supabase
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables');
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase admin client
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function deployRPCFunctions() {
  console.log('🚀 Deploying Missing RPC Functions to Supabase\n');

  try {
    // Read the SQL file
    const sqlFilePath = path.join(__dirname, '..', 'MISSING_RPC_FUNCTIONS.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

    console.log('📄 Reading SQL file:', sqlFilePath);
    console.log('📏 SQL file size:', sqlContent.length, 'bytes\n');

    console.log('⚙️  Deploying functions to Supabase...');
    console.log('   This may take a moment...\n');

    // Execute the SQL using Supabase REST API
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`
      },
      body: JSON.stringify({ query: sqlContent })
    });

    if (!response.ok) {
      // Try alternative approach - split into individual statements
      console.log('⚠️  Direct execution not available, using alternative method...\n');

      // For self-hosted Supabase, we need to use direct PostgreSQL connection
      console.log('ℹ️  For self-hosted Supabase instances:');
      console.log('   Please run the SQL file manually in Supabase Studio SQL Editor');
      console.log('   File location: MISSING_RPC_FUNCTIONS.sql\n');

      // But let's try to verify current state
      console.log('📊 Checking current RPC functions status...\n');
      await verifyFunctions();

      return;
    }

    const result = await response.json();
    console.log('✅ SQL executed successfully!\n');

    // Verify deployment
    await verifyFunctions();

  } catch (error) {
    console.error('❌ Deployment failed:', error.message);
    console.log('\n📋 Manual deployment instructions:');
    console.log('   1. Open Supabase Studio SQL Editor');
    console.log('   2. Copy contents from: MISSING_RPC_FUNCTIONS.sql');
    console.log('   3. Paste and execute in SQL Editor');
    console.log('   4. Run this script again to verify\n');

    // Still try to verify what we have
    await verifyFunctions();
  }
}

async function verifyFunctions() {
  console.log('🔍 Verifying RPC Functions...\n');

  const functionsToCheck = [
    'profiles_create',
    'profiles_read',
    'profiles_read_by_platform_id',
    'profiles_update',
    'profiles_delete',
    'profiles_restore'
  ];

  const results = {
    deployed: [],
    missing: []
  };

  for (const funcName of functionsToCheck) {
    try {
      const { error } = await supabase.rpc(funcName, {});

      if (error && error.message.includes('Could not find')) {
        results.missing.push(funcName);
        console.log(`   ❌ ${funcName} - NOT DEPLOYED`);
      } else {
        results.deployed.push(funcName);
        console.log(`   ✅ ${funcName} - DEPLOYED`);
      }
    } catch (e) {
      results.missing.push(funcName);
      console.log(`   ❌ ${funcName} - ERROR`);
    }
  }

  console.log('\n📊 Summary:');
  console.log(`   ✅ Deployed: ${results.deployed.length}/6`);
  console.log(`   ❌ Missing: ${results.missing.length}/6\n`);

  if (results.missing.length === 0) {
    console.log('🎉 All CRUD functions are deployed!\n');

    // Final verification with full function list
    console.log('🔍 Running full verification...\n');
    const { data, error } = await supabase.rpc('verify_master_data_rpc_functions');

    if (!error && data) {
      console.log('📋 Total RPC Functions Installed:', data.total_count);
      console.log('\nFunctions:');
      if (data.installed_functions) {
        data.installed_functions.forEach(func => {
          console.log(`   • ${func}`);
        });
      }
      console.log('\n✅ All systems ready!\n');
    }
  } else {
    console.log('⚠️  Some functions are still missing.');
    console.log('   Please deploy manually using MISSING_RPC_FUNCTIONS.sql\n');
  }

  return results;
}

// Run deployment
deployRPCFunctions()
  .then(() => {
    console.log('✅ Deployment process completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
