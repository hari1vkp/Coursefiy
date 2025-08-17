/**
 * YouTube Service
 * Handles YouTube URL processing and basic video information extraction
 */
const fetch = require('node-fetch');
const { ERROR_MESSAGES, isValidVideoId, normalizeUrl } = require('../utils/youtube');

/**
 * Extract video ID from YouTube URL
 * @param {string} url 
 * @returns {string|null}
 */
const extractVideoId = (url) => {
  if (!url || typeof url !== 'string') return null;

  // Regular expressions for different YouTube URL formats
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
    /youtu\.be\/([^&\n?#]+)/,
    /youtube\.com\/embed\/([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
};

/**
 * Extract playlist ID from YouTube URL
 * @param {string} url 
 * @returns {string|null}
 */
const extractPlaylistId = (url) => {
  if (!url || typeof url !== 'string') return null;

  const patterns = [
    /[?&]list=([^&\n?#]+)/,
    /youtube\.com\/playlist\?list=([^&\n?#]+)/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
};

/**
 * Validate YouTube video URL
 * @param {string} url 
 * @returns {boolean}
 */
const validateVideoUrl = (url) => {
  const videoId = extractVideoId(url);
  return videoId !== null && videoId.length === 11;
};

/**
 * Validate YouTube playlist URL
 * @param {string} url 
 * @returns {boolean}
 */
const validatePlaylistUrl = (url) => {
  const playlistId = extractPlaylistId(url);
  return playlistId !== null;
};

/**
 * Get basic video metadata using oEmbed API (no API key required)
 * @param {string} url 
 * @returns {Promise<Object>}
 */
const extractVideoMetadata = async (url) => {
  try {
    const videoId = extractVideoId(url);

    if (!videoId) {
      throw new Error('Invalid YouTube video URL');
    }

    // Try to get video title using YouTube's oEmbed API
    let title = `Video ${videoId}`;
    let description = 'YouTube video';

    try {
      const oEmbedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
      const response = await fetch(oEmbedUrl);

      if (response.ok) {
        const data = await response.json();
        title = data.title || title;
        description = `Video by ${data.author_name || 'Unknown'}`;
      }
    } catch (oEmbedError) {
      console.log('oEmbed fetch failed, using fallback title');
    }

    const metadata = {
      id: videoId,
      title: title,
      description: description,
      duration: 0, // Would need YouTube Data API for duration
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      url: url
    };

    return metadata;
  } catch (error) {
    throw new Error(`Failed to extract video metadata: ${error.message}`);
  }
};

/**
 * Get playlist metadata by scraping the playlist page
 * @param {string} url 
 * @returns {Promise<Object>}
 */
const extractPlaylistMetadata = async (url) => {
  try {
    const playlistId = extractPlaylistId(url);

    if (!playlistId) {
      throw new Error('Invalid YouTube playlist URL');
    }

    let title = 'YouTube Playlist';
    let description = 'YouTube playlist';
    let videos = [];

    try {
      // Fetch the playlist page HTML
      const playlistPageUrl = `https://www.youtube.com/playlist?list=${playlistId}`;
      const response = await fetch(playlistPageUrl);
      
      if (response.ok) {
        const html = await response.text();
        
        // Extract playlist title
        const titleMatch = html.match(/<title>([^<]+)<\/title>/);
        if (titleMatch) {
          title = titleMatch[1].replace(' - YouTube', '').trim();
        }

        // Extract video IDs and titles from the HTML
        // Look for video entries in the playlist
        const videoMatches = html.matchAll(/\"videoId\":\"([^\"]+)\"/g);
        const titleMatches = html.matchAll(/\"title\":\{\"runs\":\[\{\"text\":\"([^\"]+)\"/g);
        
        const videoIds = Array.from(videoMatches).map(match => match[1]);
        const videoTitles = Array.from(titleMatches).map(match => match[1]);

        // Remove duplicates and take first 20 videos
        const uniqueVideoIds = [...new Set(videoIds)].slice(0, 20);
        
        videos = uniqueVideoIds.map((videoId, index) => ({
          id: videoId,
          title: videoTitles[index] || `Video ${index + 1}`,
          description: `Video from ${title}`,
          duration: 0,
          thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
          isPlaylist: false
        }));

        // If no videos found, create a fallback single playlist embed
        if (videos.length === 0) {
          videos = [{
            id: playlistId,
            title: title,
            description: 'Complete playlist with all videos',
            duration: 0,
            thumbnailUrl: `https://img.youtube.com/vi/${playlistId}/maxresdefault.jpg`,
            isPlaylist: true
          }];
        }

      } else {
        throw new Error('Failed to fetch playlist page');
      }

    } catch (fetchError) {
      console.log('Failed to scrape playlist, using fallback approach:', fetchError.message);
      
      // Fallback: create a single playlist embed
      videos = [{
        id: playlistId,
        title: title,
        description: 'Complete playlist with all videos',
        duration: 0,
        thumbnailUrl: `https://img.youtube.com/vi/${playlistId}/maxresdefault.jpg`,
        isPlaylist: true
      }];
    }

    const metadata = {
      id: playlistId,
      title: title,
      description: description,
      videos: videos,
      url: url,
      isPlaylist: true
    };

    return metadata;
  } catch (error) {
    throw new Error(`Failed to extract playlist metadata: ${error.message}`);
  }
};

/**
 * Determine URL type (video or playlist)
 * @param {string} url 
 * @returns {string|null} 'video', 'playlist', or null
 */
const getUrlType = (url) => {
  if (validatePlaylistUrl(url)) {
    return 'playlist';
  } else if (validateVideoUrl(url)) {
    return 'video';
  }
  return null;
};

/**
 * Process YouTube URL and return appropriate metadata
 * @param {string} url 
 * @returns {Promise<Object>}
 */
const processYouTubeUrl = async (url) => {
  try {
    // Normalize URL
    const normalizedUrl = normalizeUrl(url);
    const urlType = getUrlType(normalizedUrl);

    if (!urlType) {
      throw new Error(ERROR_MESSAGES.INVALID_URL);
    }

    let metadata;

    if (urlType === 'video') {
      metadata = await extractVideoMetadata(normalizedUrl);
      metadata.type = 'video';
    } else if (urlType === 'playlist') {
      metadata = await extractPlaylistMetadata(normalizedUrl);
      metadata.type = 'playlist';
    }

    return {
      success: true,
      type: urlType,
      data: metadata
    };

  } catch (error) {
    console.error('YouTube URL processing error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Get video thumbnail URL
 * @param {string} videoId 
 * @param {string} quality - 'default', 'medium', 'high', 'maxres'
 * @returns {string}
 */
const getVideoThumbnail = (videoId, quality = 'maxresdefault') => {
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
};

/**
 * Generate YouTube embed URL for video or playlist
 * @param {string} videoId 
 * @param {boolean} isPlaylist 
 * @returns {string}
 */
const getEmbedUrl = (videoId, isPlaylist = false) => {
  if (isPlaylist) {
    return `https://www.youtube.com/embed/videoseries?list=${videoId}`;
  }
  return `https://www.youtube.com/embed/${videoId}`;
};

/**
 * Generate YouTube watch URL
 * @param {string} videoId 
 * @returns {string}
 */
const getWatchUrl = (videoId) => {
  return `https://www.youtube.com/watch?v=${videoId}`;
};

/**
 * Get embed URL for a lesson (handles both videos and playlists)
 * @param {Object} lesson 
 * @returns {string}
 */
const getLessonEmbedUrl = (lesson) => {
  if (lesson.isPlaylist) {
    return `https://www.youtube.com/embed/videoseries?list=${lesson.youtube_video_id}`;
  }
  return `https://www.youtube.com/embed/${lesson.youtube_video_id}`;
};

module.exports = {
  extractVideoId,
  extractPlaylistId,
  validateVideoUrl,
  validatePlaylistUrl,
  extractVideoMetadata,
  extractPlaylistMetadata,
  getUrlType,
  processYouTubeUrl,
  getVideoThumbnail,
  getEmbedUrl,
  getWatchUrl,
  getLessonEmbedUrl
};