// Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// State management
let currentCategory = 'technology';
let savedArticles = [];
let userPreferences = {
    interests: ['technology', 'business'],
    frequency: 'daily',
    dark_mode: false
};

// DOM Elements
const elements = {
    // Category buttons
    categoryButtons: document.querySelectorAll('.category-btn'),
    
    // Search
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    
    // Articles
    articlesGrid: document.getElementById('articlesGrid'),
    sectionTitle: document.getElementById('sectionTitle'),
    articleCount: document.getElementById('articleCount'),
    
    // Loading and error
    loadingIndicator: document.getElementById('loadingIndicator'),
    errorMessage: document.getElementById('errorMessage'),
    errorText: document.getElementById('errorText'),
    
    // Header controls
    darkModeToggle: document.getElementById('darkModeToggle'),
    settingsBtn: document.getElementById('settingsBtn'),
    savedBtn: document.getElementById('savedBtn'),
    
    // Modals
    settingsModal: document.getElementById('settingsModal'),
    savedModal: document.getElementById('savedModal'),
    closeSettings: document.getElementById('closeSettings'),
    closeSaved: document.getElementById('closeSaved'),
    saveSettings: document.getElementById('saveSettings'),
    
    // Settings form
    frequencySelect: document.getElementById('frequencySelect'),
    savedArticlesList: document.getElementById('savedArticlesList'),
    
    // Toast container
    toastContainer: document.getElementById('toastContainer')
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadUserPreferences();
    loadNews(currentCategory);
});

function initializeApp() {
    // Apply saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateDarkModeIcon(savedTheme === 'dark');
}

function setupEventListeners() {
    // Category buttons
    elements.categoryButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const category = e.currentTarget.dataset.category;
            selectCategory(category);
            loadNews(category);
        });
    });
    
    // Search functionality
    elements.searchBtn.addEventListener('click', performSearch);
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    // Header controls
    elements.darkModeToggle.addEventListener('click', toggleDarkMode);
    elements.settingsBtn.addEventListener('click', openSettingsModal);
    elements.savedBtn.addEventListener('click', openSavedModal);
    
    // Modal controls
    elements.closeSettings.addEventListener('click', closeModal);
    elements.closeSaved.addEventListener('click', closeModal);
    elements.saveSettings.addEventListener('click', saveUserPreferences);
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal();
        }
    });
}

// Category management
function selectCategory(category) {
    currentCategory = category;
    
    // Update active category button
    elements.categoryButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });
    
    // Update section title
    elements.sectionTitle.textContent = `${category.charAt(0).toUpperCase() + category.slice(1)} News`;
}

