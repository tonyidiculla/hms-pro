# Manual Deployment Instructions

## Current Situation

**Status:** 7/17 RPC functions deployed, 10 missing

**Issue:** Cannot deploy programmatically because:
- Direct PostgreSQL connection fails (tenant authentication)
- SSH access not configured from local machine

---

## ✅ Solution: Deploy via Server Console

You need to execute the SQL file **on the server itself**.

---

## Method 1: SSH and Execute (Recommended)

### Step 1: SSH into your server

```bash
ssh YOUR_USERNAME@13.204.36.83
```

Replace `YOUR_USERNAME` with your actual username (could be: `ubuntu`, `root`, `admin`, `ec2-user`, etc.)

### Step 2: Create SQL file on server

```bash
# Create the SQL file
cat > /tmp/deploy_functions.sql << 'EOF'
-- Copy the entire contents of DEPLOY_ALL_MISSING_FUNCTIONS.sql here
-- Or download it from your repository
EOF
```

**OR** use wget/curl if you have the file hosted:

```bash
# If file is in a Git repo or accessible URL
wget https://your-repo/DEPLOY_ALL_MISSING_FUNCTIONS.sql -O /tmp/deploy_functions.sql
```

### Step 3: Execute the SQL

```bash
# Execute with psql
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -f /tmp/deploy_functions.sql
```

### Step 4: Verify

```bash
# Check function count
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c "
SELECT COUNT(*) as function_count
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
  AND (p.proname LIKE '%master%' OR p.proname LIKE '%profile%');
"

# Should show at least 17
```

### Step 5: Test specific functions

```bash
# Test find_user_by_platform_id
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c "
SELECT * FROM find_user_by_platform_id('H00000001');
"
```

---

## Method 2: Copy File Then Execute

### From your local machine:

```bash
# Copy SQL file to server
scp DEPLOY_ALL_MISSING_FUNCTIONS.sql YOUR_USERNAME@13.204.36.83:/tmp/

# SSH and execute
ssh YOUR_USERNAME@13.204.36.83
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -f /tmp/DEPLOY_ALL_MISSING_FUNCTIONS.sql
```

---

## Method 3: Docker Container (if Supabase is in Docker)

If your Supabase is running in Docker:

```bash
# Find the PostgreSQL container
docker ps | grep postgres

# Execute SQL in container
docker exec -i CONTAINER_NAME psql -U postgres -d postgres < DEPLOY_ALL_MISSING_FUNCTIONS.sql

# Or interactive
docker exec -it CONTAINER_NAME psql -U postgres -d postgres
# Then paste the SQL content
```

---

## Method 4: Paste SQL Directly

If you have psql access:

```bash
# Connect to PostgreSQL
ssh YOUR_USERNAME@13.204.36.83
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres

# Then paste the entire contents of DEPLOY_ALL_MISSING_FUNCTIONS.sql
# (Ctrl+V or Cmd+V)
# Then type \q to quit
```

---

## SQL File Contents Preview

The file `DEPLOY_ALL_MISSING_FUNCTIONS.sql` contains:

1. **DROP statements** (removes old versions if they exist)
2. **10 CREATE FUNCTION statements** for:
   - `get_master_data_table_structure`
   - `find_user_by_platform_id`
   - `get_user_with_roles`
   - `search_user_by_platform_id`
   - `profiles_create`
   - `profiles_read`
   - `profiles_read_by_platform_id`
   - `profiles_update`
   - `profiles_delete`
   - `profiles_restore`
3. **GRANT statements** (permissions)
4. **Success message**

---

## After Deployment

### Verify from your local machine:

```bash
node scripts/verify-all-functions.js
```

**Expected output:**
```
📊 Overall Summary
   ✅ Deployed: 17/17
   ❌ Missing:  0/17
   📈 Progress: 100%
```

### Test functions:

```bash
# Test user lookup
node database/queries/master-query-tool.js user H00000001

# Test profiles list
node database/queries/master-query-tool.js sample-users 5
```

---

## Troubleshooting

### Issue: "psql: command not found"

PostgreSQL client is not installed. Try:

```bash
# Find if psql is in a container
docker exec -it CONTAINER_NAME which psql

# Or if installed via package manager
which psql
/usr/bin/psql --version
```

### Issue: "FATAL: password authentication failed"

The password might not be `postgres`. Check:

```bash
# Try without password (if configured with trust)
psql -h localhost -U postgres -d postgres

# Or check environment variables
echo $PGPASSWORD
```

### Issue: "connection refused"

PostgreSQL might not be running on localhost:

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Or if in Docker
docker ps | grep postgres
```

---

## Quick Command Reference

```bash
# 1. SSH to server
ssh YOUR_USERNAME@13.204.36.83

# 2. Download/create SQL file
# (paste contents or download)

# 3. Execute
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -f /tmp/deploy_functions.sql

# 4. Verify
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM pg_proc WHERE proname LIKE '%profile%';"

# 5. Exit
exit
```

---

## Need Help?

**What's your server setup?**
- Cloud provider: AWS EC2 / Google Cloud / Azure / DigitalOcean / Other?
- SSH username: ubuntu / root / admin / ec2-user / other?
- PostgreSQL: Direct install / Docker / Supabase self-hosted?

**Let me know and I can provide specific commands for your setup!**

---

**File to deploy:** `DEPLOY_ALL_MISSING_FUNCTIONS.sql` (17KB, 554 lines)
**Missing functions:** 10
**Estimated time:** 2-5 minutes
