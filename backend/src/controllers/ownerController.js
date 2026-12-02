
const pool = require('../config/db');

// Owner Dashboard
const getOwnerDashboard = async (req, res) => {
    try {
        const storesResult = await pool.query(
            `SELECT
                s.id,
                s.name,
                s.email,
                s.address,
                COALESCE(
                    ROUND(AVG(r.rating)::NUMERIC, 2),
                    0
                ) AS average_rating,
                COUNT(r.id)::INTEGER AS total_ratings
             FROM stores s
             LEFT JOIN ratings r ON r.store_id = s.id
             WHERE s.owner_id = $1
             GROUP BY s.id
             ORDER BY s.created_at DESC`,
            [req.user.id]
        );

        const stores = storesResult.rows;

        let ratings = [];

        if (stores.length > 0) {
            const storeIds = stores.map(store => store.id);

            const ratingsResult = await pool.query(
                `SELECT
                    r.id,
                    r.store_id,
                    r.rating,
                    r.created_at,
                    u.id AS user_id,
                    u.name AS user_name,
                    u.email AS user_email
                 FROM ratings r
                 JOIN users u ON r.user_id = u.id
                 WHERE r.store_id = ANY($1::bigint[])
                 ORDER BY r.created_at DESC`,
                [storeIds]
            );

            ratings = ratingsResult.rows;
        }

        const storeData = stores.map(store => ({
            ...store,
            ratings: ratings.filter(
                rating => rating.store_id === store.id
            )
        }));

        const totalRatings = stores.reduce(
            (total, store) => total + Number(store.total_ratings),
            0
        );

        res.status(200).json({
            success: true,
            message: 'Owner dashboard retrieved successfully',
            data: {
                totalStores: stores.length,
                totalRatings,
                stores: storeData
            }
        });

    } catch (error) {
        console.error('Owner dashboard error:', error);

        res.status(500).json({
            success: false,
            message: 'Server error while retrieving owner dashboard'
        });
    }
};


// Get all ratings for the logged-in owner's stores
const getOwnerRatings = async (req, res) => {
    try {
        const ratingsResult = await pool.query(
            `SELECT
                r.id,
                r.store_id,
                s.name AS store_name,
                r.rating,
                r.created_at,
                u.id AS user_id,
                u.name AS user_name,
                u.email AS user_email
             FROM ratings r
             JOIN stores s ON r.store_id = s.id
             JOIN users u ON r.user_id = u.id
             WHERE s.owner_id = $1
             ORDER BY r.created_at DESC`,
            [req.user.id]
        );

        res.status(200).json({
            success: true,
            message: 'Owner ratings retrieved successfully',
            data: ratingsResult.rows
        });

    } catch (error) {
        console.error('Owner ratings error:', error);

        res.status(500).json({
            success: false,
            message: 'Server error while retrieving owner ratings'
        });
    }
};


module.exports = {
    getOwnerDashboard,
    getOwnerRatings
};
