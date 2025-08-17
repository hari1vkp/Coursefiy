import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

export interface CourseProgress {
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
}

export interface LessonProgress {
  status: 'not_started' | 'in_progress' | 'completed';
  watch_time: number;
  completed_at?: string;
}

export interface Lesson {
  id: number;
  course_id: number;
  youtube_video_id: string;
  title: string;
  description?: string;
  duration: number;
  thumbnail_url?: string;
  order_index: number;
  progress?: LessonProgress;
  created_at: string;
}

export interface Course {
  id: number;
  title: string;
  description?: string;
  youtube_source_url: string;
  source_type: 'video' | 'playlist';
  lessonCount: number;
  progress: CourseProgress;
  created_at: string;
  updated_at: string;
}

export interface CourseWithLessons extends Course {
  lessons: Lesson[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

class CourseService {
  /**
   * Get all courses for the authenticated user
   */
  async getUserCourses(): Promise<Course[]> {
    try {
      const response = await api.get<ApiResponse<Course[]>>('/courses');
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to fetch courses');
      }
      
      return response.data.data || [];
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error?.message || error.message;
        throw new Error(message);
      }
      throw error;
    }
  }

  /**
   * Get a specific course by ID
   */
  async getCourse(courseId: number): Promise<CourseWithLessons> {
    try {
      const response = await api.get<ApiResponse<CourseWithLessons>>(`/courses/${courseId}`);
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to fetch course');
      }
      
      if (!response.data.data) {
        throw new Error('Course not found');
      }
      
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error?.message || error.message;
        throw new Error(message);
      }
      throw error;
    }
  }

  /**
   * Create a new course from YouTube URL
   */
  async createCourse(url: string): Promise<Course> {
    try {
      const response = await api.post<ApiResponse<Course>>('/courses', { url });
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to create course');
      }
      
      if (!response.data.data) {
        throw new Error('Course creation failed');
      }
      
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error?.message || error.message;
        throw new Error(message);
      }
      throw error;
    }
  }

  /**
   * Delete a course
   */
  async deleteCourse(courseId: number): Promise<void> {
    try {
      const response = await api.delete<ApiResponse<void>>(`/courses/${courseId}`);
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to delete course');
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error?.message || error.message;
        throw new Error(message);
      }
      throw error;
    }
  }
}

export const courseService = new CourseService();
export default courseService;