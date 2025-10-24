/**
 * Test script to verify profile personalization with actual data structure
 */

// Sample data structure from your localStorage
const sampleProfileData = {
  "githubProfile": {
    "login": "Arghadip-Chatterjee",
    "id": 114013720,
    "avatar_url": "https://avatars.githubusercontent.com/u/114013720?v=4",
    "name": "Arghadip Chatterjee",
    "company": null,
    "blog": "https://portfolio-mu-eight-85.vercel.app/",
    "location": null,
    "email": null,
    "bio": "Ex-SDE Intern at Inditech & Simtrak Solutions & Scalenow | 🌟 HACKFEST 2025-SAP INDIA (NAT) & Hacktoberfest 2022 Winner | 🏆 5x Hackathon Winner | FullStack Dev",
    "public_repos": 67,
    "followers": 13,
    "following": 7,
    "created_at": "2022-09-20T16:37:35Z",
    "updated_at": "2025-09-24T20:01:51Z"
  },
  "linkedinProfile": {
    "username": "arghadip-chatterjee",
    "profileUrl": "https://www.linkedin.com/in/arghadip-chatterjee",
    "message": "LinkedIn profile data requires official API integration",
    "note": "For production use, integrate with LinkedIn's official API",
    "scrapedAt": "2025-09-24T20:04:59.530Z"
  },
  "githubRepos": [
    {
      "id": 613920380,
      "name": "16AnaBengali.github.io",
      "full_name": "Arghadip-Chatterjee/16AnaBengali.github.io",
      "description": null,
      "html_url": "https://github.com/Arghadip-Chatterjee/16AnaBengali.github.io"
    }
  ],
  "resumeData": {
    "personal_info": {
      "name": "Arghadip Chatterjee",
      "email": "arghadip.chatterjee@example.com",
      "phone": "+91-9876543210",
      "location": "Kolkata, India"
    },
    "summary": "Experienced Full Stack Developer with expertise in modern web technologies",
    "skills": {
      "programming_languages": ["JavaScript", "TypeScript", "Python", "Java", "C++"],
      "frameworks": ["React", "Next.js", "Node.js", "Express.js", "Django"],
      "databases": ["MongoDB", "PostgreSQL", "MySQL"],
      "tools": ["Git", "Docker", "AWS", "Vercel"],
      "other": ["REST APIs", "GraphQL", "Microservices"]
    },
    "experience": [
      {
        "title": "SDE Intern",
        "company": "Inditech",
        "duration": "6 months",
        "description": "Developed full-stack applications using React and Node.js",
        "achievements": ["Built 3 major features", "Improved performance by 40%"]
      }
    ],
    "education": [
      {
        "degree": "Bachelor of Technology",
        "field": "Computer Science",
        "institution": "University of Technology",
        "graduation_year": "2024"
      }
    ],
    "projects": [
      {
        "name": "E-commerce Platform",
        "description": "Full-stack e-commerce solution with React and Node.js",
        "technologies": ["React", "Node.js", "MongoDB"],
        "key_features": ["User authentication", "Payment integration", "Admin dashboard"]
      }
    ],
    "certifications": ["AWS Certified Developer", "Google Cloud Professional"],
    "languages": ["English", "Bengali", "Hindi"],
    "additional_info": "5x Hackathon Winner, Open Source Contributor"
  },
  "githubUsername": "Arghadip-Chatterjee",
  "linkedinUsername": "arghadip-chatterjee"
};

