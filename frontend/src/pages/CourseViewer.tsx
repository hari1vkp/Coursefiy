import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navigation from '../components/common/Navigation';
import Breadcrumb from '../components/common/Breadcrumb';
import courseService from '../services/courseService';
import LessonViewer from '../components/video/LessonViewer';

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

interface CourseProgress {
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
}

interface CourseWithLessons {
  id: number;
  title: string;
  description?: string;
  youtube_source_url: string;
  source_type: 'video' | 'playlist';
  lessons: Lesson[];
  progress: CourseProgress;
  created_at: string;
  updated_at: string;
}

const CourseViewer: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<CourseWithLessons | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reorderingLessons, setReorderingLessons] = useState(false);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);

  useEffect(() => {
    if (courseId) {
      loadCourse();
    }
  }, [courseId]);

  const loadCourse = async () => {
    try {
      setLoading(true);
      setError(null);
      const courseData = await courseService.getCourse(Number(courseId));
      setCourse(courseData as CourseWithLessons);
      
      // Auto-select first lesson if none selected
      if (!selectedLessonId && courseData.lessons.length > 0) {
        setSelectedLessonId(courseData.lessons[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const handleMoveLesson = async (lessonId: number, direction: 'up' | 'down') => {
    if (!course || reorderingLessons) return;

    const currentIndex = course.lessons.findIndex(lesson => lesson.id === lessonId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= course.lessons.length) return;

    try {
      setReorderingLessons(true);
      
      // Create new lessons array with swapped positions
      const newLessons = [...course.lessons];
      [newLessons[currentIndex], newLessons[newIndex]] = [newLessons[newIndex], newLessons[currentIndex]];
      
      // Update order_index for all lessons
      const reorderedLessons = newLessons.map((lesson, index) => ({
        ...lesson,
        order_index: index + 1
      }));

      // Optimistically update the UI
      setCourse(prev => prev ? { ...prev, lessons: reorderedLessons } : null);

      // Send reorder request to backend
      const response = await fetch(`http://localhost:3002/api/courses/${courseId}/lessons/reorder`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          lessons: reorderedLessons.map(lesson => ({ id: lesson.id, order_index: lesson.order_index }))
        })
      });

      if (!response.ok) {
        throw new Error('Failed to reorder lessons');
      }

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to reorder lessons');
      }

      // Update with server response
      setCourse(result.data);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reorder lessons');
      // Reload course to get correct order
      loadCourse();
    } finally {
      setReorderingLessons(false);
    }
  };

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
          <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'in_progress':
        return (
          <svg className="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-primary">
        <div className="max-w-4xl mx-auto py-8 px-4">
          <div className="loading-blur">
            <div className="h-8 bg-cambridge-blue opacity-30 rounded mb-4"></div>
            <div className="h-4 bg-mint-green opacity-30 rounded mb-8"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="glass-card p-6">
                  <div className="h-6 bg-cambridge-blue opacity-30 rounded mb-2"></div>
                  <div className="h-4 bg-apricot opacity-30 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-gradient-primary">
        <div className="max-w-4xl mx-auto py-8 px-4">
          <div className="text-center">
            <div className="glass-card p-8 max-w-md mx-auto">
              <div className="text-red-500 mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-paynes-gray mb-2">Error Loading Course</h3>
              <p className="text-cambridge-blue mb-4">{error || 'Course not found'}</p>
              <Link
                to="/dashboard"
                className="btn-primary hover-lift"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-primary">
      <Navigation 
        title={course.title}
        subtitle={`${course.lessons.length} lesson${course.lessons.length !== 1 ? 's' : ''} • ${course.progress.progressPercentage}% complete`}
        showBackButton={true}
        backTo="/dashboard"
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb
            items={[
              { label: 'Dashboard', href: '/dashboard' },
              { label: course.title }
            ]}
          />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Video Player and Lesson Content */}
          <div className="lg:col-span-2">
            {selectedLessonId && course && course.lessons.length > 0 ? (
              (() => {
                const selectedLesson = course.lessons.find(l => l.id === selectedLessonId);
                if (!selectedLesson) {
                  return (
                    <div className="glass-card p-8 text-center">
                      <p className="text-cambridge-blue">Lesson not found</p>
                    </div>
                  );
                }
                
                try {
                  return (
                    <LessonViewer
                      lesson={selectedLesson}
                      lessons={course.lessons}
                      onLessonChange={setSelectedLessonId}
                      onProgressUpdate={loadCourse}
                    />
                  );
                } catch (error) {
                  console.error('Error rendering LessonViewer:', error);
                  return (
                    <div className="glass-card p-8 text-center">
                      <div className="text-red-500 mb-4">
                        <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-paynes-gray mb-2">Error Loading Lesson</h3>
                      <p className="text-cambridge-blue mb-4">There was an error loading the lesson viewer.</p>
                      <button
                        onClick={() => window.location.reload()}
                        className="btn-primary hover-lift"
                      >
                        Refresh Page
                      </button>
                    </div>
                  );
                }
              })()
            ) : (
              <div className="glass-card p-8 text-center">
                <p className="text-cambridge-blue">Select a lesson to start watching</p>
              </div>
            )}
          </div>

          {/* Course Sidebar */}
          <div className="lg:col-span-1">
            {/* Course Info */}
            <div className="glass-card mb-6 p-6 hover-lift">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-paynes-gray">Course Overview</h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-mint-green bg-opacity-40 text-paynes-gray">
                  {course.source_type === 'playlist' ? 'Playlist' : 'Single Video'}
                </span>
              </div>
              
              {course.description && (
                <p className="text-cambridge-blue mb-4 text-sm opacity-80">{course.description}</p>
              )}
              
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm text-cambridge-blue mb-1">
                  <span>Progress</span>
                  <span>{course.progress.completedLessons} of {course.progress.totalLessons} lessons</span>
                </div>
                <div className="w-full bg-mint-green bg-opacity-30 rounded-full h-2">
                  <div 
                    className="bg-gradient-secondary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${course.progress.progressPercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Lessons List */}
            <div className="glass-card">
              <div className="px-4 py-3 border-b border-mint-green border-opacity-30">
                <h2 className="text-lg font-semibold text-paynes-gray">Lessons</h2>
                <p className="text-xs text-cambridge-blue opacity-70">Click to watch • Use arrows to reorder</p>
              </div>
              
              <div className="divide-y divide-mint-green divide-opacity-20 max-h-96 overflow-y-auto">
                {course.lessons.map((lesson, index) => (
                  <div 
                    key={lesson.id} 
                    className={`p-4 hover:bg-mint-green hover:bg-opacity-20 cursor-pointer transition-colors ${
                      selectedLessonId === lesson.id ? 'bg-cambridge-blue bg-opacity-20 border-r-4 border-cambridge-blue' : ''
                    }`}
                    onClick={() => setSelectedLessonId(lesson.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        {/* Progress Icon */}
                        <div className="flex-shrink-0">
                          {getProgressIcon(lesson.progress?.status)}
                        </div>
                        
                        {/* Lesson Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-xs font-medium text-cambridge-blue opacity-70">
                              Lesson {lesson.order_index}
                            </span>
                            {lesson.duration > 0 && (
                              <span className="text-xs text-cambridge-blue opacity-50">
                                • {formatDuration(lesson.duration)}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-medium text-paynes-gray truncate">
                            {lesson.title}
                          </h3>
                        </div>
                      </div>
                      
                      {/* Reorder Controls */}
                      <div className="flex items-center space-x-1 ml-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveLesson(lesson.id, 'up');
                          }}
                          disabled={index === 0 || reorderingLessons}
                          className="p-1 text-cambridge-blue hover:text-paynes-gray disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          title="Move up"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                          </svg>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveLesson(lesson.id, 'down');
                          }}
                          disabled={index === course.lessons.length - 1 || reorderingLessons}
                          className="p-1 text-cambridge-blue hover:text-paynes-gray disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          title="Move down"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {course.lessons.length === 0 && (
          <div className="glass-card p-12 text-center">
            <div className="text-cambridge-blue mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-paynes-gray mb-2">No Lessons Found</h3>
            <p className="text-cambridge-blue">This course doesn't have any lessons yet.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default CourseViewer;