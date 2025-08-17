const youtubeService = require('./src/services/youtubeService');

async function testThumbnails() {
  console.log('Testing thumbnail generation...\n');

  // Test playlist URL
  const playlistUrl = 'https://www.youtube.com/playlist?list=PLhP5RsB7fhE21o8D5teJjwJpDRRpXbSRI';
  console.log('Testing playlist:', playlistUrl);

  try {
    const result = await youtubeService.processYouTubeUrl(playlistUrl);
    
    if (result.success) {
      console.log('✅ Playlist processing successful!');
      console.log('Title:', result.data.title);
      console.log('Thumbnail URL:', result.data.videos[0].thumbnailUrl);
      console.log('Embed URL:', youtubeService.getEmbedUrl(result.data.videos[0].id, result.data.videos[0].isPlaylist));
    } else {
      console.log('❌ Processing failed:', result.error);
    }

  } catch (error) {
    console.error('Test failed:', error.message);
  }

  // Test single video
  console.log('\n' + '='.repeat(50));
  const videoUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  console.log('Testing video:', videoUrl);

  try {
    const result = await youtubeService.processYouTubeUrl(videoUrl);
    
    if (result.success) {
      console.log('✅ Video processing successful!');
      console.log('Title:', result.data.title);
      console.log('Thumbnail URL:', result.data.thumbnailUrl);
      console.log('Embed URL:', youtubeService.getEmbedUrl(result.data.id));
    } else {
      console.log('❌ Processing failed:', result.error);
    }

  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testThumbnails();