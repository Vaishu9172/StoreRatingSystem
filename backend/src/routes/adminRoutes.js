
const express = require('express');
const { body } = require('express-validator');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const {
    getDashboardStats,
    createUser,
    getAllUsers,
    getUserById,
    createStore,
    getAllStores
} = require('../controllers/adminController');

const router = express.Router();

// All admin routes require authentication and ADMIN role
router.use(authMiddleware);
router.use(roleMiddleware('ADMIN'));

// ==========================================
// ADMIN DASHBOARD
// ==========================================
router.get('/dashboard', getDashboardStats);

// ==========================================
// GET ALL USERS
// ==========================================
router.get('/users', getAllUsers);

// ==========================================
// GET ONE USER BY ID
// ==========================================
router.get('/users/:id', getUserById);

// ==========================================
// CREATE USER
// ==========================================
router.post(
    '/users',
    [
        body('name')
            .trim()
            .isLength({ min: 20, max: 60 })
            .withMessage('Name must be between 20 and 60 characters'),

        body('email')
            .trim()
            .isEmail()
            .withMessage('Please enter a valid email'),

        body('password')
            .isLength({ min: 8, max: 16 })
            .matches(/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/)
            .withMessage('Password must be 8-16 characters with an uppercase letter and special character'),

        body('address')
            .trim()
            .notEmpty()
            .isLength({ max: 400 })
            .withMessage('Address is required and cannot exceed 400 characters'),

        body('role')
            .isIn(['ADMIN', 'USER', 'OWNER'])
            .withMessage('Invalid user role')
    ],
    createUser
);

// ==========================================
// CREATE STORE
// ==========================================
router.post(
    '/stores',
    [
        body('name')
            .trim()
            .isLength({ min: 20, max: 60 })
            .withMessage('Store name must be between 20 and 60 characters'),

        body('email')
            .trim()
            .isEmail()
            .withMessage('Please enter a valid store email'),

        body('address')
            .trim()
            .notEmpty()
            .isLength({ max: 400 })
            .withMessage('Address is required and cannot exceed 400 characters'),

        body('owner_id')
            .isInt({ min: 1 })
            .withMessage('A valid owner ID is required')
    ],
    createStore
);

// ==========================================
// GET ALL STORES
// ==========================================
router.get('/stores', getAllStores);

module.exports = router;
