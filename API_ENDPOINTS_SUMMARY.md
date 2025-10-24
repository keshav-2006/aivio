# API Endpoints Summary - Direct Server Calls

## 🔐 Authentication
**All endpoints require Bearer Token authentication:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2ODljOGI0NTIwYjBhOTMwN2IyMTNiODIiLCJlbWFpbCI6InNvdXJhdm1pdHJhLm1haWxAZ21haWwuY29tIiwidXNlcm5hbWUiOiJzbV9pMnBsIiwicm9sZSI6ImNhbmRpZGF0ZSIsImNvbGxlZ2VOYW1lIjpudWxsLCJpYXQiOjE3NTU3MDkzNzYsImV4cCI6MTc1NjMxNDE3Nn0.FoLLH8-WIeDcK-L2Gb_BvsEuqwPbED2xrSGav8nazTU
```

## 📊 1. Session Evaluation API
**Endpoint:** `GET http://127.0.0.1:5001/api/session/{session_id}/evaluation`

**Response:**
```json
{
  "session_id": 123,
  "applied_role": "Software Engineering",
  "interview_status": "completed",
  "question_scores": {"1": 8, "2": 6, "3": 9, "4": 7},
  "question_levels": {"1": "Good", "2": "Moderate", "3": "Good", "4": "Moderate"},
  "overall_level": "Good",
  "overall_score": 7.5,
  "total_answered_questions": 4,
  "total_evaluated_questions": 4,
  "is_time_based_interview": true,
  "domain": "Software Engineering",
  "domain_rank": 2,
  "total_candidates_in_domain": 10,
  "percentile": 90.0,
  "percentile_message": "🏆 Excellent! You're in the top 10.0% of candidates",
  "ranking_message": "You are ranked #2 out of 10 candidates in Software Engineering"
}
```

## 🧠 2. Confidence Analysis API
**Endpoint:** `POST http://127.0.0.1:5002/api/evaluate-interview`

**Request:** Form Data
- `session_id` (string, required)

**Response:**
```json
{
  "analytical_thinking_score": 4.93,
  "email": "priyadeepmullick@gmail.com",
  "problem_solving_score": 4.53,
  "session_id": "4"
}
```

## 😊 3. Emotion Analysis API
**Endpoint:** `POST http://127.0.0.1:5004/upload_video`

**Request:** Form Data
- `video` (file, required) → Video file to upload
- `session_id` (string, required) → Interview session ID

**Response:**
```json
{
  "eq_score": 0.87
}
```

## 👔 4. Attire & Body Language Analysis API
**Endpoint:** `POST http://127.0.0.1:5005/api/ml_interview/analyze`

**Request:** Form Data
- `interview_session_id` (string, required) → Interview session ID
- `video` (file, required) → Interview video file

**Response:**
```json
{
  "analysis_id": 10,
  "body_posture": "Slouched",
  "eye_contact": "Good",
  "eye_contact_score": "10.00",
  "message": "Interview analysis completed successfully",
  "posture_score": "0.00",
  "session_duration": 20.9,
  "session_id": 1,
  "timestamp": "2025-08-19T20:14:09.009186"
}
```

## 📝 5. Grammar Analysis API
**Endpoint:** `POST http://127.0.0.1:5003/api/grammar-analysis/{session_id}`

**Request:** POST with session_id in URL path

**Expected Response:** Communication and language proficiency analysis

## 📈 6. Combined Confidence/Presence Score API
**Endpoint:** `GET http://127.0.0.1:5006/api/combined-score/{session_id}`

**Request:** GET with session_id in URL path

**Response:**
```json
{
  "success": true,
  "session_id": 4,
  "email": "user@example.com",
  "confidence_presence_score": 7.85
}
```

## 📤 7. Report Upload API
**Endpoint:** `POST http://127.0.0.1:5008/api/users/reports`

**Request:** Form Data
- `session_id` (string, required)
- `file` (file, required) → PDF report file

**Expected Response:** Upload confirmation

---

## 🔄 Call Sequence

The APIs should be called in this specific order for optimal analysis:

1. **Session Evaluation** → Get overall interview metadata
2. **Emotion Analysis** → Upload video for EQ analysis  
3. **Attire Analysis** → Analyze professional presentation
4. **Grammar Analysis** → Evaluate communication skills
5. **Confidence Analysis** → Assess problem-solving abilities
6. **Combined Score** → Get final comprehensive scoring
7. **Report Upload** → Submit generated PDF report

## ⚡ Implementation Notes

- All APIs use direct HTTPS calls (no proxies)
- Bearer token authentication required for ALL endpoints
- Form data used for file uploads (emotion, attire analyses)
- Sequential processing with progress tracking
- Automatic retry logic (up to 3 attempts per call)
- Graceful error handling with fallback default values
- Results cached in localStorage for report generation
