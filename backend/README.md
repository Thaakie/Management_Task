# Academic Task API

Simple Node.js + Express.js API for an academic task management system using PostgreSQL.

## Project structure

```text
backend/
|-- database/
|   `-- schema.sql
|-- src/
|   |-- config/
|   |   `-- db.js
|   |-- controllers/
|   |   |-- groupsController.js
|   |   |-- tasksController.js
|   |   `-- usersController.js
|   |-- middlewares/
|   |   `-- errorHandler.js
|   |-- routes/
|   |   |-- groupRoutes.js
|   |   |-- taskRoutes.js
|   |   `-- userRoutes.js
|   |-- services/
|   |   `-- priorityService.js
|   |-- utils/
|   |   `-- asyncHandler.js
|   |-- app.js
|   `-- server.js
|-- .env.example
|-- package.json
`-- README.md
```

## Quick start

1. Create a PostgreSQL database named `academic_tasks`.
2. Run the SQL in [database/schema.sql](./database/schema.sql).
3. Copy `.env.example` and set your PostgreSQL credentials in your shell.
4. Start the API:

```bash
npm install
npm run start
```

Base URL: `http://localhost:3000/api`

## Database schema

The full schema is in [database/schema.sql](./database/schema.sql). It contains:

- `groups`
- `users`
- `tasks`

Main task fields:

- `title`
- `description`
- `deadline`
- `difficulty`
- `duration`
- `status`
- `assigned_user_id`

## Routes

### Tasks

- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

### Users

- `GET /api/users`
- `GET /api/users/:id`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

### Groups

- `GET /api/groups`
- `GET /api/groups/:id`
- `POST /api/groups`
- `PUT /api/groups/:id`
- `DELETE /api/groups/:id`

## Priority scoring

Priority is calculated from:

- deadline urgency
- difficulty level (`1-5`)
- duration estimate

Returned in every task response as:

```json
{
  "priority_score": 91,
  "priority_label": "High"
}
```

Tasks are automatically sorted by `priority_score` from highest to lowest in `GET /api/tasks`.

## Example API responses

### `GET /api/tasks`

```json
[
  {
    "id": 2,
    "title": "Finish database report",
    "description": "Complete ERD and normalization report",
    "deadline": "2026-05-05T09:00:00.000Z",
    "difficulty": 5,
    "duration": 6,
    "status": "in_progress",
    "assigned_user_id": 1,
    "assigned_user_name": "Alya Putri",
    "priority_score": 98,
    "priority_label": "High",
    "created_at": "2026-05-03T10:00:00.000Z",
    "updated_at": "2026-05-03T10:00:00.000Z"
  },
  {
    "id": 1,
    "title": "Prepare presentation slides",
    "description": "Slides for software engineering class",
    "deadline": "2026-05-10T09:00:00.000Z",
    "difficulty": 3,
    "duration": 2,
    "status": "pending",
    "assigned_user_id": 2,
    "assigned_user_name": "Bima Prakoso",
    "priority_score": 56,
    "priority_label": "Medium",
    "created_at": "2026-05-03T10:00:00.000Z",
    "updated_at": "2026-05-03T10:00:00.000Z"
  }
]
```

### `POST /api/tasks`

Request body:

```json
{
  "title": "Write API documentation",
  "description": "Document every endpoint for the final project",
  "deadline": "2026-05-08T15:00:00.000Z",
  "difficulty": 4,
  "duration": 3,
  "status": "pending",
  "assigned_user_id": 1
}
```

Response:

```json
{
  "message": "Task created successfully",
  "data": {
    "id": 3,
    "title": "Write API documentation",
    "description": "Document every endpoint for the final project",
    "deadline": "2026-05-08T15:00:00.000Z",
    "difficulty": 4,
    "duration": 3,
    "status": "pending",
    "assigned_user_id": 1,
    "priority_score": 74,
    "priority_label": "Medium",
    "created_at": "2026-05-03T10:12:00.000Z",
    "updated_at": "2026-05-03T10:12:00.000Z"
  }
}
```

### `GET /api/users`

```json
[
  {
    "id": 1,
    "name": "Alya Putri",
    "email": "alya@example.com",
    "group_id": 1,
    "group_name": "Web Programming Team",
    "created_at": "2026-05-03T09:30:00.000Z"
  }
]
```

### `GET /api/groups`

```json
[
  {
    "id": 1,
    "name": "Web Programming Team",
    "description": "Final project group for semester 4",
    "created_at": "2026-05-03T09:00:00.000Z"
  }
]
```
