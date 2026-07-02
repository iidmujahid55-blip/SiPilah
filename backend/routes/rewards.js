const express = require('express');
const router = express.Router();
const { getRewards, redeemReward, getUserBadges } = require('../controllers/rewardController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, getRewards);
router.post('/:id/redeem', authMiddleware, redeemReward);
router.get('/badges', authMiddleware, getUserBadges);

module.exports = router;
