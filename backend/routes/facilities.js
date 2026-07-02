const express = require('express');
const router = express.Router();
const { getFacilities, getFacilityById } = require('../controllers/facilityController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, getFacilities);
router.get('/:id', authMiddleware, getFacilityById);

module.exports = router;
