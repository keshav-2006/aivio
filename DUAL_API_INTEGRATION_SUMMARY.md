# Dual API Integration Summary

## Overview
This implementation combines data from two different backend services to create a comprehensive candidate profile:

- **Port 8000**: GitHub and LinkedIn data scraping
- **Port 3001**: Resume parsing and analysis using OpenAI GPT-4o mini

## Architecture

```
Frontend (ProfileBuilder.tsx)
├── API Call 1: Port 8000 (GitHub/LinkedIn)
│   └── POST /api/profile/build
│       └── Body: { githubUsername, linkedinUsername }
│       └── Response: { githubProfile, linkedinProfile, githubRepos }
│
├── API Call 2: Port 3001 (Resume Analysis)
│   └── POST /api/profile/build
│       └── Body: FormData with resume file
│       └── Response: { resumeData }
│
└── Data Combination
    └── localStorage.setItem('profileBuildResult', combinedData)
```

## Backend Implementation (Port 3001)

### Dependencies Added
```json
{
  "pdf-parse": "^1.1.1",
  "mammoth": "^1.6.0"
}
```

### New Endpoint: `/api/profile/build`
- **Method**: POST
- **Content-Type**: multipart/form-data
- **Parameters**:
  - `githubUsername` (string)
  - `linkedinUsername` (string)
  - `resume` (file) - PDF or DOCX format

### Resume Processing Flow
1. **File Upload**: Accept PDF and DOCX files via Multer
2. **Text Extraction**: 
   - PDF: Using `pdf-parse` library
   - DOCX: Using `mammoth` library
3. **AI Analysis**: Send extracted text to OpenAI GPT-4o mini
4. **Structured Output**: Return JSON with parsed resume data

### OpenAI Integration
- **Model**: `gpt-4o-mini-2024-07-18`
- **Response Format**: JSON object
- **Temperature**: 0.3 (for consistent output)
- **Max Tokens**: 2000

### Extracted Resume Data Structure
```json
{
  "personal_info": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "location": "string"
  },
  "summary": "string",
  "skills": {
    "programming_languages": ["string array"],
    "frameworks": ["string array"],
    "databases": ["string array"],
    "tools": ["string array"],
    "other": ["string array"]
  },
  "experience": [
    {
      "title": "string",
      "company": "string",
      "duration": "string",
      "description": "string",
      "achievements": ["string array"]
    }
  ],
  "education": [
    {
      "degree": "string",
      "field": "string",
      "institution": "string",
      "graduation_year": "string"
    }
  ],
  "projects": [
    {
      "name": "string",
      "description": "string",
      "technologies": ["string array"],
      "key_features": ["string array"]
    }
  ],
  "certifications": ["string array"],
  "languages": ["string array"],
  "additional_info": "string"
}
```

## Frontend Implementation (ProfileBuilder.tsx)

### Updated Flow
1. **Form Validation**: Ensure all fields are filled
2. **Dual API Calls**:
   - Call port 8000 for GitHub/LinkedIn data
   - Call port 3001 for resume analysis
3. **Data Combination**: Merge both responses
4. **Local Storage**: Store combined result

### Combined Data Structure
```json
{
  "success": true,
  "message": "Profile built successfully with GitHub, LinkedIn, and resume data",
  "data": {
    "githubProfile": { /* GitHub data from port 8000 */ },
    "linkedinProfile": { /* LinkedIn data from port 8000 */ },
    "githubRepos": [ /* GitHub repos from port 8000 */ ],
    "resumeData": { /* Resume data from port 3001 */ },
    "githubUsername": "string",
    "linkedinUsername": "string"
  },
  "analysis_timestamp": "ISO string",
  "sources": {
    "githubLinkedin": "port_8000",
    "resume": "port_3001"
  }
}
```

## Error Handling

### Backend Error Handling
- File type validation (PDF/DOCX only)
- OpenAI API error handling
- JSON parsing fallback
- Comprehensive logging

### Frontend Error Handling
- Network error handling
- API response validation
- User-friendly error messages
- Detailed console logging

## Testing

### Test Script: `test-dual-api-integration.js`
- Tests both API endpoints
- Simulates frontend combination logic
- Validates data structure
- Performance timing

### Running Tests
```bash
# Install dependencies
cd backend && npm install

# Start backend server (Port 3001)
cd backend && node server.js

# Start GitHub/LinkedIn server (Port 8000)
# (Assuming it's already running)

# Run integration tests
node test-dual-api-integration.js
```

## Environment Variables Required

### Backend (.env)
```
OPENAI_API_KEY=your_openai_api_key_here
```

## File Structure
```
backend/
├── server.js (updated with resume parsing)
├── package.json (updated with new dependencies)
└── temp/ (for file uploads)

src/components/
└── ProfileBuilder.tsx (updated with dual API calls)

test-dual-api-integration.js (new test script)
DUAL_API_INTEGRATION_SUMMARY.md (this file)
```

## Usage Instructions

1. **Start Backend Servers**:
   - Port 8000: GitHub/LinkedIn scraping service
   - Port 3001: Resume analysis service

2. **Configure Environment**:
   - Set `OPENAI_API_KEY` in backend/.env

3. **Use Profile Builder**:
   - Enter GitHub username
   - Enter LinkedIn username
   - Upload resume (PDF or DOCX)
   - Click "Let's Build Candidate Profile"

4. **Data Storage**:
   - Combined profile data stored in localStorage
   - Key: `'profileBuildResult'`
   - Accessible by other components

## Benefits

1. **Comprehensive Profile**: Combines social media, code repositories, and resume data
2. **AI-Powered Analysis**: Uses GPT-4o mini for intelligent resume parsing
3. **Flexible Architecture**: Separate services for different data sources
4. **Error Resilience**: Robust error handling and fallback mechanisms
5. **Easy Integration**: Simple localStorage-based data sharing

## Future Enhancements

1. **Caching**: Implement Redis for API response caching
2. **Batch Processing**: Process multiple resumes simultaneously
3. **Data Validation**: Add schema validation for extracted data
4. **Progress Tracking**: Real-time progress updates for long-running operations
5. **Data Export**: Export combined profile data to various formats