// Simulate the personalization function
function testPersonalization(profileData, role) {
  console.log('🧪 [TEST] Testing profile personalization...');
  console.log('=' .repeat(60));
  
  // Extract detailed information from profileBuildResult structure
  const githubProfile = profileData.githubProfile || {};
  const linkedinProfile = profileData.linkedinProfile || {};
  const resumeData = profileData.resumeData || {};
  const githubRepos = profileData.githubRepos || [];

  // Extract specific details
  const githubUsername = githubProfile.login || profileData.githubUsername || '';
  const linkedinUsername = linkedinProfile.username || profileData.linkedinUsername || '';
  const githubBio = githubProfile.bio || '';
  const githubLocation = githubProfile.location || '';
  const githubCompany = githubProfile.company || '';
  const linkedinHeadline = linkedinProfile.headline || '';
  const linkedinLocation = linkedinProfile.location || '';
  const linkedinCompany = linkedinProfile.company || '';
  
  // Resume data - handle both old and new structure
  const skills = resumeData.skills || [];
  const experience = resumeData.experience || [];
  const education = resumeData.education || [];
  const projects = resumeData.projects || [];
  
  // Extract skills from the structured format
  let allSkills = [];
  if (skills && typeof skills === 'object') {
    allSkills = [
      ...(skills.programming_languages || []),
      ...(skills.frameworks || []),
      ...(skills.databases || []),
      ...(skills.tools || []),
      ...(skills.other || [])
    ];
  } else if (Array.isArray(skills)) {
    allSkills = skills;
  }
  
  // GitHub repositories (first 2)
  const topRepos = githubRepos.slice(0, 2);
  const repoNames = topRepos.map(repo => repo.name).join(', ');
  const repoLanguages = [...new Set(topRepos.flatMap(repo => repo.languages || []))].join(', ');
  const repoDescriptions = topRepos.map(repo => repo.description || '').filter(desc => desc).join(' | ');

  // Build comprehensive personalization context
  let personalizationContext = '';
  
  // GitHub information
  if (githubUsername) {
    personalizationContext += ` The candidate's GitHub username is ${githubUsername}. `;
    if (githubBio) {
      personalizationContext += ` Their GitHub bio: "${githubBio}". `;
    }
    if (githubLocation) {
      personalizationContext += ` They are located in ${githubLocation}. `;
    }
    if (githubCompany) {
      personalizationContext += ` They work at ${githubCompany}. `;
    }
    if (githubProfile.public_repos) {
      personalizationContext += ` They have ${githubProfile.public_repos} public repositories. `;
    }
    if (githubProfile.followers) {
      personalizationContext += ` They have ${githubProfile.followers} GitHub followers. `;
    }
    if (githubProfile.blog) {
      personalizationContext += ` Their portfolio/blog: ${githubProfile.blog}. `;
    }
  }
  
  // LinkedIn information
  if (linkedinUsername) {
    personalizationContext += ` Their LinkedIn profile is ${linkedinUsername}. `;
    if (linkedinHeadline) {
      personalizationContext += ` Their LinkedIn headline: "${linkedinHeadline}". `;
    }
    if (linkedinLocation) {
      personalizationContext += ` LinkedIn location: ${linkedinLocation}. `;
    }
    if (linkedinCompany) {
      personalizationContext += ` LinkedIn company: ${linkedinCompany}. `;
    }
  }
  
  // Resume skills and experience
  if (allSkills && allSkills.length > 0) {
    personalizationContext += ` They have technical skills in: ${allSkills.join(', ')}. `;
  }
  
  if (experience && experience.length > 0) {
    const recentExperience = experience.slice(0, 2).map(exp => 
      `${exp.title} at ${exp.company} (${exp.duration || 'Duration not specified'})`
    ).join('; ');
    personalizationContext += ` Their recent work experience includes: ${recentExperience}. `;
  }
  
  if (education && education.length > 0) {
    const recentEducation = education.slice(0, 2).map(edu => 
      `${edu.degree} in ${edu.field} from ${edu.institution}`
    ).join('; ');
    personalizationContext += ` Their education background: ${recentEducation}. `;
  }
  
  if (projects && projects.length > 0) {
    const recentProjects = projects.slice(0, 2).map(proj => 
      `${proj.name}: ${proj.description || 'No description'}`
    ).join('; ');
    personalizationContext += ` They have worked on projects: ${recentProjects}. `;
  }
  
  // GitHub repositories
  if (topRepos.length > 0) {
    personalizationContext += ` Their top GitHub repositories are: ${repoNames}. `;
    if (repoLanguages) {
      personalizationContext += ` These repos use technologies like: ${repoLanguages}. `;
    }
    if (repoDescriptions) {
      personalizationContext += ` Repository descriptions: ${repoDescriptions}. `;
    }
  }

  // Create a highly personalized first question
  let personalizedFirstQuestion = '';
  if (githubUsername || linkedinUsername || allSkills.length > 0 || topRepos.length > 0) {
    personalizedFirstQuestion = `Hello! I'm excited to learn about your ${role} experience. `;
    
    if (githubUsername) {
      personalizedFirstQuestion += `I see you're active on GitHub as ${githubUsername} with ${githubProfile.public_repos || 0} repositories. `;
      if (githubBio) {
        personalizedFirstQuestion += `I noticed from your bio that you're ${githubBio.toLowerCase()}. `;
      }
    }
    
    if (topRepos.length > 0) {
      personalizedFirstQuestion += `I see some interesting repositories like ${repoNames}. `;
    }
    
    if (allSkills.length > 0) {
      personalizedFirstQuestion += `I can see you have experience with ${allSkills.slice(0, 3).join(', ')}. `;
    }
    
    if (experience.length > 0) {
      const currentRole = experience[0];
      personalizedFirstQuestion += `I see you're currently working as ${currentRole.title} at ${currentRole.company}. `;
    }
    
    personalizedFirstQuestion += `Could you tell me about a recent project you're particularly proud of and how it demonstrates your expertise for this ${role} position?`;
  }

  console.log('📊 [TEST] Personalization Results:');
  console.log('=' .repeat(60));
  console.log('🎯 Role:', role);
  console.log('👤 GitHub Username:', githubUsername);
  console.log('🔗 LinkedIn Username:', linkedinUsername);
  console.log('💼 GitHub Bio:', githubBio);
  console.log('📚 Skills Count:', allSkills.length);
  console.log('🏢 Experience Count:', experience.length);
  console.log('🎓 Education Count:', education.length);
  console.log('🚀 Projects Count:', projects.length);
  console.log('📦 Repositories Count:', topRepos.length);
  console.log('=' .repeat(60));
  
  console.log('📝 Personalization Context:');
  console.log(personalizationContext);
  console.log('=' .repeat(60));
  
  console.log('❓ Personalized First Question:');
  console.log(personalizedFirstQuestion);
  console.log('=' .repeat(60));
  
  return {
    personalizationContext,
    personalizedFirstQuestion,
    extractedData: {
      githubUsername,
      linkedinUsername,
      githubBio,
      allSkills,
      experience,
      education,
      projects,
      topRepos
    }
  };
}

// Test with different roles
const roles = [
  'Software Engineer / Developer',
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer'
];

console.log('🚀 [TEST] Starting Profile Personalization Tests...');
console.log('=' .repeat(80));

roles.forEach((role, index) => {
  console.log(`\n🧪 [TEST] Test ${index + 1}: ${role}`);
  console.log('=' .repeat(60));
  
  const result = testPersonalization(sampleProfileData, role);
  
  console.log(`✅ [TEST] Test ${index + 1} completed for role: ${role}`);
  console.log(`📊 [TEST] Context length: ${result.personalizationContext.length} characters`);
  console.log(`❓ [TEST] Question length: ${result.personalizedFirstQuestion.length} characters`);
});

console.log('\n🎉 [TEST] All personalization tests completed!');
console.log('=' .repeat(80));
