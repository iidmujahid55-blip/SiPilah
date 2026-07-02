const app = require('./app');
const pool = require('./config/db');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 5000;

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Test database connection and start server
async function startServer() {
    try {
        // Attempt DB query
        const [rows] = await pool.query('SELECT 1 + 1 AS result');
        console.log('Database connected successfully. Test query result:', rows[0].result);

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to connect to the database:', error.message);
        console.log('Ensure MySQL server is active and the credentials in .env are correct.');
        console.log('Process will keep running but database operations might fail.');

        // Start server anyway so frontend doesn't crash completely, or allows mock fallbacks
        app.listen(PORT, () => {
            console.log(`Express server started on port ${PORT} without active database connection.`);
        });
    }
}

startServer();
