import React, { useState } from 'react';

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

interface CourseCardProps {
  course: Course;
  onDelete: (courseId: number) => void;
  onView: (courseId: number) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onDelete, onView }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(course.id);
    } catch (error) {
      console.error('Delete failed:', error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getSourceIcon = () => {
    if (course.source_type === 'playlist') {
      return (
        <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
          <path d="M2 6a2 2 0 012-2h6l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM5 8a1 1 0 000 2h8a1 1 0 100-2H5z" />
        </svg>
      );
    }
    return (
      <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm3 2h6v4H7V5zm8 8v2h1v-2h-1zm-2-2H7v4h6v-4z" clipRule="evenodd" />
      </svg>
    );
  };

  return (
    <div className="glass-card hover-lift transition-all duration-300">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-2">
            {getSourceIcon()}
            <h3 className="text-lg font-semibold text-paynes-gray line-clamp-2">
              {course.title}
            </h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onView(course.id)}
              className="text-cambridge-blue hover:text-paynes-gray text-sm font-medium transition-colors"
            >
              View
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
              disabled={isDeleting}
            >
              Delete
            </button>
          </div>
        </div>

        {course.description && (
          <p className="text-cambridge-blue text-sm mb-4 line-clamp-2 opacity-80">
            {course.description}
          </p>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm text-paynes-gray opacity-70">
            <span>{course.lessonCount} lesson{course.lessonCount !== 1 ? 's' : ''}</span>
            <span>Created {formatDate(course.created_at)}</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-cambridge-blue">Progress</span>
              <span className="font-medium text-paynes-gray">
                {course.progress.completedLessons}/{course.progress.totalLessons} completed
              </span>
            </div>
            <div className="w-full bg-mint-green bg-opacity-30 rounded-full h-2">
              <div
                className="bg-gradient-secondary h-2 rounded-full transition-all duration-300"
                style={{ width: `${course.progress.progressPercentage}%` }}
              ></div>
            </div>
            <div className="text-right">
              <span className="text-sm font-medium text-cambridge-blue">
                {course.progress.progressPercentage}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="glass-card p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold text-paynes-gray mb-2">
              Delete Course
            </h3>
            <p className="text-cambridge-blue mb-4">
              Are you sure you want to delete "{course.title}"? This action cannot be undone and will remove all progress data.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="btn-secondary flex-1"
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="btn-danger flex-1"
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseCard;