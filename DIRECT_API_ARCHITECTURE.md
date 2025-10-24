# Direct API Architecture - Interview Report System

## 🚀 Overview

This system now makes **direct API calls** from the frontend to multiple analysis servers without using any proxies. Each server handles a specific aspect of interview analysis.

## 🏗️ Architecture

### Frontend → Direct Server Calls

```
Frontend (Next.js)
    ↓ Direct HTTP calls
    ├── http://127.0.0.1:5001                    (Session Evaluation)
    ├── http://127.0.0.1:5004                    (Emotion Analysis)
    ├── http://127.0.0.1:5002                    (Confidence/Problem Solving)
    ├── http://127.0.0.1:5003                    (Grammar/Communication)
    ├── http://127.0.0.1:5005                    (Attire/Posture Analysis)
    ├── http://127.0.0.1:5006                    (Combined Score)
    └── http://127.0.0.1:5008                    (Report Upload)
```

## 📡 API Service Implementation

### Centralized API Service (`src/services/apiService.ts`)

- **Unified Error Handling**: Consistent retry logic across all servers
- **Type Safety**: TypeScript interfaces for all responses
- **Progress Tracking**: Real-time progress updates during analysis
- **Clean Architecture**: Single service managing all server communications

### Key Features:

1. **Automatic Retries**: Up to 3 attempts per API call with exponential backoff
2. **Error Recovery**: Graceful fallbacks for failed calls
3. **Progress Monitoring**: Real-time feedback during comprehensive analysis
4. **Result Caching**: Stores all analysis results in localStorage for report generation

## 🔄 Analysis Flow

### Step-by-Step Server Communication:

1. **Session Evaluation** (20% progress)
   - `GET /api/session/{sessionId}/evaluation`
   - **Auth**: Bearer Token Required
   - **Response**: Overall score, percentile, domain ranking, question scores
   
2. **Emotion Analysis** (40% progress)  
   - `POST /upload_video`
   - **Auth**: Bearer Token Required
   - **Body**: FormData (video file + session_id)
   - **Response**: EQ score (0-1 scale)

3. **Attire Analysis** (60% progress)
   - `POST /api/ml_interview/analyze`
   - **Auth**: Bearer Token Required
   - **Body**: FormData (video file + interview_session_id)
   - **Response**: Eye contact score, posture score, body language analysis

4. **Grammar Analysis** (80% progress)
   - `POST /api/grammar-analysis/{sessionId}`
   - **Auth**: Bearer Token Required
   - **Response**: Communication and language proficiency scores

5. **Confidence Analysis** (90% progress)
   - `POST /api/evaluate-interview`
   - **Auth**: Bearer Token Required
   - **Body**: FormData (session_id)
   - **Response**: Analytical thinking score, problem solving score

6. **Combined Score** (100% progress)
   - `GET /api/combined-score/{sessionId}`
   - **Auth**: Bearer Token Required
   - **Response**: Confidence presence score

## 📊 Report Generation

### Enhanced Report System:

- **Direct Data Loading**: Reports load analysis results directly from localStorage
- **PDF Generation**: Client-side PDF creation with jsPDF
- **Backend Upload**: Automatic report upload to backend after generation
- **Error Resilience**: Works even if some analysis steps fail

## 🛠️ Components Updated

### `InterviewComplete.tsx`
- Removed ineffective CORS headers
- Integrated centralized API service
- Added comprehensive progress tracking
- Simplified error handling

### `InterviewReport.tsx`
- Enhanced report generation
- Direct backend upload integration
- Improved data processing

### `apiService.ts` (New)
- Centralized server communication
- Type-safe API interfaces
- Unified error handling
- Progress tracking capabilities

## 🚀 Usage Example

```typescript
import { apiService } from '@/services/apiService';

// Perform comprehensive analysis
const results = await apiService.performComprehensiveAnalysis(
  sessionId,
  videoFile,
  (step, progress) => {
    console.log(`${step} - ${progress}%`);
  }
);

// Save results for report
apiService.saveAnalysisResults(results, metadata);

// Upload report to backend
const uploadResult = await apiService.uploadReport(
  sessionId, 
  pdfBlob, 
  fileName
);
```

## ⚡ Performance Benefits

1. **No Proxy Overhead**: Direct server communication eliminates middleware latency
2. **Parallel Processing**: Multiple analyses can run simultaneously
3. **Efficient Caching**: Results stored locally for immediate report generation
4. **Error Isolation**: Individual server failures don't break the entire process

## 🔧 Configuration

### Server Endpoints (Configurable in `apiService.ts`):

```typescript
private readonly servers = {
  interview: 'http://127.0.0.1:5001',
  emotion: 'http://127.0.0.1:5004', 
  confidence: 'http://127.0.0.1:5002',
  grammar: 'http://127.0.0.1:5003',
  attire: 'http://127.0.0.1:5005',
  combinedScore: 'http://127.0.0.1:5006',
};

// Authentication Token (Required for ALL endpoints)
private getAuthToken(): string {
  return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2ODljOGI0NTIwYjBhOTMwN2IyMTNiODIiLCJlbWFpbCI6InNvdXJhdm1pdHJhLm1haWxAZ21haWwuY29tIiwidXNlcm5hbWUiOiJzbV9pMnBsIiwicm9sZSI6ImNhbmRpZGF0ZSIsImNvbGxlZ2VOYW1lIjpudWxsLCJpYXQiOjE3NTU3MDkzNzYsImV4cCI6MTc1NjMxNDE3Nn0.FoLLH8-WIeDcK-L2Gb_BvsEuqwPbED2xrSGav8nazTU";
}
```

### API Response Formats:

#### Session Evaluation Response:
```json
{
  "session_id": 123,
  "applied_role": "Software Engineering",
  "overall_score": 7.5,
  "percentile": 90.0,
  "domain_rank": 2,
  "total_candidates_in_domain": 10,
  "percentile_message": "🏆 Excellent! You're in the top 10.0% of candidates",
  "ranking_message": "You are ranked #2 out of 10 candidates in Software Engineering"
}
```

#### Confidence Analysis Response:
```json
{
  "analytical_thinking_score": 4.93,
  "problem_solving_score": 4.53,
  "email": "priyadeepmullick@gmail.com",
  "session_id": "4"
}
```

#### Emotion Analysis Response:
```json
{
  "eq_score": 0.87
}
```

#### Combined Score Response:
```json
{
  "success": true,
  "session_id": 4,
  "confidence_presence_score": 7.85
}
```

## 🛡️ Error Handling

- **Automatic Retries**: 3 attempts per failed call
- **Graceful Degradation**: Missing data doesn't break the report
- **Comprehensive Logging**: Detailed console logs for debugging
- **User Feedback**: Real-time progress and error notifications

## 📈 Monitoring

All API calls include comprehensive logging:
- Request/response timing
- Success/failure status
- Error details and retry attempts
- Progress tracking throughout the analysis pipeline

## 🎯 Next Steps

The system is now optimized for direct server communication with:
- ✅ No proxy dependencies
- ✅ Robust error handling  
- ✅ Real-time progress tracking
- ✅ Comprehensive report generation
- ✅ Type-safe API interfaces

The interview analysis and report generation process is now fully decoupled from any middleware, providing better performance and reliability.
