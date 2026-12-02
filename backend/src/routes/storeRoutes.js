const express = require('express');

const router = express.Router();

const {
    getStores,
    submitRating
} = require('../controllers/userController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);
router.use(roleMiddleware('USER'));

router.get('/', getStores);

router.post('/:id/ratings', submitRating);

router.put('/:id/ratings', submitRating);

module.exports = router;