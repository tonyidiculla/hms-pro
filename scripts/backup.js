#!/usr/bin/env node

/**
 * Database Backup Script
 *
 * Creates a backup of the PostgreSQL database
 * Usage: node scripts/backup.js [output_directory]
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
require('dotenv').config();

const execAsync = promisify(exec);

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

async function createBackup(outputDir = null) {
  log.header('💾 Creating Database Backup');

  // Parse connection string
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    log.error('DATABASE_URL environment variable not set');
    process.exit(1);
  }

  // Setup backup directory
  const backupDir = outputDir || path.join(__dirname, '../backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
    log.info(`Created backup directory: ${backupDir}`);
  }

  // Generate backup filename with timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T');
  const dateStr = timestamp[0];
  const timeStr = timestamp[1].split('Z')[0];
  const backupFile = path.join(backupDir, `backup_${dateStr}_${timeStr}.sql`);

  log.info(`Database: ${dbUrl.split('@')[1]?.split('/')[0] || 'localhost'}`);
  log.info(`Backup file: ${backupFile}`);

  try {
    // Create backup using pg_dump
    log.info('Running pg_dump...');

    // Parse database URL for pg_dump
    const url = new URL(dbUrl.replace('postgresql://', 'postgres://'));
    const pgDumpCommand = `PGPASSWORD="${url.password}" pg_dump -h ${url.hostname} -p ${url.port || 5432} -U ${url.username} -d ${url.pathname.slice(1)} -F p -f "${backupFile}"`;

    await execAsync(pgDumpCommand);

    // Get file size
    const stats = fs.statSync(backupFile);
    const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);

    log.success(`Backup created successfully!`);
    log.info(`Size: ${fileSizeMB} MB`);
    log.info(`Location: ${backupFile}`);

    // Create backup metadata
    const metadata = {
      timestamp: new Date().toISOString(),
      database: url.pathname.slice(1),
      host: url.hostname,
      size_bytes: stats.size,
      size_mb: fileSizeMB,
      file: backupFile,
    };

    const metadataFile = backupFile.replace('.sql', '.json');
    fs.writeFileSync(metadataFile, JSON.stringify(metadata, null, 2));
    log.info(`Metadata saved: ${metadataFile}`);

    // Clean old backups (keep last 10)
    await cleanOldBackups(backupDir);

    log.header('✅ Backup Complete');

  } catch (error) {
    log.error(`Backup failed: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
}

async function cleanOldBackups(backupDir, keepCount = 10) {
  try {
    const files = fs.readdirSync(backupDir)
      .filter(file => file.startsWith('backup_') && file.endsWith('.sql'))
      .map(file => ({
        name: file,
        path: path.join(backupDir, file),
        time: fs.statSync(path.join(backupDir, file)).mtime.getTime(),
      }))
      .sort((a, b) => b.time - a.time);

    if (files.length > keepCount) {
      const toDelete = files.slice(keepCount);
      log.info(`Cleaning up ${toDelete.length} old backup(s)...`);

      for (const file of toDelete) {
        fs.unlinkSync(file.path);
        const metadataFile = file.path.replace('.sql', '.json');
        if (fs.existsSync(metadataFile)) {
          fs.unlinkSync(metadataFile);
        }
        log.info(`Deleted: ${file.name}`);
      }
    }
  } catch (error) {
    log.warning(`Could not clean old backups: ${error.message}`);
  }
}

async function listBackups(backupDir = null) {
  const dir = backupDir || path.join(__dirname, '../backups');

  if (!fs.existsSync(dir)) {
    log.warning('No backups directory found');
    return;
  }

  log.header('📋 Available Backups');

  const files = fs.readdirSync(dir)
    .filter(file => file.startsWith('backup_') && file.endsWith('.sql'))
    .map(file => {
      const filePath = path.join(dir, file);
      const stats = fs.statSync(filePath);
      const metadataFile = filePath.replace('.sql', '.json');
      let metadata = {};

      if (fs.existsSync(metadataFile)) {
        metadata = JSON.parse(fs.readFileSync(metadataFile, 'utf8'));
      }

      return {
        name: file,
        size: (stats.size / (1024 * 1024)).toFixed(2),
        date: stats.mtime,
        metadata,
      };
    })
    .sort((a, b) => b.date - a.date);

  if (files.length === 0) {
    log.info('No backups found');
    return;
  }

  for (const file of files) {
    console.log(`\n${colors.cyan}${file.name}${colors.reset}`);
    console.log(`  Date: ${file.date.toISOString()}`);
    console.log(`  Size: ${file.size} MB`);
    if (file.metadata.database) {
      console.log(`  Database: ${file.metadata.database}`);
    }
  }
}

// CLI
const command = process.argv[2];
const outputDir = process.argv[3];

async function main() {
  if (command === '--help' || command === '-h') {
    console.log(`
${colors.bright}Database Backup Tool${colors.reset}

Usage: node scripts/backup.js [command] [options]

Commands:
  create [dir]    Create a new backup (default command)
  list [dir]      List existing backups
  help           Show this help message

Examples:
  node scripts/backup.js
  node scripts/backup.js create ./my-backups
  node scripts/backup.js list

Environment Variables:
  DATABASE_URL    PostgreSQL connection string (required)

Notes:
  - Requires pg_dump to be installed and accessible
  - Automatically keeps only the last 10 backups
  - Creates both .sql and .json (metadata) files
    `);
    process.exit(0);
  }

  switch (command) {
    case 'list':
      await listBackups(outputDir);
      break;
    case 'create':
    case undefined:
      await createBackup(outputDir);
      break;
    default:
      log.error(`Unknown command: ${command}`);
      log.info('Run with --help for usage information');
      process.exit(1);
  }
}

main().catch(console.error);
