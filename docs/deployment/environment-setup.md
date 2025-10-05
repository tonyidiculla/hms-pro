# Environment Setup Guide

This guide covers setting up HMS Pro for development and production environments.

## Prerequisites

### System Requirements
- **Node.js**: 18.0.0 or higher
- **npm**: 8.0.0 or higher
- **Git**: Latest version
- **VS Code**: Recommended IDE

### Accounts Needed
- **Supabase Account**: For database and authentication
- **Vercel Account**: For frontend deployment (optional)
- **GitHub Account**: For version control

## Development Environment Setup

### 1. Clone Repository
```bash
git clone https://github.com/your-org/hms-pro.git
cd hms-pro
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create environment files:

```bash
# Copy example environment file
cp .env.example .env.local
```

Update `.env.local` with your configuration:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=http://13.204.36.83
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME="HMS Pro - Veterinary Management System"

# JWT Configuration
JWT_SECRET=your_jwt_secret_here

# Email Configuration (optional for development)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### 4. Database Setup
See [Supabase Setup Guide](./supabase-setup.md) for detailed database configuration.

### 5. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Production Environment Setup

### 1. Server Requirements

#### Minimum Requirements
- **CPU**: 2 cores
- **RAM**: 4GB
- **Storage**: 50GB SSD
- **Network**: 1Gbps connection

#### Recommended Requirements
- **CPU**: 4 cores
- **RAM**: 8GB
- **Storage**: 100GB SSD
- **Network**: 1Gbps connection
- **Load Balancer**: For high availability

### 2. Environment Variables (Production)
```env
# Production Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_production_service_key

# Production Application
NEXT_PUBLIC_APP_URL=https://your-domain.com
NODE_ENV=production

# Security
JWT_SECRET=your_strong_production_jwt_secret
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=https://your-domain.com

# Email (Production SMTP)
SMTP_HOST=your-smtp-provider.com
SMTP_PORT=587
SMTP_USER=noreply@your-domain.com
SMTP_PASS=your_smtp_password

# Monitoring
SENTRY_DSN=your_sentry_dsn
ANALYTICS_ID=your_analytics_id
```

### 3. Build and Deploy
```bash
# Build application
npm run build

# Start production server
npm start
```

## Docker Deployment

### 1. Dockerfile
```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --only=production

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### 2. Docker Compose
```yaml
version: '3.8'

services:
  hms-pro:
    build: .
    container_name: hms-pro
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
      - SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
    env_file:
      - .env.production
    restart: unless-stopped
    networks:
      - hms-network

  nginx:
    image: nginx:alpine
    container_name: hms-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - hms-pro
    restart: unless-stopped
    networks:
      - hms-network

networks:
  hms-network:
    driver: bridge
```

### 3. Build and Run
```bash
# Build Docker image
docker build -t hms-pro .

# Run with Docker Compose
docker-compose up -d
```

## Vercel Deployment

### 1. Vercel Configuration
Create `vercel.json`:
```json
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "env": {
    "NEXT_PUBLIC_SUPABASE_URL": "@supabase-url",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "@supabase-anon-key",
    "SUPABASE_SERVICE_ROLE_KEY": "@supabase-service-key"
  }
}
```

### 2. Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

## Environment-Specific Configurations

### Development
```javascript
// next.config.js
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['13.204.36.83', 'localhost'],
  },
  // Development-specific settings
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  }
}
```

### Production
```javascript
// next.config.js
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['your-domain.com', 'cdn.your-domain.com'],
  },
  // Production optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ]
  },
}
```

## SSL/TLS Configuration

### 1. Let's Encrypt Setup
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 2. Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Monitoring and Logging

### 1. Application Monitoring
```javascript
// Add to next.config.js
const nextConfig = {
  // ... other config
  sentry: {
    hideSourceMaps: true,
  },
}

// Install Sentry
npm install @sentry/nextjs
```

### 2. Server Monitoring
```bash
# Install monitoring tools
sudo apt install htop iotop nethogs

# Process monitoring
pm2 install pm2-server-monit
```

### 3. Log Configuration
```javascript
// utils/logger.js
import winston from 'winston'

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
})

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }))
}

export default logger
```

## Backup and Recovery

### 1. Automated Backups
```bash
#!/bin/bash
# backup-script.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups/hms-pro"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup environment files
cp .env.production $BACKUP_DIR/env_$DATE

# Backup application files
tar -czf $BACKUP_DIR/app_$DATE.tar.gz \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=logs \
  /opt/hms-pro/

# Database backup (handled by Supabase)
echo "Database backup managed by Supabase"

# Clean old backups (keep 7 days)
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

### 2. Recovery Procedures
```bash
# Restore from backup
DATE=20251005_120000
cd /opt/hms-pro
tar -xzf /opt/backups/hms-pro/app_$DATE.tar.gz
cp /opt/backups/hms-pro/env_$DATE .env.production

# Reinstall dependencies
npm install

# Rebuild application
npm run build

# Restart services
pm2 restart hms-pro
```

## Troubleshooting

### Common Issues

#### Build Failures
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

#### Port Conflicts
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 PID
```

#### Memory Issues
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max_old_space_size=4096"
npm run build
```

### Performance Optimization
- Enable gzip compression
- Use CDN for static assets
- Implement caching strategies
- Monitor database query performance
- Regular dependency updates

## Security Checklist

- [ ] Environment variables secured
- [ ] HTTPS enabled with valid certificates
- [ ] Firewall configured
- [ ] Regular security updates
- [ ] Database access restricted
- [ ] API rate limiting enabled
- [ ] Log monitoring in place
- [ ] Backup procedures tested

---

**Next Steps**: After environment setup, configure [Supabase Setup](./supabase-setup.md) for database and authentication.