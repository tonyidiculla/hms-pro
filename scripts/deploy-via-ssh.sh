#!/bin/bash

# HMS Pro - Deploy RPC Functions via SSH
# This script copies the SQL file to the server and executes it there

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SERVER="13.204.36.83"
SERVER_USER="${SSH_USER:-ubuntu}"  # Default to ubuntu, override with SSH_USER env var
SQL_FILE="DEPLOY_ALL_MISSING_FUNCTIONS.sql"
REMOTE_SQL_PATH="/tmp/hms_pro_deploy.sql"

echo -e "${BLUE}🚀 HMS Pro - SSH Deployment Script${NC}\n"

# Check if SQL file exists
if [ ! -f "$SQL_FILE" ]; then
    echo -e "${RED}❌ Error: $SQL_FILE not found${NC}"
    echo "Make sure you run this script from the project root directory"
    exit 1
fi

echo -e "${BLUE}📋 Deployment Details:${NC}"
echo "  Server: $SERVER"
echo "  User: $SERVER_USER"
echo "  SQL File: $SQL_FILE ($(wc -c < $SQL_FILE) bytes)"
echo ""

# Step 1: Copy SQL file to server
echo -e "${YELLOW}📤 Step 1: Copying SQL file to server...${NC}"
if scp "$SQL_FILE" "$SERVER_USER@$SERVER:$REMOTE_SQL_PATH"; then
    echo -e "${GREEN}✅ File copied successfully${NC}\n"
else
    echo -e "${RED}❌ Failed to copy file. Check:${NC}"
    echo "  - SSH access: ssh $SERVER_USER@$SERVER"
    echo "  - Server is reachable"
    echo "  - SSH keys are configured"
    exit 1
fi

# Step 2: Execute SQL on server
echo -e "${YELLOW}⚙️  Step 2: Executing SQL on server...${NC}"
if ssh "$SERVER_USER@$SERVER" "PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -f $REMOTE_SQL_PATH"; then
    echo -e "${GREEN}✅ SQL executed successfully${NC}\n"
else
    echo -e "${RED}❌ SQL execution failed${NC}"
    echo "Trying to get more details..."

    # Try to get PostgreSQL status
    ssh "$SERVER_USER@$SERVER" "sudo systemctl status postgresql" || true
    exit 1
fi

# Step 3: Cleanup
echo -e "${YELLOW}🧹 Step 3: Cleaning up...${NC}"
ssh "$SERVER_USER@$SERVER" "rm -f $REMOTE_SQL_PATH"
echo -e "${GREEN}✅ Cleanup complete${NC}\n"

# Step 4: Verify deployment
echo -e "${YELLOW}🔍 Step 4: Verifying deployment...${NC}"
echo "Checking function count..."

FUNCTION_COUNT=$(ssh "$SERVER_USER@$SERVER" "PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -t -c \"SELECT COUNT(*) FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE n.nspname = 'public' AND (p.proname LIKE '%master%' OR p.proname LIKE '%profile%');\"" | tr -d ' ')

echo -e "Functions found: ${GREEN}$FUNCTION_COUNT${NC}"

if [ "$FUNCTION_COUNT" -ge 17 ]; then
    echo -e "${GREEN}✅ Deployment verification passed${NC}\n"
else
    echo -e "${YELLOW}⚠️  Expected at least 17 functions, found $FUNCTION_COUNT${NC}\n"
fi

# Final message
echo -e "${GREEN}🎉 Deployment Complete!${NC}\n"
echo "Next steps:"
echo "  1. Run: node scripts/verify-all-functions.js"
echo "  2. Test user lookup: node database/queries/master-query-tool.js user H00000001"
echo ""
echo -e "${BLUE}Happy coding! 🚀${NC}"
