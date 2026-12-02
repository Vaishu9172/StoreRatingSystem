
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

// ==========================================
// 1. ADMIN DASHBOARD STATISTICS
// ==========================================
const getDashboardStats = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                (SELECT COUNT(*) FROM users)::INTEGER AS total_users,
                (SELECT COUNT(*) FROM stores)::INTEGER AS total_stores,
                (SELECT COUNT(*) FROM ratings)::INTEGER AS total_ratings
        `);

        return res.status(200).json({
            success: true,
            message: 'Dashboard statistics retrieved successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Dashboard error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve dashboard statistics'
        });
    }
};

// ==========================================
// 2. ADMIN CREATES A NEW USER
// ==========================================
const createUser = async (req, res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { name, email, password, address, role } = req.body;
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await pool.query(
            'SELECT id FROM users WHERE LOWER(email) = $1',
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users
                (name, email, password, address, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, name, email, address, role, created_at`,
            [
                name.trim(),
                normalizedEmail,
                hashedPassword,
                address.trim(),
                role
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Create user error:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to create user'
        });
    }
};

// ==========================================
// 3. ADMIN VIEWS, SEARCHES, FILTERS AND SORTS USERS
// ==========================================
const getAllUsers = async (req, res) => {
    try {
        const {
            search = '',
            role = '',
            sortBy = 'created_at',
            sortOrder = 'DESC'
        } = req.query;

        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Page must be positive and limit must be between 1 and 100'
            });
        }

        const normalizedRole = role.trim().toUpperCase();

        if (
            normalizedRole &&
            !['ADMIN', 'USER', 'OWNER'].includes(normalizedRole)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role filter'
            });
        }

        const allowedSortColumns = {
            name: 'name',
            email: 'email',
            address: 'address',
            role: 'role',
            created_at: 'created_at'
        };

        if (!allowedSortColumns[sortBy]) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sorting field'
            });
        }

        const order = sortOrder.toUpperCase();

        if (!['ASC', 'DESC'].includes(order)) {
            return res.status(400).json({
                success: false,
                message: 'Sort order must be ASC or DESC'
            });
        }

        const searchTerm = search.trim();

        if (searchTerm.length > 200) {
            return res.status(400).json({
                success: false,
                message: 'Search text cannot exceed 200 characters'
            });
        }

        const searchPattern = searchTerm ? `%${searchTerm}%` : null;

        const queryParams = [
            normalizedRole || null,
            searchPattern
        ];

        const whereCondition = `
            WHERE ($1::VARCHAR IS NULL OR role = $1)
            AND (
                $2::VARCHAR IS NULL
                OR name ILIKE $2
                OR email ILIKE $2
                OR address ILIKE $2
            )
        `;

        const countResult = await pool.query(
            `SELECT COUNT(*)::INTEGER AS total
             FROM users
             ${whereCondition}`,
            queryParams
        );

        const totalUsers = countResult.rows[0].total;
        const offset = (page - 1) * limit;

        const usersResult = await pool.query(
            `SELECT id, name, email, address, role, created_at
             FROM users
             ${whereCondition}
             ORDER BY ${allowedSortColumns[sortBy]} ${order}
             LIMIT $3 OFFSET $4`,
            [...queryParams, limit, offset]
        );

        return res.status(200).json({
            success: true,
            message: 'Users retrieved successfully',
            data: usersResult.rows,
            pagination: {
                totalUsers,
                currentPage: page,
                totalPages: Math.ceil(totalUsers / limit),
                limit
            }
        });

    } catch (error) {
        console.error('Get users error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve users'
        });
    }
};

