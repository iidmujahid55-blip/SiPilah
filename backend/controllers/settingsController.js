const pool = require('../config/db');
const { success, error } = require('../utils/response');

const getSettings = async (req, res) => {
    const userId = req.user.id;

    try {
        const [rows] = await pool.query(
            'SELECT notifications, dark_mode, language FROM settings WHERE user_id = ?',
            [userId]
        );

        if (rows.length === 0) {
            // Create defaults just in case
            await pool.query(
                'INSERT IGNORE INTO settings (user_id, notifications, dark_mode, language) VALUES (?, 1, 0, "Indonesian")',
                [userId]
            );
            return success(res, 'Settings retrieved successfully', {
                notifications: true,
                dark_mode: false,
                language: 'Indonesian'
            });
        }

        const settings = {
            notifications: !!rows[0].notifications,
            dark_mode: !!rows[0].dark_mode,
            language: rows[0].language
        };

        return success(res, 'Settings retrieved successfully', settings);
    } catch (err) {
        console.error('getSettings Error:', err);
        return error(res, 'Failed to retrieve settings', 500);
    }
};

const updateSettings = async (req, res) => {
    const userId = req.user.id;
    const { notifications, dark_mode, language } = req.body;

    try {
        // Check setting existence
        const [existing] = await pool.query('SELECT id FROM settings WHERE user_id = ?', [userId]);

        if (existing.length === 0) {
            await pool.query(
                'INSERT INTO settings (user_id, notifications, dark_mode, language) VALUES (?, ?, ?, ?)',
                [
                    userId,
                    notifications !== undefined ? (notifications ? 1 : 0) : 1,
                    dark_mode !== undefined ? (dark_mode ? 1 : 0) : 0,
                    language || 'Indonesian'
                ]
            );
        } else {
            let updateQuery = 'UPDATE settings SET ';
            const params = [];

            if (notifications !== undefined) {
                updateQuery += 'notifications = ?, ';
                params.push(notifications ? 1 : 0);
            }
            if (dark_mode !== undefined) {
                updateQuery += 'dark_mode = ?, ';
                params.push(dark_mode ? 1 : 0);
            }
            if (language !== undefined) {
                updateQuery += 'language = ?, ';
                params.push(language);
            }

            // Slice trailing comma & space
            updateQuery = updateQuery.slice(0, -2);
            updateQuery += ' WHERE user_id = ?';
            params.push(userId);

            await pool.query(updateQuery, params);
        }

        return success(res, 'Settings updated successfully', {
            notifications,
            dark_mode,
            language
        });
    } catch (err) {
        console.error('updateSettings Error:', err);
        return error(res, 'Failed to update settings', 500);
    }
};

module.exports = {
    getSettings,
    updateSettings
};
