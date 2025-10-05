# HMS Pro Database Query Scripts

This directory contains all database query scripts and RPC functions for HMS Pro.

## Directory Structure

```
database/
├── queries/           # JavaScript query scripts
│   ├── master-query-tool.js      # Main unified query tool
│   ├── check-master-data-schema.js
│   ├── find-user-platform-id.js
│   ├── find-user.js
│   ├── query-master-data-rpc.js
│   └── test-fixed-rpc.js
└── rpc-functions/     # SQL RPC function definitions
    ├── rpc-functions-master-data.sql       # Original RPC functions
    ├── rpc-functions-master-data-fixed.sql # Fixed column references
    └── simple-rpc-functions.sql           # Simple JSON-based functions
```

## Quick Start

### 1. Main Query Tool (Recommended)

Use the unified query tool for all database operations:

```bash
# Show all available commands
node database/queries/master-query-tool.js

# List all tables
node database/queries/master-query-tool.js tables

# Show table row counts
node database/queries/master-query-tool.js counts

# Find a specific user
node database/queries/master-query-tool.js user H00000001

# Show sample users
node database/queries/master-query-tool.js sample-users 5

# Get table structure
node database/queries/master-query-tool.js structure profiles

# Get user with roles
node database/queries/master-query-tool.js roles H00000001

# Run health check
node database/queries/master-query-tool.js health
```

### 2. RPC Functions Setup

Before using the query scripts, you need to create the RPC functions in Supabase:

1. Go to your Supabase SQL Editor
2. Run one of these SQL files:
   - `rpc-functions/rpc-functions-master-data.sql` (original)
   - `rpc-functions/rpc-functions-master-data-fixed.sql` (fixed version)
   - `rpc-functions/simple-rpc-functions.sql` (simple JSON-based)

## Available RPC Functions

### From rpc-functions-master-data.sql:
- `get_master_data_tables()` - List all tables in master_data schema
- `get_master_data_table_counts()` - Get row counts for all tables
- `get_master_data_table_structure(table_name)` - Get table structure
- `find_user_by_platform_id(platform_id)` - Find user by platform ID

### From simple-rpc-functions.sql:
- `search_user_by_platform_id(platform_id)` - Search user (JSON response)
- `get_sample_platform_ids()` - Get sample platform IDs (JSON response)

## Individual Query Scripts

### Legacy Scripts (for reference):
- `check-master-data-schema.js` - Basic schema check
- `find-user-platform-id.js` - Find user by platform ID
- `find-user.js` - General user search
- `query-master-data-rpc.js` - Test RPC functions
- `test-fixed-rpc.js` - Test fixed RPC functions

## Database Schema Overview

### Key Tables:
- `profiles` (518 records) - User profiles with platform IDs
- `user_to_role_assignment` (73 records) - User role assignments
- `roles_master` (121 records) - Available roles
- `org_master` (1 record) - Organizations
- `pet_master` (331 records) - Pet records
- `breeds_duplicate` (422 records) - Pet breeds
- `species_master` (7 records) - Pet species

### Platform ID Format:
- User Platform ID: `H00000001`, `H00000002`, etc.
- Organization Platform ID: `O00000001`
- Entity Platform ID: `E00000001`
- Pet Platform ID: `P00000001`

## Common Use Cases

### Find User Owner of Platform ID H00000001:
```bash
node database/queries/master-query-tool.js user H00000001
```

### Check Database Health:
```bash
node database/queries/master-query-tool.js health
```

### Browse Available Users:
```bash
node database/queries/master-query-tool.js sample-users 10
```

### Check User Roles:
```bash
node database/queries/master-query-tool.js roles H00000001
```

## Troubleshooting

### "Function does not exist" Error:
1. Go to Supabase SQL Editor
2. Run the appropriate RPC function SQL file
3. Retry the query

### "Invalid authentication credentials" Error:
1. Check Supabase URL and API key in the script
2. Verify database connection
3. Ensure RPC functions have proper permissions

### "Column does not exist" Error:
1. Use the fixed RPC functions: `rpc-functions-master-data-fixed.sql`
2. Or use the simple JSON-based functions: `simple-rpc-functions.sql`

## Configuration

All scripts use the same Supabase configuration:
- URL: `http://13.204.36.83:8000`
- Key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

Update the configuration in each script if needed, or consider using environment variables for production.