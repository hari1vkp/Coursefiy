import React from 'react';
import CourseCard from './CourseCard';

interface CourseProgress {
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
}

interface Course {
  id: number;
  title: string;
  description?: string;
  youtube_source_url: string;
  source_type: 'video' | 'playlist';
  lessonCount: number;
  progress: CourseProgress;
  created_at: string;
}

interface CourseGridProps {
  courses: Course[];
  loading: boolean;
  error: string | null;
  onDeleteCourse: (courseId: number) => void;
  onViewCourse: (courseId: number) => void;
}

const CourseGrid: React.FC<CourseGridProps> = ({ 
  courses, 
  loading, 
  error, 
  onDeleteCourse, 
  onViewCourse 
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="glass-card p-6 loading-blur">
            <div className="h-4 bg-cambridge-blue opacity-30 rounded mb-4"></div>
            <div className="h-3 bg-mint-green opacity-30 rounded mb-2"></div>
            <div className="h-3 bg-apricot opacity-30 rounded mb-4"></div>
            <div className="h-2 bg-cambridge-blue opacity-30 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="glass-card p-8 max-w-md mx-auto">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-paynes-gray mb-2">Error Loading Courses</h3>
          <p className="text-cambridge-blue">{error}</p>
        </div>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="glass-card p-8 max-w-md mx-auto">
          <div className="text-cambridge-blue mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-paynes-gray mb-2">No Courses Yet</h3>
          <p className="text-cambridge-blue mb-4">
            Start your learning journey by creating your first course from YouTube content.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <CourseCard
          key={course.id}
          course={course}
          onDelete={onDeleteCourse}
          onView={onViewCourse}
        />
      ))}
    </div>
  );
};

export default CourseGrid;