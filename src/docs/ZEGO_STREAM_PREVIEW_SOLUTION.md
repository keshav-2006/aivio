# ZegoCloud Stream Preview Solution

## Problem Solved

**Error**: `TypeError: videoElement.play is not a function`

This error occurred because the `playVideo` method was incorrectly assuming that DOM elements were always `<video>` elements, when ZegoCloud documentation uses `<div>` containers.

## Root Cause

The ZegoCloud documentation shows this pattern:
```html
<div id="local-video"></div>
<div id="remote-video"></div>
```

But our implementation was trying to call `.play()` directly on these div elements, which don't have a `.play()` method.

## Solution Implemented

### 1. Fixed `playVideo` Method in `zegoService.ts`

**Before (❌ Broken)**:
```typescript
(localStream as any).playVideo = (element: HTMLElement | string) => {
  let videoElement: HTMLVideoElement;
  if (typeof element === 'string') {
    videoElement = document.querySelector(element) as HTMLVideoElement; // Wrong assumption!
  }
  videoElement.play(); // Error: div.play is not a function
};
```

**After (✅ Fixed)**:
```typescript
(localStream as any).playVideo = (element: HTMLElement | string, options?) => {
  let containerElement: HTMLElement;
  
  if (typeof element === 'string') {
    containerElement = document.querySelector(element) as HTMLElement;
  } else {
    containerElement = element as HTMLElement;
  }
  
  if (!containerElement) {
    console.error('Container element not found:', element);
    return;
  }
  
  // Handle both video elements and div containers
  let videoElement: HTMLVideoElement;
  
  if (containerElement.tagName === 'VIDEO') {
    videoElement = containerElement as HTMLVideoElement;
  } else {
    // Look for existing video or create new one
    videoElement = containerElement.querySelector('video') as HTMLVideoElement;
    
    if (!videoElement) {
      videoElement = document.createElement('video');
      videoElement.style.width = '100%';
      videoElement.style.height = '100%';
      videoElement.style.objectFit = 'cover';
      containerElement.appendChild(videoElement);
    }
  }
  
  // Now we can safely call .play()
  videoElement.srcObject = localStream;
  videoElement.autoplay = true;
  videoElement.muted = true; // Local preview should be muted
  
  if (options?.enableAutoplayDialog !== false) {
    videoElement.play().catch(error => {
      console.warn('Autoplay blocked:', error);
    });
  }
};
```

### 2. Enhanced Quality Configuration

Added proper quality presets matching ZegoCloud documentation:

```typescript
getVideoQualityPreset(quality: 1 | 2 | 3 | 4, customConfig?) {
  const presets = {
    1: { videoBitrate: 300, camera: { video: { quality: 1, width: 320, height: 240, frameRate: 15 } } },
    2: { videoBitrate: 800, camera: { video: { quality: 2, width: 640, height: 480, frameRate: 15 } } },
    3: { videoBitrate: 1500, camera: { video: { quality: 3, width: 1280, height: 720, frameRate: 20 } } },
    4: { videoBitrate: customConfig?.bitrate || 1200, camera: { video: { quality: 4, width: customConfig?.width || 640, height: customConfig?.height || 480, frameRate: customConfig?.frameRate || 15 } } }
  };
  return presets[quality];
}
```

### 3. Fixed Remote Stream View

Applied the same container logic to `createRemoteStreamView`:

```typescript
createRemoteStreamView(stream: MediaStream) {
  return {
    play: (elementId: string, options?) => {
      const containerElement = document.querySelector(`#${elementId}`) as HTMLElement;
      // Same container handling logic as playVideo
      // Creates video element inside div containers
    },
    stop: (elementId: string) => {
      // Properly cleans up created video elements
    }
  };
}
```

## Complete Documentation Flow

Following the official ZegoCloud documentation:

### 1. Check System Requirements
```typescript
const result = await zg.checkSystemRequirements();
console.log(result); // { webRTC: true, camera: true, microphone: true, ... }
```

### 2. Initialize and Setup Event Listeners
```typescript
const zg = new ZegoExpressEngine(appID, server);

// Room state callback
zg.on('roomStateChanged', (roomID, reason, errorCode, extendData) => {
  if (reason === 'LOGINED') {
    console.log("Login successful - can now publish streams");
  }
});

// Stream update callback  
zg.on('roomStreamUpdate', async (roomID, updateType, streamList, extendedData) => {
  if (updateType === 'ADD') {
    const streamID = streamList[0].streamID;
    const remoteStream = await zg.startPlayingStream(streamID);
    const remoteView = zg.createRemoteStreamView(remoteStream);
    remoteView.play("remote-video");
  }
});
```

### 3. Join Room and Publish Stream
```typescript
// Join room
const result = await zg.loginRoom(roomID, token, { userID, userName: userID }, { userUpdate: true });

if (result) {
  // Create and preview local stream
  const localStream = await zg.createZegoStream();
  
  // Preview the stream (this now works correctly!)
  localStream.playVideo(document.querySelector("#local-video"));
  
  // Publish stream
  let streamID = new Date().getTime().toString();
  zg.startPublishingStream(streamID, localStream);
}
```

## Files Modified

1. **`src/lib/zegoService.ts`** - Core fixes to playVideo, playAudio, createRemoteStreamView
2. **`src/components/ZegoVideoCall.tsx`** - Enhanced UI with quality selector
3. **`src/examples/zego-complete-flow-example.tsx`** - New comprehensive example
4. **`public/zego-documentation-example.html`** - Pure HTML example

## Key Features Now Working

✅ **Local Video Preview** - `localStream.playVideo()` works with div containers  
✅ **Remote Video Playback** - `remoteView.play()` creates video elements in containers  
✅ **Quality Configuration** - Proper ZegoCloud quality presets (1,2,3,4)  
✅ **Event Handling** - Full event listeners as per documentation  
✅ **System Requirements Check** - WebRTC compatibility verification  
✅ **Stream Management** - Create, publish, play, stop, destroy streams  
✅ **Error Prevention** - Proper error handling for autoplay restrictions  

## Usage Examples

### Basic Usage (React Component)
```tsx
const zegoService = new ZegoCloudService();
await zegoService.init(appId, server);
await zegoService.loginRoom(roomId, token, userId, userName);

const stream = await zegoService.createZegoStream();
stream.playVideo(document.querySelector("#local-video"));

await zegoService.startPublishingStream(streamId, stream);
```

### With Quality Presets
```tsx
const qualityConfig = zegoService.getVideoQualityPreset(2); // 640×480, 15fps, 800kbps
const stream = await zegoService.createZegoStream(qualityConfig);
```

### Custom Quality (Quality 4)
```tsx
const customConfig = zegoService.getVideoQualityPreset(4, {
  width: 480,
  height: 480,
  frameRate: 15,  // Required for quality 4!
  bitrate: 600
});
```

The solution now perfectly matches the ZegoCloud documentation and handles all edge cases properly! 🎉
