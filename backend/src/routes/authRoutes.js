
const express = require('express');
const { body } = require('express-validator');

const {
    register,
    login,
    changePassword
} = require('../controllers/authController');

const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Registration validation
const registerValidation = [
    body('name')
        .trim()
        .isLength({ min: 20, max: 60 })
        .withMessage('Name must contain 20 to 60 characters'),

    body('email')
        .trim()
        .isEmail()
        .withMessage('Enter a valid email address'),

    body('password')
        .isLength({ min: 8, max: 16 })
        .withMessage('Password must contain 8 to 16 characters')
        .matches(/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/)
        .withMessage('Password must contain at least one uppercase letter and one special character'),

    body('address')
        .trim()
        .notEmpty()
        .withMessage('Address is required')
        .isLength({ max: 400 })
        .withMessage('Address cannot exceed 400 characters')
];

// Login validation
const loginValidation = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Enter a valid email address'),

    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

// Register
router.post('/register', registerValidation, register);

// Login
router.post('/login', loginValidation, login);

// Change Password (requires login)
router.put('/change-password', authMiddleware, changePassword);

module.exports = router;
