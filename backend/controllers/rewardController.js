const pool = require('../config/db');
const { success, error } = require('../utils/response');

const getRewards = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM rewards');
        return success(res, 'Rewards list retrieved successfully', rows);
    } catch (err) {
        console.error('getRewards Error:', err);
        return error(res, 'Failed to retrieve rewards', 500);
    }
};

const redeemReward = async (req, res) => {
    const userId = req.user.id;
    const rewardId = req.params.id;

    try {
        const conn = await pool.getConnection();
        await conn.beginTransaction();

        try {
            // 1. Fetch reward details
            const [rewardRows] = await conn.query('SELECT * FROM rewards WHERE id = ?', [rewardId]);
            if (rewardRows.length === 0) {
                conn.release();
                return error(res, 'Reward not found', 404);
            }

            const reward = rewardRows[0];
            if (reward.status !== 'Available') {
                conn.release();
                return error(res, 'This reward is currently unavailable for redemption', 400);
            }

            // 2. Fetch user points
            const [userRows] = await conn.query('SELECT points FROM users WHERE id = ?', [userId]);
            if (userRows.length === 0) {
                conn.release();
                return error(res, 'User not found', 404);
            }

            const user = userRows[0];
            if (user.points < reward.points_required) {
                conn.release();
                return error(res, 'Insufficient points for this reward', 400);
            }

            // 3. Deduct points and record redemption
            const updatedPoints = user.points - reward.points_required;
            await conn.query('UPDATE users SET points = ? WHERE id = ?', [updatedPoints, userId]);
            await conn.query('INSERT INTO redemptions (user_id, reward_id) VALUES (?, ?)', [userId, rewardId]);

            await conn.commit();
            conn.release();

            return success(res, 'Reward successfully redeemed', {
                redeemedReward: reward.title,
                pointsRequired: reward.points_required,
                remainingPoints: updatedPoints
            });

        } catch (txnErr) {
            await conn.rollback();
            conn.release();
            throw txnErr;
        }
    } catch (err) {
        console.error('redeemReward Error:', err);
        return error(res, 'Failed to redeem reward', 500);
    }
};

const getUserBadges = async (req, res) => {
    const userId = req.user.id;

    try {
        const conn = await pool.getConnection();

        // Dynamically evaluate and award eligible badges
        // 1. Get user statistics
        const [userRows] = await conn.query('SELECT level, points, co2_saved FROM users WHERE id = ?', [userId]);
        const [scanCountRows] = await conn.query('SELECT COUNT(*) AS total FROM scan_history WHERE user_id = ? AND status = "Correct"', [userId]);
        const [hazScanCountRows] = await conn.query('SELECT COUNT(*) AS total FROM scan_history WHERE user_id = ? AND category = "Hazardous" AND status = "Correct"', [userId]);

        const user = userRows[0];
        const totalScans = scanCountRows[0].total || 0;
        const hazScans = hazScanCountRows[0].total || 0;
        const points = user ? user.points : 0;
        const co2 = user ? parseFloat(user.co2_saved) : 0;

        // 2. Fetch badges already earned
        const [earnedRows] = await conn.query('SELECT badge_id FROM user_badges WHERE user_id = ?', [userId]);
        const earnedIds = new Set(earnedRows.map(row => row.badge_id));

        // Award checks
        const checkAward = async (badgeId, isEligible) => {
            if (isEligible && !earnedIds.has(badgeId)) {
                try {
                    await conn.query('INSERT IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)', [userId, badgeId]);
                } catch (e) {
                    console.error(`Awarding badge ${badgeId} failed:`, e);
                }
            }
        };

        // Check criteria (from seed SQL badges list)
        // Badge 1: 'First Sort' -> 1 item sorted
        await checkAward(1, totalScans >= 1);
        // Badge 2: 'Eco Warrior' -> 10 items sorted
        await checkAward(2, totalScans >= 10);
        // Badge 5: 'Point Collector' -> 1000 total points earned (we look at current points or accumulate scanned points, but lets check current points)
        await checkAward(5, points >= 1000);
        // Badge 6: 'Hazard Hero' -> at least 1 hazardous waste item sorted
        await checkAward(6, hazScans >= 1);
        // Badge 7: 'Green Guardian' -> 5kg CO2 saved
        await checkAward(7, co2 >= 5.0);
        // Badge 8: 'Century Club' -> 100 items sorted
        await checkAward(8, totalScans >= 100);

        conn.release();

        // Retrieve all badges with earned status flag
        const [finalBadges] = await pool.query(
            `SELECT b.*, (ub.earned_at IS NOT NULL) AS earned, ub.earned_at
       FROM badges b
       LEFT JOIN user_badges ub ON b.id = ub.badge_id AND ub.user_id = ?`,
            [userId]
        );

        // Format boolean
        const formattedBadges = finalBadges.map(b => ({
            ...b,
            earned: !!b.earned
        }));

        return success(res, 'User badges retrieved successfully', formattedBadges);
    } catch (err) {
        console.error('getUserBadges Error:', err);
        return error(res, 'Failed to retrieve badges', 500);
    }
};

module.exports = {
    getRewards,
    redeemReward,
    getUserBadges
};
