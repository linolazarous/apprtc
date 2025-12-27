# Right Tech Centre - DigitalOcean Deployment Guide

## 📋 Table of Contents
- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Backend Deployment](#backend-deployment)
- [Frontend Deployment](#frontend-deployment)
- [Post-Deployment](#post-deployment)
- [Troubleshooting](#troubleshooting)

---

## 🔧 Prerequisites

### Required Accounts & Services
1. **DigitalOcean Account** - [Sign up](https://www.digitalocean.com/)
2. **MongoDB Database** - Either:
   - DigitalOcean Managed MongoDB
   - MongoDB Atlas (recommended for easier setup)
3. **GitHub Repository** - Your code must be in a GitHub repo
4. **Domain Name** (optional but recommended)

### Required API Keys
Depending on features you're using, you'll need:
- **Stripe** (for payments) - [Get keys](https://dashboard.stripe.com/apikeys)
- **OpenAI** (for AI features) - [Get API key](https://platform.openai.com/api-keys)
- **Zoom** (for live classes) - [Get credentials](https://marketplace.zoom.us/)
- **Cloudinary** (for media storage) - [Get credentials](https://cloudinary.com/console)
- **Google OAuth** (for social login) - [Get credentials](https://console.cloud.google.com/)

---

## 🌍 Environment Setup

### Step 1: Database Setup (MongoDB)

#### Option A: MongoDB Atlas (Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist all IPs: `0.0.0.0/0` (for DigitalOcean access)
5. Get your connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/righttechcentre?retryWrites=true&w=majority
   ```

#### Option B: DigitalOcean Managed MongoDB
1. Go to DigitalOcean Dashboard > Databases
2. Create a MongoDB cluster
3. Note down the connection string

### Step 2: Configure Environment Variables

#### Backend Environment Variables
In DigitalOcean App Platform, set these environment variables:

**Essential Variables:**
```bash
NODE_ENV=production
PORT=8080
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=generate_a_secure_random_string_min_32_chars
FRONTEND_URL=https://your-frontend-url.vercel.app
CLIENT_URL=https://your-frontend-url.vercel.app
CORS_ORIGIN=https://your-frontend-url.vercel.app
```

**Optional Variables** (add as needed):
```bash
# Stripe Payments
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# OpenAI
OPENAI_API_KEY=sk-...

# Zoom
ZOOM_API_KEY=...
ZOOM_API_SECRET=...
ZOOM_ACCOUNT_ID=...

# Cloudinary
CLOUDINARY_URL=cloudinary://...

# Email
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

#### Frontend Environment Variables
In Vercel or your hosting platform:

```bash
REACT_APP_BACKEND_URL=https://your-backend-url.ondigitalocean.app
REACT_APP_API_BASE_URL=https://your-backend-url.ondigitalocean.app
REACT_APP_STRIPE_PUBLIC_KEY=pk_live_... (if using Stripe)
```

---

## 🚀 Backend Deployment (DigitalOcean)

### Method 1: Using DigitalOcean Dashboard (Recommended)

1. **Create New App**
   - Go to [DigitalOcean Apps](https://cloud.digitalocean.com/apps)
   - Click "Create App"

2. **Connect GitHub Repository**
   - Choose "GitHub" as source
   - Authorize DigitalOcean to access your repo
   - Select repository: `linolazarous/right-tech-centreinc`
   - Select branch: `main` or `master`
   - Auto-deploy: ✅ Enabled

3. **Configure Backend Service**
   - Service name: `api`
   - Source directory: `/backend` (or leave blank if backend is at root)
   - Build command: `npm ci --legacy-peer-deps`
   - Run command: `node src/server.js`
   - HTTP port: `8080`
   - Instance size: `Basic` (1 vCPU, 512 MB RAM) - upgrade as needed
   - Instance count: `1` (scale up as needed)

4. **Add Environment Variables**
   - Click "Edit" next to Environment Variables
   - Add all variables from the Backend Environment Variables section above
   - Set scope to `RUN_TIME` for runtime variables
   - Set scope to `BUILD_TIME` for build-time variables like `NPM_CONFIG_LEGACY_PEER_DEPS`

5. **Configure Resources**
   - Region: Choose closest to your users (e.g., `nyc1`, `sfo3`, `lon1`)
   - Enable alerts for deployment failures and resource usage

6. **Deploy**
   - Click "Next" → Review → "Create Resources"
   - Wait for deployment (5-10 minutes)
   - Note your backend URL: `https://your-app-name.ondigitalocean.app`

### Method 2: Using App Spec (spec.yaml)

1. **Update spec.yaml**
   ```bash
   cd backend
   # Edit spec.yaml with your repository and environment variables
   ```

2. **Deploy using doctl CLI**
   ```bash
   # Install doctl
   # macOS: brew install doctl
   # Linux: snap install doctl
   
   # Authenticate
   doctl auth init
   
   # Create app from spec
   doctl apps create --spec backend/spec.yaml
   
   # Or update existing app
   doctl apps update YOUR_APP_ID --spec backend/spec.yaml
   ```

---

## 🎨 Frontend Deployment

### Vercel Deployment (Recommended)

1. **Import Project**
   - Go to [Vercel](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Build Settings**
   - Framework Preset: `Create React App`
   - Root Directory: `frontend`
   - Build Command: `npm run build` or `CI=false npm run build`
   - Output Directory: `build`
   - Install Command: `npm install`

3. **Environment Variables**
   Add in Vercel dashboard:
   ```bash
   REACT_APP_BACKEND_URL=https://your-backend.ondigitalocean.app
   REACT_APP_API_BASE_URL=https://your-backend.ondigitalocean.app
   GENERATE_SOURCEMAP=false
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Get your frontend URL: `https://your-project.vercel.app`

5. **Update Backend CORS**
   - Go back to DigitalOcean App Platform
   - Update `FRONTEND_URL` and `CORS_ORIGIN` with your Vercel URL
   - Redeploy backend

### Alternative: DigitalOcean Static Site

1. **Build Frontend Locally**
   ```bash
   cd frontend
   npm install
   npm run build
   ```

2. **Deploy to DigitalOcean App Platform**
   - Create new Static Site in DigitalOcean
   - Upload `build` folder
   - Or connect GitHub and use build command

---

## ✅ Post-Deployment

### 1. Verify Backend Health
```bash
curl https://your-backend.ondigitalocean.app/health
```

Should return:
```json
{
  "status": "healthy",
  "timestamp": "2025-XX-XX...",
  "database": "healthy"
}
```

### 2. Test API Endpoints
```bash
# Test root endpoint
curl https://your-backend.ondigitalocean.app/

# Test specific endpoint (example)
curl https://your-backend.ondigitalocean.app/api/courses
```

### 3. Verify Frontend
- Open your frontend URL in browser
- Check browser console for errors
- Test API connectivity (login, data loading, etc.)

### 4. Update CORS if Needed
If you get CORS errors:
1. Go to DigitalOcean dashboard
2. Update `CORS_ORIGIN` and `FRONTEND_URL` environment variables
3. Redeploy backend

### 5. Set Up Custom Domain (Optional)

#### Backend Custom Domain
1. DigitalOcean Dashboard → Your App → Settings → Domains
2. Add custom domain (e.g., `api.righttechcentre.com`)
3. Update DNS records as instructed
4. Update frontend's `REACT_APP_BACKEND_URL`

#### Frontend Custom Domain
1. Vercel Dashboard → Your Project → Settings → Domains
2. Add custom domain (e.g., `righttechcentre.com`)
3. Update DNS records
4. Update backend's `FRONTEND_URL` and `CORS_ORIGIN`

---

## 🔍 Troubleshooting

### Backend Issues

#### "Cannot connect to database"
- Check MongoDB connection string in environment variables
- Verify MongoDB cluster is running
- Check IP whitelist (should include `0.0.0.0/0`)

#### "Module not found" errors
- Verify all dependencies in `package.json`
- Try adding `NPM_CONFIG_LEGACY_PEER_DEPS=true` environment variable
- Check build logs in DigitalOcean dashboard

#### CORS Errors
- Verify `FRONTEND_URL` and `CORS_ORIGIN` match your actual frontend URL
- Check CORS middleware configuration in `backend/src/middleware/security.js`

### Frontend Issues

#### "Network Error" when calling API
- Verify `REACT_APP_BACKEND_URL` is set correctly
- Check backend is deployed and healthy
- Open browser DevTools → Network tab to see actual requests

#### Build Failures
- Try setting `CI=false` in build command
- Check Node.js version compatibility
- Review build logs for specific errors

### Deployment Issues

#### Slow Deployments
- Check DigitalOcean status page
- Review build logs for long-running steps
- Consider upgrading instance size

#### App Crashing After Deployment
- Check application logs in DigitalOcean dashboard
- Verify all required environment variables are set
- Check health endpoint status

---

## 📊 Monitoring & Scaling

### Enable Monitoring
1. DigitalOcean Dashboard → Your App → Insights
2. Monitor CPU, Memory, and Response times
3. Set up alerts for high resource usage

### Scaling Options
1. **Vertical Scaling**: Upgrade instance size (more CPU/RAM)
2. **Horizontal Scaling**: Increase instance count
3. **Auto-scaling**: Configure in spec.yaml

### Logs
- **Real-time logs**: DigitalOcean Dashboard → Your App → Runtime Logs
- **Build logs**: DigitalOcean Dashboard → Your App → Deployments

---

## 🔒 Security Checklist

- [ ] All environment variables set
- [ ] JWT secrets are strong and unique
- [ ] Database has authentication enabled
- [ ] CORS is properly configured
- [ ] SSL/HTTPS is enabled (automatic on DigitalOcean)
- [ ] Rate limiting is configured
- [ ] Sensitive data is not in source code
- [ ] `.env` files are in `.gitignore`

---

## 📞 Support

- **DigitalOcean Docs**: https://docs.digitalocean.com/products/app-platform/
- **MongoDB Atlas Docs**: https://docs.atlas.mongodb.com/
- **Project Issues**: Check GitHub repository issues

---

## 🎉 Success!

Your Right Tech Centre platform should now be deployed and accessible:
- **Backend**: https://your-backend.ondigitalocean.app
- **Frontend**: https://your-frontend.vercel.app

Test all features and monitor logs for any issues.
