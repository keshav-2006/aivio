# Profile Personalization Flow Documentation

## Overview
This document explains how the profile data from localStorage flows through the system to create highly personalized interview prompts.

## Data Flow

```
1. ProfileBuilder.tsx (Frontend)
   ↓
2. Dual API Calls (Port 8000 + Port 3001)
   ↓
3. Combined Data Storage (localStorage)
   ↓
4. ProfileInterviewSetup.tsx (Frontend)
   ↓
5. Backend Personalization (server.js)
   ↓
6. Personalized Interview Prompts
```

## Profile Data Structure

The profile data stored in localStorage (`'profileBuildResult'`) has this structure:

```json
{
  "success": true,
  "message": "Profile built successfully with GitHub, LinkedIn, and resume data",
  "data": {
    "githubProfile": {
      "login": "Arghadip-Chatterjee",
      "name": "Arghadip Chatterjee",
      "bio": "Ex-SDE Intern at Inditech & Simtrak Solutions...",
      "public_repos": 67,
      "followers": 13,
      "blog": "https://portfolio-mu-eight-85.vercel.app/",
      "location": null,
      "company": null
    },
    "linkedinProfile": {
      "username": "arghadip-chatterjee",
      "profileUrl": "https://www.linkedin.com/in/arghadip-chatterjee"
    },
    "githubRepos": [
      {
        "name": "16AnaBengali.github.io",
        "description": null,
        "html_url": "https://github.com/..."
      }
    ],
    "resumeData": {
      "personal_info": {
        "name": "Arghadip Chatterjee",
        "email": "arghadip.chatterjee@example.com",
        "phone": "+91-9876543210",
        "location": "Kolkata, India"
      },
      "summary": "Experienced Full Stack Developer...",
      "skills": {
        "programming_languages": ["JavaScript", "TypeScript", "Python"],
        "frameworks": ["React", "Next.js", "Node.js"],
        "databases": ["MongoDB", "PostgreSQL"],
        "tools": ["Git", "Docker", "AWS"],
        "other": ["REST APIs", "GraphQL"]
      },
      "experience": [
        {
          "title": "SDE Intern",
          "company": "Inditech",
          "duration": "6 months",
          "description": "Developed full-stack applications...",
          "achievements": ["Built 3 major features"]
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
          "description": "Full-stack e-commerce solution...",
          "technologies": ["React", "Node.js", "MongoDB"],
          "key_features": ["User authentication", "Payment integration"]
        }
      ],
      "certifications": ["AWS Certified Developer"],
      "languages": ["English", "Bengali", "Hindi"]
    },
    "githubUsername": "Arghadip-Chatterjee",
    "linkedinUsername": "arghadip-chatterjee"
  }
}
```

## Personalization Process

### 1. Data Extraction (Backend)
The `personalizeProfilePrompts` function extracts:

**GitHub Data:**
- Username, bio, location, company
- Public repos count, followers count
- Portfolio/blog URL
- Repository names and descriptions

**LinkedIn Data:**
- Username and profile URL
- Headline, location, company (if available)

**Resume Data:**
- Structured skills (programming languages, frameworks, databases, tools)
- Work experience with titles, companies, durations
- Education background
- Project details with technologies
- Certifications and languages

### 2. Context Building
Creates a comprehensive personalization context:

```
"The candidate's GitHub username is Arghadip-Chatterjee. Their GitHub bio: "Ex-SDE Intern at Inditech & Simtrak Solutions & Scalenow | 🌟 HACKFEST 2025-SAP INDIA (NAT) & Hacktoberfest 2022 Winner | 🏆 5x Hackathon Winner | FullStack Dev". They have 67 public repositories. They have 13 GitHub followers. Their portfolio/blog: https://portfolio-mu-eight-85.vercel.app/. Their LinkedIn profile is arghadip-chatterjee. They have technical skills in: JavaScript, TypeScript, Python, Java, C++, React, Next.js, Node.js, Express.js, Django, MongoDB, PostgreSQL, MySQL, Git, Docker, AWS, Vercel, REST APIs, GraphQL, Microservices. Their recent work experience includes: SDE Intern at Inditech (6 months). Their education background: Bachelor of Technology in Computer Science from University of Technology. They have worked on projects: E-commerce Platform: Full-stack e-commerce solution with React and Node.js. Their top GitHub repositories are: 16AnaBengali.github.io."
```

### 3. Personalized First Question
Creates a highly targeted first question:

```
"Hello! I'm excited to learn about your Software Engineer / Developer experience. I see you're active on GitHub as Arghadip-Chatterjee with 67 repositories. I noticed from your bio that you're ex-sde intern at inditech & simtrak solutions & scalenow | 🌟 hackfest 2025-sap india (nat) & hacktoberfest 2022 winner | 🏆 5x hackathon winner | fullstack dev. I see some interesting repositories like 16AnaBengali.github.io. I can see you have experience with JavaScript, TypeScript, Python. I see you're currently working as SDE Intern at Inditech. Could you tell me about a recent project you're particularly proud of and how it demonstrates your expertise for this Software Engineer / Developer position?"
```

## Enhanced Features

### 1. Skills Extraction
- Handles both old and new resume data structures
- Combines all skill categories into a single array
- Prioritizes most relevant skills for the role

### 2. GitHub Integration
- Uses actual repository data
- References specific achievements from bio
- Includes portfolio/blog information

### 3. Experience Context
- References current/previous roles
- Includes company names and durations
- Mentions key achievements

### 4. Project References
- Uses actual project names and descriptions
- References technologies used
- Connects projects to role requirements

## Usage in Interview

The personalized data is used to:

1. **Create targeted questions** based on actual experience
2. **Reference specific projects** and technologies
3. **Ask about relevant achievements** from GitHub/LinkedIn
4. **Connect background to role requirements**
5. **Maintain context** throughout the interview

## Benefits

1. **Highly Relevant Questions**: Questions are based on actual experience
2. **Personal Connection**: Interviewer references specific achievements
3. **Technical Depth**: Questions match actual skill set
4. **Professional Context**: References real work experience
5. **Engaging Experience**: Candidate feels the interviewer knows their background

## Testing

Use `test-profile-personalization.js` to verify:
- Data extraction works correctly
- Personalization context is comprehensive
- First question is highly targeted
- All data sources are utilized

## Future Enhancements

1. **Dynamic Question Generation**: Generate follow-up questions based on responses
2. **Skill Matching**: Match skills to role requirements more precisely
3. **Achievement Highlighting**: Focus on most relevant achievements
4. **Technology Stack Analysis**: Deep dive into specific technologies
5. **Project Deep Dives**: Ask detailed questions about specific projects
