# 🚀 Quick Start Guide - Personalized News Digest

## 📋 Prerequisites
- Python 3.8+ installed
- Internet connection
- Text editor or IDE

## ⚡ 5-Minute Local Setup

### Step 1: Get API Keys (2 minutes)
1. **NewsAPI**: Go to [newsapi.org](https://newsapi.org) → Register → Copy API key
2. **Gemini AI**: Go to [ai.google.dev](https://ai.google.dev) → Get API key → Copy key

### Step 2: Setup Environment (1 minute)
```bash
# Navigate to project directory
cd "d:\3rd Sem\skillcred\2nd project\reset"

# Install dependencies
pip install Flask Flask-CORS requests python-dotenv google-generativeai

# Create environment file
echo NEWS_API_KEY=your_newsapi_key_here > backend\.env
echo GEMINI_API_KEY=your_gemini_key_here >> backend\.env
```

### Step 3: Run Backend (1 minute)
```bash
cd backend
python app.py
```
Backend runs at: `http://localhost:5000`

### Step 4: Run Frontend (1 minute)
```bash
# Open new terminal
cd frontend
python -m http.server 3000
```
Frontend runs at: `http://localhost:3000`

## 🎯 Test Your Setup

1. **Backend Health Check**:
   - Visit: `http://localhost:5000`
   - Should see: `{"status": "News Digest API is running!"}`

2. **Frontend Test**:
   - Visit: `http://localhost:3000`
   - Click different categories
   - Try search functionality

## 🚀 Deploy to Production (10 minutes)

### Backend → Render
1. Push code to GitHub
2. Connect GitHub to [render.com](https://render.com)
3. Create Web Service
4. Add environment variables
5. Deploy

### Frontend → Netlify
1. Update API URL in `frontend/script.js`
2. Connect GitHub to [netlify.com](https://netlify.com)
3. Deploy from repository
4. Live in seconds

## 🔧 Troubleshooting

**Backend won't start?**
- Check API keys in `.env` file
- Install missing packages: `pip install <package>`

**Frontend not loading data?**
- Ensure backend is running on port 5000
- Check browser console for errors

**API errors?**
- Verify API keys are correct and active
- Check internet connection

## 📞 Need Help?
- Check `README.md` for detailed instructions
- Review `DEPLOYMENT_GUIDE.md` for production setup
- Test with `backend/test_backend.py`

---
**Your News Digest is ready! 🎉**
