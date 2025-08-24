# 🚀 Complete Deployment Guide

This guide provides step-by-step instructions for deploying your Personalized News Digest application to production.

## 📋 Pre-Deployment Checklist

### API Keys Required
- [ ] NewsAPI key from [newsapi.org](https://newsapi.org) (free tier: 100 requests/day)
- [ ] Google Gemini API key from [ai.google.dev](https://ai.google.dev) (generous free tier)

### Accounts Needed
- [ ] GitHub account (for code repository)
- [ ] Render account (for backend hosting) - [render.com](https://render.com)
- [ ] Netlify account (for frontend hosting) - [netlify.com](https://netlify.com)

## 🔧 Step 1: Prepare Your Repository

### 1.1 Create GitHub Repository
```bash
# Initialize git repository
git init
git add .
git commit -m "Initial commit: Personalized News Digest"

# Create repository on GitHub and push
git remote add origin https://github.com/yourusername/personalized-news-digest.git
git branch -M main
git push -u origin main
```

### 1.2 Verify File Structure
Ensure your repository has this structure:
```
personalized-news-digest/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── Procfile
│   └── runtime.txt
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── netlify.toml
├── .gitignore
└── README.md
```

## 🖥️ Step 2: Deploy Backend to Render

### 2.1 Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Authorize Render to access your repositories

### 2.2 Create New Web Service
1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Select your repository from the list

### 2.3 Configure Service Settings
```
Name: news-digest-backend
Environment: Python 3
Region: Oregon (US West) or closest to your users
Branch: main
Root Directory: backend
Build Command: pip install -r requirements.txt
Start Command: gunicorn app:app
```

### 2.4 Set Environment Variables
In Render dashboard, go to Environment tab and add:
```
NEWS_API_KEY=your_actual_newsapi_key_here
GEMINI_API_KEY=your_actual_gemini_key_here
PYTHON_VERSION=3.11.0
```

### 2.5 Deploy
1. Click "Create Web Service"
2. Wait for deployment (5-10 minutes)
3. Note your backend URL: `https://news-digest-backend-xxxx.onrender.com`

### 2.6 Test Backend
```bash
# Test health endpoint
curl https://your-backend-url.onrender.com/

# Test news endpoint
curl https://your-backend-url.onrender.com/api/news/technology
```

## 🌐 Step 3: Deploy Frontend to Netlify

### 3.1 Update Frontend Configuration
Edit `frontend/script.js` and update the API URL:
```javascript
// Change this line:
const API_BASE_URL = 'http://localhost:5000/api';

// To your Render backend URL:
const API_BASE_URL = 'https://your-backend-url.onrender.com/api';
```

### 3.2 Update Netlify Configuration
Edit `netlify.toml` and update the backend URL:
```toml
[[redirects]]
  from = "/api/*"
  to = "https://your-backend-url.onrender.com/api/:splat"
  status = 200
  force = true
```

### 3.3 Commit Changes
```bash
git add .
git commit -m "Update API URLs for production"
git push origin main
```

### 3.4 Create Netlify Site
1. Go to [netlify.com](https://netlify.com)
2. Sign up with GitHub
3. Click "New site from Git"
4. Choose GitHub and select your repository

### 3.5 Configure Build Settings
```
Base directory: (leave empty)
Build command: (leave empty)
Publish directory: frontend
```

### 3.6 Deploy
1. Click "Deploy site"
2. Wait for deployment (2-3 minutes)
3. Note your frontend URL: `https://amazing-site-name.netlify.app`

### 3.7 Custom Domain (Optional)
1. Go to Site settings → Domain management
2. Add custom domain if you have one
3. Configure DNS settings as instructed

## 🔒 Step 4: Configure CORS (If Needed)

If you encounter CORS issues, update your backend `app.py`:

```python
# Replace this line:
CORS(app)

# With specific origins:
CORS(app, origins=[
    'https://your-netlify-site.netlify.app',
    'http://localhost:3000'  # Keep for local development
])
```

Then redeploy your backend.

## ✅ Step 5: Final Testing

### 5.1 Test All Features
Visit your Netlify URL and test:
- [ ] Category navigation works
- [ ] Search functionality works
- [ ] Articles load and display properly
- [ ] Save/unsave articles works
- [ ] Settings modal opens and saves preferences
- [ ] Dark mode toggle works
- [ ] Responsive design on mobile
- [ ] Share functionality works

### 5.2 Test API Endpoints
```bash
# Replace with your actual URLs
BACKEND_URL="https://your-backend-url.onrender.com"

# Test health
curl $BACKEND_URL/

# Test news categories
curl $BACKEND_URL/api/news/technology
curl $BACKEND_URL/api/news/business
curl $BACKEND_URL/api/news/sports

# Test search
curl "$BACKEND_URL/api/search?q=artificial+intelligence"

# Test preferences
curl $BACKEND_URL/api/preferences
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Backend Won't Start
**Error**: `Application failed to start`
**Solutions**:
- Check environment variables are set correctly
- Verify `requirements.txt` has all dependencies
- Check `Procfile` syntax: `web: gunicorn app:app`
- Ensure Python version in `runtime.txt` is supported

#### 2. API Keys Not Working
**Error**: `401 Unauthorized` or `403 Forbidden`
**Solutions**:
- Verify API keys are active and correct
- Check NewsAPI key hasn't exceeded rate limits
- Ensure Gemini API is enabled in Google Cloud Console

#### 3. CORS Errors
**Error**: `Access-Control-Allow-Origin` errors in browser console
**Solutions**:
- Update CORS configuration in `app.py`
- Add your Netlify domain to allowed origins
- Clear browser cache and try again

#### 4. Frontend Not Loading Data
**Error**: Articles not displaying, network errors
**Solutions**:
- Check API_BASE_URL in `script.js` is correct
- Verify backend is running and accessible
- Check browser network tab for failed requests

#### 5. Database Errors
**Error**: `sqlite3.OperationalError`
**Solutions**:
- Database is created automatically on first run
- Check file permissions in deployment environment
- Consider upgrading to PostgreSQL for production

### Performance Optimization

#### Backend Optimization
```python
# Add to app.py for better performance
from flask_caching import Cache

cache = Cache(app, config={'CACHE_TYPE': 'simple'})

@app.route('/api/news/<category>')
@cache.cached(timeout=300)  # Cache for 5 minutes
def get_news(category):
    # ... existing code
```

#### Frontend Optimization
```javascript
// Add to script.js for better UX
// Implement debounced search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

const debouncedSearch = debounce(performSearch, 500);
```

## 📊 Monitoring & Maintenance

### 1. Monitor Usage
- Check Render dashboard for backend performance
- Monitor NewsAPI usage to avoid rate limits
- Check Netlify analytics for frontend traffic

### 2. Regular Updates
```bash
# Update dependencies regularly
pip list --outdated
pip install -r requirements.txt --upgrade

# Update frontend dependencies if using npm
npm audit
npm update
```

### 3. Backup Strategy
- Database is SQLite file (automatically backed up with code)
- Keep environment variables documented securely
- Regular git commits for code backup

## 🎉 Success!

Your Personalized News Digest is now live! 

**Frontend URL**: `https://your-site.netlify.app`
**Backend URL**: `https://your-backend.onrender.com`

Share your creation and enjoy your personalized news experience!

## 📞 Support

If you encounter issues:
1. Check this troubleshooting guide
2. Review deployment logs in Render/Netlify dashboards
3. Test API endpoints individually
4. Check browser console for frontend errors

Remember to keep your API keys secure and never commit them to your repository!
