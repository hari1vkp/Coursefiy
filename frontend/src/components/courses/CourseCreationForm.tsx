import React, { useState } from 'react';
import axios from 'axios';
import LoadingSpinner from '../common/LoadingSpinner';

interface CourseCreationFormProps {
  onCourseCreated: (course: any) => void;
}

const CourseCreationForm: React.FC<CourseCreationFormProps> = ({ onCourseCreated }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationInfo, setValidationInfo] = useState<any>(null);

  const validateUrl = async (inputUrl: string) => {
    if (!inputUrl.trim()) {
      setValidationInfo(null);
      return;
    }

    try {
      const response = await axios.post('/api/youtube/validate', { url: inputUrl });
      if (response.data.success) {
        setValidationInfo(response.data.data);
        setError('');
      }
    } catch (err: any) {
      setValidationInfo(null);
      setError('Invalid YouTube URL');
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newUrl = e.target.value;
    setUrl(newUrl);
    
    // Debounce validation
    const timeoutId = setTimeout(() => {
      validateUrl(newUrl);
    }, 500);

    return () => clearTimeout(timeoutId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a YouTube URL');
      return;
    }

    if (!validationInfo?.isValid) {
      setError('Please enter a valid YouTube URL');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('/api/courses', { url: url.trim() });
      
      if (response.data.success) {
        onCourseCreated(response.data.data);
        setUrl('');
        setValidationInfo(null);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to create course';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getUrlTypeDisplay = (type: string) => {
    switch (type) {
      case 'video': return 'Single Video';
      case 'playlist': return 'Playlist';
      default: return type;
    }
  };

  const getExampleUrls = () => [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ',
    'https://www.youtube.com/playlist?list=PLrAXtmRdnEQy4Qy9RBqGBxJwLi0WuK7zG'
  ];

  return (
    <div className="glass-card p-6 hover-lift">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-paynes-gray mb-2">Create New Course</h2>
        <p className="text-cambridge-blue">
          Transform YouTube videos or playlists into structured learning courses
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="youtube-url" className="block text-sm font-medium text-paynes-gray mb-2">
            YouTube URL
          </label>
          <input
            id="youtube-url"
            type="url"
            value={url}
            onChange={handleUrlChange}
            placeholder="Paste your YouTube video or playlist URL here..."
            className="input-glass w-full"
            disabled={loading}
          />
          
          {/* URL Validation Info */}
          {validationInfo && (
            <div className="mt-2 glass-card-mint p-3">
              <div className="flex items-center">
                <svg className="h-5 w-5 text-paynes-gray mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-paynes-gray font-medium">
                  Valid {getUrlTypeDisplay(validationInfo.type)} URL detected
                </span>
              </div>
              {validationInfo.videoId && (
                <p className="text-xs text-cambridge-blue opacity-70 mt-1">
                  Video ID: {validationInfo.videoId}
                </p>
              )}
              {validationInfo.playlistId && (
                <p className="text-xs text-cambridge-blue opacity-70 mt-1">
                  Playlist ID: {validationInfo.playlistId}
                </p>
              )}
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mt-2">
              <div className="glass-card border border-red-300 p-3">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm text-paynes-gray font-medium">{error}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Example URLs */}
        <div className="glass-card-apricot p-4">
          <h3 className="text-sm font-medium text-paynes-gray mb-2">Example URLs:</h3>
          <div className="space-y-1">
            {getExampleUrls().map((exampleUrl, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setUrl(exampleUrl)}
                className="block text-sm text-cambridge-blue hover:text-paynes-gray hover:underline transition-colors"
              >
                {exampleUrl}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || !validationInfo?.isValid}
            className="btn-primary hover-lift disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
          >
            {loading ? (
              <>
                <LoadingSpinner size="small" />
                <span className="ml-2">Creating Course...</span>
              </>
            ) : (
              'Create Course'
            )}
          </button>
        </div>
      </form>

      {/* Help Text */}
      <div className="mt-6 text-sm text-cambridge-blue opacity-70">
        <h4 className="font-medium mb-2 text-paynes-gray">Supported URL formats:</h4>
        <ul className="list-disc list-inside space-y-1">
          <li>YouTube video: youtube.com/watch?v=VIDEO_ID</li>
          <li>YouTube short: youtu.be/VIDEO_ID</li>
          <li>YouTube playlist: youtube.com/playlist?list=PLAYLIST_ID</li>
          <li>YouTube embed: youtube.com/embed/VIDEO_ID</li>
        </ul>
      </div>
    </div>
  );
};

export default CourseCreationForm;