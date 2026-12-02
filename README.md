# TaskMaster API

REST API for TaskMaster, a productivity suite. It handles user accounts, projects, and tasks.
Built with Node.js, Express, MongoDB/Mongoose, JWT, and bcrypt.

## Setup
1. `npm install`
2. Create a `.env` file:
   ```
   PORT=3001
   MONGO_URI=mongodb://127.0.0.1:27017/taskmaster
   JWT_SECRET=your_long_random_secret
   ```
3. `npm run dev` (or `npm start`)

## Project Structure
```
config/      database connection
middleware/  JWT authentication middleware
models/      Mongoose schemas (User, Project, Task)
routes/api/  userRoutes, projectRoutes, taskRoutes
utils/       token signing and ownership helper
server.js    entry point
```

## Data Models
- **User**: username, email (unique), password (hashed with bcrypt in a pre-save hook)
- **Project**: name, description, user (ref User, the owner)
- **Task**: title, description, status (`To Do` | `In Progress` | `Done`), project (ref Project)

Relationships: User 1 → N Project 1 → N Task

## Endpoints

### Users (public)
| Method | Route | Description |
|---|---|---|
| POST | /api/users/register | Create an account |
| POST | /api/users/login | Log in and receive a JWT |

### Projects (JWT required, owner only)
| Method | Route | Description |
|---|---|---|
| POST | /api/projects | Create a project |
| GET | /api/projects | List my projects |
| GET | /api/projects/:id | Get one project |
| PUT | /api/projects/:id | Update a project |
| DELETE | /api/projects/:id | Delete a project and its tasks |

### Tasks (JWT required, parent project owner only)
| Method | Route | Description |
|---|---|---|
| POST | /api/projects/:projectId/tasks | Create a task in a project |
| GET | /api/projects/:projectId/tasks | List a project's tasks |
| PUT | /api/tasks/:taskId | Update a task |
| DELETE | /api/tasks/:taskId | Delete a task |

## Authentication
Send the token on protected routes: `Authorization: Bearer <token>`

## Status Codes
- 400: invalid input or id
- 401: missing or invalid token, or bad login
- 403: authenticated, but you don't own the resource
- 404: resource not found
- 409: email already registered
