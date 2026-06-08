# TaskFlow - Scalable REST API with Authentication and RBAC

A full-stack project demonstrating a secure, scalable architecture built with Node.js, Express, PostgreSQL, and React. This application provides a complete solution for task management with JWT authentication and Role-Based Access Control (RBAC).

## Technology Stack

### Backend
- Node.js and Express.js
- PostgreSQL (Hosted on Supabase)
- JSON Web Tokens (JWT) for Authentication
- bcryptjs for Password Hashing
- Zod for Request Validation
- Swagger UI for API Documentation
- CORS, Helmet, and Morgan for Security and Logging

### Frontend
- React.js
- Vite
- Axios for API Communication
- React Router for Navigation
- Custom Context Providers for State Management

## Key Features

- Secure Registration and Login Flow
- Password Hashing and Validation
- JWT Token-based Authentication
- Role-Based Access Control (USER and ADMIN)
- Protected API Routes and Frontend Views
- Full Task CRUD Capabilities (Create, Read, Update, Delete)
- Admin User Management Dashboard
- API Versioning (v1)
- Interactive API Documentation (Swagger)
- Responsive, Accessible, and Modern User Interface
- Global Toast Notification System

## Project Structure

```text
taskflow-project/
├── backend/
│   ├── src/           # Application logic, controllers, and routing
│   ├── scripts/       # Utility scripts (e.g., admin creation)
│   ├── sql/           # Database schemas and migrations
│   ├── .env           # Environment configuration
│   └── package.json
├── frontend/
│   ├── src/           # React components, pages, and API clients
│   ├── .env           # Environment configuration
│   └── package.json
└── README.md
```

## Database Architecture

### Users Table
- id (UUID, Primary Key)
- name (VARCHAR)
- email (VARCHAR, Unique)
- password_hash (TEXT)
- role (VARCHAR, DEFAULT 'USER')
- is_active (BOOLEAN, DEFAULT TRUE)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)

### Tasks Table
- id (UUID, Primary Key)
- title (VARCHAR)
- description (TEXT)
- status (VARCHAR, DEFAULT 'PENDING')
- priority (VARCHAR, DEFAULT 'MEDIUM')
- due_date (DATE)
- user_id (UUID, Foreign Key)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)

## Access Control

### User Role Privileges
- Register and authenticate
- Create new tasks
- View assigned tasks
- Update assigned tasks
- Delete assigned tasks

### Admin Role Privileges
- View all system users
- View all system tasks
- Delete any user account
- Delete any task

## REST API Endpoints

### Authentication Operations
- POST /api/v1/auth/register
- POST /api/v1/auth/login
- GET /api/v1/auth/me

### Task Operations
- GET /api/v1/tasks
- GET /api/v1/tasks/:id
- POST /api/v1/tasks
- PUT /api/v1/tasks/:id
- DELETE /api/v1/tasks/:id

### Administrative Operations
- GET /api/v1/admin/users
- DELETE /api/v1/admin/users/:id

## Local Development Setup

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Environment Configuration

### Backend Configuration (.env)
Required variables:
- PORT
- DATABASE_URL
- JWT_SECRET
- JWT_EXPIRES_IN
- CLIENT_URL
- DB_SSL

### Frontend Configuration (.env)
Required variables:
- VITE_API_URL

## Administrative Setup

To create a sample admin account after initializing the database:
```bash
cd backend
npm run create-admin
```

Default credentials can be configured via environment variables:
- ADMIN_NAME
- ADMIN_EMAIL
- ADMIN_PASSWORD

## API Documentation

Once the backend service is running, interactive documentation is available at:
`http://localhost:5001/api/docs`

## Scalability and Deployment Readiness

This project is structured for high availability and scalability:
- Stateless Architecture: JWT authentication ensures the backend remains stateless, allowing horizontal scaling across multiple instances.
- Database Connection Pooling: PostgreSQL connections are managed efficiently using pg pool, preventing exhaustion during high traffic.
- Validation and Security: Helmet mitigates common web vulnerabilities, while Zod ensures strict payload validation to prevent injection and malformed requests.
- Deployment Environments:
  - Backend is optimized for containerized deployments on platforms like Render or AWS ECS.
  - Frontend is optimized for edge-network distribution via Vercel or Netlify.
  - Database relies on Supabase PostgreSQL for automated backups and scaling capabilities.

For Vercel deployments, set the `VITE_API_URL` environment variable.
For Render deployments, ensure `CLIENT_URL` is configured to match your frontend domain to satisfy CORS policies.
