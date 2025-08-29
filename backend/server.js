// Main server file
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs').promises;
require('dotenv').config();
const { testConnection } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(helmet());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Create upload directories if they don't exist
async function ensureUploadDirectories() {
    const uploadDirs = [
        path.join(__dirname, 'uploads'),
        path.join(__dirname, 'uploads', 'videos'),
        path.join(__dirname, 'uploads', 'thumbnails')
    ];
    
    for (const dir of uploadDirs) {
        try {
            await fs.mkdir(dir, { recursive: true });
            console.log(`✅ Upload directory ensured: ${dir}`);
        } catch (error) {
            if (error.code !== 'EEXIST') {
                console.error(`❌ Failed to create directory ${dir}:`, error);
            }
        }
    }
}

// Initialize upload directories
ensureUploadDirectories();

// Routes
app.use('/api/users', require('./routes/users'));
// Add other routes here
app.use('/api/videos', require('./routes/videos'));
app.use('/api/auth', require('./routes/auth'));

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'API is working!' });
});

// Root route
app.get('/', (req, res) => {
    res.json({ message: 'Video Streaming Server is running' });
});

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something broke!' });
});

// Add this before app.listen
async function startServer() {
    try {
        await testConnection();
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
