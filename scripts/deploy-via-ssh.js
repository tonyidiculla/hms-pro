#!/usr/bin/env node

/**
 * HMS Pro - Deploy RPC Functions via SSH
 *
 * This script uses SSH to copy the SQL file to the server and execute it there,
 * bypassing the tenant authentication issue with direct connections.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const SERVER = process.env.SSH_SERVER || '13.204.36.83';
const SERVER_USER = process.env.SSH_USER || 'ubuntu';
const SQL_FILE = 'DEPLOY_ALL_MISSING_FUNCTIONS.sql';
const REMOTE_SQL_PATH = '/tmp/hms_pro_deploy.sql';

// Colors
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(color, message) {
  console.log(`${color}${message}${colors.reset}`);
}

function exec(command, options = {}) {
  try {
    const result = execSync(command, {
      encoding: 'utf8',
      stdio: options.silent ? 'pipe' : 'inherit',
      ...options
    });
    return { success: true, output: result };
  } catch (error) {
    return { success: false, error: error.message, output: error.stdout };
  }
}

async function main() {
  log(colors.blue, '\n🚀 HMS Pro - SSH Deployment Script\n');

  // Check if SQL file exists
  const sqlFilePath = path.join(__dirname, '..', SQL_FILE);
  if (!fs.existsSync(sqlFilePath)) {
    log(colors.red, `❌ Error: ${SQL_FILE} not found`);
    log(colors.reset, 'Make sure you run this script from the project root directory');
    process.exit(1);
  }

  const fileSize = fs.statSync(sqlFilePath).size;

  log(colors.blue, '📋 Deployment Details:');
  console.log(`  Server: ${SERVER}`);
  console.log(`  User: ${SERVER_USER}`);
  console.log(`  SQL File: ${SQL_FILE} (${fileSize} bytes)`);
  console.log('');

  // Step 1: Test SSH connection
  log(colors.yellow, '🔍 Step 0: Testing SSH connection...');
  const testResult = exec(`ssh -o ConnectTimeout=5 ${SERVER_USER}@${SERVER} "echo 'SSH connection successful'"`, { silent: true });

  if (!testResult.success) {
    log(colors.red, '❌ SSH connection failed');
    console.log('\nTroubleshooting:');
    console.log(`  1. Test SSH manually: ssh ${SERVER_USER}@${SERVER}`);
    console.log('  2. Check SSH keys are configured');
    console.log('  3. Verify server is reachable');
    console.log(`  4. Try different user: SSH_USER=root node ${process.argv[1]}`);
    process.exit(1);
  }
  log(colors.green, '✅ SSH connection successful\n');

  // Step 2: Copy SQL file to server
  log(colors.yellow, '📤 Step 1: Copying SQL file to server...');
  const scpResult = exec(`scp "${sqlFilePath}" "${SERVER_USER}@${SERVER}:${REMOTE_SQL_PATH}"`);

  if (!scpResult.success) {
    log(colors.red, '❌ Failed to copy file');
    process.exit(1);
  }
  log(colors.green, '✅ File copied successfully\n');

  // Step 3: Execute SQL on server
  log(colors.yellow, '⚙️  Step 2: Executing SQL on server...');

  const sqlCommand = `PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -f ${REMOTE_SQL_PATH}`;
  const execResult = exec(`ssh ${SERVER_USER}@${SERVER} "${sqlCommand}"`);

  if (!execResult.success) {
    log(colors.red, '❌ SQL execution failed');
    console.log('\nTrying to diagnose the issue...');

    // Check PostgreSQL status
    log(colors.yellow, '\nChecking PostgreSQL status:');
    exec(`ssh ${SERVER_USER}@${SERVER} "sudo systemctl status postgresql --no-pager"`, { silent: false });

    // Check if postgres user can connect
    log(colors.yellow, '\nTesting local PostgreSQL connection:');
    exec(`ssh ${SERVER_USER}@${SERVER} "PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c 'SELECT version();'"`, { silent: false });

    process.exit(1);
  }
  log(colors.green, '✅ SQL executed successfully\n');

  // Step 4: Cleanup
  log(colors.yellow, '🧹 Step 3: Cleaning up...');
  exec(`ssh ${SERVER_USER}@${SERVER} "rm -f ${REMOTE_SQL_PATH}"`);
  log(colors.green, '✅ Cleanup complete\n');

  // Step 5: Verify deployment
  log(colors.yellow, '🔍 Step 4: Verifying deployment...');
  const countQuery = "SELECT COUNT(*) FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE n.nspname = 'public' AND (p.proname LIKE '%master%' OR p.proname LIKE '%profile%');";
  const countResult = exec(`ssh ${SERVER_USER}@${SERVER} "PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -t -c \\"${countQuery}\\""`, { silent: true });

  if (countResult.success) {
    const functionCount = parseInt(countResult.output.trim());
    console.log(`Functions found: ${functionCount}`);

    if (functionCount >= 17) {
      log(colors.green, '✅ Deployment verification passed\n');
    } else {
      log(colors.yellow, `⚠️  Expected at least 17 functions, found ${functionCount}\n`);
    }
  }

  // Final message
  log(colors.green, '🎉 Deployment Complete!\n');
  console.log('Next steps:');
  console.log('  1. Run: node scripts/verify-all-functions.js');
  console.log('  2. Test user lookup: node database/queries/master-query-tool.js user H00000001');
  console.log('');
  log(colors.blue, 'Happy coding! 🚀\n');
}

main().catch(error => {
  log(colors.red, `\n❌ Fatal error: ${error.message}`);
  console.error(error);
  process.exit(1);
});
