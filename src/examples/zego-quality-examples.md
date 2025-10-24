# ZegoCloud Video Quality Examples

## Fixed Quality Presets (Recommended)

Based on the ZegoCloud documentation, use these preset quality levels:

### Quality 1 - Low Quality (Mobile-friendly)
```javascript
const config = zegoService.getVideoQualityPreset(1);
// Results in: 320×240, 15fps, 300kbps
const stream = await zegoService.createZegoStream(config);
```

### Quality 2 - Standard Quality (Recommended)
```javascript
const config = zegoService.getVideoQualityPreset(2);
// Results in: 640×480, 15fps, 800kbps
const stream = await zegoService.createZegoStream(config);
```

### Quality 3 - High Quality (HD)
```javascript
const config = zegoService.getVideoQualityPreset(3);
// Results in: 1280×720, 20fps, 1500kbps
const stream = await zegoService.createZegoStream(config);
```

## Custom Quality (Quality 4)

**IMPORTANT:** When using quality 4, you MUST specify frameRate or you'll get error 1103001.

### Correct Usage:
```javascript
const config = zegoService.getVideoQualityPreset(4, {
  width: 480,
  height: 480,
  frameRate: 15,  // REQUIRED for quality 4
  bitrate: 600
});
const stream = await zegoService.createZegoStream(config);
```

### Manual Configuration (Alternative):
```javascript
const config = {
  videoBitrate: 600,
  audioBitrate: 48,
  camera: {
    audio: true,
    video: {
      quality: 4,
      width: 480,
      height: 480,
      frameRate: 15  // REQUIRED
    }
  }
};
const stream = await zegoService.createZegoStream(config);
```

## Audio-Only Stream
```javascript
const config = {
  audioBitrate: 48,
  camera: {
    audio: true,
    video: false
  }
};
const stream = await zegoService.createZegoStream(config);
```

## Error Prevention

### ❌ This will cause error 1103001:
```javascript
// DON'T DO THIS - Missing frameRate for quality 4
const badConfig = {
  camera: {
    video: {
      quality: 4,
      width: 480,
      height: 480
      // frameRate: MISSING! 
    }
  }
};
```

### ✅ This is correct:
```javascript
// DO THIS - frameRate specified for quality 4
const goodConfig = zegoService.getVideoQualityPreset(4, {
  width: 480,
  height: 480,
  frameRate: 15  // Required!
});
```

## Recommended Settings by Use Case

- **Mobile/Low Bandwidth**: Quality 1 (320×240)
- **General Use**: Quality 2 (640×480) - Default
- **High Quality**: Quality 3 (1280×720)
- **Custom Needs**: Quality 4 with specific frameRate
