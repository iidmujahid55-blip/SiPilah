const express = require('express');
const router = express.Router();
const { scanItem, getScanHistory } = require('../controllers/scanController');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', authMiddleware, upload.single('image'), scanItem);
router.get('/history', authMiddleware, getScanHistory);

module.exports = router;
