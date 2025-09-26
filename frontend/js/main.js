import { config } from './config.js';
import { UIManager } from './ui.js';
import { videoManager } from './video.js'; // Change from VideoManager to videoManager

class VideoStreamingApp {
    constructor() {
        this.ui = null;
        this.videoManager = null;
    }

    async init() {
        try {
            this.ui = new UIManager();
            this.videoManager = videoManager; // Use the imported instance
            this.initializeAuthForms();
            console.log('VideoStreaming App initialized successfully');
        } catch (error) {
            console.error('Failed to initialize app:', error);
            throw error;
        }
    }

    initializeAuthForms() {
        // Login form
        const loginForm = document.getElementById('login-form');
        loginForm?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleLogin();
        });

        // Register form
        const registerForm = document.getElementById('register-form');
        registerForm?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleRegister();
        });

        // Auth modal switch
        const authSwitchLink = document.getElementById('auth-switch-link');
        authSwitchLink?.addEventListener('click', (e) => {
            e.preventDefault();
            const currentMode = authSwitchLink.textContent.includes('Register') ? 'register' : 'login';
            this.ui.showAuthModal(currentMode);
        });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    const app = new VideoStreamingApp();
    await app.init();
});

// Export for potential external use
window.VideoStreamingApp = VideoStreamingApp;
