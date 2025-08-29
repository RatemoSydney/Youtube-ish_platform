class AuthManager {
  constructor() {
    this.token = localStorage.getItem('authToken');
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
  }

  async login(username, password) {
    try {
      const response = await fetch(`${config.apiURL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();
      
      if (response.ok) {
        this.token = data.token;
        this.user = data.user;
        localStorage.setItem('authToken', this.token);
        localStorage.setItem('user', JSON.stringify(this.user));
        return { success: true, user: this.user };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'Network error' };
    }
  }

  async register(userData) {
    try {
      const response = await fetch(`${config.apiURL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();
      
      if (response.ok) {
        this.token = data.token;
        this.user = data.user;
        localStorage.setItem('authToken', this.token);
        localStorage.setItem('user', JSON.stringify(this.user));
        return { success: true, user: this.user };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: 'Network error' };
    }
  }

  logout() {
    this.token = null;
    this.user = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  }

  isLoggedIn() {
    return !!this.token;
  }

  isCreator() {
    return this.user && this.user.userType === 'creator';
  }

  getAuthHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;
    return headers;
  }
}

const authManager = new AuthManager();

// make instance available as named export and global
export const auth = authManager;
window.auth = authManager;

export default authManager;

export function setupAuthListeners() {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const authModal = document.getElementById('authModal');
    const authSwitchLink = document.getElementById('auth-switch-link');
    
    loginBtn?.addEventListener('click', () => {
        console.log('Login button clicked'); // Debug log
        showAuthModal('login');
    });

    registerBtn?.addEventListener('click', () => {
        console.log('Register button clicked'); // Debug log
        showAuthModal('register');
    });

    authSwitchLink?.addEventListener('click', (e) => {
        e.preventDefault();
        toggleAuthMode();
    });

    // Add form submit handlers so the modal's forms actually perform auth
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(loginForm);
        const username = formData.get('username')?.toString() || '';
        const password = formData.get('password')?.toString() || '';

        const result = await authManager.login(username, password);
        if (result.success) {
            // hide modal and refresh UI
            authModal && (authModal.style.display = 'none');
            window.location.reload();
        } else {
            alert(result.error || 'Login failed');
            console.error('Login error:', result.error);
        }
    });

    registerForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(registerForm);
        const userData = {};
        for (const [k, v] of formData.entries()) userData[k] = v;

        const result = await authManager.register(userData);
        if (result.success) {
            authModal && (authModal.style.display = 'none');
            window.location.reload();
        } else {
            alert(result.error || 'Registration failed');
            console.error('Register error:', result.error);
        }
    });
}

function showAuthModal(mode) {
    const authModal = document.getElementById('authModal');
    const modalTitle = document.getElementById('authModalLabel');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (!authModal) {
        console.error('Auth modal not found!');
        return;
    }

    authModal.style.display = 'block';
    
    if (mode === 'login') {
        modalTitle.textContent = 'Login';
        loginForm && (loginForm.style.display = 'block');
        registerForm && (registerForm.style.display = 'none');
    } else {
        modalTitle.textContent = 'Register';
        loginForm && (loginForm.style.display = 'none');
        registerForm && (registerForm.style.display = 'block');
    }
}

// Export auth functionality
export const authApi = {
    isAuthenticated: authManager.isLoggedIn(),
    currentUser: authManager.user,

    async login(username, password) {
        const result = await authManager.login(username, password);
        if (result.success) {
            this.isAuthenticated = true;
            this.currentUser = result.user;
            // ensure consistent localStorage keys
            localStorage.setItem('authToken', authManager.token);
            localStorage.setItem('user', JSON.stringify(authManager.user));
        }
        return result;
    },

    async register(userData) {
        const result = await authManager.register(userData);
        if (result.success) {
            this.isAuthenticated = true;
            this.currentUser = result.user;
            localStorage.setItem('authToken', authManager.token);
            localStorage.setItem('user', JSON.stringify(authManager.user));
        }
        return result;
    },

    logout() {
        authManager.logout();
        this.isAuthenticated = false;
        this.currentUser = null;
    },

    checkAuth() {
        const token = localStorage.getItem('authToken');
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        if (token && user) {
            this.isAuthenticated = true;
            this.currentUser = user;
            // keep authManager in sync
            authManager.token = token;
            authManager.user = user;
            return true;
        }
        this.isAuthenticated = false;
        this.currentUser = null;
        return false;
    }
};
