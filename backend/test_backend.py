#!/usr/bin/env python3
"""
Test script for the News Digest Backend
This script tests the backend functionality without requiring real API keys
"""

import sqlite3
import os
import sys
from datetime import datetime

def test_database_setup():
    """Test database initialization"""
    print("🔍 Testing database setup...")
    
    # Import the init_db function
    sys.path.append('.')
    try:
        from app import init_db, get_db_connection
        
        # Initialize database
        init_db()
        
        # Test connection
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if tables exist
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = cursor.fetchall()
        
        expected_tables = ['user_preferences', 'saved_articles']
        existing_tables = [table[0] for table in tables]
        
        for table in expected_tables:
            if table in existing_tables:
                print(f"  ✅ Table '{table}' exists")
            else:
                print(f"  ❌ Table '{table}' missing")
        
        # Test default preferences
        cursor.execute("SELECT * FROM user_preferences WHERE user_id = 'default_user'")
        prefs = cursor.fetchone()
        
        if prefs:
            print(f"  ✅ Default user preferences exist: {prefs['interests']}")
        else:
            print("  ❌ Default user preferences missing")
        
        conn.close()
        print("✅ Database test completed successfully")
        return True
        
    except Exception as e:
        print(f"❌ Database test failed: {e}")
        return False

def test_environment_setup():
    """Test environment variables"""
    print("\n🔍 Testing environment setup...")
    
    # Check if .env file exists
    if os.path.exists('.env'):
        print("  ✅ .env file exists")
        
        # Load environment variables
        from dotenv import load_dotenv
        load_dotenv()
        
        # Check required variables
        news_api_key = os.getenv('NEWS_API_KEY')
        gemini_api_key = os.getenv('GEMINI_API_KEY')
        
        if news_api_key and news_api_key != 'test_key_replace_with_real':
            print("  ✅ NEWS_API_KEY is set")
        else:
            print("  ⚠️  NEWS_API_KEY needs to be replaced with real key")
        
        if gemini_api_key and gemini_api_key != 'test_key_replace_with_real':
            print("  ✅ GEMINI_API_KEY is set")
        else:
            print("  ⚠️  GEMINI_API_KEY needs to be replaced with real key")
        
        return True
    else:
        print("  ❌ .env file missing")
        return False

def test_imports():
    """Test if all required packages are installed"""
    print("\n🔍 Testing package imports...")
    
    required_packages = [
        ('flask', 'Flask'),
        ('flask_cors', 'CORS'),
        ('requests', 'requests'),
        ('sqlite3', 'sqlite3'),
        ('dotenv', 'python-dotenv'),
        ('google.generativeai', 'google-generativeai')
    ]
    
    all_imports_successful = True
    
    for module_name, package_name in required_packages:
        try:
            __import__(module_name)
            print(f"  ✅ {package_name} imported successfully")
        except ImportError as e:
            print(f"  ❌ {package_name} import failed: {e}")
            all_imports_successful = False
    
    return all_imports_successful

def create_sample_data():
    """Create some sample data for testing"""
    print("\n🔍 Creating sample data...")
    
    try:
        from app import get_db_connection
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Insert a sample saved article
        cursor.execute('''
            INSERT OR REPLACE INTO saved_articles 
            (user_id, title, summary, url, category, rating)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            'default_user',
            'Sample Tech News Article',
            'This is a sample technology news article for testing purposes.',
            'https://example.com/sample-article',
            'technology',
            4
        ))
        
        conn.commit()
        conn.close()
        
        print("  ✅ Sample data created successfully")
        return True
        
    except Exception as e:
        print(f"  ❌ Failed to create sample data: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Starting News Digest Backend Tests")
    print("=" * 50)
    
    # Change to backend directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    tests = [
        test_imports,
        test_environment_setup,
        test_database_setup,
        create_sample_data
    ]
    
    results = []
    for test in tests:
        results.append(test())
    
    print("\n" + "=" * 50)
    print("📊 Test Results Summary:")
    
    if all(results):
        print("🎉 All tests passed! Your backend is ready.")
        print("\n📋 Next Steps:")
        print("1. Replace API keys in .env file with real ones")
        print("2. Run: python app.py")
        print("3. Test endpoints at http://localhost:5000")
        print("4. Open frontend/index.html in browser")
    else:
        print("⚠️  Some tests failed. Please check the issues above.")
        print("\n🔧 Common fixes:")
        print("- Install missing packages: pip install <package_name>")
        print("- Create .env file with API keys")
        print("- Check file permissions")

if __name__ == "__main__":
    main()
