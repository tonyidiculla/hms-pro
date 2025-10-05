# Enable Programmatic Deployment for HMS Pro

## Current Problem

Your self-hosted Supabase server at `13.204.36.83` only exposes:
- ✅ Port 8000 - REST API (accessible)
- ❌ Port 3000 - Studio (NOT accessible)
- ❌ Port 5432 - PostgreSQL (NOT accessible)

**Result:** Cannot deploy RPC functions programmatically.

---

## Solutions

### Option 1: Expose PostgreSQL Port (Recommended for Dev)

Add PostgreSQL port to your server's firewall/security group:

#### On AWS EC2:
1. Go to EC2 → Security Groups
2. Find your instance's security group
3. Add inbound rule:
   - Type: PostgreSQL
   - Protocol: TCP
   - Port: 5432
   - Source: Your IP (or 0.0.0.0/0 for testing)

#### On Ubuntu/Linux Server:
```bash
# SSH into your server
ssh user@13.204.36.83

# Allow PostgreSQL port
sudo ufw allow 5432/tcp

# Check firewall status
sudo ufw status
```

#### Update PostgreSQL to allow remote connections:
```bash
# SSH into your server
ssh user@13.204.36.83

# Edit PostgreSQL config
sudo nano /etc/postgresql/15/main/postgresql.conf

# Find and update:
listen_addresses = '*'  # Change from 'localhost' to '*'

# Edit pg_hba.conf
sudo nano /etc/postgresql/15/main/pg_hba.conf

# Add this line:
host    all             all             0.0.0.0/0               md5

# Restart PostgreSQL
sudo systemctl restart postgresql
```

**Then update your `.env` file:**
```env
DATABASE_URL=postgresql://postgres:postgres@13.204.36.83:5432/postgres
```

**Deploy:**
```bash
node scripts/deploy.js functions
```

---

### Option 2: Use SSH Tunnel (Most Secure)

Create SSH tunnel to access PostgreSQL securely:

```bash
# Create SSH tunnel (keep this running)
ssh -L 5432:localhost:5432 user@13.204.36.83

# In another terminal, update .env temporarily:
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres

# Deploy
node scripts/deploy.js functions
```

---

### Option 3: Execute SQL on Server Directly

SSH into your server and run deployment there:

```bash
# Copy SQL file to server
scp DEPLOY_ALL_MISSING_FUNCTIONS.sql user@13.204.36.83:/tmp/

# SSH into server
ssh user@13.204.36.83

# Execute SQL
psql -h localhost -U postgres -d postgres -f /tmp/DEPLOY_ALL_MISSING_FUNCTIONS.sql
```

---

### Option 4: Deploy via Supabase Studio (Current Manual Method)

Since Studio port (3000) is also not accessible externally:

1. **SSH into your server**:
   ```bash
   ssh user@13.204.36.83
   ```

2. **Access Studio locally on the server**:
   ```bash
   # Open browser on the server or use port forwarding
   ssh -L 3000:localhost:3000 user@13.204.36.83
   ```

3. **Then on your local machine**:
   - Open: http://localhost:3000
   - Go to SQL Editor
   - Execute DEPLOY_ALL_MISSING_FUNCTIONS.sql

---

## Quick Fix for Development

### 1. Enable PostgreSQL Remote Access

```bash
# SSH to your server
ssh user@13.204.36.83

# Allow port 5432
sudo ufw allow 5432/tcp

# Edit PostgreSQL config
echo "listen_addresses = '*'" | sudo tee -a /etc/postgresql/15/main/postgresql.conf

# Allow remote connections
echo "host all all 0.0.0.0/0 md5" | sudo tee -a /etc/postgresql/15/main/pg_hba.conf

# Restart
sudo systemctl restart postgresql
```

### 2. Test Connection

```bash
# On your local machine
psql -h 13.204.36.83 -U postgres -d postgres -c "SELECT version();"
```

### 3. Deploy Functions

```bash
node scripts/deploy.js functions
```

---

## Security Best Practices

⚠️ **For Production:**

1. **Don't expose PostgreSQL publicly**
   - Use SSH tunnels instead
   - Or VPN connections

2. **Use connection pooling**
   - Keep port 5432 closed
   - Access via Supabase REST API or connection pooler

3. **Firewall rules**
   - Restrict to specific IPs
   - Use security groups/firewall rules

4. **Strong passwords**
   - Change default postgres password
   - Use complex passwords

---

## What You Updated

You created an excellent `scripts/deploy.js` that can:
- ✅ Deploy migrations
- ✅ Deploy RPC functions
- ✅ Track migration history
- ✅ Validate deployments
- ✅ Rollback on errors

**But it needs PostgreSQL port access to work!**

---

## Current Status

**RPC Functions:** 7/17 deployed (41%)
**Blocking Issue:** PostgreSQL port 5432 not accessible
**Quickest Solution:** Enable port 5432 OR use SSH tunnel

---

## After Enabling Access

Run one of these:

```bash
# Full deployment
node scripts/deploy.js

# Just RPC functions
node scripts/deploy.js functions

# Validate deployment
node scripts/deploy.js validate

# Verify
node scripts/verify-all-functions.js
```

---

**Which option do you prefer?**
