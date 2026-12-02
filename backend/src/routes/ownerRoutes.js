
const express = require('express');

const router = express.Router();

const {
    getOwnerDashboard,
    getOwnerRatings
} = require('../controllers/ownerController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Owner authentication and authorization
router.use(authMiddleware);
router.use(roleMiddleware('OWNER'));

// Owner dashboard
router.get('/dashboard', getOwnerDashboard);

// Get ratings for owner's stores
router.get('/ratings', getOwnerRatings);

module.exports = router;
