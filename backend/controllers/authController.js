const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { success, error } = require('../utils/response');
const { ensureDemoAccount } = require('../utils/demoAccount');

const register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return error(res, 'Please provide name, email and password', 400);
    }

    try {
        // quick DB availability check to avoid hanging/empty responses when MySQL is down
        try {
            await pool.query('SELECT 1');
        } catch (dbErr) {
            console.error('Database unavailable when registering:', dbErr.message);
            return error(res, 'Database unavailable, coba lagi nanti', 503);
        }
        // Check if user exists
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return error(res, 'Email already registered', 400);
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Default avatar placeholder
        const avatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`;

        // Begin Transaction
        const conn = await pool.getConnection();
        await conn.beginTransaction();

        try {
            // Insert user
            const [userResult] = await conn.query(
                'INSERT INTO users (name, email, password_hash, avatar, level, points, accuracy, co2_saved, trees_saved) VALUES (?, ?, ?, ?, 1, 0, 100.00, 0.00, 0)',
                [name, email, passwordHash, avatar]
            );
            const userId = userResult.insertId;

            // Insert default settings
            await conn.query(
                'INSERT INTO settings (user_id, notifications, dark_mode, language) VALUES (?, 1, 0, "Indonesian")',
                [userId]
            );

            await conn.commit();
            conn.release();

            // Generate JWT
            const token = jwt.sign(
                { id: userId },
                process.env.JWT_SECRET || 'supersecretkeyforsipilahapp',
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            );

            return success(res, 'Registration successful', {
                token,
                user: {
                    id: userId,
                    name,
                    email,
                    avatar,
                    level: 1,
                    points: 0,
                    accuracy: 100.00,
                    co2_saved: 0.00,
                    trees_saved: 0
                }
            }, 201); // Actually let's use 201 Created or standard 200/201. Let's use 201. Wait, 201 is standard.
        } catch (txnError) {
            await conn.rollback();
            conn.release();
            throw txnError;
        }
    } catch (err) {
        console.error('Register Error:', err);
        return error(res, 'Registration failed ' + err.message, 500);
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return error(res, 'Please provide email and password', 400);
    }

    try {
        // quick DB availability check
        let dbAvailable = true;
        try {
            await pool.query('SELECT 1');
        } catch (dbErr) {
            dbAvailable = false;
            console.warn('Database unavailable when logging in:', dbErr.message);
        }
        let user;
        let isDemoLogin = false;

        if (email === 'demo@sipilah.app' || email === 'demo') {
            // If DB is available, ensure demo exists; otherwise optionally allow offline demo fallback
            if (dbAvailable) {
                const demoAccount = await ensureDemoAccount(pool, bcrypt, process.env);
                user = demoAccount.user;
            } else if (process.env.DEMO_ALLOW_OFFLINE !== '0') {
                // Create a temporary demo user object (no DB) so frontend can proceed to dashboard
                user = {
                    id: 0,
                    name: 'Demo User',
                    email: 'demo@sipilah.app',
                    avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent('Demo User')}`,
                    level: 1,
                    points: 250,
                    accuracy: 98.5,
                    co2_saved: 12.5,
                    trees_saved: 3,
                    password_hash: process.env.DEMO_STORE_PLAINTEXT === '1' ? (process.env.DEMO_PASSWORD || 'demo12345') : undefined
                };
            } else {
                return error(res, 'Database unavailable, coba lagi nanti', 503);
            }
            isDemoLogin = true;
        } else {
            const [players] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
            if (players.length === 0) {
                return error(res, 'Invalid credentials', 401);
            }
            user = players[0];
        }

        let isMatch = false;
        // If we're using offline demo fallback (no DB), verify against the demo password env or default
        if (isDemoLogin && !dbAvailable) {
            const demoPassword = process.env.DEMO_PASSWORD || 'demo12345';
            isMatch = password === demoPassword;
        } else {
            // Support plain-text passwords for demo accounts if DB stored them that way.
            if (typeof user.password_hash === 'string' && user.password_hash.startsWith('$2')) {
                isMatch = await bcrypt.compare(password, user.password_hash);
            } else {
                // fallback to direct string compare (plain text stored)
                isMatch = password === user.password_hash;
            }
        }

        if (!isMatch) {
            return error(res, 'Invalid credentials', 401);
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET || 'supersecretkeyforsipilahapp',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        return success(res, isDemoLogin ? 'Login successful with demo account' : 'Login successful', {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                level: user.level,
                points: user.points,
                accuracy: parseFloat(user.accuracy),
                co2_saved: parseFloat(user.co2_saved),
                trees_saved: user.trees_saved
            }
        });
    } catch (err) {
        console.error('Login Error:', err);
        return error(res, 'Login failed', 500);
    }
};

const googleMock = async (req, res) => {
    const { email, name, avatar } = req.body;

    if (!email || !name) {
        return error(res, 'Email and name are required for Google Login', 400);
    }

    try {
        // ensure DB is reachable before attempting registration/login
        try {
            await pool.query('SELECT 1');
        } catch (dbErr) {
            console.error('Database unavailable for Google auth:', dbErr.message);
            return error(res, 'Database unavailable, coba lagi nanti', 503);
        }
        const [players] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        let user;
        let isNewUser = false;

        if (players.length === 0) {
            // Register new user with random pass
            const salt = await bcrypt.genSalt(10);
            const dummyPass = Math.random().toString(36).substring(2, 15);
            const passwordHash = await bcrypt.hash(dummyPass, salt);
            const defaultAvatar = avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`;

            const conn = await pool.getConnection();
            await conn.beginTransaction();

            try {
                const [result] = await conn.query(
                    'INSERT INTO users (name, email, password_hash, avatar, level, points, accuracy, co2_saved, trees_saved) VALUES (?, ?, ?, ?, 1, 0, 100.00, 0.00, 0)',
                    [name, email, passwordHash, defaultAvatar]
                );
                const userId = result.insertId;

                await conn.query(
                    'INSERT INTO settings (user_id, notifications, dark_mode, language) VALUES (?, 1, 0, "Indonesian")',
                    [userId]
                );

                await conn.commit();
                conn.release();

                const [newUser] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
                user = newUser[0];
                isNewUser = true;
            } catch (txnError) {
                await conn.rollback();
                conn.release();
                throw txnError;
            }
        } else {
            user = players[0];
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET || 'supersecretkeyforsipilahapp',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        return success(res, isNewUser ? 'Google registration successful' : 'Google login successful', {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                level: user.level,
                points: user.points,
                accuracy: parseFloat(user.accuracy),
                co2_saved: parseFloat(user.co2_saved),
                trees_saved: user.trees_saved
            }
        });

    } catch (err) {
        console.error('Google OAuth Error:', err);
        return error(res, 'Google Authentication failed', 500);
    }
};

const logout = async (req, res) => {
    return success(res, 'Logout successful');
};

module.exports = {
    register,
    login,
    googleMock,
    logout
};
