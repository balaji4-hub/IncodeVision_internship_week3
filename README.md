# TaskLayer — To-Do Web App

A full-stack To-Do application built with React, Vite, Tailwind CSS, Express, and MongoDB (Mongoose).

## Features

- Create tasks with a title, optional description, and priority (`low`, `medium`, `high`)
- Edit existing tasks and toggle completion status
- Filter tasks by `All`, `Active`, and `Completed` with live counts
- Delete individual tasks or clear all completed tasks at once
- Live API sync status indicator (`Synced`, `Syncing`, `Offline`) with error handling and retry

## Project Structure

```text
├── backend/
│   ├── models/Task.js         # Mongoose schema for tasks
│   ├── routes/taskRoutes.js   # REST API routes (/api/tasks)
│   ├── .env.example           # Environment variable template
│   ├── package.json
│   └── server.js              # Express server & MongoDB connection
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── FilterBar.jsx
    │   │   ├── TaskForm.jsx
    │   │   └── TaskItem.jsx
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- A MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/balaji4-hub/IncodeVision_internship_week3.git
cd IncodeVision_internship_week3
```

### 2. Backend setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your MongoDB connection string:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
```

Start the backend server:

```bash
npm run dev    # with nodemon (auto-restart)
# or
npm start      # with node
```

The API runs on `http://localhost:5000`.

### 3. Frontend setup

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

> Note: The frontend calls `http://localhost:5000/api/tasks` directly (`frontend/src/App.jsx`), so make sure the backend is running on port `5000`.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks?filter=all\|active\|completed` | List tasks (newest first) |
| `POST` | `/api/tasks` | Create a task (`title`, optional `description`, `priority`) |
| `PUT` | `/api/tasks/:id` | Update `title`, `description`, `priority`, or `completed` |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID |
