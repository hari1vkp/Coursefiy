import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CourseCreationForm from '../components/courses/CourseCreationForm';

const CreateCourse: React.FC = () => {
  const [createdCourse, setCreatedCourse] = useState<any>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleCourseCreated = (course: any) => {
    setCreatedCourse(course);
    // Auto-redirect to dashboard after 3 seconds
    setTimeout(() => {
      navigate('/dashboard');
    }, 3000);
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  if (createdCourse) {
    return (
      <div className="min-h-screen bg-gradient-primary">
        {/* Header */}
        <header className="glass-card-dark mb-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-3xl font-bold text-seasalt">Courseify</h1>
                <p className="text-mint-green">Course Created Successfully!</p>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-mint-green">Welcome, {user?.email}</span>
                <button
                  onClick={logout}
                  className="btn-danger"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Success Content */}
        <main className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="glass-card p-6 hover-lift">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-mint-green bg-opacity-30 mb-4">
                  <svg className="h-6 w-6 text-paynes-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                
                <h2 className="text-2xl font-bold text-paynes-gray mb-2">Course Created Successfully!</h2>
                <p className="text-cambridge-blue mb-6">Your course has been created and is ready for learning.</p>

                {/* Course Details */}
                <div className="glass-card-mint p-4 mb-6">
                  <h3 className="text-lg font-semibold text-paynes-gray mb-2">{createdCourse.title}</h3>
                  {createdCourse.description && (
                    <p className="text-cambridge-blue mb-2 opacity-80">{createdCourse.description}</p>
                  )}
                  <div className="flex justify-center items-center space-x-4 text-sm text-cambridge-blue opacity-70">
                    <span>{createdCourse.lessons?.length || 0} lessons</span>
                    <span>•</span>
                    <span>Source: {createdCourse.source_type === 'video' ? 'YouTube Video' : 'YouTube Playlist'}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={handleBackToDashboard}
                    className="btn-secondary hover-lift"
                  >
                    Back to Dashboard
                  </button>
                  <button
                    onClick={() => navigate(`/courses/${createdCourse.id}`)}
                    className="btn-primary hover-lift"
                  >
                    Start Learning
                  </button>
                </div>

                <p className="text-sm text-cambridge-blue opacity-70 mt-4">
                  Redirecting to dashboard in 3 seconds...
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-primary">
      {/* Header */}
      <header className="glass-card-dark mb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-seasalt">Courseify</h1>
              <p className="text-mint-green">Create a new course from YouTube content</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBackToDashboard}
                className="text-cambridge-blue hover:text-seasalt text-sm font-medium transition-colors"
              >
                ← Back to Dashboard
              </button>
              <span className="text-sm text-mint-green">Welcome, {user?.email}</span>
              <button
                onClick={logout}
                className="btn-danger"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <CourseCreationForm onCourseCreated={handleCourseCreated} />
        </div>
      </main>
    </div>
  );
};

export default CreateCourse;