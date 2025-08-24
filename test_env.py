# Test script to create environment file and run basic tests
import os

# Create .env file for testing (you'll need to add real API keys)
env_content = """# API Keys - Replace with your actual keys for testing
NEWS_API_KEY=test_key_replace_with_real
GEMINI_API_KEY=test_key_replace_with_real

# Database
DATABASE_URL=sqlite:///news_digest.db

# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=True
"""

# Write to backend directory
with open('backend/.env', 'w') as f:
    f.write(env_content)

print("✅ Created .env file in backend directory")
print("📝 Please replace 'test_key_replace_with_real' with your actual API keys:")
print("   - Get NewsAPI key from: https://newsapi.org")
print("   - Get Gemini API key from: https://ai.google.dev")
