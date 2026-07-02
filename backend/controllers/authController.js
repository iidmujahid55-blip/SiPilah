const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { success, error } = require('../utils/response');

const register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return error(res, 'Please provide name, email and password', 400);
    }

    try {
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
        const [players] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (players.length === 0) {
            return error(res, 'Invalid credentials', 401);
        }

        const user = players[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return error(res, 'Invalid credentials', 401);
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET || 'supersecretkeyforsipilahapp',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        return success(res, 'Login successful', {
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
