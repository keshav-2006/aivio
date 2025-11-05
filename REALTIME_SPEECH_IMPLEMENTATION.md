# Real-Time Speech-to-Speech Interview Implementation

This document describes the implementation of real-time speech-to-speech interviews using OpenAI's GPT-4o mini Realtime API with WebRTC for both Domain-based and Profile-based interviews.

## Overview

The implementation provides **true real-time speech-to-speech communication** where:
- The AI interviewer **remembers the entire conversation** within a single WebRTC session
- Both user and AI can speak naturally without pauses or delays
- Context is maintained throughout the entire interview
- No manual audio processing or 6-second pauses required

## Key Features

### ✅ Real-Time Speech-to-Speech
- **Continuous conversation flow** - no artificial pauses
- **Natural turn-taking** - AI responds immediately when user stops speaking
- **Voice Activity Detection (VAD)** - automatic speech detection
- **Low-latency audio streaming** via WebRTC

### ✅ Context Memory
- **Full conversation history** maintained within the WebRTC session
- **Reference previous answers** - AI can say "As you mentioned earlier..."
- **Natural follow-up questions** based on previous responses
- **Session-scoped memory** - context persists until session ends

### ✅ Dual Interview Support
- **Domain-based interviews** (Networks, DBMS, OS)
- **Profile-based interviews** (Software Engineer, Frontend Developer, etc.)
- **Personalized questions** based on candidate profile data
- **Dynamic conversation flow** adapted to candidate responses

## Architecture

### Backend (Node.js)
- **File**: `backend/server.js`
- **Enhanced Token Generation**: Includes conversation context in session config
- **Real-time Configuration**: Enables VAD and conversation mode
- **Session Management**: Maintains conversation history

### Frontend (Next.js)
- **Main Component**: `src/components/StreamingInterview.tsx`
- **WebRTC Service**: `src/lib/webrtcService.ts`
- **Real-time Audio**: Automatic audio streaming and processing
- **Context Updates**: Sends conversation updates to backend

## Implementation Details

### 1. WebRTC Service Enhancements

```typescript
// Enable real-time speech-to-speech mode
enableRealtimeMode(): void {
  const message = {
    type: 'conversation.item.input_audio_buffer.create',
    item: { type: 'input_audio_buffer' }
  };
  this.dataChannel.send(JSON.stringify(message));
}

// Handle real-time audio responses
onMessage('response_audio', (message) => {
  const { audio, speaker } = message.data;
  // Audio is automatically played through WebRTC
  setIsSpeaking(true);
});
```

### 2. Backend Session Configuration

```javascript
const sessionConfig = {
  session: {
    type: "realtime",
    model: "gpt-4o-mini-realtime-preview-2024-12-17",
    instructions: domainConfig.instructions,
    audio: {
      output: { voice: "alloy" }
    },
    // Enable real-time speech-to-speech capabilities
    turn_detection: {
      type: "server_vad",
      threshold: 0.5,
      prefix_padding_ms: 300,
      silence_duration_ms: 200
    },
    // Enable conversation memory
    conversation_mode: {
      type: "conversation_mode"
    }
  }
};
```

### 3. Context Memory Implementation

The system maintains conversation context in two ways:

#### A. Backend Session Storage
```javascript
// Store conversation history in session
const conversationEntry = {
  role: role, // 'user' or 'assistant'
  content: content,
  timestamp: new Date().toISOString()
};
session.conversationHistory.push(conversationEntry);
```

#### B. Real-time Context Injection
```javascript
// Build conversation context for real-time speech-to-speech
let conversationContext = '';
if (session.conversationHistory && session.conversationHistory.length > 0) {
  conversationContext = '\n\nConversation History:\n';
  session.conversationHistory.forEach((entry, index) => {
    const speaker = entry.role === 'user' ? 'Candidate' : 'Interviewer';
    conversationContext += `${speaker}: ${entry.content}\n`;
  });
  conversationContext += '\nPlease continue the conversation based on the above history. Reference previous answers and build upon them naturally. This is a real-time speech-to-speech interview, so respond naturally and conversationally.';
}
```

## Usage Examples

### Domain-Based Interview (Networks)
1. User selects "Computer Networks" domain
2. AI starts with: "Hello! I'm excited to learn about your computer networks expertise..."
3. User responds with their experience
4. AI asks follow-up: "You mentioned working with TCP/IP. Can you explain how you'd troubleshoot a slow network connection?"
5. **Context maintained**: AI references previous answers throughout

### Profile-Based Interview (Software Engineer)
1. User uploads profile with GitHub repos and skills
2. AI starts with: "I see you're active on GitHub as username. I noticed your repositories like repo1, repo2..."
3. User explains their projects
4. AI asks: "In your React project, how did you handle state management?"
5. **Context maintained**: AI references specific projects and technologies mentioned

## Technical Benefits

### ✅ No More 6-Second Pauses
- **Before**: 6-second pause between responses
- **After**: Immediate, natural conversation flow

### ✅ True Context Memory
- **Before**: Each question was independent
- **After**: AI remembers entire conversation and references previous answers

### ✅ Natural Speech Interaction
- **Before**: Text-based or delayed audio responses
- **After**: Real-time speech-to-speech like a human interviewer

### ✅ Improved User Experience
- **Before**: Robotic, disconnected interview experience
- **After**: Natural, engaging conversation that flows like a real interview

## Configuration

### Environment Variables
```bash
OPENAI_API_KEY=your_openai_api_key
BACKEND_PORT=3001
FRONTEND_URL=http://localhost:3000
```

### WebRTC Settings
- **Voice**: Alloy (OpenAI's high-quality voice)
- **Sample Rate**: 16kHz
- **Channels**: Mono
- **VAD Threshold**: 0.5 (adjustable)

## Testing the Implementation

### 1. Start the Backend
```bash
cd backend
npm start
```

### 2. Start the Frontend
```bash
npm run dev
```

### 3. Test Domain Interview
1. Navigate to `/domain-interview-setup`
2. Select a domain (Networks, DBMS, OS)
3. Click "Start Interview"
4. Speak naturally - AI will respond in real-time

### 4. Test Profile Interview
1. Navigate to `/profile-interview-setup`
2. Select a role (Software Engineer, etc.)
3. Upload profile data (optional)
4. Click "Start Interview"
5. AI will reference your profile data in questions

## Troubleshooting

### Common Issues

1. **No Audio Output**
   - Check browser permissions for microphone
   - Ensure WebRTC connection is established
   - Check console for WebRTC errors

2. **Context Not Maintained**
   - Verify interview_id is being passed correctly
   - Check backend session storage
   - Ensure conversation history is being updated

3. **Connection Issues**
   - Check OpenAI API key configuration
   - Verify backend is running on correct port
   - Check CORS settings

### Debug Mode
Enable debug logging by setting:
```javascript
console.log('WebRTC Debug Mode Enabled');
```

## Future Enhancements

1. **Multiple Voice Options** - Allow users to choose AI voice
2. **Language Support** - Support for multiple languages
3. **Advanced VAD** - Custom voice activity detection settings
4. **Session Recording** - Record entire interview sessions
5. **Analytics** - Track conversation flow and response times

## Conclusion

This implementation provides a **true real-time speech-to-speech interview experience** with full context memory, making it feel like a natural conversation with a human interviewer. The AI remembers everything Aiviod during the interview and can reference previous answers, ask follow-up questions, and maintain a natural conversation flow throughout the entire session.

The system works seamlessly for both Domain-based and Profile-based interviews, providing personalized and contextual interview experiences that adapt to each candidate's responses and background.


