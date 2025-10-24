# ZegoCloud Digital Human Integration Setup Guide

This guide will help you set up ZegoCloud Digital Human integration with your existing interview system.

## Architecture Overview

The new dual architecture consists of:

1. **WebRTC (OpenAI)** - Handles user responses to AI
2. **Zego RTC (Digital Human)** - Handles AI responses through Digital Human to user

```
┌─────────────┐    WebRTC     ┌─────────────┐
│    USER     │ ────────────► │     AI      │
│             │               │  (OpenAI)   │
└─────────────┘               └─────────────┘
       ▲                             │
       │                             │
       │        Zego RTC             │
       │    ┌─────────────┐          │
       └────│  DIGITAL    │◄─────────┘
            │   HUMAN     │
            │ (ZegoCloud) │
            └─────────────┘
```

## Environment Variables Setup

Add the following environment variables to your `.env` file:

### Backend Environment Variables
```bash
# ZegoCloud Configuration
ZEGO_APP_ID=your_zego_app_id_here
ZEGO_SERVER_SECRET=your_zego_server_secret_here
```

### Frontend Environment Variables
```bash
# ZegoCloud Configuration (for client-side)
NEXT_PUBLIC_ZEGO_APP_ID=your_zego_app_id_here
NEXT_PUBLIC_ZEGO_SERVER_SECRET=your_zego_server_secret_here
```

## Getting ZegoCloud Credentials

1. **Sign up for ZegoCloud**: Visit [https://console.zegocloud.com/](https://console.zegocloud.com/)
2. **Create a new project** or use an existing one
3. **Enable Digital Human AI service** in your project
4. **Get your credentials**:
   - App ID: Found in your project dashboard
   - Server Secret: Found in your project settings

## Installation

The Zego RTC SDK is already included in your `package.json`:

```json
{
  "dependencies": {
    "zego-express-engine-webrtc": "^3.10.0"
  }
}
```

## API Endpoints

The following new API endpoints have been added to your backend:

### Digital Human Management
- `GET /api/zego/digital-humans` - Get list of available digital humans
- `GET /api/zego/digital-human/:id` - Get details of a specific digital human
- `GET /api/zego/timbres` - Get list of available voice timbres

### Stream Management
- `POST /api/zego/create-stream-task` - Create a digital human stream task
- `GET /api/zego/stream-task/:taskId/status` - Get stream task status
- `POST /api/zego/drive-by-rtc-stream` - Drive digital human by RTC audio stream

## Usage

### 1. Access the Dual Architecture Interview

Navigate to: `http://localhost:3000/dual-interview?domain=Computer Networks&role=Software Engineer`

### 2. Component Usage

```tsx
import DualArchitectureInterview from '@/components/DualArchitectureInterview';

<DualArchitectureInterview
  domain="Computer Networks"
  role="Software Engineer"
  interviewId="interview_123"
  onComplete={(data) => console.log('Interview completed:', data)}
/>
```

### 3. Service Usage

```tsx
import ZegoCloudService from '@/lib/zegoService';

const zegoService = new ZegoCloudService(appId, serverSecret);

// Get digital humans
const digitalHumans = await zegoService.getDigitalHumanList();

// Create stream task
const streamTask = await zegoService.createDigitalHumanStreamTask(
  digitalHumanId, 
  timbreId
);

// Drive digital human
await zegoService.driveDigitalHumanByRTCStream(taskId, rtcStreamId);
```

## Features

### Dual Architecture Benefits

1. **WebRTC (OpenAI)**:
   - Real-time speech-to-speech communication
   - Natural conversation flow
   - Context-aware responses
   - Direct user-to-AI interaction

2. **Zego RTC (Digital Human)**:
   - Visual digital human representation
   - Professional avatar appearance
   - Synchronized lip-sync and gestures
   - Enhanced user engagement

### Key Features

- **Real-time Communication**: Both WebRTC and Zego RTC work simultaneously
- **Digital Human Selection**: Choose from available digital humans
- **Voice Customization**: Select different voice timbres
- **Video Controls**: Toggle video, mute/unmute, volume control
- **Transcript Tracking**: Monitor conversation from both sources
- **Session Management**: Complete interview session handling

## Troubleshooting

### Common Issues

1. **"ZegoCloud configuration missing"**
   - Ensure all environment variables are set correctly
   - Check that App ID and Server Secret are valid

2. **"Failed to initialize Zego RTC Engine"**
   - Verify your ZegoCloud project has Digital Human AI enabled
   - Check network connectivity

3. **"Failed to create stream task"**
   - Ensure you have sufficient ZegoCloud credits
   - Check that the digital human ID is valid

4. **"Failed to drive digital human"**
   - Verify the RTC stream is properly established
   - Check that the task ID is correct

### Debug Mode

Enable debug logging by checking the browser console and server logs. All ZegoCloud operations are logged with `[ZEGO]` prefix.

## Security Notes

- Keep your Server Secret secure and never expose it in client-side code
- Use environment variables for all sensitive configuration
- The Server Secret is only used on the backend for API signature generation

## Support

For ZegoCloud-specific issues:
- [ZegoCloud Documentation](https://www.zegocloud.com/docs/)
- [ZegoCloud Support](https://www.zegocloud.com/support)

For integration issues:
- Check the server logs for detailed error messages
- Verify all environment variables are correctly set
- Ensure your ZegoCloud project has the necessary services enabled
