import React, { useState, useEffect, useCallback } from 'react';
import VideoPlayer from './VideoPlayer';
import progressService from '../../services/progressService';

interface LessonProgress {
  status: 'not_started' | 'in_progress' | 'completed';
  watch_time: number;
  completed_at?: string;
}

interface Lesson {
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
  is_playlist?: boolean;
}

interface LessonViewerProps {
  lesson: Lesson;
  lessons: Lesson[];
  onLessonChange: (lessonId: number) => void;
  onProgressUpdate?: () => void;
}

const LessonViewer: React.FC<LessonViewerProps> = ({
  lesson,
  lessons,
  onLessonChange,
  onProgressUpdate
}) => {
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);
  const [lastProgressUpdate, setLastProgressUpdate] = useState(0);

  // Find current lesson index
  const currentIndex = lessons.findIndex(l => l.id === lesson.id);
  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < lessons.length - 1;

  // Navigation functions
  const handlePreviousLesson = useCallback(() => {
    if (hasPrevious) {
      const previousLesson = lessons[currentIndex - 1];
      onLessonChange(previousLesson.id);
    }
  }, [hasPrevious, currentIndex, lessons, onLessonChange]);

  const handleNextLesson = useCallback(() => {
    if (hasNext) {
      const nextLesson = lessons[currentIndex + 1];
      onLessonChange(nextLesson.id);
    }
  }, [hasNext, currentIndex, lessons, onLessonChange]);

  const handleMarkCompleted = useCallback(async () => {
    try {
      await progressService.markLessonCompleted(lesson.id);
      if (onProgressUpdate) {
        onProgressUpdate();
      }
    } catch (error) {
      console.error('Failed to mark lesson as completed:', error);
    }
  }, [lesson.id, onProgressUpdate]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Only handle keyboard shortcuts if not typing in an input
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.key) {
        case 'ArrowLeft':
          if (hasPrevious && !event.shiftKey) {
            event.preventDefault();
            handlePreviousLesson();
          }
          break;
        case 'ArrowRight':
          if (hasNext && !event.shiftKey) {
            event.preventDefault();
            handleNextLesson();
          }
          break;
        case ' ':
          if (event.shiftKey) {
            event.preventDefault();
            handleMarkCompleted();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [hasPrevious, hasNext, handlePreviousLesson, handleNextLesson, handleMarkCompleted]);

  const handleProgressUpdate = useCallback(async (watchTime: number) => {
    // Only update progress every 5 seconds to avoid too many API calls
    if (Math.abs(watchTime - lastProgressUpdate) < 5) return;
    
    try {
      setIsUpdatingProgress(true);
      setLastProgressUpdate(watchTime);
      
      const status = watchTime > 0 ? 'in_progress' : 'not_started';
      await progressService.updateLessonProgress(lesson.id, status, watchTime);
      
      // Notify parent component to refresh progress
      if (onProgressUpdate) {
        onProgressUpdate();
      }
    } catch (error) {
      console.error('Failed to update progress:', error);
    } finally {
      setIsUpdatingProgress(false);
    }
  }, [lesson.id, lastProgressUpdate, onProgressUpdate]);

  const handleVideoEnd = useCallback(async () => {
    try {
      await progressService.markLessonCompleted(lesson.id);
      if (onProgressUpdate) {
        onProgressUpdate();
      }
      
      // Auto-advance to next lesson if available
      if (hasNext) {
        const nextLesson = lessons[currentIndex + 1];
        onLessonChange(nextLesson.id);
      }
    } catch (error) {
      console.error('Failed to mark lesson as completed:', error);
    }
  }, [lesson.id, hasNext, currentIndex, lessons, onLessonChange, onProgressUpdate]);



  const formatDuration = (seconds: number): string => {
    if (!seconds) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getProgressIcon = (status?: string) => {
    switch (status) {
      case 'completed':
        return (
          <svg className="h-5 w-5 text-mint-green" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'in_progress':
        return (
          <svg className="h-5 w-5 text-apricot" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="h-5 w-5 text-cambridge-blue opacity-40" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Video Player */}
      <VideoPlayer
        videoId={lesson.youtube_video_id}
        title={lesson.title}
        onProgressUpdate={handleProgressUpdate}
        onVideoEnd={handleVideoEnd}
        initialWatchTime={lesson.progress?.watch_time || 0}
        isPlaylist={Boolean(lesson.is_playlist)}
      />

      {/* Lesson Info */}
      <div className="glass-card p-6 hover-lift">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            {getProgressIcon(lesson.progress?.status)}
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-sm font-medium text-cambridge-blue opacity-70">
                  Lesson {lesson.order_index}
                </span>
                {lesson.duration > 0 && (
                  <span className="text-sm text-cambridge-blue opacity-50">
                    • {formatDuration(lesson.duration)}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-semibold text-paynes-gray">{lesson.title}</h2>
            </div>
          </div>
          
          {lesson.progress?.status !== 'completed' && (
            <button
              onClick={handleMarkCompleted}
              className="btn-primary hover-lift inline-flex items-center"
            >
              <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Mark Complete
            </button>
          )}
        </div>

        {lesson.description && (
          <p className="text-cambridge-blue mb-4 opacity-80">{lesson.description}</p>
        )}

        {/* Progress indicator */}
        {isUpdatingProgress && (
          <div className="flex items-center text-sm text-cambridge-blue mb-4">
            <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Saving progress...
          </div>
        )}

        {/* Keyboard shortcuts help */}
        <div className="text-xs text-cambridge-blue opacity-70 border-t border-mint-green border-opacity-30 pt-3">
          <div className="flex items-center justify-between">
            <span>Keyboard shortcuts:</span>
            <div className="space-x-3">
              <span>← → Navigate lessons</span>
              <span>Shift+Space Mark complete</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="glass-card p-4 hover-lift">
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={handlePreviousLesson}
            disabled={!hasPrevious}
            className="btn-secondary hover-lift disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
          >
            <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>

          <div className="text-center">
            <div className="text-sm font-medium text-paynes-gray">
              Lesson {currentIndex + 1} of {lessons.length}
            </div>
            <div className="text-xs text-cambridge-blue opacity-70 mt-1">
              {hasPrevious && (
                <span className="mr-2">
                  ← {lessons[currentIndex - 1]?.title.substring(0, 20)}
                  {lessons[currentIndex - 1]?.title.length > 20 ? '...' : ''}
                </span>
              )}
              {hasNext && (
                <span className="ml-2">
                  {lessons[currentIndex + 1]?.title.substring(0, 20)}
                  {lessons[currentIndex + 1]?.title.length > 20 ? '...' : ''} →
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleNextLesson}
            disabled={!hasNext}
            className="btn-primary hover-lift disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
          >
            Next
            <svg className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Lesson progress indicator */}
        <div className="w-full bg-mint-green bg-opacity-30 rounded-full h-2">
          <div 
            className="bg-gradient-secondary h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / lessons.length) * 100}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-cambridge-blue opacity-70 mt-1">
          <span>Course Progress</span>
          <span>{Math.round(((currentIndex + 1) / lessons.length) * 100)}%</span>
        </div>
      </div>
    </div>
  );
};

export default LessonViewer;