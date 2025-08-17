import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navigation from '../components/common/Navigation';
import CourseGrid from '../components/common/CourseGrid';
import courseService, { Course } from '../services/courseService';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const userCourses = await courseService.getUserCourses();
      setCourses(userCourses);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (courseId: number) => {
    try {
      await courseService.deleteCourse(courseId);
      // Remove the deleted course from the local state
      setCourses(prevCourses => prevCourses.filter(course => course.id !== courseId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete course');
    }
  };

  const handleViewCourse = (courseId: number) => {
    navigate(`/courses/${courseId}`);
  };

  const getOverallStats = () => {
    if (courses.length === 0) {
      return { totalCourses: 0, totalLessons: 0, completedLessons: 0, overallProgress: 0 };
    }

    const totalLessons = courses.reduce((sum, course) => sum + course.progress.totalLessons, 0);
    const completedLessons = courses.reduce((sum, course) => sum + course.progress.completedLessons, 0);
    const overallProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return {
      totalCourses: courses.length,
      totalLessons,
      completedLessons,
      overallProgress
    };
  };

  const stats = getOverallStats();

  return (
    <div className="min-h-screen bg-gradient-primary">
      <Navigation 
        title="Courseify"
        subtitle={`Welcome back, ${user?.email}`}
      />

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Action Bar */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-3xl font-bold text-paynes-gray">Your Courses</h2>
              <p className="text-cambridge-blue font-medium">Manage your learning journey</p>
            </div>
            <Link
              to="/create-course"
              className="btn-primary inline-flex items-center hover-lift"
            >
              <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Create Course
            </Link>
          </div>

          {/* Stats Overview */}
          {!loading && courses.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="glass-card p-6 hover-lift">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-8 w-8 text-cambridge-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-paynes-gray opacity-80">Total Courses</p>
                    <p className="text-2xl font-bold text-paynes-gray">{stats.totalCourses}</p>
                  </div>
                </div>
              </div>

              <div className="glass-card-mint p-6 hover-lift">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-8 w-8 text-paynes-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-paynes-gray opacity-80">Completed Lessons</p>
                    <p className="text-2xl font-bold text-paynes-gray">{stats.completedLessons}</p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 hover-lift">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-8 w-8 text-cambridge-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-paynes-gray opacity-80">Total Lessons</p>
                    <p className="text-2xl font-bold text-paynes-gray">{stats.totalLessons}</p>
                  </div>
                </div>
              </div>

              <div className="glass-card-apricot p-6 hover-lift">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-8 w-8 text-paynes-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-paynes-gray opacity-80">Overall Progress</p>
                    <p className="text-2xl font-bold text-paynes-gray">{stats.overallProgress}%</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 glass-card border border-red-300 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-paynes-gray font-medium">{error}</p>
                </div>
                <div className="ml-auto pl-3">
                  <button
                    onClick={loadCourses}
                    className="text-cambridge-blue hover:text-paynes-gray text-sm font-medium transition-colors"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Course Grid */}
          <CourseGrid
            courses={courses}
            loading={loading}
            error={error}
            onDeleteCourse={handleDeleteCourse}
            onViewCourse={handleViewCourse}
          />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;