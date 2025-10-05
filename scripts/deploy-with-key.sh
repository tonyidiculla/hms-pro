#!/bin/bash

# HMS Pro - Deploy RPC Functions via SSH with Key
set -e

# Configuration
SERVER="13.204.36.83"
SERVER_USER="ubuntu"
SSH_KEY="../credentials/fd-tony.pem"
SQL_FILE="DEPLOY_ALL_MISSING_FUNCTIONS.sql"
REMOTE_SQL_PATH="/tmp/hms_pro_deploy.sql"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🚀 HMS Pro - SSH Key Deployment${NC}\n"

# Check files exist
if [ ! -f "$SSH_KEY" ]; then
    echo -e "${RED}❌ SSH key not found: $SSH_KEY${NC}"
    exit 1
fi

if [ ! -f "$SQL_FILE" ]; then
    echo -e "${RED}❌ SQL file not found: $SQL_FILE${NC}"
    exit 1
fi

echo -e "${BLUE}📋 Configuration:${NC}"
echo "  Server: $SERVER"
echo "  User: $SERVER_USER"
echo "  SSH Key: $SSH_KEY"
echo "  SQL File: $SQL_FILE"
echo ""

# Test SSH connection
echo -e "${YELLOW}🔍 Testing SSH connection...${NC}"
if ssh -i "$SSH_KEY" -o ConnectTimeout=5 "$SERVER_USER@$SERVER" "echo 'Connection successful'" 2>/dev/null; then
    echo -e "${GREEN}✅ SSH connection successful${NC}\n"
else
    echo -e "${RED}❌ SSH connection failed${NC}"
    exit 1
fi

# Copy SQL file
echo -e "${YELLOW}📤 Copying SQL file to server...${NC}"
if scp -i "$SSH_KEY" "$SQL_FILE" "$SERVER_USER@$SERVER:$REMOTE_SQL_PATH"; then
    echo -e "${GREEN}✅ File copied${NC}\n"
else
    echo -e "${RED}❌ Copy failed${NC}"
    exit 1
fi

# Execute SQL
echo -e "${YELLOW}⚙️  Executing SQL on server...${NC}"
ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER" "PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -f $REMOTE_SQL_PATH" 2>&1 | tail -20

if [ ${PIPESTATUS[0]} -eq 0 ]; then
    echo -e "\n${GREEN}✅ SQL executed successfully${NC}\n"
else
    echo -e "\n${RED}❌ SQL execution failed${NC}"
    exit 1
fi

# Cleanup
echo -e "${YELLOW}🧹 Cleaning up...${NC}"
ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER" "rm -f $REMOTE_SQL_PATH"
echo -e "${GREEN}✅ Cleanup complete${NC}\n"

# Verify
echo -e "${YELLOW}🔍 Verifying functions...${NC}"
FUNC_COUNT=$(ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER" "PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -t -c \"SELECT COUNT(*) FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE n.nspname = 'public' AND (p.proname LIKE '%master%' OR p.proname LIKE '%profile%');\"" | tr -d ' ')

echo -e "Functions deployed: ${GREEN}$FUNC_COUNT${NC}\n"

echo -e "${GREEN}🎉 Deployment Complete!${NC}\n"
echo "Run verification: node scripts/verify-all-functions.js"
