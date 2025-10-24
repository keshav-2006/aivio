// Test script for resume parsing functionality
const fs = require('fs');
const path = require('path');

// Test the resume parsing endpoint
async function testResumeParsing() {
  console.log('🧪 Testing Resume Parsing Endpoint...');
  
  try {
    // Create a test FormData
    const FormData = require('form-data');
    const form = new FormData();
    
    // Add test data
    form.append('githubUsername', 'testuser');
    form.append('linkedinUsername', 'testuser-linkedin');
    
    // Create a simple test resume text file
    const testResumeText = `
John Doe
Software Engineer
Email: john.doe@email.com
Phone: (555) 123-4567
Location: San Francisco, CA

PROFESSIONAL SUMMARY
Experienced software engineer with 5+ years of experience in full-stack development, specializing in React, Node.js, and cloud technologies.

TECHNICAL SKILLS
Programming Languages: JavaScript, Python, Java, TypeScript
Frameworks: React, Node.js, Express, Django
Databases: PostgreSQL, MongoDB, Redis
Tools: Git, Docker, AWS, Jenkins

EXPERIENCE
Senior Software Engineer | Tech Corp | 2020-2024
- Led development of microservices architecture
- Improved system performance by 40%
- Mentored junior developers

Software Engineer | StartupXYZ | 2018-2020
- Built responsive web applications using React
- Implemented CI/CD pipelines
- Collaborated with cross-functional teams

EDUCATION
Bachelor of Science in Computer Science
University of California, Berkeley | 2018

PROJECTS
E-commerce Platform
- Built full-stack e-commerce solution using React and Node.js
- Implemented payment processing and inventory management
- Technologies: React, Node.js, PostgreSQL, Stripe API

Task Management App
- Developed collaborative task management application
- Real-time updates using WebSocket
- Technologies: React, Socket.io, MongoDB
`;

    // Write test resume to a temporary file
    const testResumePath = path.join(__dirname, 'test-resume.txt');
    fs.writeFileSync(testResumePath, testResumeText);
    
    // Add the test resume file to FormData
    form.append('resume', fs.createReadStream(testResumePath), {
      filename: 'test-resume.txt',
      contentType: 'text/plain'
    });

    // Make request to the backend
    const response = await fetch('http://localhost:3001/api/profile/build', {
      method: 'POST',
      body: form,
      headers: {
        ...form.getHeaders()
      }
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Resume parsing test successful!');
      console.log('📊 Response data structure:');
      console.log('- Success:', result.success);
      console.log('- Message:', result.message);
      console.log('- Has resumeData:', !!result.data?.resumeData);
      console.log('- Skills count:', Object.values(result.data?.resumeData?.skills || {}).flat().length);
      console.log('- Experience count:', result.data?.resumeData?.experience?.length || 0);
      console.log('- Education count:', result.data?.resumeData?.education?.length || 0);
      console.log('- Projects count:', result.data?.resumeData?.projects?.length || 0);
      
      // Show sample extracted data
      if (result.data?.resumeData) {
        console.log('\n📋 Sample extracted data:');
        console.log('- Personal Info:', result.data.resumeData.personal_info);
        console.log('- Skills:', result.data.resumeData.skills);
        console.log('- First Experience:', result.data.resumeData.experience?.[0]);
        console.log('- First Project:', result.data.resumeData.projects?.[0]);
      }
    } else {
      console.error('❌ Resume parsing test failed:');
      console.error('- Status:', response.status);
      console.error('- Error:', result.error);
      console.error('- Details:', result.details);
    }

    // Clean up test file
    fs.unlinkSync(testResumePath);
    
  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

// Run the test
testResumeParsing();
