# TaskMaster API

TaskMaster is a backend for a to-do app.
Users can sign up, log in, create projects, and add tasks to their projects.
Each user can only see and change their own projects and tasks.

## Tools Used
- Node.js and Express (server and routes)
- MongoDB and Mongoose (database)
- bcrypt (hides passwords)
- JSON Web Token (JWT) (keeps users logged in)

## How to Run
1. Install packages:
  
   npm install
 
2. Make a `.env` file in the main folder:
   
   PORT=3001
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=any_long_random_text
  
3. Start the server:
   `
   npm run dev
   ```

## Folders
| Folder / File | What it does |
|---|---|
| `config/` | Connects to MongoDB |
| `models/` | Shapes of the data: User, Project, Task |
| `middleware/` | Checks the login token |
| `routes/api/` | All the API routes |
| `utils/` | Helper code for tokens and ownership checks |
| `server.js` | Starts the app |

## Data
- **User**: username, email (must be unique), password (saved as a hash)
- **Project**: name, description, user (the owner)
- **Task**: title, description, status (`To Do`, `In Progress`, `Done`), project (the project it belongs to)

One user has many projects. One project has many tasks.

## Routes

### Users (no login needed)
| Method | Route | What it does |
|---|---|---|
| POST | /api/users/register | Sign up |
| POST | /api/users/login | Log in and get a token |

### Projects (login needed)
| Method | Route | What it does |
|---|---|---|
| POST | /api/projects | Make a new project |
| GET | /api/projects | See all my projects |
| GET | /api/projects/:id | See one project |
| PUT | /api/projects/:id | Change a project |
| DELETE | /api/projects/:id | Delete a project and its tasks |

### Tasks (login needed)
| Method | Route | What it does |
|---|---|---|
| POST | /api/projects/:projectId/tasks | Add a task to a project |
| GET | /api/projects/:projectId/tasks | See all tasks in a project |
| PUT | /api/tasks/:taskId | Change a task |
| DELETE | /api/tasks/:taskId | Delete a task |

## How to Send the Token
After logging in, add this header to every project and task request:

Authorization: Bearer <your token>


## Security Rules
- No token → **401 Unauthorized**
- Trying to use someone else's project or task → **403 Forbidden**
- Item does not exist → **404 Not Found**
- Bad input or broken JSON → **400 Bad Request**
- Email already used → **409 Conflict**
