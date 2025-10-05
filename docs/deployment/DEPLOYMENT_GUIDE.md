# HMS Pro - Programmatic Deployment Guide

Complete guide for deploying HMS Pro to self-hosted Supabase instances using automated tooling.

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Quick Start](#quick-start)
4. [Deployment Scripts](#deployment-scripts)
5. [CI/CD Pipeline](#cicd-pipeline)
6. [Migration Management](#migration-management)
7. [Backup & Rollback](#backup--rollback)
8. [Troubleshooting](#troubleshooting)

---

## Overview

HMS Pro uses a programmatic deployment system that provides:

- ✅ **Transaction-based deployments** - Automatic rollback on failure
- ✅ **Idempotent migrations** - Safe to run multiple times
- ✅ **Migration tracking** - Complete audit trail
- ✅ **Automated validation** - Health checks after deployment
- ✅ **CI/CD integration** - GitHub Actions workflows
- ✅ **Backup & rollback** - Safety mechanisms for production

## Prerequisites

### Required Software

- **Node.js** 18+ and npm
- **PostgreSQL Client** (`pg_dump` for backups)
- **Git** for version control
- **Supabase CLI** (optional, for local development)

### Environment Setup

Create or update your `.env` file:

```bash
# Database connection
DATABASE_URL=postgresql://postgres:password@your-host:5432/postgres

# Supabase configuration
NEXT_PUBLIC_SUPABASE_URL=http://your-host:8000
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Environment
NODE_ENV=production
```

### Install Dependencies

```bash
npm install
```

## Quick Start

### 1. Full Deployment

Deploy everything (migrations + RPC functions + validation):

```bash
node scripts/deploy.js
```

### 2. Deploy Migrations Only

```bash
node scripts/deploy.js migrations
```

### 3. Deploy RPC Functions Only

```bash
node scripts/deploy.js functions
```

### 4. Validate Deployment

```bash
node scripts/deploy.js validate
```

## Deployment Scripts

### Main Deployment Script

**Location**: `scripts/deploy.js`

**Features**:
- Transaction-based execution
- Automatic rollback on errors
- Migration tracking and versioning
- Validation and health checks
- Detailed logging

**Usage**:

```bash
# Full deployment
node scripts/deploy.js deploy

# Validate only
node scripts/deploy.js validate

# Migrations only
node scripts/deploy.js migrations

# Functions only
node scripts/deploy.js functions
```

**Environment Variables**:
- `DATABASE_URL` - PostgreSQL connection string (required)
- `NODE_ENV` - Environment name (development/staging/production)

### Create Migration Script

**Location**: `scripts/create-migration.js`

Creates a new migration file with proper naming convention.

**Usage**:

```bash
node scripts/create-migration.js add_user_preferences
```

This creates: `supabase/migrations/20251005123456_add_user_preferences.sql`

**Migration File Structure**:

```sql
-- Migration: add_user_preferences
-- Created: 2025-10-05T12:34:56.000Z
-- Description: add user preferences

-- Your SQL here
CREATE TABLE IF NOT EXISTS master_data.user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES master_data.profiles(user_id),
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_prefs_user_id
  ON master_data.user_preferences(user_id);
```

### Backup Script

**Location**: `scripts/backup.js`

Creates database backups before deployments.

**Usage**:

```bash
# Create backup
node scripts/backup.js create

# List backups
node scripts/backup.js list

# Custom backup directory
node scripts/backup.js create ./my-backups
```

**Features**:
- Automatic timestamp naming
- Metadata files (JSON)
- Keeps last 10 backups
- File size tracking

### Rollback Script

**Location**: `scripts/rollback.js`

Rolls back migrations when needed.

**Usage**:

```bash
# Rollback last migration
node scripts/rollback.js

# Rollback specific migration
node scripts/rollback.js 20251005000001_setup_hms_schema
```

**Down Migrations**:

For automatic rollback, create a `.down.sql` file:

```
20251005000001_setup_hms_schema.sql      # Up migration
20251005000001_setup_hms_schema.down.sql # Down migration
```

## CI/CD Pipeline

### GitHub Actions Workflow

**Location**: `.github/workflows/deploy.yml`

### Automatic Deployments

- **Staging**: Triggered on push to `staging` branch
- **Production**: Triggered on push to `main` branch
- **Manual**: Use workflow dispatch for manual deployments

### Workflow Steps

1. **Validate** - Check SQL syntax and naming conventions
2. **Deploy** - Run migrations and functions
3. **Validate** - Verify deployment success
4. **Backup** - Create database backup (production only)
5. **Notify** - Send deployment notifications

### Required Secrets

Configure in GitHub repository settings:

```
STAGING_DATABASE_URL     # Staging database connection
PRODUCTION_DATABASE_URL  # Production database connection
```

### Required Variables

```
STAGING_URL     # Staging environment URL
PRODUCTION_URL  # Production environment URL
```

### Manual Deployment via GitHub Actions

1. Go to Actions tab in GitHub
2. Select "Deploy to Self-Hosted Supabase"
3. Click "Run workflow"
4. Choose environment (staging/production)
5. Click "Run workflow"

## Migration Management

### Migration Naming Convention

Format: `YYYYMMDDHHmmss_description.sql`

Example: `20251005123456_add_user_preferences.sql`

### Migration Best Practices

1. **Always use idempotent operations**:
   ```sql
   CREATE TABLE IF NOT EXISTS ...
   CREATE INDEX IF NOT EXISTS ...
   CREATE OR REPLACE FUNCTION ...
   ```

2. **Handle data migrations carefully**:
   ```sql
   -- Add column with default
   ALTER TABLE master_data.profiles
   ADD COLUMN IF NOT EXISTS preferences JSONB DEFAULT '{}';

   -- Migrate existing data
   UPDATE master_data.profiles
   SET preferences = '{}'::jsonb
   WHERE preferences IS NULL;
   ```

3. **Add appropriate indexes**:
   ```sql
   CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_name
   ON table_name(column_name);
   ```

4. **Test locally first**:
   ```bash
   # Test migration
   node scripts/deploy.js migrations

   # Validate
   node scripts/deploy.js validate
   ```

### Migration Tracking

Migrations are tracked in `public.schema_migrations` table:

```sql
SELECT
  migration_name,
  executed_at,
  execution_time_ms,
  success
FROM public.schema_migrations
ORDER BY executed_at DESC;
```

## Backup & Rollback

### Before Production Deployment

**Always create a backup**:

```bash
# Create backup
node scripts/backup.js

# Verify backup was created
node scripts/backup.js list
```

### Rollback Process

If deployment fails:

1. **Check deployment logs**:
   ```bash
   node scripts/deploy.js validate
   ```

2. **Review failed migration**:
   ```sql
   SELECT * FROM public.schema_migrations
   WHERE success = false
   ORDER BY executed_at DESC
   LIMIT 1;
   ```

3. **Rollback if needed**:
   ```bash
   # Automatic rollback (if .down.sql exists)
   node scripts/rollback.js

   # Or restore from backup
   psql $DATABASE_URL < backups/backup_2025-10-05_12-34-56.sql
   ```

### Backup Storage

- **Local**: `./backups/` directory
- **Remote**: Configure S3/GCS for production (add to backup script)
- **Retention**: Last 10 backups kept automatically

## Troubleshooting

### Common Issues

#### 1. Connection Failed

**Error**: `Failed to connect to database`

**Solution**:
```bash
# Verify DATABASE_URL
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT version();"
```

#### 2. Migration Already Executed

**Error**: `Migration already executed`

**Solution**: This is expected for idempotent migrations. Check if migration actually succeeded:

```sql
SELECT * FROM public.schema_migrations
WHERE migration_name = 'your_migration_name';
```

#### 3. Permission Denied

**Error**: `permission denied for schema`

**Solution**: Ensure database user has proper permissions:

```sql
GRANT ALL ON SCHEMA master_data TO your_user;
GRANT ALL ON ALL TABLES IN SCHEMA master_data TO your_user;
```

#### 4. Function Creation Failed

**Error**: `syntax error in function definition`

**Solution**:
- Test function syntax in SQL editor
- Check for missing semicolons
- Verify parameter types match

#### 5. CI/CD Pipeline Fails

**Error**: Workflow fails on deployment

**Solution**:
1. Check GitHub Actions logs
2. Verify secrets are configured
3. Test locally first:
   ```bash
   DATABASE_URL=$STAGING_DATABASE_URL node scripts/deploy.js
   ```

### Debug Mode

Enable detailed logging:

```bash
DEBUG=* node scripts/deploy.js
```

### Validation Checks

Run validation to see current state:

```bash
node scripts/deploy.js validate
```

This checks:
- Schema existence
- Table structure
- RPC function availability
- Migration history

### Health Checks

Check database health:

```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Check database size
SELECT pg_size_pretty(pg_database_size(current_database()));

-- Check table sizes
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
FROM pg_tables
WHERE schemaname IN ('public', 'master_data')
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## Production Checklist

Before deploying to production:

- [ ] Test migration in development
- [ ] Test migration in staging
- [ ] Create database backup
- [ ] Review migration SQL
- [ ] Verify rollback plan
- [ ] Check CI/CD pipeline status
- [ ] Notify team of deployment
- [ ] Monitor during deployment
- [ ] Run validation after deployment
- [ ] Verify application functionality

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

## Support

For issues or questions:
1. Check this guide first
2. Review deployment logs
3. Check migration history
4. Contact DevOps team

---

**Version**: 1.0.0
**Last Updated**: 2025-10-05
**Maintained By**: HMS Pro DevOps Team
