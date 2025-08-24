from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import sqlite3
import os
from datetime import datetime, timedelta
import json
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configure Gemini AI
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-pro')

# API Keys
NEWS_API_KEY = os.getenv('NEWS_API_KEY')
NEWS_API_URL = "https://newsapi.org/v2/top-headlines"

# Database initialization
def init_db():
    """Initialize SQLite database with required tables"""
    conn = sqlite3.connect('news_digest.db')
    cursor = conn.cursor()
    
    # Users preferences table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_preferences (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT DEFAULT 'default_user',
            interests TEXT,
            frequency TEXT DEFAULT 'daily',
            dark_mode BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Saved articles table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS saved_articles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT DEFAULT 'default_user',
            title TEXT,
            summary TEXT,
            url TEXT,
            category TEXT,
            rating INTEGER DEFAULT 0,
            saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Insert default preferences if not exists
    cursor.execute('SELECT COUNT(*) FROM user_preferences WHERE user_id = ?', ('default_user',))
    if cursor.fetchone()[0] == 0:
        cursor.execute('''
            INSERT INTO user_preferences (user_id, interests, frequency)
            VALUES (?, ?, ?)
        ''', ('default_user', 'technology,business,sports', 'daily'))
    
    conn.commit()
    conn.close()

def get_db_connection():
    """Get database connection"""
    conn = sqlite3.connect('news_digest.db')
    conn.row_factory = sqlite3.Row
    return conn

def summarize_article(content, title):
    """Use Gemini AI to summarize article content"""
    try:
        prompt = f"""
        Please provide a concise, informative summary of this news article in 2-3 sentences.
        Focus on the key facts and main points.
        
        Title: {title}
        Content: {content[:1000]}...
        
        Summary:
        """
        
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Error summarizing article: {e}")
        # Fallback to simple truncation
        return content[:200] + "..." if len(content) > 200 else content

@app.route('/')
def home():
    """Health check endpoint"""
    return jsonify({"status": "News Digest API is running!"})

@app.route('/api/news/<category>')
def get_news(category):
    """Fetch news articles by category and summarize them"""
    try:
        # Map frontend categories to NewsAPI categories
        category_mapping = {
            'technology': 'technology',
            'business': 'business',
            'sports': 'sports',
            'politics': 'general',
            'health': 'health',
            'entertainment': 'entertainment',
            'science': 'science'
        }
        
        api_category = category_mapping.get(category, 'general')
        
        # Fetch news from NewsAPI
        params = {
            'apiKey': NEWS_API_KEY,
            'category': api_category,
            'country': 'us',
            'pageSize': 10
        }
        
        response = requests.get(NEWS_API_URL, params=params)
        response.raise_for_status()
        
        news_data = response.json()
        
        if news_data['status'] != 'ok':
            return jsonify({"error": "Failed to fetch news"}), 500
        
        # Process and summarize articles
        articles = []
        for article in news_data['articles']:
            if article['content'] and article['title']:
                summary = summarize_article(article['content'], article['title'])
                
                articles.append({
                    'title': article['title'],
                    'summary': summary,
                    'url': article['url'],
                    'image': article['urlToImage'],
                    'source': article['source']['name'],
                    'publishedAt': article['publishedAt'],
                    'category': category
                })
        
        return jsonify({
            'articles': articles,
            'category': category,
            'total': len(articles)
        })
        
    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"News API error: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Server error: {str(e)}"}), 500

