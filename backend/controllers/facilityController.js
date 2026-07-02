const pool = require('../config/db');
const { success, error } = require('../utils/response');

const getFacilities = async (req, res) => {
    const { lat, lng, category } = req.query;

    try {
        let query = 'SELECT id, name, category, latitude, longitude, address, open_hour, close_hour, rating, accepted_waste_types, phone';
        const params = [];

        // Calculate distance if lat and lng are provided
        if (lat && lng) {
            const userLat = parseFloat(lat);
            const userLng = parseFloat(lng);

            query += `, (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))) AS distance`;
            params.push(userLat, userLng, userLat);
        }

        query += ' FROM facilities WHERE 1=1';

        if (category && category !== 'All') {
            query += ' AND category = ?';
            params.push(category);
        }

        if (lat && lng) {
            query += ' ORDER BY distance ASC';
        } else {
            query += ' ORDER BY rating DESC';
        }

        const [rows] = await pool.query(query, params);

        // Format distance decimals
        const formattedRows = rows.map(row => {
            if (row.distance !== undefined) {
                row.distance = parseFloat(parseFloat(row.distance).toFixed(2)); // in km
            } else {
                // Mock a distance if coords aren't passed or calculated
                row.distance = parseFloat((Math.random() * 5 + 0.5).toFixed(1));
            }
            return row;
        });

        return success(res, 'Facilities retrieved successfully', formattedRows);
    } catch (err) {
        console.error('getFacilities Error:', err);
        return error(res, 'Failed to retrieve facilities', 500);
    }
};

const getFacilityById = async (req, res) => {
    const { id } = req.params;

    try {
        const [rows] = await pool.query('SELECT * FROM facilities WHERE id = ?', [id]);
        if (rows.length === 0) {
            return error(res, 'Facility not found', 404);
        }
        return success(res, 'Facility retrieved successfully', rows[0]);
    } catch (err) {
        console.error('getFacilityById Error:', err);
        return error(res, 'Failed to retrieve facility details', 500);
    }
};

module.exports = {
    getFacilities,
    getFacilityById
};
