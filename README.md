# 📰 Personalized News Digest Microsite

A modern, responsive web application that delivers personalized news summaries using AI-powered content curation. Built with Flask backend and vanilla JavaScript frontend.

![News Digest Preview](https://via.placeholder.com/800x400/3b82f6/ffffff?text=News+Digest+Dashboard)

## ✨ Features

### 🎯 Core Functionality
- **Multi-category News**: Technology, Business, Sports, Politics, Health, Entertainment, Science
- **AI-Powered Summaries**: Uses Google Gemini AI for intelligent article summarization
- **Real-time Search**: Search news by custom topics and keywords
- **User Preferences**: Customizable interests and digest frequency settings
- **Save & Rate Articles**: Bookmark articles and rate them for future reference
- **Share Articles**: Native sharing or clipboard copy functionality

### 🎨 User Experience
- **Responsive Design**: Mobile-first, works on all devices
- **Dark/Light Mode**: Toggle between themes with persistent preference
- **Loading States**: Smooth loading indicators and error handling
- **Toast Notifications**: User-friendly feedback for all actions
- **Intuitive Dashboard**: Clean, modern interface with easy navigation

### 🔧 Technical Features
- **RESTful API**: Clean backend API with proper error handling
- **SQLite Database**: Lightweight, file-based database for user data
- **CORS Enabled**: Proper cross-origin resource sharing setup
- **Environment Variables**: Secure API key management
- **Production Ready**: Configured for deployment on modern platforms

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- NewsAPI key (free at [newsapi.org](https://newsapi.org))
- Google Gemini API key (free at [ai.google.dev](https://ai.google.dev))

### Local Development

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd personalized-news-digest
```

2. **Backend Setup**
```bash
cd backend
pip install -r requirements.txt

# Create environment file
cp .env.example .env
# Edit .env with your API keys:
# NEWS_API_KEY=your_newsapi_key_here
# GEMINI_API_KEY=your_gemini_api_key_here
```

3. **Run Backend**
```bash
python app.py
```
Backend will run on `http://localhost:5000`

4. **Frontend Setup**
```bash
cd ../frontend
# Update API_BASE_URL in script.js if needed
# For local development, it should be: http://localhost:5000/api
```

5. **Serve Frontend**
```bash
# Using Python's built-in server
python -m http.server 3000

# Or using any static file server
# npx serve . -p 3000
```
Frontend will run on `http://localhost:3000`

## 🌐 Deployment

### Backend Deployment (Render/Railway)

#### Using Render:
1. Connect your GitHub repository to Render
2. Create a new Web Service
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `gunicorn app:app`
5. Add environment variables:
   - `NEWS_API_KEY`: Your NewsAPI key
   - `GEMINI_API_KEY`: Your Gemini API key
   - `PYTHON_VERSION`: 3.11.0

#### Using Railway:
1. Connect your GitHub repository to Railway
2. Railway will auto-detect the Python app
3. Add environment variables in Railway dashboard
4. Deploy automatically triggers on git push

### Frontend Deployment (Netlify)

1. **Update API URL**
```javascript
// In frontend/script.js, update:
const API_BASE_URL = 'https://your-backend-url.onrender.com/api';
```

2. **Deploy to Netlify**
   - Connect GitHub repository to Netlify
   - Set publish directory: `frontend`
   - No build command needed (static files)
   - Update `netlify.toml` with your backend URL

3. **Configure CORS**
   - Update backend `app.py` to include your Netlify URL in CORS origins if needed

## 📁 Project Structure

```
personalized-news-digest/
├── backend/
│   ├── app.py              # Main Flask application
│   ├── requirements.txt    # Python dependencies
│   ├── .env.example       # Environment variables template
│   ├── Procfile           # Deployment configuration
│   └── runtime.txt        # Python version specification
├── frontend/
│   ├── index.html         # Main HTML file
│   ├── style.css          # Styles with dark/light theme
│   └── script.js          # JavaScript functionality
├── netlify.toml           # Netlify deployment config
├── .gitignore            # Git ignore rules
└── README.md             # This file
```

## 🔌 API Endpoints

### News Endpoints
- `GET /api/news/<category>` - Fetch news by category
- `GET /api/search?q=<query>` - Search news articles

### User Preferences
- `GET /api/preferences` - Get user preferences
- `POST /api/preferences` - Update user preferences

### Saved Articles
- `GET /api/saved-articles` - Get saved articles
- `POST /api/saved-articles` - Save an article
- `DELETE /api/saved-articles/<id>` - Remove saved article
- `POST /api/rate-article` - Rate a saved article

## 🧪 Testing Guide

### Local Testing

1. **Test Backend API**
```bash
# Health check
curl http://localhost:5000/

# Get technology news
curl http://localhost:5000/api/news/technology

# Search news
curl "http://localhost:5000/api/search?q=artificial+intelligence"
```

2. **Test Frontend**
   - Open `http://localhost:3000`
   - Try different categories
   - Test search functionality
   - Save/unsave articles
   - Toggle dark mode
   - Check responsive design on mobile

### Production Testing

1. **Backend Health Check**
```bash
curl https://your-backend-url.onrender.com/
```

2. **Frontend Functionality**
   - Test all features on deployed site
   - Verify API calls work with production backend
   - Check CORS configuration
   - Test on different devices and browsers

## 🔧 Common Issues & Solutions

### API Rate Limits
- **NewsAPI**: 100 requests/day on free tier
- **Gemini API**: Generous free tier limits
- **Solution**: Implement caching or upgrade to paid plans

### CORS Issues
```python
# In app.py, update CORS configuration:
CORS(app, origins=['https://your-netlify-site.netlify.app'])
```

### Environment Variables
- Ensure all API keys are set correctly
- Check for typos in variable names
- Verify keys are active and have proper permissions

### Database Issues
- SQLite database is created automatically
- For production, consider PostgreSQL for better performance
- Database file is gitignored for security

### Netlify Build Problems
- Ensure `netlify.toml` has correct backend URL
- Check that `frontend` directory contains all necessary files
- Verify no build step is required for static files

## 🎨 Customization

### Adding New Categories
1. Update category mapping in `backend/app.py`
2. Add new category button in `frontend/index.html`
3. Update category styles in `frontend/style.css`

### Styling Changes
- Modify CSS variables in `:root` for theme colors
- Update responsive breakpoints in media queries
- Customize component styles in respective CSS sections

### API Integration
- Replace NewsAPI with alternative news sources
- Integrate additional AI services for summaries
- Add more user preference options

## 📊 Performance Optimization

### Backend
- Implement Redis caching for API responses
- Use database connection pooling
- Add request rate limiting

### Frontend
- Implement lazy loading for images
- Add service worker for offline functionality
- Optimize bundle size with build tools

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [NewsAPI](https://newsapi.org) for news data
- [Google Gemini AI](https://ai.google.dev) for article summaries
- [Font Awesome](https://fontawesome.com) for icons
- [Render](https://render.com) and [Netlify](https://netlify.com) for hosting

## 📞 Support

For support, please open an issue on GitHub or contact [your-email@example.com]

---

**Built with ❤️ using Flask, Vanilla JavaScript, and modern web technologies**
