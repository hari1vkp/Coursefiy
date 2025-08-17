# Courseify

An online learning platform that transforms YouTube videos and playlists into structured courses.

## Features

- Create courses from YouTube videos or playlists
- User authentication and progress tracking
- Lesson reordering and course management
- Embedded video player with progress tracking

## Project Structure

```
courseify/
├── frontend/          # React TypeScript frontend
├── backend/           # Node.js Express backend
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm

### Installation

1. Install all dependencies:
```bash
npm run install:all
```

2. Start the development servers:
```bash
npm run dev
```

This will start:
- Backend API on http://localhost:5000
- Frontend on http://localhost:3000

### Environment Variables

Copy `backend/.env` and update the values:
- `JWT_SECRET`: Secret key for JWT tokens
- `DATABASE_PATH`: Path to SQLite database file

## Development

- Backend: Node.js + Express + SQLite
- Frontend: React + TypeScript + Tailwind CSS
- Authentication: JWT tokens
- Database: SQLite for simplicity