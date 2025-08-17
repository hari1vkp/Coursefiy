/**
 * YouTube utility functions
 */

/**
 * Common YouTube URL patterns for validation
 */
const YOUTUBE_PATTERNS = {
  VIDEO: [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
    /youtu\.be\/([^&\n?#]+)/,
    /youtube\.com\/embed\/([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/
  ],
  PLAYLIST: [
    /[?&]list=([^&\n?#]+)/,
    /youtube\.com\/playlist\?list=([^&\n?#]+)/
  ]
};

/**
 * YouTube video ID validation
 * @param {string} videoId 
 * @returns {boolean}
 */
const isValidVideoId = (videoId) => {
  return typeof videoId === 'string' && videoId.length === 11 && /^[a-zA-Z0-9_-]+$/.test(videoId);
};

/**
 * YouTube playlist ID validation
 * @param {string} playlistId 
 * @returns {boolean}
 */
const isValidPlaylistId = (playlistId) => {
  return typeof playlistId === 'string' && playlistId.length > 0 && /^[a-zA-Z0-9_-]+$/.test(playlistId);
};

/**
 * Clean and normalize YouTube URL
 * @param {string} url 
 * @returns {string}
 */
const normalizeUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  
  // Remove extra whitespace
  url = url.trim();
  
  // Ensure protocol
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  
  return url;
};

/**
 * Get video quality options for thumbnails
 */
const THUMBNAIL_QUALITIES = {
  DEFAULT: 'default',
  MEDIUM: 'mqdefault', 
  HIGH: 'hqdefault',
  STANDARD: 'sddefault',
  MAXRES: 'maxresdefault'
};

/**
 * YouTube error messages
 */
const ERROR_MESSAGES = {
  INVALID_URL: 'Please provide a valid YouTube video or playlist URL',
  INVALID_VIDEO_URL: 'Please provide a valid YouTube video URL',
  INVALID_PLAYLIST_URL: 'Please provide a valid YouTube playlist URL',
  EXTRACTION_FAILED: 'Failed to extract video information',
  NETWORK_ERROR: 'Unable to connect to YouTube services',
  VIDEO_NOT_FOUND: 'Video not found or is private/unavailable',
  PLAYLIST_NOT_FOUND: 'Playlist not found or is private/unavailable'
};

module.exports = {
  YOUTUBE_PATTERNS,
  THUMBNAIL_QUALITIES,
  ERROR_MESSAGES,
  isValidVideoId,
  isValidPlaylistId,
  normalizeUrl
};