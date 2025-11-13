/**
 * Integrated ZegoCloud Service
 * Properly integrates ZegoCloud RTC with existing WebRTC audio for lip-sync
 */

import ZegoCloudService, { DigitalHuman, StreamTask } from './zegoService';
import ZegoCloudServiceFallback from './zegoServiceFallback';
import ZegoAudioBridge from './zegoAudioBridge';

export interface ZegoIntegrationConfig {
  appId: number;
  serverSecret: string;
  lipSyncConfig?: {
    energyThreshold?: number;
    smoothingFactor?: number;
  };
}

export interface ZegoIntegrationSession {
  sessionId: string;
  roomId: string;
  userId: string;
  streamTask: StreamTask;
  digitalHuman: DigitalHuman;
  zegoService: ZegoCloudService | ZegoCloudServiceFallback;
  audioBridge: ZegoAudioBridge;
  isActive: boolean;
  createdAt: Date;
}

class ZegoIntegratedService {
  private static instance: ZegoIntegratedService;
  private activeSessions: Map<string, ZegoIntegrationSession> = new Map();
  private config: ZegoIntegrationConfig;

  private constructor(config: ZegoIntegrationConfig) {
    this.config = config;
  }

  static getInstance(config?: ZegoIntegrationConfig): ZegoIntegratedService {
    if (!ZegoIntegratedService.instance) {
      if (!config) {
        throw new Error('ZegoIntegratedService requires configuration on first initialization');
      }
      ZegoIntegratedService.instance = new ZegoIntegratedService(config);
    }
    return ZegoIntegratedService.instance;
  }

  /**
   * Create a new integrated session with proper audio flow
   */
  async createIntegratedSession(
    sessionId: string,
    digitalHuman: DigitalHuman,
    audioElement: HTMLAudioElement
  ): Promise<ZegoIntegrationSession> {
    console.log('🚀 [ZEGO-INTEGRATED] Creating integrated session:', { sessionId });

    // Check if session already exists
    if (this.activeSessions.has(sessionId)) {
      console.log('🔄 [ZEGO-INTEGRATED] Session already exists, returning existing session');
      return this.activeSessions.get(sessionId)!;
    }

    try {
      // 1. Initialize ZegoCloud service (with fallback)
      let zegoService: ZegoCloudService | ZegoCloudServiceFallback;
      
      try {
        zegoService = new ZegoCloudService(this.config.appId, this.config.serverSecret);
        await zegoService.initializeZegoEngine();
        console.log('✅ [ZEGO-INTEGRATED] Using full ZegoCloud service');
      } catch (error) {
        console.warn('⚠️ [ZEGO-INTEGRATED] ZegoCloud service failed, using fallback:', error);
        zegoService = new ZegoCloudServiceFallback(this.config.appId, this.config.serverSecret);
        await zegoService.initializeZegoEngine();
        console.log('✅ [ZEGO-INTEGRATED] Using ZegoCloud fallback service');
      }

      // 2. Create audio bridge
      const audioBridge = new ZegoAudioBridge(zegoService, this.config.lipSyncConfig);
      await audioBridge.initialize(audioElement);

      // 3. Create room and user IDs - FIXED: Ensure consistent userID format
      const roomId = `interview_${sessionId}`;
      const userId = `user_${sessionId}_${Date.now()}`;
      const userName = 'Interview User';

      console.log('🔑 [ZEGO-INTEGRATED] Creating room and user IDs:', {
        roomId,
        userId,
        userName
      });

      // 4. Join ZegoCloud room - FIXED: Ensure userID consistency
      const joinSuccess = await zegoService.joinRoom(roomId, userId, userName);
      if (!joinSuccess) {
        throw new Error('Failed to join ZegoCloud room');
      }

      // 5. Create digital human stream task (pass sessionId as interview_session_id)
      const streamTask = await this.createDigitalHumanStreamTask(digitalHuman, roomId, userId, sessionId);

      // 6. Wait for stream task to be ready
      await this.waitForStreamTaskReady(streamTask.task_id);

      // 7. Start publishing AI audio to ZegoCloud
      await this.startAIAudioPublishing(zegoService, userId, audioElement);

      // 8. Start lip-sync analysis
      await audioBridge.startLipSync(streamTask, roomId, userId);

      // 9. Create session object
      const session: ZegoIntegrationSession = {
        sessionId,
        roomId,
        userId,
        streamTask,
        digitalHuman,
        zegoService,
        audioBridge,
        isActive: true,
        createdAt: new Date()
      };

      // 10. Store session
      this.activeSessions.set(sessionId, session);

      console.log('✅ [ZEGO-INTEGRATED] Integrated session created successfully:', {
        sessionId,
        roomId,
        userId,
        taskId: streamTask.task_id
      });

      return session;

    } catch (error) {
      console.error('❌ [ZEGO-INTEGRATED] Failed to create integrated session:', error);
      throw error;
    }
  }

