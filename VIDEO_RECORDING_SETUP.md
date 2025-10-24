# Video Recording Setup Guide

This guide explains how to set up video recording functionality for the interview system.

## Features

- **Automatic Video Recording**: Video recording starts automatically when the interview begins
- **Cloudinary Upload**: Videos are automatically uploaded to Cloudinary when the interview ends
- **Real-time Indicators**: Visual indicators show recording status, duration, and upload progress
- **Console Logging**: Cloudinary URLs are logged to the console for easy access

## Environment Variables Required

Add these environment variables to your `.env.local` file:

```bash
# Cloudinary Configuration (Required for video recording)
# Server-side credentials (for API route)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

## Cloudinary Setup

1. **Create a Cloudinary Account**: Sign up at [cloudinary.com](https://cloudinary.com)

2. **Get Your Cloud Name**: 
   - Go to your Cloudinary dashboard
   - Copy your cloud name from the dashboard

3. **Get API Credentials**:
   - Go to your Cloudinary dashboard
   - Copy your Cloud Name, API Key, and API Secret
   - These are found in the "Product Environment Credentials" section

4. **Update Environment Variables**:
   ```bash
   CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
   CLOUDINARY_API_KEY=your_actual_api_key
   CLOUDINARY_API_SECRET=your_actual_api_secret
   ```

## How It Works

### Video Recording Flow

1. **Interview Start**: When the interview component mounts, it initializes video recording
2. **Recording Begins**: Video recording starts automatically 1 second after camera initialization
3. **Real-time Recording**: The video is recorded using the MediaRecorder API with high quality settings
4. **Visual Indicators**: 
   - Red "VIDEO" indicator shows when recording is active
   - Recording duration is displayed in real-time
   - Upload progress is shown during Cloudinary upload

### Video Upload Flow

1. **Interview End**: When the "End" button is clicked or timer runs out
2. **Recording Stop**: Video recording stops and creates a video blob
3. **API Call**: The video is sent to `/api/video-upload` route
4. **Server Upload**: The server uploads the video to Cloudinary with a unique ID
5. **Server Logging**: Video details are logged to the server console
6. **Client Logging**: The Cloudinary URL is also logged to the client console
7. **UI Feedback**: Success/error messages are shown to the user

### Video Quality Settings

- **Video Bitrate**: 2.5 Mbps (high quality)
- **Audio Bitrate**: 128 kbps
- **Format**: WebM with VP9 video codec and Opus audio codec
- **Resolution**: 1280x720 (HD)

## File Structure

```
src/lib/
├── videoRecordingService.ts    # Video recording logic
└── ...

src/app/api/
└── video-upload/
    └── route.ts                # Server-side Cloudinary upload API

src/components/
└── StreamingInterview.tsx      # Main interview component with video recording
```

## Usage

The video recording is automatically handled by the `StreamingInterview` component. No additional setup is required once the environment variables are configured.

### Console Output

When a video is successfully uploaded, you'll see output like this:

**Client Console:**
```
🎥 Interview Video Cloudinary URL: https://res.cloudinary.com/your-cloud/video/upload/v1234567890/interview-videos/interview-123/1234567890.webm
📊 Video Details: {
  public_id: "interview-videos/interview-123/1234567890",
  size: "15.2 MB",
  duration: "300s",
  format: "webm"
}
```

**Server Console:**
```
Video uploaded to Cloudinary: {
  public_id: 'interview-videos/interview-123/1234567890',
  secure_url: 'https://res.cloudinary.com/your-cloud/video/upload/v1234567890/interview-videos/interview-123/1234567890.webm',
  url: 'http://res.cloudinary.com/your-cloud/video/upload/v1234567890/interview-videos/interview-123/1234567890.webm',
  bytes: 15925248,
  duration: 300.5,
  format: 'webm',
  width: 1280,
  height: 720,
  resource_type: 'video'
}
```

## Troubleshooting

### Common Issues

1. **"Cloudinary configuration missing on server" error**:
   - Ensure server-side environment variables are set correctly: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - Restart your development server after adding environment variables

2. **Video recording not starting**:
   - Check browser permissions for camera and microphone
   - Ensure HTTPS is used (required for camera access in production)

3. **Upload fails**:
   - Check that your Cloudinary API credentials are correct
   - Ensure you have sufficient Cloudinary storage quota
   - Check server console for detailed error messages

4. **Poor video quality**:
   - The system uses high-quality settings by default
   - Video quality depends on the user's camera and internet connection

### Browser Compatibility

- **Chrome/Edge**: Full support
- **Firefox**: Full support
- **Safari**: Full support (iOS 14.3+)
- **Mobile browsers**: Supported with some limitations

## Security Notes

- Videos are uploaded through your server API route to Cloudinary
- Server-side credentials are used for secure uploads
- Cloudinary handles video storage and CDN distribution
- API credentials should be kept secure and not exposed to the client

## Cost Considerations

- Cloudinary offers a free tier with 25 GB storage and 25 GB bandwidth
- Video uploads count toward your bandwidth usage
- Consider implementing video compression for large files if needed
