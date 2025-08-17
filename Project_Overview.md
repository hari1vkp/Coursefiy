# Project Overview

This document provides a comprehensive overview of the Courseify project, including its design, requirements, and implementation plan.

## Design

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
```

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

## Requirements

# Requirements Document

## Introduction

Courseify is an online learning platform that enables users to automatically create structured courses from existing YouTube content. The platform allows users to input YouTube video URLs or playlist URLs to generate organized learning experiences. Users can track their progress through courses, manage their course library, reorder lessons within courses, and maintain their learning data through secure user authentication.

## Requirements

### Requirement 1

**User Story:** As a learner, I want to create an account and securely log in, so that my course progress and data are protected and persistent across sessions.

#### Acceptance Criteria

1. WHEN a new user visits the platform THEN the system SHALL provide registration functionality with email and password
2. WHEN a user registers THEN the system SHALL validate email format and password strength requirements
3. WHEN a user attempts to log in with valid credentials THEN the system SHALL authenticate them and create a secure session
4. WHEN a user attempts to log in with invalid credentials THEN the system SHALL reject the login and display an appropriate error message
5. WHEN an authenticated user closes their browser THEN the system SHALL maintain their session for a reasonable duration
6. WHEN a user logs out THEN the system SHALL terminate their session and redirect to the login page

### Requirement 2

**User Story:** As a learner, I want to create a course from a single YouTube video URL, so that I can structure my learning around specific video content.

#### Acceptance Criteria

1. WHEN a user provides a valid YouTube video URL THEN the system SHALL extract video metadata including title, description, and duration
2. WHEN video metadata is extracted THEN the system SHALL create a new course with the video as a single lesson
3. WHEN a course is created from a video THEN the system SHALL associate it with the authenticated user's account
4. WHEN an invalid YouTube URL is provided THEN the system SHALL display an error message and not create a course
5. WHEN video extraction fails THEN the system SHALL handle the error gracefully and inform the user

### Requirement 3

**User Story:** As a learner, I want to create a course from a YouTube playlist URL, so that I can automatically structure multi-lesson courses from existing playlists.

#### Acceptance Criteria

1. WHEN a user provides a valid YouTube playlist URL THEN the system SHALL extract all videos from the playlist
2. WHEN playlist videos are extracted THEN the system SHALL create a course with each video as a separate lesson in playlist order
3. WHEN a playlist course is created THEN the system SHALL preserve the original video order as lesson sequence
4. WHEN an invalid playlist URL is provided THEN the system SHALL display an error message and not create a course
5. WHEN playlist extraction fails THEN the system SHALL handle the error gracefully and inform the user
6. WHEN a playlist contains private or unavailable videos THEN the system SHALL skip those videos and continue with available content

### Requirement 4

**User Story:** As a learner, I want to view and manage my course library, so that I can easily access and organize my learning content.

#### Acceptance Criteria

1. WHEN a user accesses their dashboard THEN the system SHALL display all courses associated with their account
2. WHEN displaying courses THEN the system SHALL show course title, creation date, lesson count, and progress status
3. WHEN a user selects a course THEN the system SHALL display the course details and lesson list
4. WHEN a user wants to delete a course THEN the system SHALL remove the course and all associated progress data
5. WHEN a user deletes a course THEN the system SHALL confirm the action before permanent deletion

### Requirement 5

**User Story:** As a learner, I want to reorder lessons within my courses, so that I can customize the learning sequence to match my preferences.

#### Acceptance Criteria

1. WHEN a user views a course's lessons THEN the system SHALL provide drag-and-drop functionality for reordering
2. WHEN a user reorders lessons THEN the system SHALL save the new sequence immediately
3. WHEN lessons are reordered THEN the system SHALL update lesson numbering to reflect the new order
4. WHEN reordering fails THEN the system SHALL revert to the previous order and display an error message
5. WHEN a course has only one lesson THEN the system SHALL disable reordering functionality

### Requirement 6

**User Story:** As a learner, I want to track my progress through courses, so that I can monitor my learning advancement and resume where I left off.

#### Acceptance Criteria

1. WHEN a user starts watching a lesson THEN the system SHALL mark the lesson as "in progress"
2. WHEN a user completes a lesson THEN the system SHALL mark the lesson as "completed" and update course progress
3. WHEN a user returns to a course THEN the system SHALL display their current progress percentage
4. WHEN all lessons in a course are completed THEN the system SHALL mark the entire course as "completed"
5. WHEN a user views their dashboard THEN the system SHALL display progress indicators for all courses
6. WHEN a user accesses a lesson THEN the system SHALL remember and resume from their last position if applicable

### Requirement 7

**User Story:** As a learner, I want to access lesson content directly, so that I can watch YouTube videos within the platform interface.

#### Acceptance Criteria

1. WHEN a user selects a lesson THEN the system SHALL display the embedded YouTube video player
2. WHEN a video is displayed THEN the system SHALL show lesson title and description
3. WHEN a user watches a video THEN the system SHALL track viewing progress for completion status
4. WHEN a video fails to load THEN the system SHALL provide a direct link to the YouTube video
5. WHEN a user navigates between lessons THEN the system SHALL provide clear navigation controls

## Implementation Plan

# Implementation Plan

- [x] 1. Set up basic project structure

  - Initialize React project with basic TypeScript setup
  - Create Node.js/Express backend with basic configuration
  - Set up SQLite database for simplicity
  - Install essential dependencies (Express, React, JWT, bcrypt)
  - _Requirements: All requirements depend on project setup_

- [x] 2. Create simple database schema

  - Create basic database tables: users, courses, lessons, progress
  - Write simple database connection and query functions
  - Create basic data models for User, Course, Lesson
  - _Requirements: 1.1, 2.1, 3.1, 4.1, 6.1_

- [x] 3. Build basic authentication

  - Create user registration with email and password

  - Implement login with JWT token
  - Add simple authentication middleware
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 4. Create YouTube URL processing

  - Build function to extract video ID from YouTube URLs
  - Create function to get basic video info (title, duration)
  - Add simple playlist processing for multiple videos
  - Handle basic URL validation
  - _Requirements: 2.1, 2.2, 3.1, 3.2_

- [ ] 5. Build course management API

  - Create endpoint to add course from YouTube URL
  - Build endpoint to list user's courses

  - Add endpoint to delete courses
  - Create simple lesson reordering endpoint
  - _Requirements: 2.1, 3.1, 4.1, 4.4, 5.1, 5.2_

- [x] 6. Add basic progress tracking

  - Create endpoint to mark lessons as completed
  - Build simple progress calculation
  - Add endpoint to get course progress
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 7. Create login/register pages

  - Build simple login form
  - Create basic registration form
  - Add basic form validation
  - _Requirements: 1.1, 1.2, 1.3_
-

- [x] 8. Build course creation page

  - Create form to input YouTube URL
  - Add basic loading state during course creation
  - Show success/error messages
  - _Requirements: 2.1, 3.1_
-

- [x] 9. Create course dashboard

  - Display list of user's courses
  - Show basic course info and progress
  - Add delete course functionality
  - _Requirements: 4.1, 4.2, 4.4_
-

- [x] 10. Build course viewer

give

  - Create page to view course lessons
  - Add simple lesson reordering (up/down buttons)
  - Show lesson titles and basic info
  - _Requirements: 5.1, 5.2, 7.1_

- [x] 11. Add video player

  - Embed YouTube videos in lesson view
  - Add basic progress tracking when watching
  - Create simple lesson navigation (next/previous)
  - _Requirements: 7.1, 7.2, 6.1, 6.2_

- [x] 12. Connect everything with routing

  - Set up basic React Router
  - Add protected routes for authenticated pages
  - Create simple navigation between pages
  - _Requirements: All requirements need navigation_