// News loading
async function loadNews(category) {
    showLoading(true);
    hideError();
    
    try {
        const response = await fetch(`${API_BASE_URL}/news/${category}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        displayArticles(data.articles);
        elements.articleCount.textContent = data.total;
        
    } catch (error) {
        console.error('Error loading news:', error);
        showError('Failed to load news articles. Please check your connection and try again.');
    } finally {
        showLoading(false);
    }
}

// Search functionality
async function performSearch() {
    const query = elements.searchInput.value.trim();
    if (!query) {
        showToast('Please enter a search term', 'error');
        return;
    }
    
    showLoading(true);
    hideError();
    
    try {
        const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Update UI for search results
        elements.sectionTitle.textContent = `Search Results for "${query}"`;
        elements.articleCount.textContent = data.total;
        
        // Remove active state from category buttons
        elements.categoryButtons.forEach(btn => btn.classList.remove('active'));
        
        displayArticles(data.articles);
        
    } catch (error) {
        console.error('Error searching news:', error);
        showError('Failed to search news articles. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Article display
function displayArticles(articles) {
    elements.articlesGrid.innerHTML = '';
    
    if (!articles || articles.length === 0) {
        elements.articlesGrid.innerHTML = `
            <div class="no-articles">
                <i class="fas fa-newspaper"></i>
                <p>No articles found</p>
            </div>
        `;
        return;
    }
    
    articles.forEach(article => {
        const articleElement = createArticleCard(article);
        elements.articlesGrid.appendChild(articleElement);
    });
}

function createArticleCard(article) {
    const card = document.createElement('div');
    card.className = 'article-card';
    
    const publishedDate = new Date(article.publishedAt).toLocaleDateString();
    const isArticleSaved = savedArticles.some(saved => saved.url === article.url);
    
    card.innerHTML = `
        ${article.image ? `<img src="${article.image}" alt="${article.title}" class="article-image" onerror="this.style.display='none'">` : ''}
        <div class="article-content">
            <h3 class="article-title">${article.title}</h3>
            <p class="article-summary">${article.summary}</p>
            <div class="article-meta">
                <span class="article-source">${article.source}</span>
                <span class="article-date">${publishedDate}</span>
            </div>
            <div class="article-actions">
                <button class="btn-action save-btn ${isArticleSaved ? 'saved' : ''}" data-article='${JSON.stringify(article)}'>
                    <i class="fas fa-bookmark"></i>
                    ${isArticleSaved ? 'Saved' : 'Save'}
                </button>
                <button class="btn-action share-btn" data-url="${article.url}" data-title="${article.title}">
                    <i class="fas fa-share"></i>
                    Share
                </button>
                <button class="btn-action read-btn" data-url="${article.url}">
                    <i class="fas fa-external-link-alt"></i>
                    Read
                </button>
            </div>
        </div>
    `;
    
    // Add event listeners to action buttons
    const saveBtn = card.querySelector('.save-btn');
    const shareBtn = card.querySelector('.share-btn');
    const readBtn = card.querySelector('.read-btn');
    
    saveBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSaveArticle(JSON.parse(e.currentTarget.dataset.article), e.currentTarget);
    });
    
    shareBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        shareArticle(e.currentTarget.dataset.url, e.currentTarget.dataset.title);
    });
    
    readBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.open(e.currentTarget.dataset.url, '_blank');
    });
    
    return card;
}

// Article actions
async function toggleSaveArticle(article, buttonElement) {
    const isCurrentlySaved = buttonElement.classList.contains('saved');
    
    if (isCurrentlySaved) {
        // Remove from saved articles
        const savedArticle = savedArticles.find(saved => saved.url === article.url);
        if (savedArticle) {
            await removeSavedArticle(savedArticle.id);
        }
    } else {
        // Save article
        await saveArticle(article);
    }
    
    // Update button state
    buttonElement.classList.toggle('saved');
    buttonElement.innerHTML = isCurrentlySaved ? 
        '<i class="fas fa-bookmark"></i> Save' : 
        '<i class="fas fa-bookmark"></i> Saved';
}

async function saveArticle(article) {
    try {
        const response = await fetch(`${API_BASE_URL}/saved-articles`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: article.title,
                summary: article.summary,
                url: article.url,
                category: article.category
            })
        });
        
        if (response.ok) {
            showToast('Article saved successfully!', 'success');
            loadSavedArticles(); // Refresh saved articles
        } else {
            throw new Error('Failed to save article');
        }
    } catch (error) {
        console.error('Error saving article:', error);
        showToast('Failed to save article', 'error');
    }
}

async function removeSavedArticle(articleId) {
    try {
        const response = await fetch(`${API_BASE_URL}/saved-articles/${articleId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Article removed from saved', 'success');
            loadSavedArticles(); // Refresh saved articles
        } else {
            throw new Error('Failed to remove article');
        }
    } catch (error) {
        console.error('Error removing article:', error);
        showToast('Failed to remove article', 'error');
    }
}

function shareArticle(url, title) {
    if (navigator.share) {
        navigator.share({
            title: title,
            url: url
        }).catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(url).then(() => {
            showToast('Article URL copied to clipboard!', 'success');
        }).catch(() => {
            showToast('Failed to copy URL', 'error');
        });
    }
}

// User preferences
async function loadUserPreferences() {
    try {
        const response = await fetch(`${API_BASE_URL}/preferences`);
        if (response.ok) {
            const prefs = await response.json();
            userPreferences = prefs;
            updateSettingsForm();
            
            // Apply dark mode preference
            if (prefs.dark_mode) {
                document.documentElement.setAttribute('data-theme', 'dark');
                updateDarkModeIcon(true);
            }
        }
    } catch (error) {
        console.error('Error loading preferences:', error);
    }
}

async function saveUserPreferences() {
    try {
        // Collect form data
        const interests = Array.from(document.querySelectorAll('.checkbox-group input[type="checkbox"]:checked'))
            .map(cb => cb.value);
        
        const frequency = elements.frequencySelect.value;
        const dark_mode = document.documentElement.getAttribute('data-theme') === 'dark';
        
        const preferences = {
            interests,
            frequency,
            dark_mode
        };
        
        const response = await fetch(`${API_BASE_URL}/preferences`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(preferences)
        });
        
        if (response.ok) {
            userPreferences = preferences;
            showToast('Settings saved successfully!', 'success');
            closeModal();
        } else {
            throw new Error('Failed to save preferences');
        }
    } catch (error) {
        console.error('Error saving preferences:', error);
        showToast('Failed to save settings', 'error');
    }
}

