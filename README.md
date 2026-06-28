# Project & Task Management API

A RESTful API for managing projects and their tasks, built with Node.js and Express.
Each authenticated user can create projects, and each project can contain multiple tasks
with status, priority, and due date tracking.

## Features

- **Authentication & Authorization**
  - User registration with hashed passwords (bcrypt)
  - JWT-based login
  - Route protection middleware (`protect`)
  - Role-based access control (`admin` / `member`)
- **Projects**
  - Create, read, update, delete projects
  - Projects are scoped to the authenticated user (ownership enforced on every endpoint)
- **Tasks**
  - Create, read, update, delete tasks under a project
  - Filter tasks by `status` (`Pending`, `In Progress`, `Done`) and `priority` (`Low`, `Medium`, `High`)
  - Ownership of the parent project is enforced before any task operation
- **Cross-cutting**
  - Centralized error handling with proper HTTP status codes
  - Input validation on every endpoint (`express-validator`)
  - Pagination, sorting, field limiting, and keyword search on list endpoints
  - Security middlewares: `cors`, `compression`, `express-mongo-sanitize`, `express-rate-limit`

## Tech Stack

| Category        | Technology                          |
|------------------|--------------------------------------|
| Runtime          | Node.js (v18+)                      |
| Framework        | Express.js                      |
| Database         | MongoDB                             |
| ODM              | Mongoose                            |
| Authentication   | JWT (jsonwebtoken)                  |
| Password Hashing | bcrypt                              |
| Validation       | express-validator                   |
| Security         | express-mongo-sanitize, express-rate-limit, cors, compression |
| Logging          | morgan (development only)           |

## Project Structure

```
.
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   ├── errorMiddleware.js    # Global error handler
│   └── validatorMiddleware.js
├── models/
│   ├── userModel.js
│   ├── projectModel.js
│   └── taskModel.js
├── services/              # Auth & Projects & Tasks business logic
│   └── authService.js  # Auth business logic (signup, login, protect, allowedTo)
│   ├── projectService.js
│   └── taskService.js
├── routes/
│   ├── index.js               # Mounts all routes
│   ├── authRoutes.js
│   ├── projectRoutes.js
│   └── taskRoutes.js
├── utils/
│   ├── apiError.js
│   ├── apiFeatures.js
│   ├── createtoken.js
│   └── validators/
│       ├── authValidator.js
│       ├── projectValidator.js
│       └── taskValidator.js
├── .env.example
├── server.js                  # App entry point
└── README.md
```

> **Note:** Authentication logic lives under `services/authService.js` (signup, login, `protect`,
> `allowedTo`), while Projects and Tasks follow a more traditional `controller` naming. Functionally
> both layers play the same role (route → controller/service → model), there is no behavioral difference.

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB running locally or a MongoDB Atlas connection string

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd project-management-api

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example config.env
# then edit config.env with your own values

# 4. Run the server
npm run start:dev   # development (with morgan logging)
# or
npm run start:prod           # production
```

The server will start on the port defined in `config.env` (default: `8000`).

### Environment Variables

See [`.env.example`](./.env.example) for the full list. Copy it to `config.env` and fill in your
own values:

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Port the server listens on |
| `DB_URI` | MongoDB connection string |
| `JWT_SECRET_KEY` | Secret used to sign JWT tokens |
| `JWT_EXPIRE_TIME` | Token expiration (e.g. `90d`) |


### Seeding the Database (optional)

A seed script is provided to create a sample admin user, a project, and a few tasks for quick
testing. Run:

```bash
node seed/seed.js
```

This will connect to the database defined in `config.env` and insert sample data
(see `seed/seed.js` for the exact records created).

## API Endpoints

### Auth — `/api/auth`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/signup` | Register a new user | Public |
| POST | `/login` | Login, returns JWT | Public |

### Projects — `/api/projects`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/` | Create a project | Required |
| GET | `/` | Get all projects for the logged-in user (supports pagination, sort, search) | Required |
| GET | `/:id` | Get a single project | Required (owner only) |
| PUT | `/:id` | Update a project | Required (owner only) |
| DELETE | `/:id` | Delete a project | Required (owner only) |

### Tasks

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/projects/:projectId/tasks` | Create a task under a project | Required (project owner only) |
| GET | `/api/projects/:projectId/tasks` | Get all tasks for a project (supports `?status=` and `?priority=` filters, pagination, sort) | Required (project owner only) |
| GET | `/api/tasks/:id` | Get a single task | Required (project owner only) |
| PUT | `/api/tasks/:id` | Update a task (including status) | Required (project owner only) |
| DELETE | `/api/tasks/:id` | Delete a task | Required (project owner only) |

#### Example: filtering tasks

```
GET /api/projects/:projectId/tasks?status=Done
GET /api/projects/:projectId/tasks?priority=High
GET /api/projects/:projectId/tasks?status=In Progress&priority=Medium&page=2&limit=5
```

## Authentication Flow

1. `POST /api/auth/signup` → creates a user, password is hashed with bcrypt before saving.
2. `POST /api/auth/login` → validates credentials, returns a signed JWT.
3. For every other endpoint, send the token in the `Authorization` header:
   ```
   Authorization: Bearer <token>
   ```
4. The `protect` middleware verifies the token, loads the user, and attaches it to `req.user`.

## Error Handling

All errors are returned in a consistent JSON shape:

```json
{
  "status": "error",
  "message": "No project found with id: 64f1c2..."
}
```

Validation errors (from `express-validator`) are returned as:

```json
{
  "errors": [
    { "msg": "Project title is required", "path": "title", "location": "body" }
  ]
}
```

## Notes on Implementation

- MongoDB/Mongoose is used instead of a SQL database, so there are no traditional migrations;
  a `seed.js` script is provided instead to populate sample data.
- Ownership checks (a user can only access their own projects, and tasks under their own projects)
  are enforced at the controller level on every read/update/delete operation.
- `ApiFeatures` (in `utils/apiFeatures.js`) is a reusable helper used by both Projects and Tasks
  list endpoints to handle filtering, sorting, field selection, keyword search, and pagination.
- `express-mongo-sanitize` was replaced with `@exortek/express-mongo-sanitize` because the original
  package is unmaintained and incompatible with Express 5's read-only `req.query`. The project
  currently pins `express@4` for broader middleware compatibility.

## License

ISC
