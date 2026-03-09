# 🚀 ChiefAI Deployment Guide

> Complete guide to deploying ChiefAI in production

## Deployment Options

| Platform | Complexity | Best For |
|----------|------------|----------|
| **Lovable** | ⭐ Easy | Fastest deployment, managed hosting |
| **Vercel** | ⭐⭐ Medium | Custom domains, edge functions |
| **Netlify** | ⭐⭐ Medium | Form handling, split testing |
| **Cloudflare Pages** | ⭐⭐ Medium | Global CDN, workers |
| **Self-hosted** | ⭐⭐⭐ Advanced | Full control, custom infra |

---

## 🎯 Option 1: Lovable (Recommended)

### Steps

1. **Connect GitHub**
   - Open your Lovable project
   - Go to Settings → GitHub
   - Connect your repository

2. **Deploy**
   - Click **Share** → **Publish**
   - Your app is live at `your-project.lovable.app`

3. **Custom Domain** (Optional)
   - Go to Settings → Custom Domain
   - Add your domain
   - Configure DNS records

### Environment Variables

Lovable automatically manages:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

---

## 🔺 Option 2: Vercel

### Prerequisites

- Vercel account
- GitHub repository connected

### Steps

1. **Import Project**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Login
   vercel login
   
   # Import and deploy
   vercel
   ```

2. **Configure Build**
   
   Create `vercel.json`:
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "dist",
     "framework": "vite",
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

3. **Environment Variables**
   
   In Vercel Dashboard → Settings → Environment Variables:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
   ```

4. **Deploy**
   ```bash
   vercel --prod
   ```

### Custom Domain

1. Go to Settings → Domains
2. Add your domain
3. Configure DNS:
   ```
   CNAME your-project.vercel.app
   ```

---

## 🔷 Option 3: Netlify

### Steps

1. **Import from GitHub**
   - Log into Netlify
   - Click "Add new site" → "Import from Git"
   - Select your repository

2. **Build Settings**
   ```
   Build command: npm run build
   Publish directory: dist
   ```

3. **Environment Variables**
   
   Site Settings → Environment Variables:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
   ```

4. **Redirects** (for SPA routing)
   
   Create `public/_redirects`:
   ```
   /*    /index.html   200
   ```

### Deploy Previews

Netlify automatically creates preview deployments for PRs.

---

## ☁️ Option 4: Cloudflare Pages

### Steps

1. **Connect Repository**
   - Log into Cloudflare Dashboard
   - Go to Pages → Create a project
   - Connect GitHub

2. **Build Configuration**
   ```
   Framework preset: None
   Build command: npm run build
   Build output directory: dist
   ```

3. **Environment Variables**
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
   ```

4. **SPA Routing**
   
   Create `public/_routes.json`:
   ```json
   {
     "version": 1,
     "include": ["/*"],
     "exclude": []
   }
   ```

---

## 🖥️ Option 5: Self-Hosted

### Prerequisites

- Linux server (Ubuntu 22.04 recommended)
- Node.js 18+
- Nginx or Caddy
- SSL certificate

### Build & Deploy

```bash
# Clone repository
git clone https://github.com/yourusername/chiefai.git
cd chiefai

# Install dependencies
npm ci

# Create .env file
cat > .env << EOF
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
EOF

# Build
npm run build

# Copy to web root
sudo cp -r dist/* /var/www/chiefai/
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name chiefai.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name chiefai.yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/chiefai.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/chiefai.yourdomain.com/privkey.pem;
    
    root /var/www/chiefai;
    index index.html;
    
    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    
    # Cache static assets
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

### Caddy Configuration (Simpler)

```caddyfile
chiefai.yourdomain.com {
    root * /var/www/chiefai
    file_server
    try_files {path} /index.html
    
    encode gzip
    
    header /assets/* Cache-Control "public, max-age=31536000, immutable"
}
```

---

## 🔧 Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_SUPABASE_URL` | ✅ | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | ✅ | Supabase anon/public key |
| `VITE_SUPABASE_PROJECT_ID` | ❌ | Project ID (for edge functions) |

---

## 🔒 Security Checklist

Before going to production:

- [ ] Enable HTTPS (TLS 1.2+)
- [ ] Set up CSP headers
- [ ] Enable RLS on all Supabase tables
- [ ] Rotate API keys periodically
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Configure rate limiting
- [ ] Enable 2FA on hosting accounts
- [ ] Set up automated backups

---

## 📊 Monitoring

### Recommended Tools

| Tool | Purpose |
|------|---------|
| **Sentry** | Error tracking |
| **Plausible/Fathom** | Privacy-friendly analytics |
| **UptimeRobot** | Uptime monitoring |
| **Lighthouse CI** | Performance audits |

### Health Check Endpoint

Add to your app:
```typescript
// src/pages/Health.tsx
export default function Health() {
  return <div>OK</div>;
}
```

---

## 🔄 CI/CD Pipeline

See `.github/workflows/ci.yml` for automated:
- Linting
- Type checking
- Testing
- Building
- Security audits

### Auto-Deploy on Merge

Most platforms auto-deploy when pushing to main:
- **Lovable**: Automatic
- **Vercel**: Automatic
- **Netlify**: Automatic
- **Cloudflare**: Automatic

---

## 📞 Support

- **Lovable Docs**: [docs.lovable.dev](https://docs.lovable.dev)
- **Supabase Docs**: [supabase.com/docs](https://supabase.com/docs)
- **GitHub Issues**: [Report bugs](https://github.com/yourusername/chiefai/issues)
