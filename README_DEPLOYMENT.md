# HMS Pro - Programmatic Deployment System

A comprehensive, production-ready deployment system for self-hosted Supabase instances.

## Quick Start

### 1. Setup Environment

```bash
# Copy and configure your .env file
cp .env.example .env

# Edit .env with your database credentials
DATABASE_URL=postgresql://postgres:password@your-host:5432/postgres
```

### 2. Deploy Database

```bash
# Full deployment (migrations + functions + validation)
npm run deploy

# Or step by step
npm run deploy:migrations  # Deploy migrations only
npm run deploy:functions   # Deploy RPC functions only
npm run deploy:validate    # Validate deployment
```

### 3. Create Migrations

```bash
# Create a new migration file
npm run migration:create add_new_feature

# Edit the generated file in supabase/migrations/
# Then deploy
npm run deploy:migrations
```

## Features

✅ **Transaction-Based Deployments** - Automatic rollback on failure
✅ **Idempotent Migrations** - Safe to run multiple times
✅ **Migration Tracking** - Complete audit trail in database
✅ **Automated Validation** - Health checks after deployment
✅ **CI/CD Ready** - GitHub Actions workflows included
✅ **Backup & Rollback** - Safety mechanisms for production
✅ **Colored Console Output** - Easy to read logs
✅ **Error Handling** - Comprehensive error messages

## Available Commands

### Deployment

```bash
npm run deploy                  # Full deployment
npm run deploy:migrations       # Migrations only
npm run deploy:functions        # RPC functions only
npm run deploy:validate         # Validation checks
```

### Migration Management

```bash
npm run migration:create <name> # Create new migration
```

### Backup & Recovery

```bash
npm run db:backup               # Create database backup
npm run db:backup:list          # List available backups
npm run db:rollback             # Rollback last migration
```

## Project Structure

```
hms-pro/
├── scripts/
│   ├── deploy.js              # Main deployment script
│   ├── create-migration.js    # Migration generator
│   ├── backup.js              # Backup utility
│   └── rollback.js            # Rollback utility
├── supabase/
│   ├── config.toml            # Supabase configuration
│   └── migrations/            # Database migrations
│       ├── 20251005000001_setup_hms_schema.sql
│       └── 20251005000002_setup_rpc_functions.sql
├── .github/
│   └── workflows/
│       └── deploy.yml         # CI/CD pipeline
├── database/
│   └── rpc-functions/
│       └── master-data-complete.sql
├── docs/
│   └── deployment/
│       └── DEPLOYMENT_GUIDE.md # Comprehensive guide
└── .env                       # Environment configuration
```

## CI/CD Pipeline

### Automatic Deployments

- **Push to `staging` branch** → Deploy to staging
- **Push to `main` branch** → Deploy to production
- **Manual workflow dispatch** → Deploy to any environment

### Required GitHub Secrets

```
STAGING_DATABASE_URL     # Staging database connection
PRODUCTION_DATABASE_URL  # Production database connection
```

### Workflow Features

- SQL syntax validation
- Migration naming convention checks
- Automated deployment
- Post-deployment validation
- Backup creation (production)
- Deployment summaries

## Migration Best Practices

### 1. Use Idempotent Operations

```sql
-- Good ✅
CREATE TABLE IF NOT EXISTS ...
CREATE INDEX IF NOT EXISTS ...
CREATE OR REPLACE FUNCTION ...

-- Bad ❌
CREATE TABLE ...
CREATE INDEX ...
```

### 2. Naming Convention

Format: `YYYYMMDDHHmmss_description.sql`

```bash
20251005123456_add_user_preferences.sql
20251005123457_create_audit_log.sql
```

### 3. Test Locally First

```bash
# Test in development
npm run deploy:migrations

# Validate
npm run deploy:validate
```

## Safety Features

### Transaction Rollback

All migrations run in transactions. If any step fails, the entire migration is rolled back automatically.

### Migration Tracking

Every migration execution is recorded:

```sql
SELECT * FROM public.schema_migrations
ORDER BY executed_at DESC;
```

### Backup Before Deploy

Always create backups before production deployments:

```bash
npm run db:backup
npm run deploy
```

### Validation Checks

Post-deployment validation ensures:
- Schemas exist
- Tables are created
- Functions are deployed
- Indexes are in place

## Environment Variables

Required in `.env`:

```bash
# Database Connection (Required)
DATABASE_URL=postgresql://postgres:password@host:5432/postgres

# Supabase Configuration (Required for app)
NEXT_PUBLIC_SUPABASE_URL=http://host:8000
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Optional
NODE_ENV=production
```

## Troubleshooting

### Connection Issues

```bash
# Test database connection
psql $DATABASE_URL -c "SELECT version();"
```

### Migration Failures

```bash
# Check migration status
npm run deploy:validate

# View failed migrations
psql $DATABASE_URL -c "SELECT * FROM public.schema_migrations WHERE success = false;"

# Rollback if needed
npm run db:rollback
```

### CI/CD Issues

1. Verify GitHub secrets are configured
2. Check workflow logs in Actions tab
3. Test locally with same environment:
   ```bash
   DATABASE_URL=$STAGING_DATABASE_URL npm run deploy
   ```

## Production Checklist

Before deploying to production:

- [ ] ✅ Test in development
- [ ] ✅ Test in staging
- [ ] ✅ Create database backup
- [ ] ✅ Review migration SQL
- [ ] ✅ Verify rollback plan
- [ ] ✅ Run validation checks
- [ ] ✅ Monitor deployment logs
- [ ] ✅ Verify application functionality

## Documentation

For detailed information, see:
- [Complete Deployment Guide](docs/deployment/DEPLOYMENT_GUIDE.md)
- [Database Schema Documentation](docs/architecture/database-schema.md)
- [RPC Functions Documentation](docs/api/rpc-functions.md)

## Support

### Issues

- Check deployment logs: `npm run deploy`
- Validate deployment: `npm run deploy:validate`
- Review [troubleshooting guide](docs/deployment/DEPLOYMENT_GUIDE.md#troubleshooting)

### Resources

- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [GitHub Actions Docs](https://docs.github.com/en/actions)

## License

Private - HMS Pro Team

---

**Version**: 1.0.0
**Last Updated**: 2025-10-05
**Status**: ✅ Production Ready
