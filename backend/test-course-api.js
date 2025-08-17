/**
 * Simple test script to verify course management API endpoints
 * Run with: node test-course-api.js
 */

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3002/api';

// Test data
const testUser = {
  email: 'test@example.com',
  password: 'testpass123'
};

const testYouTubeUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

let authToken = '';
let courseId = '';

async function makeRequest(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` })
    }
  };
  
  const response = await fetch(url, { ...defaultOptions, ...options });
  const data = await response.json();
  
  console.log(`${options.method || 'GET'} ${endpoint}:`, response.status, data);
  return { response, data };
}

async function testCourseAPI() {
  try {
    console.log('🚀 Testing Course Management API\n');

    // 1. Test health endpoint
    console.log('1. Testing health endpoint...');
    await makeRequest('/health');

    // 2. Register test user (if needed)
    console.log('\n2. Registering test user...');
    await makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(testUser)
    });

    // 3. Login to get auth token
    console.log('\n3. Logging in...');
    const { data: loginData } = await makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(testUser)
    });
    
    if (loginData.success && loginData.data.token) {
      authToken = loginData.data.token;
      console.log('✅ Authentication successful');
    } else {
      throw new Error('Login failed');
    }

    // 4. Test create course endpoint
    console.log('\n4. Testing create course endpoint...');
    const { data: createData } = await makeRequest('/courses', {
      method: 'POST',
      body: JSON.stringify({ url: testYouTubeUrl })
    });
    
    if (createData.success && createData.data.id) {
      courseId = createData.data.id;
      console.log('✅ Course created successfully');
    }

    // 5. Test list courses endpoint
    console.log('\n5. Testing list courses endpoint...');
    const { data: listData } = await makeRequest('/courses');
    
    if (listData.success && Array.isArray(listData.data)) {
      console.log(`✅ Found ${listData.data.length} courses`);
    }

    // 6. Test get specific course endpoint
    console.log('\n6. Testing get course endpoint...');
    await makeRequest(`/courses/${courseId}`);

    // 7. Test lesson reordering endpoint (if course has lessons)
    console.log('\n7. Testing lesson reorder endpoint...');
    if (createData.data.lessons && createData.data.lessons.length > 0) {
      const lessons = createData.data.lessons.map((lesson, index) => ({
        id: lesson.id,
        order_index: index + 1
      }));
      
      await makeRequest(`/courses/${courseId}/lessons/reorder`, {
        method: 'PUT',
        body: JSON.stringify({ lessons })
      });
    }

    // 8. Test delete course endpoint
    console.log('\n8. Testing delete course endpoint...');
    await makeRequest(`/courses/${courseId}`, {
      method: 'DELETE'
    });

    console.log('\n🎉 All course management API tests completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run tests
testCourseAPI();