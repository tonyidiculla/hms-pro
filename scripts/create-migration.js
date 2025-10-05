#!/usr/bin/env node

/**
 * Migration File Generator
 *
 * Creates a new migration file with proper timestamp naming convention
 * Usage: node scripts/create-migration.js <migration_name>
 */

const fs = require('fs');
const path = require('path');

const migrationName = process.argv[2];

if (!migrationName) {
  console.error('❌ Error: Migration name is required');
  console.log('\nUsage: node scripts/create-migration.js <migration_name>');
  console.log('Example: node scripts/create-migration.js add_user_preferences');
  process.exit(1);
}

// Clean migration name
const cleanName = migrationName
  .toLowerCase()
  .replace(/[^a-z0-9_]/g, '_')
  .replace(/_+/g, '_');

// Generate timestamp (YYYYMMDDHHmmss)
const now = new Date();
const timestamp = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
  String(now.getHours()).padStart(2, '0'),
  String(now.getMinutes()).padStart(2, '0'),
  String(now.getSeconds()).padStart(2, '0'),
].join('');

const fileName = `${timestamp}_${cleanName}.sql`;
const filePath = path.join(__dirname, '../supabase/migrations', fileName);

// Migration template
const template = `-- Migration: ${cleanName}
-- Created: ${now.toISOString()}
-- Description: ${migrationName.replace(/_/g, ' ')}

-- Add your migration SQL here

-- Example:
-- CREATE TABLE IF NOT EXISTS your_table (
--   id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--   created_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- Remember to:
-- 1. Use IF NOT EXISTS for idempotent operations
-- 2. Use CREATE OR REPLACE for functions
-- 3. Handle both upgrade and downgrade scenarios
-- 4. Test in development before deploying to production
`;

// Create migrations directory if it doesn't exist
const migrationsDir = path.join(__dirname, '../supabase/migrations');
if (!fs.existsSync(migrationsDir)) {
  fs.mkdirSync(migrationsDir, { recursive: true });
}

// Write migration file
fs.writeFileSync(filePath, template, 'utf8');

console.log('✅ Migration file created successfully!');
console.log(`📁 Location: ${filePath}`);
console.log(`📝 Name: ${fileName}`);
console.log('\nNext steps:');
console.log('1. Edit the migration file with your SQL');
console.log('2. Test locally: node scripts/deploy.js migrations');
console.log('3. Commit and push to trigger CI/CD deployment');
