# Courseify: Project Overview and Use Cases

## What is Courseify?

Courseify is a web application designed for learners who want to create structured educational courses from YouTube content. It allows you to take any YouTube video or playlist and transform it into a course with trackable progress. This platform is perfect for self-directed learners who want to organize their learning journey and keep all their educational content in one place.

## Why Use Courseify? (Use Cases)

- **Transform YouTube into a Learning Platform:** YouTube is a vast resource for learning, but it lacks the structure of a traditional learning environment. Courseify bridges this gap by allowing you to create a structured curriculum from YouTube's content.

- **Create Personalized Learning Paths:** You are not limited to a single playlist or channel. You can create a course by adding individual videos from various sources, allowing you to build a personalized learning path tailored to your specific needs and interests.

- **Track Your Learning Progress:** Courseify allows you to track your progress through your courses. You can see which lessons you have completed, what you are currently watching, and how far you are in a course. This helps you stay motivated and organized in your learning.

- **Centralize Your Learning:** Instead of having a scattered list of saved videos or playlists on YouTube, Courseify allows you to organize all your learning content into a personal library of courses. This makes it easier to manage and revisit your learning materials.

- **Reorder and Customize:** You can reorder the lessons within your courses to fit your preferred learning flow. This flexibility allows you to adapt your learning experience as you go.

- **Distraction-Free Learning:** By embedding the YouTube videos directly into the platform, it removes the distracting elements of the YouTube interface, such as recommended videos, comments, and other clutter. This helps you focus on the learning content.

- **Ad-Free Experience:** The embedded player on the platform provides an ad-free viewing experience, allowing you to learn without interruptions.

## Technology Stack

Courseify is built with a modern and robust technology stack:

### Frontend

- **React:** A popular JavaScript library for building user interfaces.
- **TypeScript:** Adds static typing to JavaScript for improved code quality and maintainability.
- **React Router:** For handling navigation within the application.
- **Axios:** A promise-based HTTP client for making requests to the backend.
- **Tailwind CSS:** A utility-first CSS framework for rapid UI development.

### Backend

- **Node.js & Express.js:** A JavaScript runtime and web framework for building the server-side application.
- **TypeScript:** Used for type safety in the backend code.
- **JWT (JSON Web Tokens):** For secure user authentication.
- **bcrypt:** For hashing passwords securely.
- **Joi:** For robust data validation.

### Database

- **SQLite:** A self-contained, serverless, zero-configuration, transactional SQL database engine.
- **Prisma:** A next-generation ORM for Node.js and TypeScript that simplifies database access.

### External APIs

- **YouTube Data API v3:** To fetch video and playlist information from YouTube.
