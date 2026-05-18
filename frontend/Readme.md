# TaskFlow — Scalable REST API with Auth & RBAC

A production-ready full-stack application demonstrating a scalable REST API with JWT authentication, Google OAuth login, role-based access control, and a React frontend for testing APIs.

---

## Tech Stack

**Backend:** Node.js · Express.js · MySQL · JWT · bcrypt · Joi · Google OAuth (google-auth-library)  
**Frontend:** React 18 · Vite · React Router v6 · Axios · React OAuth Google  
**DevTools:** Postman · Winston Logger · Rate Limiting

---

## Project Structure

```
taskflow/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── database/
│   │   ├── schema.sql
│   │   └── migrate.js
│   ├── app.js
│   ├── server.js
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── vite.config.js
│   └── .env.example
│
└── README.md
```

---

## Features Implemented

### Backend
- User registration with bcrypt password hashing
- Email/password login with JWT authentication
- Google OAuth login (ID token verification)
- Role-based access control (user / admin)
- Task CRUD APIs (create, read, update, delete)
- Pagination, filtering, and search
- Secure SQL queries (mysql2 parameterized queries)
- Centralized error handling middleware
- Rate limiting for API protection
- Winston logging for production monitoring

---

### Frontend
- Login / Register pages
- Google Login integration
- Protected routes using JWT
- Dashboard UI for authenticated users
- Task management UI (CRUD integration)
- Auth state persisted via localStorage

---

## Authentication Flow

### Email/Password Login
- User submits credentials
- Password verified using bcrypt
- JWT generated and returned
- Stored in localStorage

### Google Login
- Google credential token received from frontend
- Sent to backend `/auth/google`
- Backend verifies token using Google OAuth client
- User created or fetched
- JWT returned in same format as normal login

---

## Setup (Local)

### Prerequisites
- Node.js ≥ 18
- MySQL 8+

---

### 1. Clone repository

```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow
```

---

### 2. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

---

### 3. Configure environment

**Backend `.env`**
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=taskflow_db

JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12

GOOGLE_CLIENT_ID=your_google_client_id
FRONTEND_URL=http://localhost:5173
```

**Frontend `.env`**
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

---

### 4. Run project

**Backend**
```bash
cd backend
npm run dev
```

**Frontend**
```bash
cd frontend
npm run dev
```

---

## API Base URL

```
/api/v1
```

---

## API Endpoints

### Auth
- POST `/auth/register`
- POST `/auth/login`
- POST `/auth/google`
- GET `/auth/me`

---

### Tasks
- GET `/tasks`
- POST `/tasks`
- GET `/tasks/:id`
- PATCH `/tasks/:id`
- DELETE `/tasks/:id`
- GET `/tasks/stats`

---

### Admin
- GET `/admin/users`
- PATCH `/admin/users/:id/role`
- DELETE `/admin/users/:id`

---

## 📖 API Documentation & Testing

This project provides two production-ready API testing tools:

### 1. Interactive Swagger UI (OpenAPI 3.0)
- URL: `http://localhost:5000/api/docs`
- Fully interactive API explorer
- Request/response models
- JWT authentication support (Bearer token)
- Detailed endpoint documentation with status codes

---

### 2. Postman Collection (Automated)

- File: `backend/taskflow_postman_collection.json`

#### How to Use:
1. Open Postman
2. Click **Import**
3. Select `taskflow_postman_collection.json`
4. Set base environment variables:
   - `{{baseUrl}} = http://localhost:5000/api/v1`
5. Run **Login / Google OAuth Login**
6. JWT token is automatically stored in `{{token}}`
7. All protected APIs work instantly

---

## Security Features

- JWT authentication
- bcrypt password hashing
- Role-based access control
- Input validation (Joi)
- SQL injection protection (parameterized queries)
- Rate limiting middleware
- Google OAuth verification

---

## Database Schema

### Users
- id (UUID)
- name
- email
- password (nullable for Google users)
- role
- google_id
- refresh_token

### Tasks
- id (UUID)
- title
- description
- status
- priority
- user_id
- created_at
- updated_at

---

## Scalability Notes

- Stateless JWT authentication (horizontal scaling ready)
- Modular service-based architecture
- Database supports read replicas
- Logging ready for production tools (Datadog / ELK / CloudWatch)

---

## Known Improvements

- Redis caching for task queries
- Docker production setup
- CI/CD pipeline integration
- Improved frontend auth state management

---

## Author

Built as a Backend Developer Internship Assignment demonstrating scalable backend architecture, authentication systems, and API design.