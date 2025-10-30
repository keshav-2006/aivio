/**
 * ZegoCloud Audio Bridge Service
 * Bridges AI audio from WebRTC to ZegoCloud RTC for digital human lip-sync
 */

import ZegoCloudService, { StreamTask } from './zegoService';
import ZegoCloudServiceFallback from './zegoServiceFallback';

export interface AudioAnalysisResult {
  energy: number;
  isSpeaking: boolean;
  viseme?: string;
  timestamp: number;
}

export interface LipSyncConfig {
  energyThreshold: number;
  smoothingFactor: number;
  visemeMapping: { [key: string]: string };
}

export class ZegoAudioBridge {
  private zegoService: ZegoCloudService | ZegoCloudServiceFallback;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array | null = null;
  private animationFrameId: number | null = null;
  private isAnalyzing = false;
  private currentStreamTask: StreamTask | null = null;
  private roomId: string = '';
  private streamId: string = '';
  private driveId: string | null = null;
  private config: LipSyncConfig;

  constructor(zegoService: ZegoCloudService | ZegoCloudServiceFallback, config?: Partial<LipSyncConfig>) {
    this.zegoService = zegoService;
    this.config = {
      energyThreshold: 0.1,
      smoothingFactor: 0.8,
      visemeMapping: {
        'silence': 'silence',
        'low': 'A',
        'medium': 'E',
        'high': 'I',
        'very_high': 'O'
      },
      ...config
    };
  }

  /**
   * Initialize the audio bridge with WebRTC audio element
   */
  async initialize(audioElement: HTMLAudioElement): Promise<void> {
    console.log('🎵 [ZEGO-AUDIO] Initializing audio bridge...');

    try {
      // Create audio context
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Create analyser node
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = this.config.smoothingFactor;
      
      // Create data array for frequency analysis
      const bufferLength = this.analyser.frequencyBinCount;
      this.dataArray = new Uint8Array(bufferLength);

      // Connect audio element to analyser
      const source = this.audioContext.createMediaElementSource(audioElement);
      source.connect(this.analyser);
      source.connect(this.audioContext.destination); // Keep original audio output

      console.log('✅ [ZEGO-AUDIO] Audio bridge initialized successfully');
    } catch (error) {
      console.error('❌ [ZEGO-AUDIO] Failed to initialize audio bridge:', error);
      throw error;
    }
  }

  /**
   * Start audio analysis and lip-sync
   */
  async startLipSync(streamTask: StreamTask, roomId: string, streamId: string): Promise<void> {
    if (!this.analyser || !this.dataArray) {
      throw new Error('Audio bridge not initialized');
    }

    console.log('🎤 [ZEGO-AUDIO] Starting lip-sync analysis:', {
      taskId: streamTask.task_id,
      roomId,
      streamId
    });

    this.currentStreamTask = streamTask;
    this.roomId = roomId;
    this.streamId = streamId;

    // Start audio analysis loop
    this.isAnalyzing = true;
    this.analyzeAudio();

    // Drive the digital human with the RTC stream
    await this.driveDigitalHuman();
  }

  /**
   * Drive digital human with RTC stream
   */
  private async driveDigitalHuman(): Promise<void> {
    if (!this.currentStreamTask) {
      throw new Error('No active stream task');
    }

    try {
      console.log('🎭 [ZEGO-AUDIO] Driving digital human with RTC stream...');
      
      const result = await this.zegoService.driveDigitalHumanByRTCStream(
        this.currentStreamTask.task_id,
        this.roomId,
        this.streamId
      );

      this.driveId = result.drive_id;
      console.log('✅ [ZEGO-AUDIO] Digital human drive started:', {
        driveId: this.driveId,
        taskId: this.currentStreamTask.task_id
      });
    } catch (error) {
      console.error('❌ [ZEGO-AUDIO] Failed to drive digital human:', error);
      throw error;
    }
  }

  /**
   * Analyze audio in real-time for lip-sync
   */
  private analyzeAudio(): void {
    if (!this.isAnalyzing || !this.analyser || !this.dataArray) {
      return;
    }

    // Get frequency data
    this.analyser.getByteFrequencyData(this.dataArray);

    // Calculate RMS energy
    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      sum += this.dataArray[i] * this.dataArray[i];
    }
    const rms = Math.sqrt(sum / this.dataArray.length) / 255;
    const energy = rms;

    // Determine if speaking
    const isSpeaking = energy > this.config.energyThreshold;

    // Map energy to viseme
    let viseme = 'silence';
    if (isSpeaking) {
      if (energy < 0.3) {
        viseme = 'low';
      } else if (energy < 0.6) {
        viseme = 'medium';
      } else if (energy < 0.8) {
        viseme = 'high';
      } else {
        viseme = 'very_high';
      }
    }

    const result: AudioAnalysisResult = {
      energy,
      isSpeaking,
      viseme: this.config.visemeMapping[viseme],
      timestamp: Date.now()
    };

    // Log analysis result (can be used for debugging)
    if (isSpeaking) {
      console.log('🎵 [ZEGO-AUDIO] Audio analysis:', {
        energy: energy.toFixed(3),
        viseme: result.viseme,
        isSpeaking
      });
    }

    // Continue analysis loop
    this.animationFrameId = requestAnimationFrame(() => this.analyzeAudio());
  }

  /**
   * Stop audio analysis and lip-sync
   */
  stopLipSync(): void {
    console.log('🛑 [ZEGO-AUDIO] Stopping lip-sync analysis...');

    this.isAnalyzing = false;

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.currentStreamTask = null;
    this.roomId = '';
    this.streamId = '';
    this.driveId = null;

    console.log('✅ [ZEGO-AUDIO] Lip-sync analysis stopped');
  }

  /**
   * Update lip-sync configuration
   */
  updateConfig(newConfig: Partial<LipSyncConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    if (this.analyser) {
      this.analyser.smoothingTimeConstant = this.config.smoothingFactor;
    }

    console.log('⚙️ [ZEGO-AUDIO] Configuration updated:', this.config);
  }

  /**
   * Get current audio analysis result
   */
  getCurrentAnalysis(): AudioAnalysisResult | null {
    if (!this.analyser || !this.dataArray || !this.isAnalyzing) {
      return null;
    }

    this.analyser.getByteFrequencyData(this.dataArray);
    
    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      sum += this.dataArray[i] * this.dataArray[i];
    }
    const rms = Math.sqrt(sum / this.dataArray.length) / 255;
    const energy = rms;
    const isSpeaking = energy > this.config.energyThreshold;

    return {
      energy,
      isSpeaking,
      timestamp: Date.now()
    };
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    console.log('🧹 [ZEGO-AUDIO] Cleaning up audio bridge...');

    this.stopLipSync();

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.analyser = null;
    this.dataArray = null;

    console.log('✅ [ZEGO-AUDIO] Audio bridge cleaned up');
  }

  /**
   * Check if audio bridge is active
   */
  isActive(): boolean {
    return this.isAnalyzing && this.analyser !== null;
  }

  /**
   * Get current configuration
   */
  getConfig(): LipSyncConfig {
    return { ...this.config };
  }
}

export default ZegoAudioBridge;