function updateSettingsForm() {
    // Update checkboxes
    const checkboxes = document.querySelectorAll('.checkbox-group input[type="checkbox"]');
    checkboxes.forEach(cb => {
        cb.checked = userPreferences.interests.includes(cb.value);
    });
    
    // Update frequency select
    elements.frequencySelect.value = userPreferences.frequency;
}

// Saved articles management
async function loadSavedArticles() {
    try {
        const response = await fetch(`${API_BASE_URL}/saved-articles`);
        if (response.ok) {
            const data = await response.json();
            savedArticles = data.articles;
            displaySavedArticles();
        }
    } catch (error) {
        console.error('Error loading saved articles:', error);
    }
}

function displaySavedArticles() {
    elements.savedArticlesList.innerHTML = '';
    
    if (savedArticles.length === 0) {
        elements.savedArticlesList.innerHTML = `
            <div class="no-articles">
                <i class="fas fa-bookmark"></i>
                <p>No saved articles yet</p>
            </div>
        `;
        return;
    }
    
    savedArticles.forEach(article => {
        const articleElement = createSavedArticleItem(article);
        elements.savedArticlesList.appendChild(articleElement);
    });
}

function createSavedArticleItem(article) {
    const item = document.createElement('div');
    item.className = 'saved-article-item';
    
    const savedDate = new Date(article.saved_at).toLocaleDateString();
    
    item.innerHTML = `
        <div class="saved-article-title">${article.title}</div>
        <div class="saved-article-summary">${article.summary}</div>
        <div class="saved-article-actions">
            <div class="rating-stars" data-article-id="${article.id}">
                ${[1,2,3,4,5].map(star => 
                    `<i class="fas fa-star star ${star <= (article.rating || 0) ? 'active' : ''}" data-rating="${star}"></i>`
                ).join('')}
            </div>
            <div>
                <button class="btn-action" onclick="window.open('${article.url}', '_blank')">
                    <i class="fas fa-external-link-alt"></i>
                    Read
                </button>
                <button class="btn-action" onclick="removeSavedArticle(${article.id})">
                    <i class="fas fa-trash"></i>
                    Remove
                </button>
            </div>
        </div>
        <div class="article-meta">
            <span>Saved on ${savedDate}</span>
            <span class="article-category">${article.category}</span>
        </div>
    `;
    
    // Add rating functionality
    const stars = item.querySelectorAll('.star');
    stars.forEach(star => {
        star.addEventListener('click', (e) => {
            const rating = parseInt(e.target.dataset.rating);
            rateArticle(article.id, rating);
        });
    });
    
    return item;
}

async function rateArticle(articleId, rating) {
    try {
        const response = await fetch(`${API_BASE_URL}/rate-article`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                article_id: articleId,
                rating: rating
            })
        });
        
        if (response.ok) {
            showToast('Article rated successfully!', 'success');
            loadSavedArticles(); // Refresh to show updated rating
        } else {
            throw new Error('Failed to rate article');
        }
    } catch (error) {
        console.error('Error rating article:', error);
        showToast('Failed to rate article', 'error');
    }
}

// Dark mode
function toggleDarkMode() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateDarkModeIcon(newTheme === 'dark');
}

function updateDarkModeIcon(isDark) {
    const icon = elements.darkModeToggle.querySelector('i');
    icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
}

// Modal management
function openSettingsModal() {
    elements.settingsModal.style.display = 'block';
    updateSettingsForm();
}

function openSavedModal() {
    elements.savedModal.style.display = 'block';
    loadSavedArticles();
}

function closeModal() {
    elements.settingsModal.style.display = 'none';
    elements.savedModal.style.display = 'none';
}

// UI helpers
function showLoading(show) {
    elements.loadingIndicator.style.display = show ? 'block' : 'none';
    elements.articlesGrid.style.display = show ? 'none' : 'grid';
}

function showError(message) {
    elements.errorText.textContent = message;
    elements.errorMessage.style.display = 'block';
}

function hideError() {
    elements.errorMessage.style.display = 'none';
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    elements.toastContainer.appendChild(toast);
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Error handling for failed image loads
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') {
        e.target.style.display = 'none';
    }
}, true);
