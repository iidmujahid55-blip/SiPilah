const express = require('express');
const router = express.Router();
const { getArticles, getArticleById } = require('../controllers/educationController');
const authMiddleware = require('../middleware/auth');

router.get('/articles', authMiddleware, getArticles);
router.get('/articles/:id', authMiddleware, getArticleById);

module.exports = router;
