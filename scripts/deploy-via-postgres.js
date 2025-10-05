#!/usr/bin/env node

/**
 * Deploy RPC Functions via Direct PostgreSQL Connection
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// PostgreSQL connection from DATABASE_URL
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@13.204.36.83:5432/postgres';

async function deployFunctions() {
  console.log('🚀 Deploying Missing RPC Functions via PostgreSQL\n');

  const client = new Client({ connectionString });

  try {
    console.log('🔌 Connecting to PostgreSQL...');
    await client.connect();
    console.log('✅ Connected successfully\n');

    // Read SQL file
    const sqlFilePath = path.join(__dirname, '..', 'MISSING_RPC_FUNCTIONS.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

    console.log('📄 Executing SQL file...');
    console.log('   File:', sqlFilePath);
    console.log('   Size:', sqlContent.length, 'bytes\n');

    // Execute the SQL
    const result = await client.query(sqlContent);

    console.log('✅ SQL executed successfully!\n');

    // Verify functions
    console.log('🔍 Verifying deployed functions...\n');

    const functionsToCheck = [
      'profiles_create',
      'profiles_read',
      'profiles_read_by_platform_id',
      'profiles_update',
      'profiles_delete',
      'profiles_restore'
    ];

    const checkQuery = `
      SELECT routine_name
      FROM information_schema.routines
      WHERE routine_schema = 'public'
        AND routine_name = ANY($1);
    `;

    const { rows } = await client.query(checkQuery, [functionsToCheck]);
    const deployedFunctions = rows.map(r => r.routine_name);

    console.log('📊 Verification Results:\n');
    for (const funcName of functionsToCheck) {
      if (deployedFunctions.includes(funcName)) {
        console.log(`   ✅ ${funcName} - DEPLOYED`);
      } else {
        console.log(`   ❌ ${funcName} - MISSING`);
      }
    }

    console.log(`\n📋 Summary: ${deployedFunctions.length}/6 functions deployed\n`);

    if (deployedFunctions.length === 6) {
      console.log('🎉 All CRUD functions deployed successfully!\n');
    }

  } catch (error) {
    console.error('❌ Deployment failed:', error.message);
    console.error('\nError details:', error.stack);
    process.exit(1);
  } finally {
    await client.end();
    console.log('🔌 Database connection closed');
  }
}

deployFunctions()
  .then(() => {
    console.log('\n✅ Deployment completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  });
