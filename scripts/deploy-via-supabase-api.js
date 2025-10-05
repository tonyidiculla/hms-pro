#!/usr/bin/env node

/**
 * Deploy RPC Functions via Supabase Management API
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function executeSqlStatements() {
  console.log('🚀 Deploying Missing RPC Functions\n');

  try {
    // Read SQL file
    const sqlFilePath = path.join(__dirname, '..', 'MISSING_RPC_FUNCTIONS.sql');
    let sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

    console.log('📄 SQL file loaded:', sqlFilePath);
    console.log('📏 File size:', sqlContent.length, 'bytes\n');

    // Split SQL into individual function definitions
    const statements = splitSqlStatements(sqlContent);
    console.log(`📋 Found ${statements.length} SQL statements to execute\n`);

    // Execute each statement individually via PostgREST
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i].trim();
      if (!statement || statement.startsWith('--')) continue;

      console.log(`⚙️  Executing statement ${i + 1}/${statements.length}...`);

      try {
        // Try to execute via Supabase REST API
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseServiceKey,
            'Authorization': `Bearer ${supabaseServiceKey}`,
            'Prefer': 'return=minimal'
          },
          body: JSON.stringify({
            query: statement
          })
        });

        if (response.ok || response.status === 204) {
          successCount++;
          console.log(`   ✅ Success\n`);
        } else {
          const error = await response.text();
          console.log(`   ⚠️  Response: ${response.status}\n`);
          failCount++;
        }
      } catch (error) {
        console.log(`   ⚠️  Error: ${error.message}\n`);
        failCount++;
      }
    }

    console.log('📊 Execution Summary:');
    console.log(`   ✅ Successful: ${successCount}`);
    console.log(`   ❌ Failed: ${failCount}\n`);

    // Since REST API execution doesn't work for DDL, provide manual instructions
    console.log('ℹ️  Self-hosted Supabase requires manual SQL execution\n');
    console.log('📋 Please follow these steps:\n');
    console.log('   1. Open Supabase Studio (http://13.204.36.83:3000)');
    console.log('   2. Go to SQL Editor');
    console.log('   3. Create a new query');
    console.log('   4. Copy contents from: MISSING_RPC_FUNCTIONS.sql');
    console.log('   5. Execute the query\n');
    console.log('   Or run this command in your terminal:\n');
    console.log('   psql -h 13.204.36.83 -U postgres -d postgres -f MISSING_RPC_FUNCTIONS.sql\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

function splitSqlStatements(sql) {
  // Remove comments
  sql = sql.replace(/--.*$/gm, '');
  sql = sql.replace(/\/\*[\s\S]*?\*\//g, '');

  // Split by function definitions (CREATE OR REPLACE FUNCTION)
  const statements = [];
  const functionRegex = /(CREATE OR REPLACE FUNCTION[\s\S]*?(?=CREATE OR REPLACE FUNCTION|$))/gi;
  const matches = sql.match(functionRegex);

  if (matches) {
    return matches;
  }

  // Fallback: split by semicolons outside of function bodies
  return sql.split(/;\s*$$/gm).filter(s => s.trim());
}

executeSqlStatements()
  .then(() => {
    console.log('✅ Instructions provided. Please execute SQL manually.\n');
  })
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
