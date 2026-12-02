# Store Rating System

A full-stack web application that allows users to explore stores and submit ratings, store owners to monitor ratings, and administrators to manage users and stores.

## Features

### Admin
- View dashboard statistics.
- Create and manage users.
- View user details.
- Add and view stores.
- Manage different user roles.

### Store Owner
- Access a dedicated owner dashboard.
- View ratings received by their stores.

### User
- Register and log in securely.
- View available stores.
- Submit ratings for stores.
- Update an existing store rating.
- Change account password.

### Security
- JWT-based authentication.
- Role-based access control (Admin, Owner, User).
- Password hashing using bcryptjs.
- Input validation.
- API security headers using Helmet.
- Rate limiting for authentication endpoints.

## Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML, CSS |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Routing | React Router |
| Icons | Lucide React |
| Backend Security | Helmet, express-rate-limit, express-validator |

## Project Structure

```text
StoreRatingSystem/
├── backend/
│   ├── database/
│   │   └── schema.sql
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js and npm
- PostgreSQL
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Vaishu9172/StoreRatingSystem.git
cd StoreRatingSystem
```

### 2. Set Up the PostgreSQL Database

Create a PostgreSQL database:

```sql
CREATE DATABASE store_rating_system;
```

Run the database schema from the backend folder:

```bash
psql -U postgres -d store_rating_system -f database/schema.sql
```

The schema creates the following tables:

- users
- stores
- ratings

### 3. Configure the Backend

Open the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create your local environment file from the example:

```powershell
Copy-Item .env.example .env
```

Update the `.env` file with your PostgreSQL credentials and a strong JWT secret:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_system
DB_USER=your_postgresql_username
DB_PASSWORD=your_postgresql_password
JWT_SECRET=your_long_random_secret
PORT=5000
```

Start the backend server:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 4. Set Up the Frontend

Open another terminal in the project root:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

The frontend API configuration currently points to:

`http://localhost:5000/api`

Keep the backend running while using the frontend locally.

## API Routes

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| PUT | `/api/auth/change-password` | Change password |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Dashboard statistics |
| GET | `/api/admin/users` | View all users |
| GET | `/api/admin/users/:id` | View user details |
| POST | `/api/admin/users` | Create a user |
| GET | `/api/admin/stores` | View all stores |
| POST | `/api/admin/stores` | Create a store |

### Store Owner

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/owner/dashboard` | Owner dashboard |
| GET | `/api/owner/ratings` | View store ratings |

### User

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/user/stores` | View stores |
| POST | `/api/user/ratings` | Submit a rating |

### Store Rating Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stores` | View stores |
| POST | `/api/stores/:id/ratings` | Submit a rating |
| PUT | `/api/stores/:id/ratings` | Update a rating |

Protected routes require authentication and the appropriate user role.

## Database Design

The application uses three main relational tables:

- **Users:** Stores user account details and roles.
- **Stores:** Stores information about stores and their owners.
- **Ratings:** Stores ratings submitted by users for stores.

Each rating is between 1 and 5. A user can have one rating per store.

## Important Notes

- Never upload your actual `.env` file or expose database credentials and JWT secrets.
- The repository includes `.env.example` as a configuration template.
- The frontend currently uses a local backend URL. Update the API base URL before deploying the application to a hosted environment.

## Author

**Vaishu9172**

GitHub: [https://github.com/Vaishu9172](https://github.com/Vaishu9172)

## Repository

[Store Rating System - GitHub](https://github.com/Vaishu9172/StoreRatingSystem)
