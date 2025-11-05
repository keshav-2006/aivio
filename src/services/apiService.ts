/**
 * Centralized API service for direct server communication
 * Handles all API calls to different servers without proxies
 */

import { authStorage } from '@/lib/authStorage';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface InterviewAnalysisData {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sessionEvaluation?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  emotionData?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  confidenceData?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  grammarData?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attireData?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  combinedScore?: any;
}

class ApiService {
  private readonly servers = {
    interview: 'https://interviewserver.skillara.asia',
    emotion: 'https://emotionserver.skillara.asia',
    confidence: 'https://confidenceserver.skillara.asia',
    grammar: 'https://grammarserver.skillara.asia',
    attire: 'https://attireserver.skillara.asia',
    combinedScore: 'https://confipresence.skillara.asia',
  };

  private getAuthToken(): string | null {
    return authStorage.getItem('token');
  }

  private async makeRequest<T>(
    url: string, 
    options: RequestInit = {}, 
    maxRetries: number = 3
  ): Promise<ApiResponse<T>> {
    const requestOptions: RequestInit = {
      ...options,
      headers: {
        'Accept': 'application/json',
        ...options.headers,
      },
    };

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🌐 API Call (Attempt ${attempt}): ${url}`);
        console.log(`📋 Request Options:`, {
          method: requestOptions.method,
          headers: requestOptions.headers,
          bodyType: requestOptions.body instanceof FormData ? 'FormData' : typeof requestOptions.body
        });
        
        const response = await fetch(url, requestOptions);
        
        console.log(`📊 Response Status: ${response.status} ${response.statusText}`);
        
        if (response.ok) {
          const contentType = response.headers.get('content-type');
          let data;
          
          if (contentType && contentType.includes('application/json')) {
            data = await response.json();
          } else {
            const text = await response.text();
            console.log(`⚠️ Non-JSON response from ${url}:`, text);
            data = { message: text };
          }
          
          console.log(`✅ API Success: ${url}`, data);
          return { success: true, data };
        }
        
        // Get error details from response
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorText = await response.text();
          if (errorText) {
            errorMessage += ` - ${errorText}`;
          }
        } catch {
          // Ignore error reading response body
        }
        
        throw new Error(errorMessage);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        console.log(`❌ API Call attempt ${attempt} failed for ${url}:`, errorMsg);
        
        if (attempt === maxRetries) {
          return { 
            success: false, 
            error: errorMsg
          };
        }
        
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
    
    return { success: false, error: 'Max retries exceeded' };
  }

  // 1. Session Evaluation
  async getSessionEvaluation(sessionId: string): Promise<ApiResponse> {
    const url = `${this.servers.interview}/api/session/${sessionId}/evaluation`;
    return this.makeRequest(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
    });
  }

  // 2. Emotion Analysis
  async analyzeEmotion(videoFile: File, sessionId: string): Promise<ApiResponse> {
    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('session_id', sessionId);

    const url = `${this.servers.emotion}/api/upload_video`;
    return this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
      body: formData,
    });
  }

  // 3. Attire Analysis
  async analyzeAttire(videoFile: File, sessionId: string): Promise<ApiResponse> {
    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('interview_session_id', sessionId);

    const url = `${this.servers.attire}/api/ml_interview/analyze`;
    return this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
      body: formData,
    });
  }

  // 4. Grammar Analysis
  async analyzeGrammar(sessionId: string): Promise<ApiResponse> {
    const url = `${this.servers.grammar}/api/grammar-analysis/${sessionId}`;
    return this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
    });
  }

  // 4a. Grammar Analysis Status Check
  async checkGrammarStatus(taskId: string): Promise<ApiResponse> {
    const url = `${this.servers.grammar}/api/grammar-analysis/status/${taskId}`;
    return this.makeRequest(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
    });
  }

  // 5. Confidence/Problem Solving Analysis
  // Accepts either a sessionId string or full payload for flexibility in tests/builds
  async evaluateInterview(
    payload: string | {
      analytical_thinking_score: number;
      email: string;
      problem_solving_score: number;
      session_id: string;
    }
  ): Promise<ApiResponse> {
    const formData = new FormData();

    if (typeof payload === 'string') {
      formData.append('session_id', payload);
    } else {
      formData.append('session_id', payload.session_id);
      formData.append('analytical_thinking_score', String(payload.analytical_thinking_score));
      formData.append('problem_solving_score', String(payload.problem_solving_score));
      formData.append('email', payload.email);
    }

    const url = `${this.servers.confidence}/api/evaluate-interview`;
    return this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
      body: formData,
    });
  }

  // 6. Combined Score
  async getCombinedScore(sessionId: string): Promise<ApiResponse> {
    const url = `${this.servers.combinedScore}/api/combined-score/${sessionId}`;
    return this.makeRequest(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
    });
  }

  // Comprehensive Analysis - calls all servers in sequence
  async performComprehensiveAnalysis(
    sessionId: string, 
    videoFile?: File,
    onProgress?: (step: string, progress: number) => void
  ): Promise<InterviewAnalysisData> {
    const results: InterviewAnalysisData = {};

    console.log(`🚀 Starting comprehensive analysis for session: ${sessionId}`);
    console.log(`📹 Video file available: ${videoFile ? 'Yes' : 'No'}`);
    
    if (videoFile) {
      console.log(`📹 Video file details:`, {
        name: videoFile.name,
        size: videoFile.size,
        type: videoFile.type
      });
    }

    try {
      // Step 1: Session Evaluation (20%) - CRITICAL FIRST STEP
      onProgress?.('🔍 Validating session and getting evaluation...', 20);
      console.log(`📊 Step 1: Calling session evaluation for session ${sessionId}`);
      
      const sessionResult = await this.getSessionEvaluation(sessionId);
      if (sessionResult.success) {
        results.sessionEvaluation = sessionResult.data;
        console.log(`✅ Session validation successful:`, sessionResult.data);
      } else {
        console.error(`❌ Session validation failed:`, sessionResult.error);
        results.sessionEvaluation = {};
        // Continue with other APIs even if session evaluation fails
      }

      if (videoFile) {
        // Step 2: Emotion Analysis (40%) 
        onProgress?.('😊 Analyzing emotional intelligence...', 40);
        console.log(`📊 Step 2: Uploading video for emotion analysis`);
        
        const emotionResult = await this.analyzeEmotion(videoFile, sessionId);
        if (emotionResult.success) {
          results.emotionData = emotionResult.data;
          console.log(`✅ Emotion analysis successful:`, emotionResult.data);
        } else {
          console.error(`❌ Emotion analysis failed:`, emotionResult.error);
          results.emotionData = { eq_score: 0 };
        }

        // Step 3: Attire Analysis (60%)
        onProgress?.('👔 Analyzing professional presentation...', 60);
        console.log(`📊 Step 3: Uploading video for attire analysis`);
        
        const attireResult = await this.analyzeAttire(videoFile, sessionId);
        if (attireResult.success) {
          results.attireData = attireResult.data;
          console.log(`✅ Attire analysis successful:`, attireResult.data);
        } else {
          console.error(`❌ Attire analysis failed:`, attireResult.error);
          results.attireData = {
            eye_contact_score: 0,
            posture_score: 0
          };
        }
      } else {
        console.warn(`⚠️ Skipping video-based analyses (emotion, attire) - no video file available`);
        results.emotionData = { eq_score: 0 };
        results.attireData = { eye_contact_score: 0, posture_score: 0 , confidence_presence_score: 0, professional_attire_score: 0 };
      }

      // Step 4: Grammar Analysis (80%)
      onProgress?.('📝 Analyzing communication & language skills...', 80);
      console.log(`📊 Step 4: Calling grammar analysis for session ${sessionId}`);
      
      const grammarResult = await this.analyzeGrammar(sessionId);
      if (grammarResult.success) {
        results.grammarData = grammarResult.data;
        console.log(`✅ Grammar analysis successful:`, grammarResult.data);
      } else {
        console.error(`❌ Grammar analysis failed:`, grammarResult.error);
        results.grammarData = { result: null };
      }

      // Step 5: Confidence Analysis (90%)
      onProgress?.('🧠 Analyzing problem solving & analytical thinking...', 90);
      console.log(`📊 Step 5: Calling confidence evaluation for session ${sessionId}`);
      
      const confidenceResult = await this.evaluateInterview(sessionId);
      if (confidenceResult.success) {
        results.confidenceData = confidenceResult.data;
        console.log(`✅ Confidence analysis successful:`, confidenceResult.data);
      } else {
        console.error(`❌ Confidence analysis failed:`, confidenceResult.error);
        results.confidenceData = {
          analytical_thinking_score: 0,
          problem_solving_score: 0,
          email: '',
          session_id: sessionId
        };
      }

      // Step 6: Combined Score (100%)
      onProgress?.('📊 Getting combined score...', 100);
      console.log(`📊 Step 6: Calling combined score for session ${sessionId}`);
      
      const combinedResult = await this.getCombinedScore(sessionId);
      if (combinedResult.success) {
        results.combinedScore = combinedResult.data;
        console.log(`✅ Combined score successful:`, combinedResult.data);
      } else {
        console.error(`❌ Combined score failed:`, combinedResult.error);
        results.combinedScore = {};
      }

      onProgress?.('🎉 Analysis complete!', 100);
      
      // Summary of what worked
      const summary = {
        sessionEvaluation: !!results.sessionEvaluation && Object.keys(results.sessionEvaluation).length > 0,
        emotionData: !!results.emotionData && results.emotionData.eq_score !== undefined,
        attireData: !!results.attireData && results.attireData.eye_contact_score !== undefined,
        grammarData: !!results.grammarData && results.grammarData.result !== null,
        confidenceData: !!results.confidenceData && results.confidenceData.analytical_thinking_score !== undefined,
        combinedScore: !!results.combinedScore && Object.keys(results.combinedScore).length > 0
      };
      
      console.log(`📋 Analysis Summary:`, summary);
      const successCount = Object.values(summary).filter(Boolean).length;
      console.log(`🎯 Success Rate: ${successCount}/6 APIs completed successfully`);

    } catch (error) {
      console.error('❌ Critical error in comprehensive analysis:', error);
    }

    return results;
  }

  // Save results to localStorage for report generation
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  saveAnalysisResults(results: InterviewAnalysisData, metadata: any): void {
    localStorage.setItem('interview_session_evaluation', JSON.stringify(results.sessionEvaluation || {}));
    localStorage.setItem('interview_emotion_response', JSON.stringify(results.emotionData || {}));
    localStorage.setItem('interview_confidence_response', JSON.stringify(results.confidenceData || {}));
    localStorage.setItem('interview_grammar_response', JSON.stringify(results.grammarData || {}));
    localStorage.setItem('interview_attire_response', JSON.stringify(results.attireData || {}));
    localStorage.setItem('interview_combined_score', JSON.stringify(results.combinedScore || {}));
    localStorage.setItem('interview_metadata', JSON.stringify(metadata));
  }

  // Upload report to backend
  async uploadReport(sessionId: string, pdfBlob: Blob, fileName: string): Promise<ApiResponse> {
    const formData = new FormData();
    formData.append('session_id', sessionId);
    formData.append('file', pdfBlob, fileName);

    const url = `${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/users/reports`;
    return this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
      body: formData,
    });
  }

  // Get user profile
  async getUserProfile(): Promise<ApiResponse> {
    const url = `${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/users/profile`;
    return this.makeRequest(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
    });
  }

  // Get reports
  async getReports(): Promise<ApiResponse> {
    const url = `${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/users/reports`;
    return this.makeRequest(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
    });
  }

  // Get report by session id
  async getReportBySessionId(sessionId: string): Promise<ApiResponse> {
    const url = `${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/users/reports/${sessionId}/download`;
    return this.makeRequest(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
      },
    });
  }

  // Email report
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async emailReport(email: string, sessionId: string, _body: string): Promise<ApiResponse> {
    const url = `${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/users/reports/email`;
    return this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: authStorage.getItem('email'),
        session_id: sessionId,
        body: "Please find the interview report for you attached.",
      }),
    });
  }
  
}

export const apiService = new ApiService();
export default apiService;