@app.route('/api/search')
def search_news():
    """Search news articles by query"""
    try:
        query = request.args.get('q', '')
        if not query:
            return jsonify({"error": "Query parameter 'q' is required"}), 400
        
        # Search using NewsAPI
        params = {
            'apiKey': NEWS_API_KEY,
            'q': query,
            'sortBy': 'publishedAt',
            'pageSize': 10
        }
        
        response = requests.get('https://newsapi.org/v2/everything', params=params)
        response.raise_for_status()
        
        news_data = response.json()
        
        if news_data['status'] != 'ok':
            return jsonify({"error": "Failed to search news"}), 500
        
        # Process and summarize articles
        articles = []
        for article in news_data['articles']:
            if article['content'] and article['title']:
                summary = summarize_article(article['content'], article['title'])
                
                articles.append({
                    'title': article['title'],
                    'summary': summary,
                    'url': article['url'],
                    'image': article['urlToImage'],
                    'source': article['source']['name'],
                    'publishedAt': article['publishedAt'],
                    'category': 'search'
                })
        
        return jsonify({
            'articles': articles,
            'query': query,
            'total': len(articles)
        })
        
    except Exception as e:
        return jsonify({"error": f"Search error: {str(e)}"}), 500

@app.route('/api/preferences', methods=['GET', 'POST'])
def user_preferences():
    """Get or update user preferences"""
    conn = get_db_connection()
    
    if request.method == 'GET':
        prefs = conn.execute(
            'SELECT * FROM user_preferences WHERE user_id = ?',
            ('default_user',)
        ).fetchone()
        
        conn.close()
        
        if prefs:
            return jsonify({
                'interests': prefs['interests'].split(','),
                'frequency': prefs['frequency'],
                'dark_mode': bool(prefs['dark_mode'])
            })
        else:
            return jsonify({
                'interests': ['technology', 'business'],
                'frequency': 'daily',
                'dark_mode': False
            })
    
    elif request.method == 'POST':
        data = request.json
        interests = ','.join(data.get('interests', []))
        frequency = data.get('frequency', 'daily')
        dark_mode = data.get('dark_mode', False)
        
        # Update or insert preferences
        conn.execute('''
            INSERT OR REPLACE INTO user_preferences (user_id, interests, frequency, dark_mode)
            VALUES (?, ?, ?, ?)
        ''', ('default_user', interests, frequency, dark_mode))
        
        conn.commit()
        conn.close()
        
        return jsonify({"message": "Preferences updated successfully"})

@app.route('/api/saved-articles', methods=['GET', 'POST'])
def saved_articles():
    """Get saved articles or save a new article"""
    conn = get_db_connection()
    
    if request.method == 'GET':
        articles = conn.execute('''
            SELECT * FROM saved_articles WHERE user_id = ?
            ORDER BY saved_at DESC
        ''', ('default_user',)).fetchall()
        
        conn.close()
        
        return jsonify({
            'articles': [dict(article) for article in articles]
        })
    
    elif request.method == 'POST':
        data = request.json
        
        conn.execute('''
            INSERT INTO saved_articles (user_id, title, summary, url, category)
            VALUES (?, ?, ?, ?, ?)
        ''', (
            'default_user',
            data['title'],
            data['summary'],
            data['url'],
            data['category']
        ))
        
        conn.commit()
        conn.close()
        
        return jsonify({"message": "Article saved successfully"})

@app.route('/api/saved-articles/<int:article_id>', methods=['DELETE'])
def delete_saved_article(article_id):
    """Delete a saved article"""
    conn = get_db_connection()
    
    conn.execute('''
        DELETE FROM saved_articles WHERE id = ? AND user_id = ?
    ''', (article_id, 'default_user'))
    
    conn.commit()
    conn.close()
    
    return jsonify({"message": "Article deleted successfully"})

@app.route('/api/rate-article', methods=['POST'])
def rate_article():
    """Rate a saved article"""
    data = request.json
    article_id = data.get('article_id')
    rating = data.get('rating')
    
    if not article_id or rating is None:
        return jsonify({"error": "article_id and rating are required"}), 400
    
    conn = get_db_connection()
    
    conn.execute('''
        UPDATE saved_articles SET rating = ? WHERE id = ? AND user_id = ?
    ''', (rating, article_id, 'default_user'))
    
    conn.commit()
    conn.close()
    
    return jsonify({"message": "Article rated successfully"})

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
