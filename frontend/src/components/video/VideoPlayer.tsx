import React, { useState, useEffect, useRef } from 'react';

interface VideoPlayerProps {
  videoId: string;
  title: string;
  onProgressUpdate?: (watchTime: number) => void;
  onVideoEnd?: () => void;
  initialWatchTime?: number;
  isPlaylist?: boolean;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoId,
  title,
  onProgressUpdate,
  onVideoEnd,
  initialWatchTime = 0,
  isPlaylist = false
}) => {
  console.log('VideoPlayer rendering:', { videoId, title, isPlaylist });
  
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [watchTime, setWatchTime] = useState(initialWatchTime);
  const [isWatching, setIsWatching] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastUpdateRef = useRef<number>(0);

  // Generate the correct embed URL
  const getEmbedUrl = () => {
    if (isPlaylist) {
      return `https://www.youtube.com/embed/videoseries?list=${videoId}&autoplay=0&rel=0&modestbranding=1`;
    } else {
      return `https://www.youtube.com/embed/${videoId}?start=${Math.floor(initialWatchTime)}&autoplay=0&rel=0&modestbranding=1`;
    }
  };

  // Start progress tracking when iframe loads
  const handleIframeLoad = () => {
    console.log('Iframe loaded successfully');
    setIframeLoaded(true);
    setIsWatching(true);
  };

  const handleIframeError = () => {
    console.error('Iframe failed to load');
    setError('Failed to load video');
  };

  // Simple progress tracking - increment watch time while video is "active"
  useEffect(() => {
    if (isWatching && iframeLoaded) {
      intervalRef.current = setInterval(() => {
        setWatchTime(prev => {
          const newTime = prev + 10; // Increment by 10 seconds
          
          // Update progress every 30 seconds to avoid too many API calls
          if (onProgressUpdate && newTime - lastUpdateRef.current >= 30) {
            onProgressUpdate(newTime);
            lastUpdateRef.current = newTime;
          }
          
          return newTime;
        });
      }, 10000); // Update every 10 seconds
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isWatching, iframeLoaded, onProgressUpdate]);

  // Handle visibility change to pause/resume tracking
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsWatching(false);
      } else if (iframeLoaded) {
        setIsWatching(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [iframeLoaded]);

  // Manual progress controls
  const handleMarkAsWatched = () => {
    const estimatedTime = Math.max(watchTime, 300); // At least 5 minutes
    if (onProgressUpdate) {
      onProgressUpdate(estimatedTime);
    }
    if (onVideoEnd) {
      onVideoEnd();
    }
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (error) {
    return (
      <div className="glass-card overflow-hidden">
        <div className="aspect-video bg-gradient-primary flex items-center justify-center">
          <div className="text-center p-8">
            <div className="text-red-500 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-paynes-gray mb-2">Video Player Error</h3>
            <p className="text-cambridge-blue mb-4">{error}</p>
            <a
              href={isPlaylist ? `https://www.youtube.com/playlist?list=${videoId}` : `https://www.youtube.com/watch?v=${videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary hover-lift inline-flex items-center"
            >
              Watch on YouTube
              <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
        <div className="p-4">
          <h3 className="text-lg font-semibold text-paynes-gray">{title}</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden hover-lift">
      <div className="aspect-video bg-black relative">
        <iframe
          src={getEmbedUrl()}
          title={title}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          onLoad={handleIframeLoad}
          onError={handleIframeError}
        />
        
        {/* Loading overlay */}
        {!iframeLoaded && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
              <p className="text-white text-sm">Loading video...</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-paynes-gray">{title}</h3>
          <div className="flex items-center space-x-2">
            {iframeLoaded && (
              <div className="flex items-center space-x-1 text-sm text-cambridge-blue">
                {isWatching ? (
                  <svg className="h-4 w-4 text-mint-green" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4 text-cambridge-blue opacity-60" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                )}
                <span>{isWatching ? 'Tracking' : 'Paused'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Simple progress indicator */}
        {iframeLoaded && watchTime > 0 && (
          <div className="mb-2">
            <div className="flex justify-between text-xs text-cambridge-blue opacity-70 mb-1">
              <span>Watch time: {formatTime(watchTime)}</span>
              <button
                onClick={handleMarkAsWatched}
                className="text-mint-green hover:text-paynes-gray transition-colors font-medium"
              >
                Mark as watched
              </button>
            </div>
            <div className="w-full bg-mint-green bg-opacity-30 rounded-full h-1">
              <div 
                className="bg-gradient-secondary h-1 rounded-full transition-all duration-300"
                style={{ width: `${Math.min((watchTime / 600) * 100, 100)}%` }} // Assume 10 min video for progress bar
              ></div>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <p className="text-sm text-cambridge-blue">
            ▶ {isPlaylist ? 'YouTube Playlist' : 'YouTube Video'}
          </p>
          <a
            href={isPlaylist ? `https://www.youtube.com/playlist?list=${videoId}` : `https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-cambridge-blue hover:text-paynes-gray transition-colors"
          >
            Watch on YouTube ↗
          </a>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;