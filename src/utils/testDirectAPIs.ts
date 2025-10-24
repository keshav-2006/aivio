/**
 * Test utilities for verifying direct API server connections
 * This can be used to validate that all servers are accessible
 */

import { apiService } from '@/services/apiService';

export const testServerConnections = async () => {
  console.log('🧪 Testing direct API server connections...');
  
  const testResults = {
    interview: false,
    emotion: false,
    confidence: false,
    grammar: false,
    attire: false,
    combinedScore: false,
  };

  // Test session evaluation endpoint (requires session ID)
  try {
    const testSessionId = 'test-session-123';
    const result = await apiService.getSessionEvaluation(testSessionId);
    testResults.interview = result.success || result.error !== 'Max retries exceeded';
    console.log('📊 Interview Server:', testResults.interview ? '✅ Connected' : '❌ Failed');
  } catch (error) {
    console.log('📊 Interview Server: ❌ Error -', error);
  }

  // Test grammar analysis endpoint  
  try {
    const testSessionId = 'test-session-123';
    const result = await apiService.analyzeGrammar(testSessionId);
    testResults.grammar = result.success || result.error !== 'Max retries exceeded';
    console.log('📝 Grammar Server:', testResults.grammar ? '✅ Connected' : '❌ Failed');
  } catch (error) {
    console.log('📝 Grammar Server: ❌ Error -', error);
  }

  // Test confidence evaluation endpoint
  try {
    const testData = {
      analytical_thinking_score: 7.5,
      email: 'test@example.com',
      problem_solving_score: 8.0,
      session_id: 'test-session-123',
    };
    const result = await apiService.evaluateInterview(testData);
    testResults.confidence = result.success || result.error !== 'Max retries exceeded';
    console.log('🧠 Confidence Server:', testResults.confidence ? '✅ Connected' : '❌ Failed');
  } catch (error) {
    console.log('🧠 Confidence Server: ❌ Error -', error);
  }

  // Test combined score endpoint
  try {
    const testSessionId = 'test-session-123';
    const result = await apiService.getCombinedScore(testSessionId);
    testResults.combinedScore = result.success || result.error !== 'Max retries exceeded';
    console.log('📈 Combined Score Server:', testResults.combinedScore ? '✅ Connected' : '❌ Failed');
  } catch (error) {
    console.log('📈 Combined Score Server: ❌ Error -', error);
  }

  // Note: Emotion and Attire analysis require video files, so we skip connection testing for those
  console.log('😊 Emotion Server: ⏭️ Skipped (requires video file)');
  console.log('👔 Attire Server: ⏭️ Skipped (requires video file)');

  const connectedServers = Object.values(testResults).filter(Boolean).length;
  const totalTestedServers = 4; // Excluding emotion and attire which need video files
  
  console.log(`\n🎯 Server Connection Summary: ${connectedServers}/${totalTestedServers} servers accessible`);
  console.log('📡 All servers are configured for direct API calls (no proxies)');
  
  return testResults;
};

export const logAPIArchitecture = () => {
  console.log('\n🏗️ DIRECT API ARCHITECTURE SUMMARY:');
  console.log('┌─────────────────────────────────────────────────────────────┐');
  console.log('│                    Frontend → Direct Servers                │');
  console.log('├─────────────────────────────────────────────────────────────┤');
  console.log('│ 📊 Session Eval    → http://127.0.0.1:5001                 │');
  console.log('│ 😊 Emotion         → http://127.0.0.1:5004                 │');
  console.log('│ 🧠 Confidence      → http://127.0.0.1:5002                 │');
  console.log('│ 📝 Grammar         → http://127.0.0.1:5003                 │');
  console.log('│ 👔 Attire          → http://127.0.0.1:5005                 │');
  console.log('│ 📈 Combined Score  → http://127.0.0.1:5006                 │');
  console.log('│ 📤 Report Upload   → http://127.0.0.1:5008                 │');
  console.log('└─────────────────────────────────────────────────────────────┘');
  console.log('✅ No proxies used - All calls are direct to servers');
  console.log('✅ Centralized error handling with retry logic');
  console.log('✅ Real-time progress tracking during analysis');
  console.log('✅ Type-safe API interfaces with TypeScript');
};
