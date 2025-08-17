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

export interface LessonProgress {
  user_id: number;
  lesson_id: number;
  status: 'not_started' | 'in_progress' | 'completed';
  watch_time: number;
  completed_at?: string;
  updated_at: string;
}

export interface CourseProgress {
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  lastAccessedLesson?: {
    id: number;
    title: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  message?: string;
}

class ProgressService {
  /**
   * Update lesson progress
   */
  async updateLessonProgress(
    lessonId: number, 
    status: 'not_started' | 'in_progress' | 'completed',
    watchTime: number
  ): Promise<LessonProgress> {
    try {
      const response = await api.put<ApiResponse<LessonProgress>>(
        `/progress/lesson/${lessonId}`,
        {
          status,
          watch_time: watchTime
        }
      );
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to update progress');
      }
      
      if (!response.data.data) {
        throw new Error('Progress update failed');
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
   * Mark lesson as completed
   */
  async markLessonCompleted(lessonId: number): Promise<LessonProgress> {
    try {
      const response = await api.post<ApiResponse<LessonProgress>>(
        `/progress/lesson/${lessonId}/complete`
      );
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to mark lesson as completed');
      }
      
      if (!response.data.data) {
        throw new Error('Failed to mark lesson as completed');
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
   * Get lesson progress
   */
  async getLessonProgress(lessonId: number): Promise<LessonProgress> {
    try {
      const response = await api.get<ApiResponse<LessonProgress>>(
        `/progress/lesson/${lessonId}`
      );
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to fetch lesson progress');
      }
      
      if (!response.data.data) {
        throw new Error('Lesson progress not found');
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
   * Get course progress
   */
  async getCourseProgress(courseId: number): Promise<CourseProgress> {
    try {
      const response = await api.get<ApiResponse<CourseProgress>>(
        `/progress/course/${courseId}`
      );
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to fetch course progress');
      }
      
      if (!response.data.data) {
        throw new Error('Course progress not found');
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
}

export const progressService = new ProgressService();
export default progressService;