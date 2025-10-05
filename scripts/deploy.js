#!/usr/bin/env node

/**
 * HMS Pro - Programmatic Database Deployment Script
 *
 * This script performs automated deployment of schema and RPC functions
 * to a self-hosted Supabase instance using direct PostgreSQL connection.
 *
 * Features:
 * - Transaction-based deployment (rollback on failure)
 * - Idempotent migrations
 * - Detailed logging and error handling
 * - Health checks and validation
 * - Rollback capability
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// ANSI color codes for better console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  header: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}\n`),
  step: (msg) => console.log(`${colors.magenta}▸${colors.reset} ${msg}`),
};

class DatabaseDeployer {
  constructor(connectionString) {
    this.connectionString = connectionString || process.env.DATABASE_URL;
    this.client = null;
    this.deploymentStartTime = Date.now();
  }

  /**
   * Initialize database connection
   */
  async connect() {
    try {
      this.client = new Client({
        connectionString: this.connectionString,
        ssl: false, // Set to true for remote SSL connections
      });

      await this.client.connect();
      log.success('Connected to PostgreSQL database');

      // Test connection
      const result = await this.client.query('SELECT version()');
      log.info(`PostgreSQL version: ${result.rows[0].version.split(' ')[1]}`);

      return true;
    } catch (error) {
      log.error(`Failed to connect to database: ${error.message}`);
      throw error;
    }
  }

  /**
   * Disconnect from database
   */
  async disconnect() {
    if (this.client) {
      await this.client.end();
      log.info('Disconnected from database');
    }
  }

  /**
   * Execute SQL with transaction support
   */
  async executeSQLFile(filePath, useTransaction = true) {
    try {
      const sqlContent = fs.readFileSync(filePath, 'utf8');
      const fileName = path.basename(filePath);

      log.step(`Executing: ${fileName} (${sqlContent.length} bytes)`);

      if (useTransaction) {
        await this.client.query('BEGIN');
      }

      try {
        // Execute the SQL
        await this.client.query(sqlContent);

        if (useTransaction) {
          await this.client.query('COMMIT');
        }

        log.success(`Successfully executed: ${fileName}`);
        return { success: true, file: fileName };
      } catch (execError) {
        if (useTransaction) {
          await this.client.query('ROLLBACK');
          log.warning(`Transaction rolled back for: ${fileName}`);
        }
        throw execError;
      }
    } catch (error) {
      log.error(`Failed to execute ${path.basename(filePath)}: ${error.message}`);
      return { success: false, file: path.basename(filePath), error: error.message };
    }
  }

  /**
   * Execute raw SQL query
   */
  async executeQuery(sql, description = 'Query') {
    try {
      const result = await this.client.query(sql);
      log.success(`${description} - Rows affected: ${result.rowCount || 0}`);
      return result;
    } catch (error) {
      log.error(`${description} failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create migration tracking table
   */
  async setupMigrationTracking() {
    const sql = `
      CREATE TABLE IF NOT EXISTS public.schema_migrations (
        id SERIAL PRIMARY KEY,
        migration_name TEXT NOT NULL UNIQUE,
        executed_at TIMESTAMPTZ DEFAULT NOW(),
        execution_time_ms INTEGER,
        success BOOLEAN DEFAULT true,
        error_message TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_schema_migrations_name
        ON public.schema_migrations(migration_name);
    `;

    await this.executeQuery(sql, 'Migration tracking setup');
  }

  /**
   * Check if migration has been executed
   */
  async isMigrationExecuted(migrationName) {
    const result = await this.client.query(
      'SELECT success FROM public.schema_migrations WHERE migration_name = $1',
      [migrationName]
    );
    return result.rows.length > 0 && result.rows[0].success;
  }

  /**
   * Record migration execution
   */
  async recordMigration(migrationName, success, executionTime, errorMessage = null) {
    await this.client.query(`
      INSERT INTO public.schema_migrations (migration_name, execution_time_ms, success, error_message)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (migration_name)
      DO UPDATE SET
        executed_at = NOW(),
        execution_time_ms = $2,
        success = $3,
        error_message = $4
    `, [migrationName, executionTime, success, errorMessage]);
  }

  /**
   * Deploy migrations in order
   */
  async deployMigrations() {
    log.header('📦 Deploying Database Migrations');

    const migrationsDir = path.join(__dirname, '../supabase/migrations');

    if (!fs.existsSync(migrationsDir)) {
      log.warning(`Migration directory not found: ${migrationsDir}`);
      return { deployed: 0, skipped: 0, failed: 0 };
    }

    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort(); // Ensures order by filename (timestamp-based)

    log.info(`Found ${migrationFiles.length} migration files`);

    let deployed = 0;
    let skipped = 0;
    let failed = 0;

    for (const file of migrationFiles) {
      const migrationName = file.replace('.sql', '');
      const filePath = path.join(migrationsDir, file);

      // Check if already executed
      if (await this.isMigrationExecuted(migrationName)) {
        log.info(`⊘ Skipping (already executed): ${file}`);
        skipped++;
        continue;
      }

      const startTime = Date.now();
      const result = await this.executeSQLFile(filePath, true);
      const executionTime = Date.now() - startTime;

      if (result.success) {
        await this.recordMigration(migrationName, true, executionTime);
        deployed++;
      } else {
        await this.recordMigration(migrationName, false, executionTime, result.error);
        failed++;
      }
    }

    log.info(`\nMigration Summary: ${deployed} deployed, ${skipped} skipped, ${failed} failed`);
    return { deployed, skipped, failed };
  }

  /**
   * Deploy RPC functions from database directory
   */
  async deployRPCFunctions() {
    log.header('🔧 Deploying RPC Functions');

    const rpcFunctionsPath = path.join(__dirname, '../database/rpc-functions/master-data-complete.sql');

    if (!fs.existsSync(rpcFunctionsPath)) {
      log.warning(`RPC functions file not found: ${rpcFunctionsPath}`);
      return { success: false };
    }

    const result = await this.executeSQLFile(rpcFunctionsPath, true);
    return result;
  }

  /**
   * Validate deployment by checking key objects
   */
  async validateDeployment() {
    log.header('✓ Validating Deployment');

    const checks = [
      {
        name: 'master_data schema',
        query: "SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'master_data'",
        expected: 1,
      },
      {
        name: 'profiles table',
        query: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'master_data' AND table_name = 'profiles'",
        expected: 1,
      },
      {
        name: 'roles_master table',
        query: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'master_data' AND table_name = 'roles_master'",
        expected: 1,
      },
      {
        name: 'user_to_role_assignment table',
        query: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'master_data' AND table_name = 'user_to_role_assignment'",
        expected: 1,
      },
      {
        name: 'RPC functions',
        query: "SELECT COUNT(*) as count FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE n.nspname = 'public' AND p.proname LIKE '%master%'",
        expectedMin: 1,
      },
    ];

    let passed = 0;
    let failed = 0;

    for (const check of checks) {
      try {
        const result = await this.client.query(check.query);
        const count = result.rows.length > 0 ? (result.rows[0].count || result.rows.length) : 0;

        const success = check.expected ? count === check.expected : count >= (check.expectedMin || 1);

        if (success) {
          log.success(`${check.name}: OK (${count})`);
          passed++;
        } else {
          log.error(`${check.name}: FAIL (expected ${check.expected || check.expectedMin}+, got ${count})`);
          failed++;
        }
      } catch (error) {
        log.error(`${check.name}: ERROR - ${error.message}`);
        failed++;
      }
    }

    log.info(`\nValidation Summary: ${passed} passed, ${failed} failed`);
    return { passed, failed };
  }

  /**
   * Get deployment statistics
   */
  async getDeploymentStats() {
    log.header('📊 Deployment Statistics');

    try {
      // Get table counts
      const tableResult = await this.client.query(`
        SELECT
          schemaname,
          COUNT(*) as table_count
        FROM pg_tables
        WHERE schemaname IN ('public', 'master_data')
        GROUP BY schemaname
      `);

      for (const row of tableResult.rows) {
        log.info(`Schema ${row.schemaname}: ${row.table_count} tables`);
      }

      // Get function counts
      const funcResult = await this.client.query(`
        SELECT
          n.nspname as schema,
          COUNT(*) as function_count
        FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname IN ('public', 'master_data')
        GROUP BY n.nspname
      `);

      for (const row of funcResult.rows) {
        log.info(`Schema ${row.schema}: ${row.function_count} functions`);
      }

      // Get migration history
      const migrationResult = await this.client.query(`
        SELECT
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE success = true) as successful,
          COUNT(*) FILTER (WHERE success = false) as failed
        FROM public.schema_migrations
      `);

      const stats = migrationResult.rows[0];
      log.info(`Migrations: ${stats.total} total (${stats.successful} successful, ${stats.failed} failed)`);

    } catch (error) {
      log.warning(`Could not retrieve statistics: ${error.message}`);
    }
  }

  /**
   * Main deployment workflow
   */
  async deploy() {
    const startTime = Date.now();

    log.header('🚀 HMS Pro - Database Deployment Starting');
    log.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    log.info(`Database: ${this.connectionString.split('@')[1]?.split('/')[0] || 'localhost'}`);

    try {
      // Connect to database
      await this.connect();

      // Setup migration tracking
      await this.setupMigrationTracking();

      // Deploy migrations
      const migrationResults = await this.deployMigrations();

      // Deploy RPC functions (if migrations successful)
      if (migrationResults.failed === 0) {
        await this.deployRPCFunctions();
      } else {
        log.warning('Skipping RPC function deployment due to migration failures');
      }

      // Validate deployment
      const validationResults = await this.validateDeployment();

      // Show statistics
      await this.getDeploymentStats();

      // Summary
      const totalTime = Date.now() - startTime;
      log.header('🎉 Deployment Complete');
      log.info(`Total time: ${(totalTime / 1000).toFixed(2)}s`);

      if (validationResults.failed === 0 && migrationResults.failed === 0) {
        log.success('All deployments successful!');
        process.exit(0);
      } else {
        log.warning('Deployment completed with some issues');
        process.exit(1);
      }

    } catch (error) {
      log.error(`Deployment failed: ${error.message}`);
      console.error(error);
      process.exit(1);
    } finally {
      await this.disconnect();
    }
  }
}

// CLI Interface
const args = process.argv.slice(2);
const command = args[0];

async function main() {
  const deployer = new DatabaseDeployer();

  switch (command) {
    case 'deploy':
    case undefined:
      await deployer.deploy();
      break;

    case 'validate':
      await deployer.connect();
      await deployer.validateDeployment();
      await deployer.getDeploymentStats();
      await deployer.disconnect();
      break;

    case 'migrations':
      await deployer.connect();
      await deployer.setupMigrationTracking();
      await deployer.deployMigrations();
      await deployer.disconnect();
      break;

    case 'functions':
      await deployer.connect();
      await deployer.deployRPCFunctions();
      await deployer.disconnect();
      break;

    default:
      console.log(`
${colors.bright}HMS Pro Database Deployment Tool${colors.reset}

Usage: node scripts/deploy.js [command]

Commands:
  deploy          Full deployment (migrations + functions + validation) [default]
  migrations      Deploy migrations only
  functions       Deploy RPC functions only
  validate        Validate existing deployment

Environment Variables:
  DATABASE_URL    PostgreSQL connection string (required)

Examples:
  node scripts/deploy.js
  node scripts/deploy.js validate
  DATABASE_URL="postgresql://user:pass@host:5432/db" node scripts/deploy.js
      `);
      process.exit(0);
  }
}

main().catch(console.error);
