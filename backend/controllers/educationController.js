const pool = require('../config/db');
const { success, error } = require('../utils/response');

const getArticles = async (req, res) => {
    const { search, category } = req.query;

    try {
        let query = 'SELECT id, title, category, summary, content, read_time, image_url FROM articles WHERE 1=1';
        const params = [];

        if (category && category !== 'All') {
            query += ' AND category = ?';
            params.push(category);
        }

        if (search) {
            query += ' AND (title LIKE ? OR summary LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ' ORDER BY id ASC';

        const [rows] = await pool.query(query, params);
        return success(res, 'Articles retrieved successfully', rows);
    } catch (err) {
        console.error('getArticles Error:', err);
        return error(res, 'Failed to retrieve articles', 500);
    }
};

const getArticleById = async (req, res) => {
    const { id } = req.params;

    try {
        const [rows] = await pool.query('SELECT * FROM articles WHERE id = ?', [id]);
        if (rows.length === 0) {
            return error(res, 'Article not found', 404);
        }
        return success(res, 'Article retrieved successfully', rows[0]);
    } catch (err) {
        console.error('getArticleById Error:', err);
        return error(res, 'Failed to retrieve article details', 500);
    }
};

module.exports = {
    getArticles,
    getArticleById
};
