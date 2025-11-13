import ZegoCloudService, { DigitalHuman, Timbre, StreamTask } from './zegoService';

export interface ZegoSession {
  sessionId: string;
  roomId: string;
  userId: string;
  streamTask: StreamTask;
  digitalHuman: DigitalHuman;
  timbre?: Timbre;
  zegoService: ZegoCloudService;
  createdAt: Date;
  status: 'active' | 'ended' | 'error';
}

class ZegoSessionManager {
  private static instance: ZegoSessionManager;
  private activeSessions: Map<string, ZegoSession> = new Map();

  private constructor() {
    if (typeof window === 'undefined') {
      throw new Error('ZegoSessionManager can only be instantiated on the client side');
    }
  }

  static getInstance(): ZegoSessionManager {
    if (typeof window === 'undefined') {
      throw new Error('ZegoSessionManager can only be used on the client side');
    }
    
    if (!ZegoSessionManager.instance) {
      ZegoSessionManager.instance = new ZegoSessionManager();
    }
    return ZegoSessionManager.instance;
  }

  /**
   * Create a new interview session (called once when interview starts)
   */
  async createInterviewSession(
    interviewId: string, 
    digitalHuman: DigitalHuman, 
    timbre?: Timbre
  ): Promise<ZegoSession> {
    console.log('🏠 [ZEGO] Creating new interview session:', { interviewId });

    // Check if session already exists
    if (this.activeSessions.has(interviewId)) {
      console.log('🔄 [ZEGO] Session already exists, returning existing session');
      return this.activeSessions.get(interviewId)!;
    }

    try {
      // 1. Initialize ZegoCloud service
      const appId = process.env.NEXT_PUBLIC_ZEGO_APP_ID;
      const serverSecret = process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET;
      
      if (!appId || !serverSecret) {
        throw new Error('ZegoCloud configuration missing');
      }

      const zegoService = new ZegoCloudService(parseInt(appId), serverSecret);
      await zegoService.initializeZegoEngine();

      // 2. Create room ID (consistent for entire interview)
      const roomId = `interview_${interviewId}`;
      const userId = `user_${interviewId}_${Date.now()}`;

      // 3. Join room (once per interview)
      const joinSuccess = await zegoService.joinRoom(roomId, userId, 'Interview User');
      if (!joinSuccess) {
        throw new Error('Failed to join Zego room');
      }

      // 4. Create digital human stream task (once per interview) - pass interviewId as interview_session_id
      const streamTask = await this.createDigitalHumanStreamTask(digitalHuman, roomId, userId, interviewId, timbre);

      // 5. Create session object
      const session: ZegoSession = {
        sessionId: interviewId,
        roomId,
        userId,
        streamTask,
        digitalHuman,
        timbre,
        zegoService,
        createdAt: new Date(),
        status: 'active'
      };

      // 6. Store session
      this.activeSessions.set(interviewId, session);

      console.log('✅ [ZEGO] Interview session created successfully:', {
        sessionId: interviewId,
        roomId,
        userId,
        streamTaskId: streamTask.task_id
      });

      return session;

    } catch (error) {
      console.error('❌ [ZEGO] Failed to create interview session:', error);
      throw error;
    }
  }

  /**
   * Get existing session
   */
  getSession(interviewId: string): ZegoSession | null {
    return this.activeSessions.get(interviewId) || null;
  }

