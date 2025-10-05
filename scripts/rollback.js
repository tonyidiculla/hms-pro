#!/usr/bin/env node

/**
 * Database Rollback Script
 *
 * Rolls back the last migration or a specific migration
 * Usage: node scripts/rollback.js [migration_name]
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  header: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}\n`),
};

async function rollback(targetMigration = null) {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: false,
  });

  try {
    await client.connect();
    log.success('Connected to database');

    // Check if migrations table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'schema_migrations'
      )
    `);

    if (!tableCheck.rows[0].exists) {
      log.error('Migration tracking table does not exist');
      log.info('Run deployment first to create the tracking table');
      process.exit(1);
    }

    // Get migrations to rollback
    let migrationsToRollback;

    if (targetMigration) {
      // Rollback specific migration
      migrationsToRollback = await client.query(
        'SELECT * FROM public.schema_migrations WHERE migration_name = $1 AND success = true',
        [targetMigration]
      );
    } else {
      // Rollback last migration
      migrationsToRollback = await client.query(`
        SELECT * FROM public.schema_migrations
        WHERE success = true
        ORDER BY executed_at DESC
        LIMIT 1
      `);
    }

    if (migrationsToRollback.rows.length === 0) {
      log.warning('No migrations to rollback');
      process.exit(0);
    }

    log.header('🔄 Rolling Back Migrations');

    for (const migration of migrationsToRollback.rows) {
      log.warning(`Rolling back: ${migration.migration_name}`);

      // Look for corresponding down migration file
      const downMigrationPath = path.join(
        __dirname,
        '../supabase/migrations',
        `${migration.migration_name}.down.sql`
      );

      if (fs.existsSync(downMigrationPath)) {
        const downSQL = fs.readFileSync(downMigrationPath, 'utf8');

        try {
          await client.query('BEGIN');
          await client.query(downSQL);

          // Mark migration as rolled back
          await client.query(
            'UPDATE public.schema_migrations SET success = false WHERE migration_name = $1',
            [migration.migration_name]
          );

          await client.query('COMMIT');
          log.success(`Rolled back: ${migration.migration_name}`);
        } catch (error) {
          await client.query('ROLLBACK');
          log.error(`Failed to rollback ${migration.migration_name}: ${error.message}`);
          throw error;
        }
      } else {
        log.warning(`No down migration found for: ${migration.migration_name}`);
        log.info('Manual rollback required');

        // Mark as needs manual rollback
        await client.query(
          'UPDATE public.schema_migrations SET error_message = $1 WHERE migration_name = $2',
          ['Needs manual rollback', migration.migration_name]
        );
      }
    }

    log.header('✅ Rollback Complete');

  } catch (error) {
    log.error(`Rollback failed: ${error.message}`);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// CLI
const targetMigration = process.argv[2];

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
${colors.bright}Database Rollback Tool${colors.reset}

Usage: node scripts/rollback.js [migration_name]

Examples:
  node scripts/rollback.js                    # Rollback last migration
  node scripts/rollback.js 20251005000001_setup_hms_schema  # Rollback specific migration

Notes:
  - Looks for .down.sql files for automated rollback
  - If no down migration exists, manual rollback is required
  - Always backup your database before rolling back
  `);
  process.exit(0);
}

rollback(targetMigration).catch(console.error);
