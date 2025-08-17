# Design Document

## Overview

Courseify is a full-stack web application that transforms YouTube content into structured learning experiences. The platform consists of a React-based frontend, Node.js/Express backend, and PostgreSQL database. The system integrates with the YouTube Data API v3 to extract video and playlist metadata, implements JWT-based authentication for user security, and provides a responsive interface for course management and progress tracking.

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Frontend (React)"
        A[Authentication Pages]
        B[Dashboard]
        C[Course Creation]
        D[Course Viewer]
        E[Progress Tracker]
    end
    
    subgraph "Backend (Node.js/Express)"
        F[Auth Controller]
        G[Course Controller]
        H[YouTube Service]
        I[Progress Service]
        J[Middleware]
    end
    
    subgraph "External Services"
        K[YouTube Data API v3]
    end
    
    subgraph "Database (PostgreSQL)"
        L[Users Table]
        M[Courses Table]
        N[Lessons Table]
        O[Progress Table]
    end
    
    A --> F
    B --> G
    C --> G
    C --> H
    D --> G
    D --> I
    E --> I
    
    F --> L
    G --> M
    G --> N
    H --> K
    I --> O
    
    J --> F
    J --> G
    J --> I
</mermaid>

### Technology Stack

**Frontend:**
- React 18 with TypeScript
- React Router for navigation
- Axios for API communication
- Tailwind CSS for styling
- React DnD for drag-and-drop lesson reordering

**Backend:**
- Node.js with Express.js
- TypeScript for type safety
- JWT for authentication
- bcrypt for password hashing
- Joi for request validation

**Database:**
- PostgreSQL for relational data storage
- Prisma ORM for database operations

**External APIs:**
- YouTube Data API v3 for video/playlist metadata

## Components and Interfaces

### Frontend Components

#### Authentication Components
- `LoginForm`: Handles user login with email/password validation
- `RegisterForm`: Manages user registration with form validation
- `ProtectedRoute`: HOC for route protection based on authentication status

#### Dashboard Components
- `CourseGrid`: Displays user's course library with progress indicators
- `CourseCard`: Individual course display with metadata and actions
- `ProgressBar`: Visual progress indicator for courses and lessons

#### Course Management Components
- `CourseCreator`: Form for creating courses from YouTube URLs
- `LessonList`: Draggable list of lessons with reordering capability
- `VideoPlayer`: Embedded YouTube player with progress tracking
- `CourseViewer`: Main interface for consuming course content

### Backend API Endpoints

#### Authentication Routes
```typescript
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET /api/auth/me
```

#### Course Management Routes
```typescript
GET /api/courses - Get user's courses
POST /api/courses - Create course from YouTube URL
GET /api/courses/:id - Get specific course details
PUT /api/courses/:id - Update course metadata
DELETE /api/courses/:id - Delete course
PUT /api/courses/:id/lessons/reorder - Reorder lessons
```

#### Progress Tracking Routes
```typescript
GET /api/progress/:courseId - Get course progress
PUT /api/progress/:courseId/:lessonId - Update lesson progress
POST /api/progress/:courseId/:lessonId/complete - Mark lesson complete
```

### YouTube Service Interface

```typescript
interface YouTubeService {
  extractVideoMetadata(url: string): Promise<VideoMetadata>
  extractPlaylistMetadata(url: string): Promise<PlaylistMetadata>
  validateVideoUrl(url: string): boolean
  validatePlaylistUrl(url: string): boolean
}

interface VideoMetadata {
  id: string
  title: string
  description: string
  duration: number
  thumbnailUrl: string
}

interface PlaylistMetadata {
  id: string
  title: string
  description: string
  videos: VideoMetadata[]
}
```

## Data Models

### Database Schema

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  youtube_source_url VARCHAR(500) NOT NULL,
  source_type VARCHAR(20) NOT NULL, -- 'video' or 'playlist'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Lessons table
CREATE TABLE lessons (
  id SERIAL PRIMARY KEY,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  youtube_video_id VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  duration INTEGER, -- in seconds
  thumbnail_url VARCHAR(500),
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Progress tracking table
CREATE TABLE lesson_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER REFERENCES lessons(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'not_started', -- 'not_started', 'in_progress', 'completed'
  watch_time INTEGER DEFAULT 0, -- seconds watched
  completed_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, lesson_id)
);
```

### TypeScript Interfaces

```typescript
interface User {
  id: number
  email: string
  createdAt: Date
  updatedAt: Date
}

interface Course {
  id: number
  userId: number
  title: string
  description?: string
  youtubeSourceUrl: string
  sourceType: 'video' | 'playlist'
  lessons: Lesson[]
  progress?: CourseProgress
  createdAt: Date
  updatedAt: Date
}

interface Lesson {
  id: number
  courseId: number
  youtubeVideoId: string
  title: string
  description?: string
  duration: number
  thumbnailUrl?: string
  orderIndex: number
  progress?: LessonProgress
  createdAt: Date
}

interface LessonProgress {
  id: number
  userId: number
  lessonId: number
  status: 'not_started' | 'in_progress' | 'completed'
  watchTime: number
  completedAt?: Date
  updatedAt: Date
}

interface CourseProgress {
  totalLessons: number
  completedLessons: number
  progressPercentage: number
  lastAccessedLesson?: Lesson
}
```

## Error Handling

### Frontend Error Handling
- Global error boundary for React component errors
- API error interceptors with user-friendly messages
- Form validation with real-time feedback
- Network error handling with retry mechanisms
- YouTube API quota exceeded handling

### Backend Error Handling
- Centralized error middleware for consistent error responses
- YouTube API error handling (invalid URLs, private videos, quota limits)
- Database connection error handling
- JWT token validation and expiration handling
- Input validation errors with detailed messages

### Error Response Format
```typescript
interface ErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: any
  }
}
```

## Testing Strategy

### Frontend Testing
- **Unit Tests**: Component testing with React Testing Library
- **Integration Tests**: API integration testing with Mock Service Worker
- **E2E Tests**: Critical user flows with Cypress
- **Accessibility Tests**: WCAG compliance testing

### Backend Testing
- **Unit Tests**: Service and utility function testing with Jest
- **Integration Tests**: API endpoint testing with supertest
- **Database Tests**: Repository pattern testing with test database
- **YouTube API Tests**: Mocked external API responses

### Test Coverage Goals
- Minimum 80% code coverage for critical paths
- 100% coverage for authentication and security functions
- Integration tests for all API endpoints
- E2E tests for core user journeys (registration, course creation, progress tracking)

### Testing Environment
- Separate test database with seed data
- Mocked YouTube API responses for consistent testing
- CI/CD pipeline with automated test execution
- Performance testing for video metadata extraction

## Security Considerations

### Authentication Security
- JWT tokens with reasonable expiration times
- Secure password hashing with bcrypt
- Rate limiting on authentication endpoints
- HTTPS enforcement in production

### Data Protection
- User data isolation (users can only access their own courses)
- Input sanitization and validation
- SQL injection prevention through parameterized queries
- XSS protection through proper data encoding

### API Security
- YouTube API key protection through environment variables
- Request rate limiting to prevent abuse
- CORS configuration for frontend-backend communication
- API endpoint authentication middleware