// ==========================================
// 4. ADMIN GETS ONE USER BY ID
// ==========================================
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID'
            });
        }

        const result = await pool.query(
            `SELECT
                id,
                name,
                email,
                address,
                role,
                created_at,
                updated_at
             FROM users
             WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User retrieved successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Get user by ID error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve user'
        });
    }
};

// ==========================================
// 5. ADMIN CREATES A NEW STORE
// ==========================================
const createStore = async (req, res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { name, email, address, owner_id } = req.body;
        const normalizedEmail = email.trim().toLowerCase();

        // Check for an existing store email
        const existingStore = await pool.query(
            `SELECT id FROM stores
             WHERE LOWER(email) = $1`,
            [normalizedEmail]
        );

        if (existingStore.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Store email is already registered'
            });
        }

        // Verify that the owner exists and has OWNER role
        const ownerResult = await pool.query(
            `SELECT id FROM users
             WHERE id = $1 AND role = 'OWNER'`,
            [owner_id]
        );

        if (ownerResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Store owner not found. Please provide a valid OWNER user ID.'
            });
        }

        // Insert the new store
        const result = await pool.query(
            `INSERT INTO stores
                (name, email, address, owner_id)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, address, owner_id, created_at`,
            [
                name.trim(),
                normalizedEmail,
                address.trim(),
                owner_id
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Store created successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Create store error:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Store email is already registered'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to create store'
        });
    }
};

// ==========================================
// 6. ADMIN VIEWS, SEARCHES AND SORTS STORES
// ==========================================
const getAllStores = async (req, res) => {
    try {
        const {
            search = '',
            sortBy = 'created_at',
            sortOrder = 'DESC'
        } = req.query;

        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pagination values'
            });
        }

        const allowedSortColumns = {
            name: 's.name',
            email: 's.email',
            address: 's.address',
            average_rating: 'average_rating',
            created_at: 's.created_at'
        };

        if (!allowedSortColumns[sortBy]) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sorting field'
            });
        }

        const order = sortOrder.toUpperCase();

        if (!['ASC', 'DESC'].includes(order)) {
            return res.status(400).json({
                success: false,
                message: 'Sort order must be ASC or DESC'
            });
        }

        const searchTerm = search.trim();

        if (searchTerm.length > 200) {
            return res.status(400).json({
                success: false,
                message: 'Search text cannot exceed 200 characters'
            });
        }

        const searchPattern = searchTerm ? `%${searchTerm}%` : null;

        const whereCondition = `
            WHERE (
                $1::VARCHAR IS NULL
                OR s.name ILIKE $1
                OR s.email ILIKE $1
                OR s.address ILIKE $1
            )
        `;

        const countResult = await pool.query(
            `SELECT COUNT(*)::INTEGER AS total
             FROM stores s
             ${whereCondition}`,
            [searchPattern]
        );

        const totalStores = countResult.rows[0].total;
        const offset = (page - 1) * limit;

        const storesResult = await pool.query(
            `SELECT
                s.id,
                s.name,
                s.email,
                s.address,
                s.owner_id,
                u.name AS owner_name,
                COALESCE(ROUND(AVG(r.rating)::NUMERIC, 2), 0) AS average_rating,
                COUNT(r.id)::INTEGER AS total_ratings,
                s.created_at
             FROM stores s
             JOIN users u ON s.owner_id = u.id
             LEFT JOIN ratings r ON s.id = r.store_id
             ${whereCondition}
             GROUP BY s.id, u.id
             ORDER BY ${allowedSortColumns[sortBy]} ${order}
             LIMIT $2 OFFSET $3`,
            [searchPattern, limit, offset]
        );

        return res.status(200).json({
            success: true,
            message: 'Stores retrieved successfully',
            data: storesResult.rows,
            pagination: {
                totalStores,
                currentPage: page,
                totalPages: Math.ceil(totalStores / limit),
                limit
            }
        });

    } catch (error) {
        console.error('Get stores error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve stores'
        });
    }
};

// ==========================================
// EXPORT ALL CONTROLLER FUNCTIONS
// ==========================================
module.exports = {
    getDashboardStats,
    createUser,
    getAllUsers,
    getUserById,
    createStore,
    getAllStores
};
