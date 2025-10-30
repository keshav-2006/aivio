// Audio utilities for recording and playback

export interface AudioRecorderOptions {
  onDataAvailable?: (audioBlob: Blob) => void;
  onLevelChange?: (level: number) => void;
}

export interface AudioPlayerOptions {
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
}

export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array | null = null;
  private animationFrame: number | null = null;
  private onDataAvailable: (audioBlob: Blob) => void;
  private onLevelChange: (level: number) => void;

  constructor(
    onDataAvailable: (audioBlob: Blob) => void,
    onLevelChange: (level: number) => void
  ) {
    this.onDataAvailable = onDataAvailable;
    this.onLevelChange = onLevelChange;
  }

  async initialize(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
          channelCount: 1,
        }
      });

      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.onDataAvailable(event.data);
        }
      };

      // Set up audio level monitoring
      this.audioContext = new AudioContext();
      this.analyser = this.audioContext.createAnalyser();
      const source = this.audioContext.createMediaStreamSource(this.stream);
      source.connect(this.analyser);
      
      this.analyser.fftSize = 256;
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

      this.startLevelMonitoring();
    } catch (error) {
      console.error('Error initializing audio recorder:', error);
      throw error;
    }
  }

  private startLevelMonitoring(): void {
    const checkLevel = () => {
      if (this.analyser && this.dataArray) {
        this.analyser.getByteFrequencyData(this.dataArray);
        const average = this.dataArray.reduce((a, b) => a + b) / this.dataArray.length;
        this.onLevelChange(average / 255); // Normalize to 0-1
        this.animationFrame = requestAnimationFrame(checkLevel);
      }
    };
    checkLevel();
  }

  start(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'inactive') {
      this.mediaRecorder.start();
    }
  }

  stop(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }
  }

  cleanup(): void {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    if (this.mediaRecorder) {
      this.mediaRecorder.stop();
      this.mediaRecorder = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.analyser = null;
    this.dataArray = null;
  }
}

export class AudioPlayer {
  private audio: HTMLAudioElement | null = null;
  private onPlay: () => void;
  private onPause: () => void;
  private onEnded: () => void;

  constructor(
    onPlay: () => void,
    onPause: () => void,
    onEnded?: () => void
  ) {
    this.onPlay = onPlay;
    this.onPause = onPause;
    this.onEnded = onEnded || (() => {});
  }

  async initialize(): Promise<void> {
    this.audio = new Audio();
    this.audio.onplay = this.onPlay;
    this.audio.onpause = this.onPause;
    this.audio.onended = this.onEnded;
  }

  async play(audioBlob: Blob): Promise<void> {
    if (!this.audio) {
      throw new Error('Audio player not initialized');
    }

    const url = URL.createObjectURL(audioBlob);
    this.audio.src = url;
    await this.audio.play();
  }

  pause(): void {
    if (this.audio) {
      this.audio.pause();
    }
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
  }

  setVolume(volume: number): void {
    if (this.audio) {
      this.audio.volume = Math.max(0, Math.min(1, volume));
    }
  }

  cleanup(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
      this.audio = null;
    }
  }
}

export function checkAudioSupport(): {
  mediaRecorder: boolean;
  audioContext: boolean;
  getUserMedia: boolean;
} {
  return {
    mediaRecorder: typeof MediaRecorder !== 'undefined',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    audioContext: typeof AudioContext !== 'undefined' || typeof (window as any).webkitAudioContext !== 'undefined',
    getUserMedia: typeof navigator !== 'undefined' && typeof navigator.mediaDevices !== 'undefined' && typeof navigator.mediaDevices.getUserMedia === 'function'
  };
}
