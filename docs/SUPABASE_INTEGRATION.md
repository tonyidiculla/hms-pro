# HMS Pro Supabase VS Code Extension Integration

This document outlines the complete integration between HMS Pro and the Supabase VS Code extension for enhanced development productivity.

## 🚀 Quick Start

### 1. Extension Setup

The following extensions are recommended (automatically suggested when you open the project):

```vscode-extensions
supabase.vscode-supabase-extension,supabase.postgrestools
```

### 2. Project Configuration

The integration includes these VS Code configuration files:

- `.vscode/settings.json` - Supabase-specific settings and preferences
- `.vscode/extensions.json` - Recommended extensions
- `.vscode/launch.json` - Debug configurations for database queries
- `.vscode/tasks.json` - Build and database tasks
- `.vscode/hms-supabase.code-snippets` - Custom HMS Pro snippets

### 3. Database Connection

Update your Supabase project settings in `.vscode/settings.json`:

```json
{
  "supabase.projectRef": "your-project-ref-here",
  "supabase.accessToken": "your-access-token-here"
}
```

## 📁 Project Structure

```
supabase/
├── config.toml                 # Supabase CLI configuration
├── functions/                  # Edge functions
│   └── hms-user-lookup/       # User lookup edge function
└── migrations/                # Database migrations
    ├── 20251005000001_setup_hms_schema.sql
    └── 20251005000002_setup_rpc_functions.sql

src/lib/
└── supabase-integration.ts    # TypeScript integration module

database/
├── queries/                   # JavaScript query tools
│   └── master-query-tool.js   # Unified query interface
└── rpc-functions/            # SQL RPC functions
    └── master-data-complete.sql
```

## 🔧 VS Code Integration Features

### Task Automation

Use the integrated tasks (Ctrl+Shift+P → "Tasks: Run Task"):

- **Database Health Check** - Test database connectivity
- **Query Sample Users** - Browse available users  
- **Deploy RPC Functions** - Instructions for deploying functions
- **Start Development Server** - Launch Next.js with proper port
- **Type Check** - Run TypeScript validation

### Debug Configurations

Launch configurations for debugging:

- **HMS Pro Development Server** - Debug the Next.js app
- **Debug Database Queries** - Debug database query scripts
- **Test RPC Functions** - Test specific user lookups

### Code Snippets

Type these prefixes for instant HMS Pro code generation:

- `hms-health` - Database health check
- `hms-find-user` - Find user by platform ID
- `hms-user-roles` - Get user with roles
- `hms-sample-users` - Get sample users
- `hms-table-counts` - Database table counts
- `hms-component` - React component with Supabase integration
- `hms-rpc` - Custom RPC function call

## 🔌 TypeScript Integration

### Import and Usage

```typescript
import { hmsSupabase, UserProfile, UserRole } from '@/lib/supabase-integration'

// Health check
const health = await hmsSupabase.health()

// Find user
const users = await hmsSupabase.findUser('H00000001')

// Get user with roles
const userRoles = await hmsSupabase.getUserRoles('H00000001')

// Sample users
const samples = await hmsSupabase.sampleUsers(10)
```

### Type Definitions

The integration provides full TypeScript support with interfaces:

- `UserProfile` - User profile data structure
- `UserRole` - User with role assignment data
- `DatabaseHealth` - Health check response format
- `SupabaseManager` - Main integration class

## 🏥 Database Operations

### Available RPC Functions

All functions are accessible through the VS Code extension:

- `get_master_data_tables()` - List all tables
- `get_master_data_table_counts()` - Get row counts
- `find_user_by_platform_id(platform_id)` - Find specific user
- `get_user_with_roles(platform_id)` - User with role data
- `list_user_platform_ids(limit)` - Sample platform IDs
- `get_master_data_health()` - Database health status

### Query Tool Integration

Use the unified query tool from VS Code terminal:

```bash
# Health check
node database/queries/master-query-tool.js health

# Find user H00000001
node database/queries/master-query-tool.js user H00000001

# Get sample users
node database/queries/master-query-tool.js sample-users 10

# Check table counts
node database/queries/master-query-tool.js counts
```

## 🚀 Deployment Workflow

### 1. Schema Setup

Execute migrations in Supabase dashboard or via CLI:

```sql
-- Run supabase/migrations/20251005000001_setup_hms_schema.sql
-- Run supabase/migrations/20251005000002_setup_rpc_functions.sql
```

### 2. RPC Functions

Deploy RPC functions by running the complete SQL file:

```sql
-- Copy and execute: database/rpc-functions/master-data-complete.sql
```

### 3. Edge Functions

Deploy HMS user lookup edge function:

```bash
supabase functions deploy hms-user-lookup
```

## 🔍 Debugging and Monitoring

### VS Code Debug Integration

1. Set breakpoints in your TypeScript code
2. Use "Debug Database Queries" launch configuration
3. Step through database operations
4. Monitor query performance

### Health Monitoring

Regular health checks via:

- VS Code Task: "Database Health Check"
- TypeScript: `await hmsSupabase.health()`
- CLI: `node database/queries/master-query-tool.js health`

### Error Handling

The integration provides comprehensive error handling:

```typescript
try {
  const user = await hmsSupabase.findUser('H00000001')
  if (user.length === 0) {
    console.log('User not found')
  }
} catch (error) {
  console.error('Database error:', error)
}
```

## 📊 Performance Optimization

### Indexed Queries

All major queries use database indexes:

- `user_platform_id` - Primary lookup field
- `email` - User email searches
- `is_active` - Active user filtering
- `role_assignments` - Role-based queries

### Connection Pooling

Supabase client uses connection pooling automatically:

- Reuses connections for better performance
- Handles connection timeouts gracefully
- Optimized for serverless environments

## 🔐 Security Configuration

### RLS (Row Level Security)

Functions are created with `SECURITY DEFINER`:

- Runs with elevated privileges
- Grants controlled access to master_data schema
- Prevents direct table access from client

### Authentication

Integration supports Supabase auth:

- JWT token validation
- Role-based access control
- Session management

## 📚 Additional Resources

### VS Code Extensions

Install recommended extensions for full integration:

- **Supabase Extension** - Main Supabase VS Code integration
- **PostgresTools** - Enhanced PostgreSQL support
- **Tailwind CSS IntelliSense** - HMS Pro styling support
- **TypeScript Hero** - Enhanced TypeScript features

### Documentation Links

- [Supabase VS Code Extension Docs](https://supabase.com/docs/guides/integrations/vscode)
- [HMS Pro Development Guidelines](./DEVELOPMENT_GUIDELINES.md)
- [Database Schema Documentation](./database/README.md)

## 🆘 Troubleshooting

### Common Issues

1. **"Function does not exist" errors**
   - Solution: Execute `database/rpc-functions/master-data-complete.sql` in Supabase

2. **"Invalid authentication credentials"**
   - Solution: Update Supabase URL and API key in settings

3. **TypeScript import errors**
   - Solution: Run `npm install` and restart VS Code TypeScript service

4. **Database connection timeouts**
   - Solution: Check network connectivity and Supabase status

### Support

For HMS Pro specific issues:

1. Check the integrated health monitoring
2. Review VS Code debug logs
3. Use the query tool for diagnostic information
4. Refer to the comprehensive error handling in the integration module

This integration provides a seamless development experience with full VS Code extension support, comprehensive TypeScript integration, and powerful debugging capabilities.