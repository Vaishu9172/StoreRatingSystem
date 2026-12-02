-- Store Rating System
-- PostgreSQL database schema
-- Creates tables, constraints, and indexes only.
-- Does not insert application data.

CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    address VARCHAR(400) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_user_name
        CHECK (
            CHAR_LENGTH(TRIM(name)) >= 20
            AND CHAR_LENGTH(TRIM(name)) <= 60
        ),

    CONSTRAINT chk_user_address
        CHECK (CHAR_LENGTH(address) <= 400),

    CONSTRAINT chk_user_role
        CHECK (role IN ('ADMIN', 'USER', 'OWNER'))
);

CREATE UNIQUE INDEX uq_users_email_lower
    ON users (LOWER(email));

CREATE INDEX idx_users_name
    ON users (name);

CREATE INDEX idx_users_role
    ON users (role);


CREATE TABLE stores (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(255) NOT NULL,
    address VARCHAR(400) NOT NULL,
    owner_id BIGINT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_store_name
        CHECK (
            CHAR_LENGTH(TRIM(name)) >= 20
            AND CHAR_LENGTH(TRIM(name)) <= 60
        ),

    CONSTRAINT chk_store_address
        CHECK (CHAR_LENGTH(address) <= 400),

    CONSTRAINT fk_store_owner
        FOREIGN KEY (owner_id)
        REFERENCES users(id)
        ON DELETE RESTRICT
);

CREATE UNIQUE INDEX uq_stores_email_lower
    ON stores (LOWER(email));

CREATE INDEX idx_stores_name
    ON stores (name);

CREATE INDEX idx_stores_owner
    ON stores (owner_id);


CREATE TABLE ratings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    store_id BIGINT NOT NULL,
    rating INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_rating_range
        CHECK (rating >= 1 AND rating <= 5),

    CONSTRAINT fk_rating_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_rating_store
        FOREIGN KEY (store_id)
        REFERENCES stores(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_user_store_rating
        UNIQUE (user_id, store_id)
);

CREATE INDEX idx_ratings_store
    ON ratings (store_id);