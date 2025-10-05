# Configure PostgreSQL Remote Access

## Current Issue

Port 5432 is still **not accessible** even though you said inbound ports are open.

**Test Result:**
```
❌ Connection to 13.204.36.83:5432 TIMED OUT
```

---

## What Needs to Be Done on Server

### Step 1: SSH into Your Server

```bash
ssh user@13.204.36.83
```

(Replace `user` with your actual username)

---

### Step 2: Check if PostgreSQL is Listening

```bash
# Check what ports PostgreSQL is listening on
sudo netstat -plnt | grep postgres

# Should show something like:
# tcp        0      0 127.0.0.1:5432          0.0.0.0:*               LISTEN      1234/postgres
# tcp        0      0 0.0.0.0:5432            0.0.0.0:*               LISTEN      1234/postgres
```

If you only see `127.0.0.1:5432`, PostgreSQL is only listening locally.

---

### Step 3: Configure PostgreSQL to Listen on All Interfaces

```bash
# Find PostgreSQL config location
sudo -u postgres psql -c "SHOW config_file;"

# Usually it's:
# /etc/postgresql/15/main/postgresql.conf
# or
# /var/lib/postgresql/data/postgresql.conf

# Edit the config
sudo nano /etc/postgresql/15/main/postgresql.conf

# Find this line:
#listen_addresses = 'localhost'

# Change it to:
listen_addresses = '*'

# Save and exit (Ctrl+X, Y, Enter)
```

---

### Step 4: Configure PostgreSQL to Allow Remote Connections

```bash
# Edit pg_hba.conf
sudo nano /etc/postgresql/15/main/pg_hba.conf

# Add this line at the end:
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    all             all             0.0.0.0/0               md5

# Save and exit (Ctrl+X, Y, Enter)
```

---

### Step 5: Restart PostgreSQL

```bash
# Restart PostgreSQL service
sudo systemctl restart postgresql

# Check status
sudo systemctl status postgresql

# Verify it's listening on all interfaces
sudo netstat -plnt | grep 5432

# Should now show:
# tcp        0      0 0.0.0.0:5432            0.0.0.0:*               LISTEN
```

---

### Step 6: Check Firewall on Server

```bash
# Check if ufw is active
sudo ufw status

# If active, allow PostgreSQL port
sudo ufw allow 5432/tcp

# Reload firewall
sudo ufw reload

# Check status again
sudo ufw status numbered
```

---

### Step 7: Test from Server Itself

```bash
# Test local connection
psql -h localhost -U postgres -d postgres -c "SELECT version();"

# Test external connection (from server)
psql -h 13.204.36.83 -U postgres -d postgres -c "SELECT version();"
```

---

## Alternative: Deploy Directly on Server

If you don't want to expose PostgreSQL remotely, you can deploy directly on the server:

### Option A: Copy and Execute SQL File

```bash
# On your local machine, copy the file to server
scp DEPLOY_ALL_MISSING_FUNCTIONS.sql user@13.204.36.83:/tmp/

# SSH into server
ssh user@13.204.36.83

# Execute SQL
psql -h localhost -U postgres -d postgres -f /tmp/DEPLOY_ALL_MISSING_FUNCTIONS.sql

# Verify
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM pg_proc WHERE proname LIKE '%profile%';"
```

### Option B: Use SSH Tunnel

```bash
# On your local machine - Terminal 1 (keep this running)
ssh -N -L 5432:localhost:5432 user@13.204.36.83

# On your local machine - Terminal 2
# Temporarily update DATABASE_URL
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/postgres"

# Deploy
node scripts/deploy.js functions

# Verify
node scripts/verify-all-functions.js
```

---

## Quick Commands Summary

### On Server (via SSH):

```bash
# 1. SSH into server
ssh user@13.204.36.83

# 2. Configure PostgreSQL
sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/" /etc/postgresql/15/main/postgresql.conf
echo "host    all             all             0.0.0.0/0               md5" | sudo tee -a /etc/postgresql/15/main/pg_hba.conf

# 3. Restart and allow firewall
sudo systemctl restart postgresql
sudo ufw allow 5432/tcp

# 4. Test
psql -h localhost -U postgres -d postgres -c "SELECT version();"
```

### On Local Machine:

```bash
# Test connection
psql -h 13.204.36.83 -U postgres -d postgres -c "SELECT version();"

# If successful, deploy
node scripts/deploy.js functions

# Verify
node scripts/verify-all-functions.js
```

---

## Security Note

⚠️ **For Production:**

Opening PostgreSQL to the internet (0.0.0.0/0) is **NOT recommended** for production!

**Better alternatives:**
1. **SSH Tunnel** - Most secure
2. **VPN** - Connect via VPN first
3. **IP Whitelist** - Replace `0.0.0.0/0` with your specific IP
4. **Bastion Host** - Use a jump server

**For development/testing:** Opening to your IP is fine temporarily.

---

## What to Do Next

**Choose one:**

1. ✅ **SSH into server and configure PostgreSQL** (Steps 1-7 above)
2. ✅ **Use SSH tunnel** (Option B)
3. ✅ **Deploy directly on server** (Option A)

After doing any of these, run:
```bash
node scripts/verify-all-functions.js
```

Should show **17/17 deployed** ✅

---

**Need help with any step? Let me know which option you prefer!**
