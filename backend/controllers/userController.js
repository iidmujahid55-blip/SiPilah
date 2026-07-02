const pool = require('../config/db');
const { success, error } = require('../utils/response');

const getProfile = async (req, res) => {
    const userId = req.user.id;

    try {
        const [rows] = await pool.query(
            'SELECT id, name, email, avatar, level, points, accuracy, co2_saved, trees_saved, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (rows.length === 0) {
            return error(res, 'User not found', 404);
        }

        const user = rows[0];
        user.accuracy = parseFloat(user.accuracy);
        user.co2_saved = parseFloat(user.co2_saved);

        return success(res, 'User profile retrieved successfully', user);
    } catch (err) {
        console.error('getProfile Error:', err);
        return error(res, 'Failed to retrieve profile', 500);
    }
};

const updateProfile = async (req, res) => {
    const userId = req.user.id;
    const { name, avatar } = req.body;

    if (!name && !avatar) {
        return error(res, 'Nothing to update', 400);
    }

    try {
        let updateQuery = 'UPDATE users SET ';
        const params = [];

        if (name) {
            updateQuery += 'name = ?, ';
            params.push(name);
        }
        if (avatar) {
            updateQuery += 'avatar = ?, ';
            params.push(avatar);
        }

        // Trim trailing comma and space
        updateQuery = updateQuery.slice(0, -2);
        updateQuery += ' WHERE id = ?';
        params.push(userId);

        await pool.query(updateQuery, params);

        // Retrieve updated user
        const [rows] = await pool.query(
            'SELECT id, name, email, avatar, level, points, accuracy, co2_saved, trees_saved FROM users WHERE id = ?',
            [userId]
        );

        const user = rows[0];
        user.accuracy = parseFloat(user.accuracy);
        user.co2_saved = parseFloat(user.co2_saved);

        return success(res, 'Profile updated successfully', user);
    } catch (err) {
        console.error('updateProfile Error:', err);
        return error(res, 'Failed to update profile', 500);
    }
};

const getUserStats = async (req, res) => {
    const userId = req.user.id;

    try {
        // Get user details
        const [userRows] = await pool.query(
            'SELECT level, points, accuracy, co2_saved, trees_saved FROM users WHERE id = ?',
            [userId]
        );

        if (userRows.length === 0) {
            return error(res, 'User not found', 404);
        }

        const user = userRows[0];

        // Get count of scanned items
        const [scanRows] = await pool.query(
            'SELECT COUNT(*) AS total_items FROM scan_history WHERE user_id = ?',
            [userId]
        );

        const totalItems = scanRows[0].total_items;

        const stats = {
            level: user.level,
            points: user.points,
            accuracy: parseFloat(user.accuracy),
            co2_saved: parseFloat(user.co2_saved),
            trees_saved: user.trees_saved,
            total_items: totalItems
        };

        return success(res, 'User stats retrieved successfully', stats);
    } catch (err) {
        console.error('getUserStats Error:', err);
        return error(res, 'Failed to retrieve user stats', 500);
    }
};

module.exports = {
    getProfile,
    updateProfile,
    getUserStats
};
