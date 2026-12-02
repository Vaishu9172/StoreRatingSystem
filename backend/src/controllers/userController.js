
const pool = require('../config/db');

// ==========================================
// 1. GET ALL STORES WITH SEARCH AND RATINGS
// ==========================================
const getStores = async (req, res) => {
    try {
        const search = (req.query.search || '').trim();
        const sortBy = req.query.sortBy || 'created_at';
        const sortOrder = (req.query.sortOrder || 'DESC').toUpperCase();

        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);

        const allowedSortFields = [
            'name',
            'address',
            'average_rating',
            'created_at'
        ];

        if (!allowedSortFields.includes(sortBy)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sort field'
            });
        }

        if (!['ASC', 'DESC'].includes(sortOrder)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sort order'
            });
        }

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

        const offset = (page - 1) * limit;

        let whereClause = '';
        const queryValues = [req.user.id];

        if (search) {
            queryValues.push(`%${search}%`);

            whereClause = `
                WHERE s.name ILIKE $2
                OR s.address ILIKE $2
            `;
        }

        let countQuery = 'SELECT COUNT(*) FROM stores s';
        let countValues = [];

        if (search) {
            countQuery += `
                WHERE s.name ILIKE $1
                OR s.address ILIKE $1
            `;

            countValues.push(`%${search}%`);
        }

        const countResult = await pool.query(
            countQuery,
            countValues
        );

        const totalStores = Number(countResult.rows[0].count);

        const limitPosition = queryValues.length + 1;
        const offsetPosition = queryValues.length + 2;

        const storesQuery = `
            SELECT
                s.id,
                s.name,
                s.email,
                s.address,

                COALESCE(
                    (
                        SELECT ROUND(AVG(r.rating)::NUMERIC, 2)
                        FROM ratings r
                        WHERE r.store_id = s.id
                    ),
                    0
                ) AS average_rating,

                (
                    SELECT COUNT(*)::INTEGER
                    FROM ratings r
                    WHERE r.store_id = s.id
                ) AS total_ratings,

                (
                    SELECT r.rating
                    FROM ratings r
                    WHERE r.store_id = s.id
                    AND r.user_id = $1
                ) AS user_rating,

                s.created_at

            FROM stores s
            ${whereClause}

            ORDER BY ${sortBy} ${sortOrder}

            LIMIT $${limitPosition}
            OFFSET $${offsetPosition}
        `;

        queryValues.push(limit, offset);

        const result = await pool.query(
            storesQuery,
            queryValues
        );

        return res.status(200).json({
            success: true,
            message: 'Stores retrieved successfully',
            data: result.rows,
            pagination: {
                totalStores,
                currentPage: page,
                totalPages: Math.ceil(totalStores / limit),
                limit
            }
        });

    } catch (error) {
        console.error('Get stores error:', error);

        return res.status(500).json({
            success: false,
            message: 'Server error while retrieving stores'
        });
    }
};

// ==========================================
// 2. SUBMIT OR UPDATE A STORE RATING
// ==========================================
const submitRating = async (req, res) => {
    try {
        // Accept store ID from URL or request body
        const storeId = Number(
            req.params.id || req.body.store_id
        );

        const rating = Number(req.body.rating);

        // Validate store ID
        if (
            !Number.isInteger(storeId) ||
            storeId < 1
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid store ID'
            });
        }

        // Validate rating
        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be an integer between 1 and 5'
            });
        }

        // Check whether store exists
        const storeResult = await pool.query(
            'SELECT id FROM stores WHERE id = $1',
            [storeId]
        );

        if (storeResult.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Store not found'
            });
        }

        // Insert rating or update existing rating
        const ratingResult = await pool.query(
            `INSERT INTO ratings (user_id, store_id, rating)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, store_id)
             DO UPDATE SET
                rating = EXCLUDED.rating,
                updated_at = CURRENT_TIMESTAMP
             RETURNING id, user_id, store_id, rating, created_at, updated_at`,
            [req.user.id, storeId, rating]
        );

        // Get updated average and total ratings
        const summaryResult = await pool.query(
            `SELECT
                ROUND(AVG(rating)::NUMERIC, 2) AS average_rating,
                COUNT(*)::INTEGER AS total_ratings
             FROM ratings
             WHERE store_id = $1`,
            [storeId]
        );

        return res.status(200).json({
            success: true,
            message: 'Rating submitted successfully',
            data: {
                ...ratingResult.rows[0],
                average_rating: summaryResult.rows[0].average_rating,
                total_ratings: summaryResult.rows[0].total_ratings
            }
        });

    } catch (error) {
        console.error('Submit rating error:', error);

        return res.status(500).json({
            success: false,
            message: 'Server error while submitting rating'
        });
    }
};

// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================
module.exports = {
    getStores,
    submitRating
};
