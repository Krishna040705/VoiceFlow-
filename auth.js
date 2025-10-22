// Authentication JavaScript for VoiceFlow
// Replace YOUR_SCRIPT_URL with your Google Apps Script Web App URL
const API_URL = 'https://script.google.com/macros/s/AKfycbwLqvUUtn29IORSEbSm7j-iPlNryK4DZI5xDOxNE7Q3yBM76Lr4HEqDyImgDAqeHnir/exec'; // You'll need to replace this after deploying

class Auth {
    constructor() {
        this.init();
    }

    init() {
        // Check if already logged in
        if (this.isLoggedIn() && window.location.pathname.includes('auth.html')) {
            window.location.href = 'index.html';
            return;
        }

        // Setup form toggles
        this.setupFormToggles();
        
        // Setup password toggles
        this.setupPasswordToggles();
        
        // Setup form submissions
        this.setupFormSubmissions();
    }

    setupFormToggles() {
        const showSignup = document.getElementById('show-signup');
        const showLogin = document.getElementById('show-login');
        const loginForm = document.getElementById('login-form');
        const signupForm = document.getElementById('signup-form');

        if (showSignup) {
            showSignup.addEventListener('click', () => {
                loginForm.style.display = 'none';
                signupForm.style.display = 'block';
                this.clearAlerts();
            });
        }

        if (showLogin) {
            showLogin.addEventListener('click', () => {
                signupForm.style.display = 'none';
                loginForm.style.display = 'block';
                this.clearAlerts();
            });
        }
    }

    setupPasswordToggles() {
        const toggleButtons = document.querySelectorAll('.toggle-password');
        
        toggleButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetId = button.getAttribute('data-target');
                const input = document.getElementById(targetId);
                const icon = button.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            });
        });
    }

    setupFormSubmissions() {
        const loginFormElement = document.getElementById('login-form-element');
        const signupFormElement = document.getElementById('signup-form-element');

        if (loginFormElement) {
            loginFormElement.addEventListener('submit', (e) => this.handleLogin(e));
        }

        if (signupFormElement) {
            signupFormElement.addEventListener('submit', (e) => this.handleSignup(e));
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const rememberMe = document.getElementById('remember-me').checked;
        
        this.showLoading('login-form');
        this.clearAlerts();
        
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'login',
                    email: email,
                    password: password
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Store user data
                const storage = rememberMe ? localStorage : sessionStorage;
                storage.setItem('voiceflow_user', JSON.stringify({
                    name: data.data.name,
                    email: data.data.email,
                    loginTime: new Date().toISOString()
                }));
                
                this.showAlert('login-alert', 'success', data.message);
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                this.showAlert('login-alert', 'error', data.message);
            }
        } catch (error) {
            this.showAlert('login-alert', 'error', 'Connection error. Please check your internet connection.');
        } finally {
            this.hideLoading('login-form');
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('signup-confirm-password').value;
        
        // Validate passwords match
        if (password !== confirmPassword) {
            this.showAlert('signup-alert', 'error', 'Passwords do not match');
            return;
        }
        
        // Validate password length
        if (password.length < 6) {
            this.showAlert('signup-alert', 'error', 'Password must be at least 6 characters');
            return;
        }
        
        this.showLoading('signup-form');
        this.clearAlerts();
        
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'signup',
                    name: name,
                    email: email,
                    password: password
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showAlert('signup-alert', 'success', data.message + ' Redirecting to login...');
                
                setTimeout(() => {
                    document.getElementById('show-login').click();
                    document.getElementById('login-email').value = email;
                }, 2000);
            } else {
                this.showAlert('signup-alert', 'error', data.message);
            }
        } catch (error) {
            this.showAlert('signup-alert', 'error', 'Connection error. Please check your internet connection.');
        } finally {
            this.hideLoading('signup-form');
        }
    }

    showAlert(elementId, type, message) {
        const alert = document.getElementById(elementId);
        alert.className = `auth-alert ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                     type === 'error' ? 'exclamation-circle' : 'info-circle';
        
        alert.innerHTML = `<i class="fas fa-${icon}"></i> ${message}`;
        alert.style.display = 'flex';
    }

    clearAlerts() {
        const alerts = document.querySelectorAll('.auth-alert');
        alerts.forEach(alert => {
            alert.style.display = 'none';
            alert.innerHTML = '';
        });
    }

    showLoading(formId) {
        const form = document.getElementById(formId);
        form.classList.add('auth-loading');
    }

    hideLoading(formId) {
        const form = document.getElementById(formId);
        form.classList.remove('auth-loading');
    }

    isLoggedIn() {
        const user = localStorage.getItem('voiceflow_user') || sessionStorage.getItem('voiceflow_user');
        return !!user;
    }

    getUser() {
        const userStr = localStorage.getItem('voiceflow_user') || sessionStorage.getItem('voiceflow_user');
        return userStr ? JSON.parse(userStr) : null;
    }

    logout() {
        localStorage.removeItem('voiceflow_user');
        sessionStorage.removeItem('voiceflow_user');
        window.location.href = 'auth.html';
    }
}

// Initialize auth when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new Auth();
});