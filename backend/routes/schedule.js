const express = require('express');
const router = express.Router();
const { getSchedules, setReminder } = require('../controllers/scheduleController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, getSchedules);
router.post('/reminder', authMiddleware, setReminder);

module.exports = router;
