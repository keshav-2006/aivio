/**
 * Test script to verify dual API integration
 * Tests both port 8000 (GitHub/LinkedIn) and port 3001 (Resume) endpoints
 */

const fs = require('fs');
const path = require('path');

// Test data
const testData = {
  githubUsername: 'octocat',
  linkedinUsername: 'test-user',
  // Create a dummy PDF file for testing
  resumeFile: null
};

// Create a dummy PDF file for testing
const createDummyPdf = () => {
  const dummyPdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj

4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
72 720 Td
(Test Resume Content) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000206 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
300
%%EOF`;

  const tempPdfPath = path.join(__dirname, 'temp-resume.pdf');
  fs.writeFileSync(tempPdfPath, dummyPdfContent);
  return tempPdfPath;
};

// Test GitHub/LinkedIn API (Port 8000)
const testGitHubLinkedInAPI = async () => {
  console.log('🧪 [TEST] Testing GitHub/LinkedIn API (Port 8000)...');
  
  try {
    const response = await fetch('http://localhost:8000/api/profile/build', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token'
      },
      body: JSON.stringify({
        githubUsername: testData.githubUsername,
        linkedinUsername: testData.linkedinUsername
      })
    });

    console.log('📡 [TEST] GitHub/LinkedIn API Response Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ [TEST] GitHub/LinkedIn API Success:', {
        hasGithubProfile: !!data.data?.githubProfile,
        hasLinkedinProfile: !!data.data?.linkedinProfile,
        githubReposCount: data.data?.githubRepos?.length || 0,
        message: data.message
      });
      return data;
    } else {
      const errorData = await response.json();
      console.error('❌ [TEST] GitHub/LinkedIn API Error:', errorData);
      return null;
    }
  } catch (error) {
    console.error('❌ [TEST] GitHub/LinkedIn API Network Error:', error.message);
    return null;
  }
};

// Test Resume API (Port 3001)
const testResumeAPI = async () => {
  console.log('🧪 [TEST] Testing Resume API (Port 3001)...');
  
  try {
    const resumePath = createDummyPdf();
    const FormData = require('form-data');
    const formData = new FormData();
    
    formData.append('githubUsername', testData.githubUsername);
    formData.append('linkedinUsername', testData.linkedinUsername);
    formData.append('resume', fs.createReadStream(resumePath));

    const response = await fetch('http://localhost:3001/api/profile/build', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer test-token',
        ...formData.getHeaders()
      },
      body: formData
    });

    console.log('📡 [TEST] Resume API Response Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ [TEST] Resume API Success:', {
        hasResumeData: !!data.data?.resumeData,
        skillsCount: Object.values(data.data?.resumeData?.skills || {}).flat().length,
        experienceCount: data.data?.resumeData?.experience?.length || 0,
        message: data.message
      });
      
      // Clean up temp file
      fs.unlinkSync(resumePath);
      return data;
    } else {
      const errorData = await response.json();
      console.error('❌ [TEST] Resume API Error:', errorData);
      
      // Clean up temp file
      fs.unlinkSync(resumePath);
      return null;
    }
  } catch (error) {
    console.error('❌ [TEST] Resume API Network Error:', error.message);
    return null;
  }
};

// Test combined integration
const testCombinedIntegration = async () => {
  console.log('🧪 [TEST] Testing Combined Integration...');
  
  try {
    // Test both APIs
    const githubLinkedinData = await testGitHubLinkedInAPI();
    const resumeData = await testResumeAPI();
    
    if (githubLinkedinData && resumeData) {
      // Simulate the frontend combination logic
      const combinedResult = {
        success: true,
        message: 'Profile built successfully with GitHub, LinkedIn, and resume data',
        data: {
          githubProfile: githubLinkedinData.data?.githubProfile || null,
          linkedinProfile: githubLinkedinData.data?.linkedinProfile || null,
          githubRepos: githubLinkedinData.data?.githubRepos || [],
          resumeData: resumeData.data?.resumeData || null,
          githubUsername: testData.githubUsername,
          linkedinUsername: testData.linkedinUsername
        },
        analysis_timestamp: new Date().toISOString(),
        sources: {
          githubLinkedin: 'port_8000',
          resume: 'port_3001'
        }
      };
      
      console.log('✅ [TEST] Combined Integration Success:', {
        hasGithubProfile: !!combinedResult.data.githubProfile,
        hasLinkedinProfile: !!combinedResult.data.linkedinProfile,
        hasResumeData: !!combinedResult.data.resumeData,
        githubReposCount: combinedResult.data.githubRepos.length,
        skillsCount: Object.values(combinedResult.data.resumeData?.skills || {}).flat().length,
        experienceCount: combinedResult.data.resumeData?.experience?.length || 0,
        totalDataSize: JSON.stringify(combinedResult).length
      });
      
      console.log('📊 [TEST] Sample Combined Data Structure:');
      console.log(JSON.stringify(combinedResult, null, 2));
      
      return true;
    } else {
      console.error('❌ [TEST] Combined Integration Failed - One or both APIs failed');
      return false;
    }
  } catch (error) {
    console.error('❌ [TEST] Combined Integration Error:', error.message);
    return false;
  }
};

// Main test function
const runTests = async () => {
  console.log('🚀 [TEST] Starting Dual API Integration Tests...');
  console.log('=' .repeat(60));
  
  const startTime = Date.now();
  
  try {
    const success = await testCombinedIntegration();
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log('=' .repeat(60));
    if (success) {
      console.log('✅ [TEST] All tests passed successfully!');
      console.log(`⏱️  [TEST] Total duration: ${duration}ms`);
    } else {
      console.log('❌ [TEST] Some tests failed. Check the logs above.');
    }
  } catch (error) {
    console.error('❌ [TEST] Test execution failed:', error.message);
  }
};

// Run tests if this script is executed directly
if (require.main === module) {
  runTests();
}

module.exports = {
  testGitHubLinkedInAPI,
  testResumeAPI,
  testCombinedIntegration,
  runTests
};