  /**
   * Drive digital human with AI response (uses existing session)
   */
  async driveDigitalHuman(interviewId: string, aiResponseText: string): Promise<boolean> {
    const session = this.getSession(interviewId);
    if (!session) {
      throw new Error(`No active session found for interview ${interviewId}`);
    }

    try {
      console.log('🎤 [ZEGO] Driving digital human with AI response:', {
        interviewId,
        responseLength: aiResponseText.length
      });

      // Use existing stream task and room
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
      const result = await fetch(`${backendUrl}/api/zego/drive-by-rtc-stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taskId: session.streamTask.task_id,
          roomId: session.roomId,
          streamId: session.userId // Use userId as stream ID
        }),
      });

      if (!result.ok) {
        throw new Error('Failed to drive digital human');
      }

      console.log('✅ [ZEGO] Digital human driven successfully');
      return true;

    } catch (error) {
      console.error('❌ [ZEGO] Failed to drive digital human:', error);
      return false;
    }
  }

  /**
   * Start playing digital human video (uses existing session)
   */
  async startDigitalHumanVideo(interviewId: string, videoElement: HTMLVideoElement): Promise<boolean> {
    const session = this.getSession(interviewId);
    if (!session) {
      throw new Error(`No active session found for interview ${interviewId}`);
    }

    try {
      console.log('📺 [ZEGO] Starting digital human video playback');

      // Use existing session data
      const playSuccess = await session.zegoService.startPlayingVideo(
        session.userId, 
        videoElement
      );

      if (playSuccess) {
        console.log('✅ [ZEGO] Digital human video started successfully');
        return true;
      } else {
        throw new Error('Failed to start video playback');
      }

    } catch (error) {
      console.error('❌ [ZEGO] Failed to start digital human video:', error);
      return false;
    }
  }

  /**
   * Start publishing user audio (uses existing session)
   */
  async startUserAudio(interviewId: string): Promise<boolean> {
    const session = this.getSession(interviewId);
    if (!session) {
      throw new Error(`No active session found for interview ${interviewId}`);
    }

    try {
      console.log('🎤 [ZEGO] Starting user audio publishing');

      // Use existing session data
      const publishSuccess = await session.zegoService.startPublishingAudio(session.userId);

      if (publishSuccess) {
        console.log('✅ [ZEGO] User audio publishing started successfully');
        return true;
      } else {
        throw new Error('Failed to start audio publishing');
      }

    } catch (error) {
      console.error('❌ [ZEGO] Failed to start user audio:', error);
      return false;
    }
  }

  /**
   * Stop digital human stream task
   */
  async stopDigitalHumanStreamTask(interviewId: string): Promise<boolean> {
    const session = this.getSession(interviewId);
    if (!session) {
      console.warn(`No active session found for interview ${interviewId}`);
      return false;
    }

    try {
      console.log('🛑 [ZEGO] Stopping digital human stream task:', {
        interviewId,
        taskId: session.streamTask.task_id
      });

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
      const result = await fetch(`${backendUrl}/api/zego/stop-stream-task`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taskId: session.streamTask.task_id
        }),
      });

      if (!result.ok) {
        throw new Error('Failed to stop stream task');
      }

      console.log('✅ [ZEGO] Digital human stream task stopped successfully');
      return true;

    } catch (error) {
      console.error('❌ [ZEGO] Failed to stop stream task:', error);
      return false;
    }
  }

  /**
   * End interview session (cleanup)
   */
  async endInterviewSession(interviewId: string): Promise<void> {
    const session = this.getSession(interviewId);
    if (!session) {
      console.log('⚠️ [ZEGO] No session found to end:', interviewId);
      return;
    }

    try {
      console.log('🛑 [ZEGO] Ending interview session:', interviewId);

      // Stop digital human stream task first
      await this.stopDigitalHumanStreamTask(interviewId);

      // Stop all streams
      await session.zegoService.stopPublishingStream(session.userId);
      await session.zegoService.stopPlayingStream(session.userId);
      
      // Leave room
      await session.zegoService.leaveRoom(session.roomId);
      
      // Destroy engine
      session.zegoService.destroy();

      // Update session status
      session.status = 'ended';

      // Remove from active sessions
      this.activeSessions.delete(interviewId);

      console.log('✅ [ZEGO] Interview session ended successfully');

    } catch (error) {
      console.error('❌ [ZEGO] Error ending interview session:', error);
      session.status = 'error';
    }
  }

  /**
   * Create digital human stream task
   */
  private async createDigitalHumanStreamTask(
    digitalHuman: DigitalHuman, 
    roomId: string, 
    streamId: string, 
    interviewId: string,
    _timbre?: Timbre
  ): Promise<StreamTask> {
    // Get interview_session_id from localStorage if not provided
    const interview_session_id = interviewId || 
      (typeof window !== 'undefined' ? localStorage.getItem('interview_session_id') : null) ||
      (typeof window !== 'undefined' ? localStorage.getItem('interview_id') : null);

    console.log('🎬 [ZEGO-SESSION] Creating digital human stream task with interview_session_id:', {
      interview_session_id,
      interviewId
    });

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/api/zego/create-stream-task`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        digitalHumanId: digitalHuman.digital_human_id,
        roomId: roomId,
        streamId: streamId,
        videoWidth: 1080,
        videoHeight: 1920,
        backgroundColor: '#00000000',
        ttl: 86400, // 24 hours
        assets: [], // No background assets for now
        interview_session_id: interview_session_id || undefined
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create stream task');
    }

    const data = await response.json();
    return data.stream_task;
  }

  /**
   * Get digital humans with optional parameters
   */
  async getDigitalHumans(options?: {
    inferenceMode?: 1 | 2;    // 1=Normal, 2=Advanced
    fetchMode?: 1 | 2 | 3;    // 1=Full, 2=Public only, 3=Private only
    offset?: number;          // Start record [0, 1000000]
    limit?: number;           // Records to fetch [1, 20]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  }): Promise<{ digital_humans: DigitalHuman[], pagination: any }> {
    const params = new URLSearchParams();
    
    if (options?.inferenceMode) {
      params.append('inferenceMode', options.inferenceMode.toString());
    }
    if (options?.fetchMode) {
      params.append('fetchMode', options.fetchMode.toString());
    }
    if (options?.offset !== undefined) {
      params.append('offset', options.offset.toString());
    }
    if (options?.limit) {
      params.append('limit', options.limit.toString());
    }

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/api/zego/digital-humans?${params.toString()}`);
    
    if (!response.ok) {
      throw new Error('Failed to get digital humans');
    }

    const data = await response.json();
    return {
      digital_humans: data.digital_humans || [],
      pagination: data.pagination || {}
    };
  }

  /**
   * Get timbres with optional parameters
   */
  async getTimbres(options?: {
    digitalHumanId?: string;  // Query private timbres for specific digital human
    offset?: number;          // Start record [0, 1000000]
    limit?: number;           // Records to fetch [1, 20]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  }): Promise<{ timbres: Timbre[], pagination: any, query: any }> {
    const params = new URLSearchParams();
    
    if (options?.digitalHumanId) {
      params.append('digitalHumanId', options.digitalHumanId);
    }
    if (options?.offset !== undefined) {
      params.append('offset', options.offset.toString());
    }
    if (options?.limit) {
      params.append('limit', options.limit.toString());
    }

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/api/zego/timbres?${params.toString()}`);
    
    if (!response.ok) {
      throw new Error('Failed to get timbres');
    }

    const data = await response.json();
    return {
      timbres: data.timbres || [],
      pagination: data.pagination || {},
      query: data.query || {}
    };
  }

  /**
   * Get all active sessions (for debugging)
   */
  getActiveSessions(): ZegoSession[] {
    return Array.from(this.activeSessions.values());
  }

  /**
   * Cleanup all sessions (emergency cleanup)
   */
  async cleanupAllSessions(): Promise<void> {
    console.log('🧹 [ZEGO] Cleaning up all active sessions');
    
    const sessionIds = Array.from(this.activeSessions.keys());
    
    for (const sessionId of sessionIds) {
      await this.endInterviewSession(sessionId);
    }
    
    console.log('✅ [ZEGO] All sessions cleaned up');
  }
}

export default ZegoSessionManager;
