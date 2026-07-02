const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getUserStats } = require('../controllers/userController');
const authMiddleware = require('../middleware/auth');

router.get('/me', authMiddleware, getProfile);
router.put('/me', authMiddleware, updateProfile);
router.get('/me/stats', authMiddleware, getUserStats);

module.exports = router;
