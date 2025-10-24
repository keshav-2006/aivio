# OpenAI Streaming Interview Implementation

This document describes the implementation of OpenAI streaming functionality in the interview page, replacing the previous 6-second pause system with real-time WebRTC streaming.

## Overview

The implementation uses OpenAI's Realtime API with WebRTC for real-time speech-to-speech communication, eliminating the need for:
- 6-second pauses between responses
- Cloudinary audio processing
- Manual audio upload/download cycles
- Complex audio state management

## Architecture

### Backend (Node.js)
- **File**: `backend/server.js`
- **New Endpoints**:
  - `GET /api/token` - Generates ephemeral tokens for WebRTC connection
  - `POST /api/session` - Creates WebRTC sessions using unified interface
  - `POST /api/tts` - Text-to-speech generation (fallback)

### Frontend (Next.js)
- **Main Component**: `src/components/StreamingInterview.tsx`
- **Services**:
  - `src/lib/webrtcService.ts` - WebRTC connection management
  - `src/lib/audioUtils.ts` - Audio recording and playback utilities
  - `src/lib/openaiService.ts` - OpenAI API interactions
  - `src/lib/openaiTtsService.ts` - Text-to-speech service

## Key Features

### 1. Real-time Audio Streaming
- WebRTC peer connection for low-latency audio
- Automatic audio input/output handling
- No manual audio processing required

### 2. Live Transcript
- Real-time conversation transcription
- Speaker identification (user vs AI)
- Timestamp tracking

### 3. Dual Mode Support
- Voice mode: Real-time speech interaction
- Text mode: Type responses instead of speaking
- Seamless switching between modes

### 4. Audio Controls
- Microphone mute/unmute
- AI volume control
- Audio level visualization
- Connection status indicators

## Implementation Details

### WebRTC Service
```typescript
// Create WebRTC connection
const webrtcService = createWebRTCService();
await webrtcService.connect('technical');

// Send text message
webrtcService.sendText("Hello, I'm ready to start the interview", 'user');

// Start AI response
webrtcService.startResponse();
```

### Audio Handling
```typescript
// Audio recorder with level monitoring
const audioRecorder = new AudioRecorder(
  (audioBlob) => {
    // Handle audio data
  },
  (level) => {
    setAudioLevel(level);
  }
);
```

### Message Handling
```typescript
// Listen for AI responses
webrtcService.onMessage('conversation_item', (message) => {
  const { role, content } = message.data;
  if (content && content.text) {
    addTranscript(role === 'user' ? 'user' : 'ai', content.text);
  }
});
```

## Configuration

### Environment Variables
```bash
# Backend
OPENAI_API_KEY=your_openai_api_key
BACKEND_PORT=3001
FRONTEND_URL=http://localhost:3000

# Frontend
NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

### Domain Configuration
The system supports different interview domains:
- `technical` - Software engineering interviews
- `behavioral` - HR and soft skills interviews
- `product` - Product management interviews
- `business` - Business strategy interviews
- `academic` - Research and academic interviews

## Usage

### Starting the Backend
```bash
cd backend
npm install
npm run dev
```

### Starting the Frontend
```bash
npm install
npm run dev
```

### Testing
```bash
node test-streaming.js
```

## Benefits

1. **Real-time Communication**: No delays between user and AI responses
2. **Better User Experience**: Natural conversation flow
3. **Reduced Complexity**: No manual audio processing
4. **Scalability**: WebRTC handles audio efficiently
5. **Flexibility**: Support for both voice and text modes

## Migration from Previous System

The new streaming system replaces:
- ❌ 6-second pause timers
- ❌ Cloudinary audio uploads
- ❌ Manual audio state management
- ❌ Complex audio processing pipelines

With:
- ✅ Real-time WebRTC streaming
- ✅ Automatic audio handling
- ✅ Live transcription
- ✅ Seamless mode switching

## Troubleshooting

### Common Issues
1. **WebRTC Connection Failed**: Check OpenAI API key and network connectivity
2. **Audio Not Working**: Verify microphone permissions and browser compatibility
3. **TTS Not Playing**: Check OpenAI TTS API key and audio element setup

### Browser Compatibility
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Limited support (may need fallback)

## Future Enhancements

1. **Video Integration**: Add video streaming for face-to-face interviews
2. **Advanced Analytics**: Real-time interview analysis
3. **Multi-language Support**: International interview support
4. **Custom Voices**: Multiple AI voice options
5. **Recording**: Interview session recording and playback
