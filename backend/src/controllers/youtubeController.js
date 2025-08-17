const youtubeService = require('../services/youtubeService');

/**
 * Test YouTube URL processing
 */
const testUrl = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_URL',
          message: 'YouTube URL is required'
        }
      });
    }

    const result = await youtubeService.processYouTubeUrl(url);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_URL',
          message: result.error
        }
      });
    }

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('YouTube URL test error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PROCESSING_FAILED',
        message: 'Failed to process YouTube URL'
      }
    });
  }
};

/**
 * Validate YouTube URL
 */
const validateUrl = (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_URL',
          message: 'YouTube URL is required'
        }
      });
    }

    const urlType = youtubeService.getUrlType(url);
    const isValid = urlType !== null;

    res.json({
      success: true,
      data: {
        isValid,
        type: urlType,
        videoId: youtubeService.extractVideoId(url),
        playlistId: youtubeService.extractPlaylistId(url)
      }
    });

  } catch (error) {
    console.error('YouTube URL validation error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Failed to validate YouTube URL'
      }
    });
  }
};

module.exports = {
  testUrl,
  validateUrl
};