  /**
   * Create digital human stream task
   */
  private async createDigitalHumanStreamTask(
    digitalHuman: DigitalHuman,
    roomId: string,
    userId: string,
    interviewSessionId?: string
  ): Promise<StreamTask> {
    console.log('🎬 [ZEGO-INTEGRATED] Creating digital human stream task...', {
      interviewSessionId
    });

    // Get interview_session_id from localStorage if not provided
    const interview_session_id = interviewSessionId || 
      (typeof window !== 'undefined' ? localStorage.getItem('interview_session_id') : null) ||
      (typeof window !== 'undefined' ? localStorage.getItem('interview_id') : null);

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/api/zego/create-stream-task`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        digitalHumanId: digitalHuman.digital_human_id,
        roomId: roomId,
        streamId: userId,
        videoWidth: 1080,
        videoHeight: 1920,
        backgroundColor: '#00000000',
        ttl: 86400, // 24 hours
        assets: [],
        interview_session_id: interview_session_id || undefined
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create stream task');
    }

    const data = await response.json();
    console.log('✅ [ZEGO-INTEGRATED] Stream task created:', data.stream_task);
    return data.stream_task;
  }

  /**
   * Wait for stream task to be ready (status = 3 = publishing)
   */
  private async waitForStreamTaskReady(taskId: string, maxAttempts = 30): Promise<void> {
    console.log('⏳ [ZEGO-INTEGRATED] Waiting for stream task to be ready...');

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
        const response = await fetch(`${backendUrl}/api/zego/stream-task/${taskId}/status`);
        
        if (!response.ok) {
          throw new Error('Failed to get stream task status');
        }

        const data = await response.json();
        const status = data.status;

        console.log(`📊 [ZEGO-INTEGRATED] Stream task status check ${attempt + 1}/${maxAttempts}:`, {
          taskId,
          status,
          statusText: data.status_text
        });

        if (status === 3) { // Publishing
          console.log('✅ [ZEGO-INTEGRATED] Stream task is ready for publishing');
          return;
        } else if (status === 2) { // Failed
          throw new Error(`Stream task failed: ${data.fail_reason || 'Unknown error'}`);
        }

        // Wait 1 second before next check
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        console.error(`❌ [ZEGO-INTEGRATED] Error checking stream task status (attempt ${attempt + 1}):`, error);
        
        if (attempt === maxAttempts - 1) {
          throw new Error(`Stream task did not become ready after ${maxAttempts} attempts`);
        }
        
        // Wait 2 seconds before retry
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    throw new Error(`Stream task did not become ready after ${maxAttempts} attempts`);
  }

  /**
   * Start publishing AI audio to ZegoCloud RTC
   */
  private async startAIAudioPublishing(
    zegoService: ZegoCloudService | ZegoCloudServiceFallback,
    streamId: string,
    audioElement: HTMLAudioElement
  ): Promise<void> {
    console.log('🎤 [ZEGO-INTEGRATED] Starting AI audio publishing to ZegoCloud...');

    try {
      // Create a media stream from the audio element
      const audioStream = new MediaStream();
      
      // Get the audio track from the audio element
      if (audioElement.srcObject) {
        const mediaStream = audioElement.srcObject as MediaStream;
        const audioTracks = mediaStream.getAudioTracks();
        
        if (audioTracks.length > 0) {
          audioStream.addTrack(audioTracks[0]);
          console.log('✅ [ZEGO-INTEGRATED] Audio track extracted from WebRTC stream');
        } else {
          throw new Error('No audio tracks found in WebRTC stream');
        }
      } else {
        throw new Error('Audio element has no source object');
      }

      // Start publishing the audio stream to ZegoCloud
      const publishSuccess = await zegoService.startPublishingAudio(streamId);
      
      if (!publishSuccess) {
        throw new Error('Failed to start audio publishing to ZegoCloud');
      }

      console.log('✅ [ZEGO-INTEGRATED] AI audio publishing started successfully');

    } catch (error) {
      console.error('❌ [ZEGO-INTEGRATED] Failed to start AI audio publishing:', error);
      throw error;
    }
  }

  /**
   * Start playing digital human video
   */
  async startDigitalHumanVideo(sessionId: string, videoElement: HTMLVideoElement): Promise<boolean> {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      throw new Error(`No active session found for ${sessionId}`);
    }

    console.log('📺 [ZEGO-INTEGRATED] Starting digital human video playback...');

    try {
      const playSuccess = await session.zegoService.startPlayingVideo(
        session.userId,
        videoElement
      );

      if (playSuccess) {
        console.log('✅ [ZEGO-INTEGRATED] Digital human video started successfully');
        return true;
      } else {
        throw new Error('Failed to start video playback');
      }

    } catch (error) {
      console.error('❌ [ZEGO-INTEGRATED] Failed to start digital human video:', error);
      return false;
    }
  }

  /**
   * Get session by ID
   */
  getSession(sessionId: string): ZegoIntegrationSession | null {
    return this.activeSessions.get(sessionId) || null;
  }

  /**
   * Update lip-sync configuration
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updateLipSyncConfig(sessionId: string, config: any): void {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      session.audioBridge.updateConfig(config);
      console.log('⚙️ [ZEGO-INTEGRATED] Lip-sync configuration updated');
    }
  }

  /**
   * Get current audio analysis
   */
  getCurrentAudioAnalysis(sessionId: string) {
    const session = this.activeSessions.get(sessionId);
    return session ? session.audioBridge.getCurrentAnalysis() : null;
  }

  /**
   * End session and cleanup
   */
  async endSession(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      console.log('⚠️ [ZEGO-INTEGRATED] No session found to end:', sessionId);
      return;
    }

    console.log('🛑 [ZEGO-INTEGRATED] Ending integrated session:', sessionId);

    try {
      // Stop lip-sync analysis
      session.audioBridge.stopLipSync();

      // Stop all streams
      await session.zegoService.stopPublishingStream(session.userId);
      await session.zegoService.stopPlayingStream(session.userId);

      // Leave room
      await session.zegoService.leaveRoom(session.roomId);

      // Stop stream task
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
      await fetch(`${backendUrl}/api/zego/stop-stream-task`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taskId: session.streamTask.task_id
        }),
      });

      // Cleanup audio bridge
      session.audioBridge.cleanup();

      // Destroy ZegoCloud engine
      session.zegoService.destroy();

      // Update session status
      session.isActive = false;

      // Remove from active sessions
      this.activeSessions.delete(sessionId);

      console.log('✅ [ZEGO-INTEGRATED] Integrated session ended successfully');

    } catch (error) {
      console.error('❌ [ZEGO-INTEGRATED] Error ending session:', error);
    }
  }

  /**
   * Get all active sessions
   */
  getActiveSessions(): ZegoIntegrationSession[] {
    return Array.from(this.activeSessions.values());
  }

  /**
   * Cleanup all sessions
   */
  async cleanupAllSessions(): Promise<void> {
    console.log('🧹 [ZEGO-INTEGRATED] Cleaning up all active sessions...');

    const sessionIds = Array.from(this.activeSessions.keys());
    
    for (const sessionId of sessionIds) {
      await this.endSession(sessionId);
    }

    console.log('✅ [ZEGO-INTEGRATED] All sessions cleaned up');
  }

  /**
   * Fetch available digital humans via ZegoCloud API
   */
  async getDigitalHumans(): Promise<DigitalHuman[]> {
    try {
      const svc = new ZegoCloudService(this.config.appId, this.config.serverSecret);
      const list = await svc.getDigitalHumanList();
      return Array.isArray(list) ? list : [];
    } catch (e) {
      console.error('❌ [ZEGO-INTEGRATED] Failed to fetch digital humans:', e);
      return [];
    }
  }
}

export default ZegoIntegratedService;
