const pool = require('../config/db');
const { success, error } = require('../utils/response');

const getSchedules = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM schedules');
        return success(res, 'Weekly collection schedules retrieved successfully', rows);
    } catch (err) {
        console.error('getSchedules Error:', err);
        return error(res, 'Failed to retrieve schedules', 500);
    }
};

const setReminder = async (req, res) => {
    const userId = req.user.id;

    try {
        // Update user notifications in settings table
        await pool.query(
            'UPDATE settings SET notifications = 1 WHERE user_id = ?',
            [userId]
        );

        return success(res, 'Reminders and notifications successfully activated');
    } catch (err) {
        console.error('setReminder Error:', err);
        return error(res, 'Failed to activate reminders', 500);
    }
};

module.exports = {
    getSchedules,
    setReminder
};
