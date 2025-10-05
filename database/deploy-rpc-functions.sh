#!/bin/bash

# HMS Pro RPC Functions Deployment Script
# This script helps deploy the master data RPC functions to Supabase

echo "🚀 HMS Pro RPC Functions Deployment Helper"
echo "=========================================="
echo ""

# Check if the RPC functions file exists
RPC_FILE="database/rpc-functions/master-data-complete.sql"

if [ ! -f "$RPC_FILE" ]; then
    echo "❌ Error: RPC functions file not found at $RPC_FILE"
    exit 1
fi

echo "✅ Found RPC functions file: $RPC_FILE"
echo "📊 File contains $(wc -l < "$RPC_FILE") lines of SQL"
echo ""

echo "📋 DEPLOYMENT STEPS:"
echo "1. Open your Supabase Dashboard"
echo "2. Navigate to SQL Editor"
echo "3. Copy the SQL content below"
echo "4. Paste and execute in Supabase SQL Editor"
echo ""

echo "🔗 Quick Access:"
echo "   - File path: $(pwd)/$RPC_FILE"
echo "   - Copy command: pbcopy < $RPC_FILE"
echo ""

read -p "Press Enter to copy SQL to clipboard (macOS only)..."

if command -v pbcopy >/dev/null 2>&1; then
    pbcopy < "$RPC_FILE"
    echo "✅ SQL copied to clipboard!"
    echo "   Now paste it in Supabase SQL Editor and execute"
else
    echo "⚠️  pbcopy not available. Please manually copy the file contents."
fi

echo ""
echo "🧪 After deployment, test with:"
echo "   node database/test-profiles-crud.js"
echo ""