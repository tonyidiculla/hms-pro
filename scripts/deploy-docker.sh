#!/bin/bash

# HMS Pro - Deploy RPC Functions via Docker
set -e

# Configuration
SERVER="13.204.36.83"
SERVER_USER="ubuntu"
SSH_KEY="../credentials/fd-tony.pem"
SQL_FILE="COMPLETE_CRUD_FUNCTIONS.sql"
REMOTE_SQL_PATH="/tmp/hms_pro_deploy.sql"
DOCKER_CONTAINER="supabase-db"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🚀 HMS Pro - Docker Deployment${NC}\n"

# Check files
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
echo "  Container: $DOCKER_CONTAINER"
echo "  SQL File: $SQL_FILE ($(wc -c < $SQL_FILE) bytes)"
echo ""

# Test SSH
echo -e "${YELLOW}🔍 Testing SSH connection...${NC}"
if ssh -i "$SSH_KEY" -o ConnectTimeout=5 "$SERVER_USER@$SERVER" "echo 'OK'" 2>/dev/null | grep -q "OK"; then
    echo -e "${GREEN}✅ SSH connected${NC}\n"
else
    echo -e "${RED}❌ SSH failed${NC}"
    exit 1
fi

# Copy SQL file
echo -e "${YELLOW}📤 Copying SQL file...${NC}"
if scp -i "$SSH_KEY" -q "$SQL_FILE" "$SERVER_USER@$SERVER:$REMOTE_SQL_PATH"; then
    echo -e "${GREEN}✅ File copied${NC}\n"
else
    echo -e "${RED}❌ Copy failed${NC}"
    exit 1
fi

# Execute SQL in Docker
echo -e "${YELLOW}⚙️  Executing SQL in Docker container...${NC}"
ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER" "docker exec -i $DOCKER_CONTAINER psql -U postgres -d postgres < $REMOTE_SQL_PATH" 2>&1 | tail -30

if [ ${PIPESTATUS[0]} -eq 0 ]; then
    echo -e "\n${GREEN}✅ SQL executed successfully${NC}\n"
else
    echo -e "\n${RED}❌ Execution failed${NC}"
    exit 1
fi

# Cleanup
echo -e "${YELLOW}🧹 Cleaning up...${NC}"
ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER" "rm -f $REMOTE_SQL_PATH"
echo -e "${GREEN}✅ Done${NC}\n"

# Verify
echo -e "${YELLOW}🔍 Verifying deployment...${NC}"
FUNC_COUNT=$(ssh -i "$SSH_KEY" "$SERVER_USER@$SERVER" "docker exec -i $DOCKER_CONTAINER psql -U postgres -d postgres -t -c \"SELECT COUNT(*) FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE n.nspname = 'public' AND (p.proname LIKE '%master%' OR p.proname LIKE '%profile%');\"" | tr -d ' ')

echo -e "Functions found: ${GREEN}$FUNC_COUNT${NC}"

if [ "$FUNC_COUNT" -ge 55 ]; then
    echo -e "${GREEN}✅ Verification passed (Expected 55 CRUD functions)${NC}\n"
else
    echo -e "${YELLOW}⚠️  Expected 55+, found $FUNC_COUNT${NC}\n"
fi

echo -e "${GREEN}🎉 Deployment Complete!${NC}\n"
echo "Next: node scripts/verify-all-functions.js"
