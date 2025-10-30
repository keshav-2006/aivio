/**
 * Debug utilities for testing API connections and troubleshooting
 */

export const debugSessionInfo = () => {
  console.log('🔍 DEBUG: Current Session Info');
  console.log('=====================================');
  console.log('Session ID:', localStorage.getItem('interview_session_id'));
  console.log('Video URL:', localStorage.getItem('interview_video_public_url'));
  console.log('Video Filename:', localStorage.getItem('interview_video_file_name'));
  console.log('Duration:', localStorage.getItem('duration_minutes'));
  console.log('Domain:', localStorage.getItem('domain'));
  console.log('Question Count:', localStorage.getItem('question_count'));
  console.log('Interview Type:', localStorage.getItem('interview_type'));
  console.log('User Email:', localStorage.getItem('user_email'));
  console.log('Auth Token Available:', !!localStorage.getItem('auth_token'));
  console.log('=====================================');
};

export const testSingleAPI = async (apiName: string, url: string, options: RequestInit = {}) => {
  console.log(`🧪 Testing ${apiName}: ${url}`);
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`,
        ...options.headers,
      }
    });
    
    console.log(`📊 ${apiName} Response:`, {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries())
    });
    
    if (response.ok) {
      const data = await response.text();
      console.log(`✅ ${apiName} Success:`, data);
      try {
        const jsonData = JSON.parse(data);
        console.log(`📋 ${apiName} Parsed JSON:`, jsonData);
      } catch {
        console.log(`📄 ${apiName} Text Response:`, data);
      }
    } else {
      const errorText = await response.text();
      console.error(`❌ ${apiName} Error:`, errorText);
    }
    
  } catch (error) {
    console.error(`💥 ${apiName} Network Error:`, error);
  }
};

export const testAllAPIs = async () => {
  const sessionId = localStorage.getItem('interview_session_id') || 'test-session-123';
  
  console.log('🚀 Testing All API Endpoints');
  console.log('============================');
  
  // Test session evaluation
  await testSingleAPI(
    'Session Evaluation',
    `https://interviewserver.skillara.asia/api/session/${sessionId}/evaluation`,
    { method: 'GET' }
  );
  
  // Test grammar analysis
  await testSingleAPI(
    'Grammar Analysis',
    `https://grammarserver.skillara.asia/api/grammar-analysis/${sessionId}`,
    { method: 'POST' }
  );
  
  // Test confidence evaluation
  const formData = new FormData();
  formData.append('session_id', sessionId);
  
  await testSingleAPI(
    'Confidence Evaluation',
    'https://confidenceserver.skillara.asia/api/evaluate-interview',
    { 
      method: 'POST',
      body: formData
    }
  );
  
  // Test combined score
  await testSingleAPI(
    'Combined Score',
    `https://confipresence.skillara.asia/api/combined-score/${sessionId}`,
    { method: 'GET' }
  );
  
  console.log('🏁 API Testing Complete');
};

export const checkVideoFile = async () => {
  console.log('🎥 Checking Video File');
  console.log('======================');
  
  const videoUrl = localStorage.getItem('interview_video_public_url');
  const videoFilename = localStorage.getItem('interview_video_file_name');
  
  if (!videoUrl || !videoFilename) {
    console.error('❌ No video URL or filename found');
    return false;
  }
  
  try {
    const response = await fetch(videoUrl);
    console.log(`📊 Video Response:`, {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries())
    });
    
    if (response.ok) {
      const blob = await response.blob();
      console.log(`✅ Video File Details:`, {
        size: blob.size,
        type: blob.type,
        filename: videoFilename
      });
      return true;
    } else {
      console.error('❌ Failed to fetch video file');
      return false;
    }
  } catch (error) {
    console.error('💥 Video file error:', error);
    return false;
  }
};

// Add to window for easy debugging
if (typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).debugAPIs = {
    debugSessionInfo,
    testSingleAPI,
    testAllAPIs,
    checkVideoFile
  };
  
  console.log('🔧 Debug tools available on window.debugAPIs');
  console.log('  - debugSessionInfo()');
  console.log('  - testAllAPIs()');
  console.log('  - checkVideoFile()');
}
