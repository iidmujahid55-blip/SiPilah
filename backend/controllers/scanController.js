const pool = require('../config/db');
const { success, error } = require('../utils/response');
const path = require('path');

const processClassification = (filename) => {
    const name = filename.toLowerCase();

    if (name.includes('apel') || name.includes('apple') || name.includes('pisang') || name.includes('banana') || name.includes('daun') || name.includes('leaf') || name.includes('nasi') || name.includes('sisa') || name.includes('organic') || name.includes('organik') || name.includes('sayur')) {
        return {
            itemName: 'Sisa Makanan / Bahan Organik',
            category: 'Organic',
            confidence: 0.94,
            points: 10,
            co2: 0.15
        };
    }

    if (name.includes('baterai') || name.includes('battery') || name.includes('lampu') || name.includes('bulb') || name.includes('akki') || name.includes('hazardous') || name.includes('b3') || name.includes('oli') || name.includes('chemical')) {
        return {
            itemName: 'Sampah B3 Elektronik',
            category: 'Hazardous',
            confidence: 0.88,
            points: 20,
            co2: 0.05
        };
    }

    if (name.includes('styrofoam') || name.includes('stereofoam') || name.includes('tisu') || name.includes('tissue') || name.includes('popok') || name.includes('diaper') || name.includes('masker') || name.includes('mask')) {
        return {
            itemName: 'Residu / Styrofoam',
            category: 'Non-Recyclable',
            confidence: 0.91,
            points: 5,
            co2: 0.01
        };
    }

    // Default to Recyclable (very common)
    return {
        itemName: 'Botol Plastik / Wadah Daur Ulang',
        category: 'Recyclable',
        confidence: 0.95,
        points: 15,
        co2: 0.25
    };
};

const scanItem = async (req, res) => {
    const userId = req.user.id;

    if (!req.file) {
        return error(res, 'Please upload a photo of the waste item', 400);
    }

    // Get uploaded file info
    const fileName = req.file.filename;
    const originalName = req.file.originalname;
    const imageUrl = `/uploads/${fileName}`;

    try {
        // Run fake AI classifier based on original filename keywords
        const classification = processClassification(originalName);

        // Default scan status is Correct
        const status = 'Correct';

        // Begin Database Txn to update scan history and user stats
        const conn = await pool.getConnection();
        await conn.beginTransaction();

        try {
            // 1. Insert into scan_history
            await conn.query(
                'INSERT INTO scan_history (user_id, item_name, category, image_url, points_earned, status) VALUES (?, ?, ?, ?, ?, ?)',
                [userId, classification.itemName, classification.category, imageUrl, classification.points, status]
            );

            // 2. Fetch User to calculate level up and update co2/points
            const [userRows] = await conn.query(
                'SELECT level, points, co2_saved, trees_saved FROM users WHERE id = ?',
                [userId]
            );

            const user = userRows[0];
            const newPoints = user.points + classification.points;
            const newCo2 = parseFloat(user.co2_saved) + classification.co2;

            // Calculate trees saved: 1 tree saved per 15kg CO2
            const newTrees = Math.floor(newCo2 / 15.0);

            // Calculate level: level increases every 300 points
            const newLevel = Math.max(user.level, Math.floor(newPoints / 300) + 1);

            // 3. Update User points, co2, level
            await conn.query(
                'UPDATE users SET points = ?, level = ?, co2_saved = ?, trees_saved = ? WHERE id = ?',
                [newPoints, newLevel, newCo2, newTrees, userId]
            );

            // 4. Update Accuracy (correct scans / total scans)
            const [totalScansRows] = await conn.query('SELECT COUNT(*) AS total FROM scan_history WHERE user_id = ?', [userId]);
            const [correctScansRows] = await conn.query('SELECT COUNT(*) AS correct FROM scan_history WHERE user_id = ? AND status = "Correct"', [userId]);

            const total = totalScansRows[0].total || 1;
            const correct = correctScansRows[0].correct || 0;
            const newAccuracy = (correct / total) * 100.00;

            await conn.query('UPDATE users SET accuracy = ? WHERE id = ?', [newAccuracy, userId]);

            await conn.commit();
            conn.release();

            return success(res, 'Item classified successfully', {
                itemName: classification.itemName,
                category: classification.category,
                confidence: classification.confidence,
                pointsEarned: classification.points,
                co2Saved: classification.co2,
                imageUrl,
                levelUp: newLevel > user.level ? newLevel : null
            });

        } catch (txnErr) {
            await conn.rollback();
            conn.release();
            throw txnErr;
        }

    } catch (err) {
        console.error('Scan Error:', err);
        return error(res, 'Fail to process and classify image', 500);
    }
};

const getScanHistory = async (req, res) => {
    const userId = req.user.id;

    try {
        const [rows] = await pool.query(
            'SELECT id, item_name, category, image_url, points_earned, status, scanned_at FROM scan_history WHERE user_id = ? ORDER BY scanned_at DESC',
            [userId]
        );

        return success(res, 'Scan history retrieved successfully', rows);
    } catch (err) {
        console.error('getScanHistory Error:', err);
        return error(res, 'Failed to retrieve scan history', 500);
    }
};

module.exports = {
    scanItem,
    getScanHistory
};
