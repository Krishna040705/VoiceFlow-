// Session check and user management for protected pages
// Add this script to all pages that require authentication

function checkAuth() {
    const user = localStorage.getItem('voiceflow_user') || sessionStorage.getItem('voiceflow_user');
    
    // Public pages should be accessible without authentication
    // Allow index.html to open freely, plus auth/help/api-docs
    const publicPages = ['index.html', 'auth.html', 'help.html', 'api-docs.html', ''];
    let currentPage = window.location.pathname.split('/').pop();
    // Normalize root path (e.g., "/") to index.html
    if (currentPage === '' || currentPage === '/') {
        currentPage = 'index.html';
    }
    
    if (!publicPages.includes(currentPage) && !user) {
        window.location.href = 'auth.html';
        return false;
    }
    
    if (user) {
        updateHeaderWithUser(JSON.parse(user));
    }
    
    return true;
}

function updateHeaderWithUser(user) {
    const headerActions = document.querySelector('.header-actions');
    
    if (headerActions) {
        // Get user initials
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        
        headerActions.innerHTML = `
            <div class="user-menu">
                <div class="user-info">
                    <span class="user-name">${user.name}</span>
                    <span class="user-email">${user.email}</span>
                </div>
                <div class="user-avatar" title="${user.name}">${initials}</div>
                <button class="logout-btn" onclick="handleLogout()">
                    <i class="fas fa-sign-out-alt"></i>
                    Logout
                </button>
            </div>
        `;
    }
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('voiceflow_user');
        sessionStorage.removeItem('voiceflow_user');
        // After logout, send users to the public home page instead of auth
        window.location.href = 'index.html';
    }
}

// Run auth check when page loads
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
});