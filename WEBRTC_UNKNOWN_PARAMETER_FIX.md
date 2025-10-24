# WebRTC Unknown Parameter Error Fix

## Problem Identified
The WebRTC analysis was failing with the error:
```
WebRTC general error received: {
  type: 'invalid_request_error', 
  code: 'unknown_parameter', 
  message: "Unknown parameter: 'response.response_format'.", 
  param: 'response.response_format', 
  event_id: null
}
```

## Root Cause
The WebRTC Realtime API does not support the `response_format` parameter that was being sent in the analysis request. This parameter is only available in the regular Chat Completions API, not in the WebRTC Realtime API.

## Solution Implemented

### 1. Removed Unsupported Parameter
**File**: `src/lib/webrtcService.ts`

**Before:**
```javascript
conversation: 'none',
output_modalities: ['text'],
metadata: {
  response_purpose: 'interview_analysis',
  analysis_type: 'comprehensive_evaluation'
},
// Force JSON response format
response_format: {
  type: 'json_object'
}
```

**After:**
```javascript
conversation: 'none',
output_modalities: ['text'],
metadata: {
  response_purpose: 'interview_analysis',
  analysis_type: 'comprehensive_evaluation'
}
```

### 2. Enhanced JSON Format Instructions
Since we can't use `response_format`, I enhanced the instructions to be more explicit about JSON format requirements:

```javascript
instructions: `CRITICAL: You must respond with ONLY valid JSON format. Do not include any conversational text, explanations, or markdown formatting. Return ONLY the JSON object as specified below.

IMPORTANT: This is a structured analysis request. Your response must be a valid JSON object that can be parsed directly. Do not wrap it in markdown code blocks or add any explanatory text.

// ... analysis instructions ...

CRITICAL FORMAT REQUIREMENTS:
- Return ONLY the JSON object as specified above
- Do not include any markdown formatting (no \`\`\`json or \`\`\` blocks)
- Do not include any explanatory text before or after the JSON
- Ensure all scores are numbers between 1-10
- Ensure all arrays contain strings
- The response must be parseable as valid JSON`
```

### 3. Enhanced Error Handling
Added specific handling for the `invalid_request_error` type:

```javascript
case 'response.invalid_request_error':
  console.error('❌ [BROWSER & TERMINAL] WebRTC invalid request error received:', message);
  console.error('❌ [BROWSER & TERMINAL] This indicates an invalid parameter or request format');
  this.emit('error', {
    error: {
      message: message.message || 'WebRTC invalid request error',
      code: 'INVALID_REQUEST_ERROR',
      details: message
    }
  });
  break;
```

### 4. Updated Error Detection
Enhanced the error detection in StreamingInterview to handle this new error type:

```javascript
// Check if this is an analysis-related error
if (errorCode === 'RESPONSE_OBJECTS_ERROR' || errorCode === 'RESPONSE_ERROR' || 
    errorCode === 'INVALID_REQUEST_ERROR' || errorMessage.includes('response_objects') || 
    errorMessage.includes('analysis') || errorMessage.includes('unknown_parameter')) {
  // Trigger fallback analysis
}
```

## Key Changes

1. **Removed `response_format` parameter** - Not supported in WebRTC Realtime API
2. **Enhanced JSON format instructions** - More explicit about format requirements
3. **Added error handling** - For `invalid_request_error` type
4. **Updated error detection** - To catch `unknown_parameter` errors
5. **Maintained fallback system** - Still triggers backend analysis on errors

## Expected Results

- ✅ **No more `unknown_parameter` errors**
- ✅ **WebRTC analysis requests work properly**
- ✅ **JSON format still enforced through instructions**
- ✅ **Fallback system still works if WebRTC fails**
- ✅ **Better error handling and user experience**

## Testing

The WebRTC analysis should now work without the `unknown_parameter` error. If it still fails for other reasons, the fallback system will automatically trigger backend analysis.

## Files Modified

1. `src/lib/webrtcService.ts` - Removed unsupported parameter, enhanced instructions
2. `src/components/StreamingInterview.tsx` - Enhanced error detection

The fix ensures compatibility with the WebRTC Realtime API while maintaining the same analysis functionality.
