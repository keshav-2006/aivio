// Import ZegoExpressEngine only on client side with error handling
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let ZegoExpressEngine: any = null;
if (typeof window !== 'undefined') {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    ZegoExpressEngine = require('zego-express-engine-webrtc').ZegoExpressEngine;
    console.log('✅ [ZEGO] ZegoExpressEngine loaded successfully');
  } catch (error) {
    console.warn('⚠️ [ZEGO] ZegoExpressEngine not available:', error);
    ZegoExpressEngine = null;
  }
}

export interface ZegoConfig {
  appId: number;
  serverSecret: string;
  signatureNonce: string;
  timestamp: number;
  signature: string;
}

export interface DigitalHuman {
  digital_human_id: string;
  digital_human_name: string;
  digital_human_avatar: string;
  digital_human_voice: string;
  digital_human_gender: string;
  digital_human_age: string;
  digital_human_style: string;
  digital_human_language: string;
  digital_human_region: string;
  digital_human_status: string;
  digital_human_create_time: string;
  digital_human_update_time: string;
}

export interface Timbre {
  timbre_id: string;
  timbre_name: string;
  timbre_gender: string;
  timbre_language: string;
  timbre_region: string;
  timbre_style: string;
  timbre_sample_url: string;
  timbre_status: string;
}

export interface StreamTask {
  task_id: string;
  status?: number;                    // Task status (1-5)
  status_text?: string;               // Human-readable status
  room_id?: string;                   // Room ID of the stream task
  stream_id?: string;                 // Stream ID of the stream task
  create_time?: number;               // Unix timestamp when task was created
  fail_reason?: string;               // Failure reason (if status is 2)
  // Legacy fields for backward compatibility
  digital_human_id?: string;
  digital_human_name?: string;
  digital_human_avatar?: string;
  digital_human_voice?: string;
  digital_human_gender?: string;
  digital_human_age?: string;
  digital_human_style?: string;
  digital_human_language?: string;
  digital_human_region?: string;
  digital_human_status?: string;
  stream_url?: string;
  stream_status?: string;
  stream_create_time?: string;
  stream_update_time?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ZegoResponse<T = any> {
  Code: number;
  Message: string;
  Data: T;
}

class ZegoCloudService {
  private appId: number;
  private serverSecret: string;
  private baseUrl = 'https://aigc-digitalhuman-api.zegotech.cn';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private zegoEngine: any = null;
  private activeStreams: Map<string, MediaStream> = new Map();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private eventHandlers: Map<string, ((...args: any[]) => void)[]> = new Map();
  private server: string = '';

  constructor(appId: number, serverSecret: string) {
    this.appId = appId;
    this.serverSecret = serverSecret;
  }

  /**
   * Generate signature for ZegoCloud API requests
   * Signature = md5(AppId + SignatureNonce + ServerSecret + Timestamp)
   */
  private generateSignature(appId: number, signatureNonce: string, serverSecret: string, timestamp: number): string {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const crypto = require('crypto');
    const hash = crypto.createHash('md5');
    const str = appId + signatureNonce + serverSecret + timestamp;
    hash.update(str);
    return hash.digest('hex');
  }

  /**
   * Generate common request parameters
   */
  private getCommonParams(): { AppId: number; Signature: string; SignatureNonce: string; SignatureVersion: string; Timestamp: number } {
    const signatureNonce = this.generateRandomString(16);
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = this.generateSignature(this.appId, signatureNonce, this.serverSecret, timestamp);

    return {
      AppId: this.appId,
      Signature: signature,
      SignatureNonce: signatureNonce,
      SignatureVersion: '2.0',
      Timestamp: timestamp
    };
  }

  /**
   * Generate random string for signature nonce
   */
  private generateRandomString(length: number): string {
    const chars = '0123456789abcdef';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Make API request to ZegoCloud
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async makeRequest<T>(action: string, params: Record<string, any> = {}): Promise<ZegoResponse<T>> {
    const commonParams = this.getCommonParams();
    const allParams = { ...commonParams, Action: action, ...params };

    const queryString = new URLSearchParams(
      Object.entries(allParams).reduce((acc, [key, value]) => {
        acc[key] = String(value);
        return acc;
      }, {} as Record<string, string>)
    ).toString();

    const url = `${this.baseUrl}?${queryString}`;

    console.log('🌐 [ZEGO] Making API request:', {
      action,
      url: url.substring(0, 100) + '...',
      timestamp: new Date().toISOString()
    });

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ZegoResponse<T> = await response.json();
      
      console.log('✅ [ZEGO] API response received:', {
        action,
        code: data.Code,
        message: data.Message,
        hasData: !!data.Data
      });

      return data;
    } catch (error) {
      console.error('❌ [ZEGO] API request failed:', {
        action,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
      throw error;
    }
  }

  /**
   * Query Digital Human List
   */
  async getDigitalHumanList(): Promise<DigitalHuman[]> {
    console.log('🤖 [ZEGO] Fetching digital human list...');
    
    const response = await this.makeRequest<{ digital_humans: DigitalHuman[] }>('GetDigitalHumanList');
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get digital human list: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human list retrieved:', {
      count: response.Data.digital_humans?.length || 0
    });

    return response.Data.digital_humans || [];
  }

  /**
   * Query Digital Human Details
   */
  async getDigitalHumanInfo(digitalHumanId: string): Promise<DigitalHuman> {
    console.log('🤖 [ZEGO] Fetching digital human info:', { digitalHumanId });
    
    const response = await this.makeRequest<{ digital_human: DigitalHuman }>('GetDigitalHumanInfo', {
      DigitalHumanId: digitalHumanId
    });
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get digital human info: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human info retrieved:', {
      digitalHumanId,
      name: response.Data.digital_human?.digital_human_name
    });

    return response.Data.digital_human;
  }

  /**
   * Query Timbre List
   */
  async getTimbreList(): Promise<Timbre[]> {
    console.log('🎵 [ZEGO] Fetching timbre list...');
    
    const response = await this.makeRequest<{ timbres: Timbre[] }>('GetTimbreList');
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get timbre list: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Timbre list retrieved:', {
      count: response.Data.timbres?.length || 0
    });

    return response.Data.timbres || [];
  }

  /**
   * Create Digital Human Video Stream Task
   */
  async createDigitalHumanStreamTask(digitalHumanId: string, timbreId?: string): Promise<StreamTask> {
    console.log('🎬 [ZEGO] Creating digital human stream task:', { digitalHumanId, timbreId });
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const params: Record<string, any> = {
      DigitalHumanId: digitalHumanId
    };

    if (timbreId) {
      params.TimbreId = timbreId;
    }

    const response = await this.makeRequest<{ stream_task: StreamTask }>('CreateDigitalHumanStreamTask', params);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to create stream task: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human stream task created:', {
      taskId: response.Data.stream_task?.task_id,
      streamUrl: response.Data.stream_task?.stream_url
    });

    return response.Data.stream_task;
  }

  /**
   * Get Digital Human Video Stream Task Status
   */
  async getDigitalHumanStreamTaskStatus(taskId: string): Promise<StreamTask> {
    console.log('📊 [ZEGO] Getting stream task status:', { taskId });
    
    const response = await this.makeRequest<{
      RoomId: string;
      StreamId: string;
      Status: number;
      CreateTime: number;
      FailReason?: string;
    }>('GetDigitalHumanStreamTaskStatus', {
      TaskId: taskId
    });
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get stream task status: ${response.Message}`);
    }

    // Map status numbers to descriptive text
    const statusMap: { [key: number]: string } = {
      1: 'initializing',
      2: 'initialization_failed',
      3: 'publishing',
      4: 'stopping',
      5: 'stopped'
    };

    const statusText = statusMap[response.Data.Status] || 'unknown';

    const streamTask: StreamTask = {
      task_id: taskId,
      status: response.Data.Status,
      status_text: statusText,
      room_id: response.Data.RoomId,
      stream_id: response.Data.StreamId,
      create_time: response.Data.CreateTime,
      fail_reason: response.Data.FailReason
    };

    console.log('✅ [ZEGO] Stream task status retrieved:', {
      taskId,
      status: response.Data.Status,
      statusText,
      roomId: response.Data.RoomId,
      streamId: response.Data.StreamId,
      createTime: response.Data.CreateTime,
      failReason: response.Data.FailReason
    });

    return streamTask;
  }

  /**
   * Drive Digital Human By RTC Audio Stream
   */
  async driveDigitalHumanByRTCStream(taskId: string, roomId: string, streamId: string): Promise<{ drive_id: string }> {
    console.log('🎤 [ZEGO] Driving digital human by RTC stream:', { taskId, roomId, streamId });
    
    const response = await this.makeRequest<{ DriveId: string }>('DriveByRTCStream', {
      TaskId: taskId,
      RTCConfig: {
        RoomId: roomId,
        StreamId: streamId
      }
    });
    
    if (response.Code !== 0) {
      throw new Error(`Failed to drive digital human: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human driven by RTC stream:', {
      taskId,
      roomId,
      streamId,
      driveId: response.Data.DriveId
    });

    return {
      drive_id: response.Data.DriveId
    };
  }

  /**
   * Stop Digital Human Stream Task
   */
  async stopDigitalHumanStreamTask(taskId: string): Promise<{ success: boolean; message: string }> {
    console.log('🛑 [ZEGO] Stopping digital human stream task:', { taskId });
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const response = await this.makeRequest<Record<string, any>>('StopDigitalHumanStreamTask', {
      TaskId: taskId
    });
    
    if (response.Code !== 0) {
      throw new Error(`Failed to stop stream task: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human stream task stopped:', {
      taskId,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      requestId: (response as any).RequestId
    });

    return {
      success: true,
      message: 'Stream task stopped successfully'
    };
  }

  /**
   * Initialize Zego RTC Engine
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async initializeZegoEngine(): Promise<any> {
    if (typeof window === 'undefined') {
      throw new Error('ZegoExpressEngine can only be initialized on the client side');
    }

    if (!ZegoExpressEngine) {
      throw new Error('ZegoExpressEngine is not available. Please ensure zego-express-engine-webrtc is installed.');
    }

    if (this.zegoEngine) {
      return this.zegoEngine;
    }

    console.log('🚀 [ZEGO] Initializing Zego RTC Engine...');

    try {
      this.zegoEngine = new ZegoExpressEngine(this.appId, this.server);
      
      // Set up event handlers - FIXED: Use correct event names from documentation
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.zegoEngine.on('roomStateChanged', (roomID: string, reason: string, errorCode: number, extendedData: any) => {
        console.log('🏠 [ZEGO] Room state changed:', { roomID, reason, errorCode });
        this.handleRoomStateChanged(roomID, reason, errorCode, extendedData);
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.zegoEngine.on('roomUserUpdate', (roomID: string, updateType: string, userList: any[]) => {
        console.log('👥 [ZEGO] Room user update:', { roomID, updateType, userList });
        this.handleRoomUserUpdate(roomID, updateType, userList);
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.zegoEngine.on('roomStreamUpdate', async (roomID: string, updateType: string, streamList: any[], extendedData: any) => {
        console.log('📺 [ZEGO] Room stream update:', { roomID, updateType, streamList });
        await this.handleRoomStreamUpdate(roomID, updateType, streamList, extendedData);
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.zegoEngine.on('publisherStateUpdate', (result: any) => {
        console.log('📤 [ZEGO] Publisher state update:', result);
        this.handlePublisherStateUpdate(result);
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.zegoEngine.on('playerStateUpdate', (result: any) => {
        console.log('📥 [ZEGO] Player state update:', result);
        this.handlePlayerStateUpdate(result);
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.zegoEngine.on('publishQualityUpdate', (streamID: string, stats: any) => {
        console.log('📊 [ZEGO] Publish quality update:', { streamID, stats });
        this.handlePublishQualityUpdate(streamID, stats);
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.zegoEngine.on('playQualityUpdate', (streamID: string, stats: any) => {
        console.log('📊 [ZEGO] Play quality update:', { streamID, stats });
        this.handlePlayQualityUpdate(streamID, stats);
      });

      console.log('✅ [ZEGO] Zego RTC Engine initialized successfully');
      return this.zegoEngine;
    } catch (error) {
      console.error('❌ [ZEGO] Failed to initialize Zego RTC Engine:', error);
      throw error;
    }
  }

  /**
   * Join room for RTC communication - FIXED VERSION based on sample code
   */
  async joinRoom(roomId: string, userId: string, userName: string): Promise<boolean> {
    if (typeof window === 'undefined') {
      throw new Error('Zego RTC operations can only be performed on the client side');
    }

    if (!this.zegoEngine) {
      throw new Error('Zego Engine not initialized');
    }

    console.log('🚪 [ZEGO] Joining room (FIXED):', { roomId, userId, userName });

    try {
      // Get ZEGO RTC token from backend - CRITICAL: userID must match exactly
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL || 'http://localhost:3001';
      const tokenResponse = await fetch(`${backendUrl}/api/zego/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomId: roomId,
          userId: userId,  // CRITICAL: This userId must be the same as used in loginRoom
          userName: userName
        }),
      });

      if (!tokenResponse.ok) {
        const errorData = await tokenResponse.json();
        throw new Error(`Failed to get ZEGO token: ${errorData.error || 'Unknown error'}`);
      }

      const tokenData = await tokenResponse.json();
      const token = tokenData.token;

      console.log('🔑 [ZEGO] Token received (FIXED):', {
        tokenLength: token.length,
        appId: tokenData.appId,
        roomId: tokenData.roomId,
        userId: tokenData.userId,
        userName: tokenData.userName,
        tokenPrefix: token.substring(0, 20)
      });

      // CRITICAL FIX: loginRoom parameters must match sample code exactly
      // Following the exact ZEGO sample code structure:
      // zg.loginRoom(roomID, token, { userID, userName: userID }, { userUpdate: true })
      const result = await this.zegoEngine.loginRoom(
        roomId, 
        token, 
        { userID: userId, userName: userId },  // userName should be same as userID per sample code
        { userUpdate: true }  // Enable user updates
      );
      
      if (result === true) {
        console.log('✅ [ZEGO] Successfully joined room with token (FIXED)');
        return true;
      } else {
        console.error('❌ [ZEGO] Failed to join room:', result);
        return false;
      }
    } catch (error) {
      console.error('❌ [ZEGO] Error joining room:', error);
      throw error;
    }
  }

  /**
   * Start publishing audio stream - UPDATED TO USE createZegoStream
   */
  async startPublishingAudio(streamId: string): Promise<boolean> {
    if (!this.zegoEngine) {
      throw new Error('Zego Engine not initialized');
    }

    console.log('🎤 [ZEGO] Starting audio publishing:', { streamId });

    try {
      // Use the new createZegoStream method for audio only - FIXED: Correct structure
      const localStream = await this.createZegoStream({
        audioBitrate: 48,
        camera: {
          audio: true,
          video: false  // Simple boolean for video off
        }
      });

      // Then start publishing the stream
      const result = this.zegoEngine.startPublishingStream(streamId, localStream);
      
      if (result === true) {
        console.log('✅ [ZEGO] Successfully started audio publishing');
        return true;
      } else {
        console.error('❌ [ZEGO] Failed to start audio publishing:', result);
        return false;
      }
    } catch (error) {
      console.error('❌ [ZEGO] Error starting audio publishing:', error);
      throw error;
    }
  }

  /**
   * Start publishing stream (audio and/or video) - FROM DOCUMENTATION
   */
  async startPublishingStream(streamId: string, localStream?: MediaStream): Promise<boolean> {
    if (!this.zegoEngine) {
      throw new Error('Zego Engine not initialized');
    }

    console.log('🎬 [ZEGO] Starting stream publishing:', { streamId });

    try {
      let stream = localStream;
      
      // If no stream provided, create one with default settings
      if (!stream) {
        stream = await this.createZegoStream();
      }

      // Start publishing the stream - FROM DOCUMENTATION
      const result = this.zegoEngine.startPublishingStream(streamId, stream);
      
      if (result === true) {
        console.log('✅ [ZEGO] Successfully started stream publishing');
        return true;
      } else {
        console.error('❌ [ZEGO] Failed to start stream publishing:', result);
        return false;
      }
    } catch (error) {
      console.error('❌ [ZEGO] Error starting stream publishing:', error);
      throw error;
    }
  }

  /**
   * Start playing video stream
   */
  async startPlayingVideo(streamId: string, videoElement: HTMLVideoElement): Promise<boolean> {
    if (!this.zegoEngine) {
      throw new Error('Zego Engine not initialized');
    }

    console.log('📺 [ZEGO] Starting video playing:', { streamId });

    try {
      const result = await this.zegoEngine.startPlayingStream(streamId, {
        video: true,
        audio: false
      });
      
      if (result) {
        // Set the video element source
        videoElement.srcObject = result;
        
        console.log('✅ [ZEGO] Successfully started video playing');
        return true;
      } else {
        console.error('❌ [ZEGO] Failed to start video playing:', result);
        return false;
      }
    } catch (error) {
      console.error('❌ [ZEGO] Error starting video playing:', error);
      throw error;
    }
  }

  /**
   * Stop publishing stream
   */
  async stopPublishingStream(streamId: string): Promise<boolean> {
    if (!this.zegoEngine) {
      return false;
    }

    console.log('🛑 [ZEGO] Stopping stream publishing:', { streamId });

    try {
      const result = this.zegoEngine.stopPublishingStream(streamId);
      
      if (result === true) {
        console.log('✅ [ZEGO] Successfully stopped stream publishing');
        return true;
      } else {
        console.error('❌ [ZEGO] Failed to stop stream publishing:', result);
        return false;
      }
    } catch (error) {
      console.error('❌ [ZEGO] Error stopping stream publishing:', error);
      return false;
    }
  }

  /**
   * Stop playing stream
   */
  async stopPlayingStream(streamId: string): Promise<boolean> {
    if (!this.zegoEngine) {
      return false;
    }

    console.log('🛑 [ZEGO] Stopping stream playing:', { streamId });

    try {
      this.zegoEngine.stopPlayingStream(streamId);
      console.log('✅ [ZEGO] Successfully stopped stream playing');
      return true;
    } catch (error) {
      console.error('❌ [ZEGO] Error stopping stream playing:', error);
      return false;
    }
  }

  /**
   * Leave room
   */
  async leaveRoom(roomId: string): Promise<boolean> {
    if (!this.zegoEngine) {
      return false;
    }

    console.log('🚪 [ZEGO] Leaving room:', { roomId });

    try {
      this.zegoEngine.logoutRoom(roomId);
      console.log('✅ [ZEGO] Successfully left room');
      return true;
    } catch (error) {
      console.error('❌ [ZEGO] Error leaving room:', error);
      return false;
    }
  }

  /**
   * Destroy Zego Engine
   */
  destroy(): void {
    if (this.zegoEngine) {
      console.log('🗑️ [ZEGO] Destroying Zego Engine...');
      // Clean up all active streams first
        this.activeStreams.forEach((stream) => {
        this.destroyStream(stream);
      });
      this.activeStreams.clear();
      
      this.zegoEngine.destroyEngine();
      this.zegoEngine = null;
      console.log('✅ [ZEGO] Zego Engine destroyed');
    }
  }

  // ========================================
  // MISSING METHODS FROM OFFICIAL DOCUMENTATION
  // ========================================

  /**
   * Get preset video quality configurations - FROM DOCUMENTATION
   * Quality levels: 1, 2, 3 are presets, 4 is custom
   */
  getVideoQualityPreset(quality: 1 | 2 | 3 | 4, customConfig?: {
    width?: number;
    height?: number;
    frameRate?: number;
    bitrate?: number;
  }) {
    const presets = {
      1: { // 320 × 240, 15fps, 300kbps
        videoBitrate: 300,
        audioBitrate: 48,
        camera: {
          audio: true,
          video: {
            quality: 1,
            width: 320,
            height: 240,
            frameRate: 15
          }
        }
      },
      2: { // 640 × 480, 15fps, 800kbps  
        videoBitrate: 800,
        audioBitrate: 48,
        camera: {
          audio: true,
          video: {
            quality: 2,
            width: 640,
            height: 480,
            frameRate: 15
          }
        }
      },
      3: { // 1280 × 720, 20fps, 1500kbps
        videoBitrate: 1500,
        audioBitrate: 48,
        camera: {
          audio: true,
          video: {
            quality: 3,
            width: 1280,
            height: 720,
            frameRate: 20
          }
        }
      },
      4: { // Custom quality - width × height, frameRate, bitrate
        videoBitrate: customConfig?.bitrate || 1200,
        audioBitrate: 48,
        camera: {
          audio: true,
          video: {
            quality: 4,
            width: customConfig?.width || 640,
            height: customConfig?.height || 480,
            frameRate: customConfig?.frameRate || 15
          }
        }
      }
    };

    return presets[quality];
  }

  /**
   * Check browser's WebRTC compatibility - FROM DOCUMENTATION
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async checkSystemRequirements(): Promise<any> {
    if (!this.zegoEngine) {
      throw new Error('Zego Engine not initialized');
    }

    console.log('🔍 [ZEGO] Checking system requirements...');
    
    try {
      const result = await this.zegoEngine.checkSystemRequirements();
      console.log('✅ [ZEGO] System requirements check result:', result);
      
      // Expected format from documentation:
      // {
      //   webRTC: true,
      //   customCapture: true,
      //   camera: true,
      //   microphone: true,
      //   videoCodec: { H264: true, H265: false, VP8: true, VP9: true },
      //   screenSharing: true,
      //   errInfo: {}
      // }
      
      return result;
    } catch (error) {
      console.error('❌ [ZEGO] System requirements check failed:', error);
      throw error;
    }
  }

  /**
   * Create a local stream (audio and/or video) - FROM DOCUMENTATION
   * This is the standalone createZegoStream method that was missing
   */
  async createZegoStream(config?: {
    camera?: {
      video?: boolean | {
        quality?: number;
        width?: number;
        height?: number;
        frameRate?: number;
      };
      audio?: boolean;
    };
    videoBitrate?: number;
    audioBitrate?: number;
    screen?: {
      video?: boolean;
      audio?: boolean;
    };
    custom?: {
      source?: MediaStream;
    };
  }): Promise<MediaStream> {
    if (!this.zegoEngine) {
      throw new Error('Zego Engine not initialized');
    }

    console.log('🎥 [ZEGO] Creating local stream...', config);

    try {
      // Default configuration if none provided - FIXED: Use correct ZegoCloud structure
      const defaultConfig = {
        videoBitrate: 800,  // Top level as per documentation
        audioBitrate: 48,   // Top level as per documentation
        camera: {
          audio: true,
          video: {
            quality: 2,      // Use quality 2 (640×480, 15fps, 800kbps) instead of 4
            width: 640,
            height: 480,
            frameRate: 15
          }
        }
      };

      const streamConfig = config || defaultConfig;
      
      // Create stream using ZegoExpressEngine
      const localStream = await this.zegoEngine.createStream(streamConfig);
      
      if (!localStream) {
        throw new Error('Failed to create local stream');
      }

      // Generate unique stream ID for tracking
      const streamId = `local_stream_${Date.now()}`;
      this.activeStreams.set(streamId, localStream);
      
      console.log('✅ [ZEGO] Local stream created successfully:', {
        streamId,
        hasVideo: localStream.getVideoTracks().length > 0,
        hasAudio: localStream.getAudioTracks().length > 0
      });

      // Add playVideo method to stream (as per documentation)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (localStream as any).playVideo = (element: HTMLElement | string, options?: { enableAutoplayDialog?: boolean }) => {
        let containerElement: HTMLElement;
        
        if (typeof element === 'string') {
          containerElement = document.querySelector(element) as HTMLElement;
        } else {
          containerElement = element as HTMLElement;
        }
        
        if (!containerElement) {
          console.error('❌ [ZEGO] playVideo: Container element not found:', element);
          return;
        }
        
        console.log('🎥 [ZEGO] Setting up local video preview in:', element);
        
        // Create or find video element
        let videoElement: HTMLVideoElement;
        
        if (containerElement.tagName === 'VIDEO') {
          // Element is already a video element
          videoElement = containerElement as HTMLVideoElement;
        } else {
          // Element is a container (div), create video element inside
          videoElement = containerElement.querySelector('video') as HTMLVideoElement;
          
          if (!videoElement) {
            // Create new video element
            videoElement = document.createElement('video');
            videoElement.style.width = '100%';
            videoElement.style.height = '100%';
            videoElement.style.objectFit = 'cover';
            containerElement.appendChild(videoElement);
          }
        }
        
        if (videoElement) {
          videoElement.srcObject = localStream;
          videoElement.autoplay = true;
          videoElement.muted = true; // Mute local preview to avoid feedback
          videoElement.playsInline = true;
          
          if (options?.enableAutoplayDialog !== false) {
            // Handle autoplay restrictions
            videoElement.play().catch(error => {
              console.warn('⚠️ [ZEGO] Autoplay blocked, user interaction required:', error);
              // Could show a play button or handle autoplay restriction
            });
          }
          
          console.log('✅ [ZEGO] Local video preview started successfully');
        } else {
          console.error('❌ [ZEGO] Failed to create video element');
        }
      };

      // Add playAudio method to stream (as per documentation)  
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (localStream as any).playAudio = (element: HTMLElement | string) => {
        let containerElement: HTMLElement;
        
        if (typeof element === 'string') {
          containerElement = document.querySelector(element) as HTMLElement;
        } else {
          containerElement = element as HTMLElement;
        }
        
        if (!containerElement) {
          console.error('❌ [ZEGO] playAudio: Container element not found:', element);
          return;
        }
        
        console.log('🎵 [ZEGO] Setting up local audio preview in:', element);
        
        // Create or find audio element
        let audioElement: HTMLAudioElement;
        
        if (containerElement.tagName === 'AUDIO') {
          // Element is already an audio element
          audioElement = containerElement as HTMLAudioElement;
        } else {
          // Element is a container, create audio element inside
          audioElement = containerElement.querySelector('audio') as HTMLAudioElement;
          
          if (!audioElement) {
            // Create new audio element
            audioElement = document.createElement('audio');
            audioElement.controls = true;
            audioElement.style.width = '100%';
            containerElement.appendChild(audioElement);
          }
        }
        
        if (audioElement) {
          audioElement.srcObject = localStream;
          audioElement.autoplay = true;
          audioElement.muted = false; // Don't mute audio
          
          console.log('✅ [ZEGO] Local audio preview started successfully');
        } else {
          console.error('❌ [ZEGO] Failed to create audio element');
        }
      };

      return localStream;
    } catch (error) {
      console.error('❌ [ZEGO] Failed to create local stream:', error);
      throw error;
    }
  }

  /**
   * Destroy a specific stream - FROM DOCUMENTATION
   */
  destroyStream(stream: MediaStream): void {
    if (!this.zegoEngine) {
      console.warn('⚠️ [ZEGO] Engine not initialized, cannot destroy stream');
      return;
    }

    console.log('🗑️ [ZEGO] Destroying stream...');

    try {
      // Stop all tracks
      stream.getTracks().forEach(track => {
        track.stop();
      });

      // Remove from active streams
      this.activeStreams.forEach((activeStream, streamId) => {
        if (activeStream === stream) {
          this.activeStreams.delete(streamId);
        }
      });

      // Call ZegoEngine destroyStream if available
      if (this.zegoEngine.destroyStream) {
        this.zegoEngine.destroyStream(stream);
      }

      console.log('✅ [ZEGO] Stream destroyed successfully');
    } catch (error) {
      console.error('❌ [ZEGO] Error destroying stream:', error);
    }
  }

  /**
   * Create remote stream view - FROM DOCUMENTATION
   */
  createRemoteStreamView(stream: MediaStream): {
    play: (elementId: string, options?: { enableAutoplayDialog?: boolean }) => void;
    stop: (elementId: string) => void;
  } {
    console.log('📺 [ZEGO] Creating remote stream view...');

    return {
      play: (elementId: string, options?: { enableAutoplayDialog?: boolean }) => {
        const containerElement = document.querySelector(`#${elementId}`) as HTMLElement;
        if (!containerElement) {
          console.error('❌ [ZEGO] Element not found:', elementId);
          return;
        }

        console.log('🎬 [ZEGO] Playing remote stream in:', elementId);
        
        // Create or find video element
        let videoElement: HTMLVideoElement;
        
        if (containerElement.tagName === 'VIDEO') {
          // Element is already a video element
          videoElement = containerElement as HTMLVideoElement;
        } else {
          // Element is a container, look for existing video or create new one
          videoElement = containerElement.querySelector('video') as HTMLVideoElement;
          
          if (!videoElement) {
            // Create new video element inside container
            videoElement = document.createElement('video');
            videoElement.style.width = '100%';
            videoElement.style.height = '100%';
            videoElement.style.objectFit = 'cover';
            containerElement.appendChild(videoElement);
          }
        }
        
        if (videoElement) {
          videoElement.srcObject = stream;
          videoElement.autoplay = true;
          videoElement.playsInline = true;
          videoElement.muted = false; // Don't mute remote streams
          
          if (options?.enableAutoplayDialog !== false) {
            videoElement.play().catch(error => {
              console.warn('⚠️ [ZEGO] Remote stream autoplay blocked:', error);
              // Handle autoplay restriction
            });
          }
          
          console.log('✅ [ZEGO] Remote stream view playing on element:', elementId);
        } else {
          console.error('❌ [ZEGO] Failed to create video element in:', elementId);
        }
      },
      stop: (elementId: string) => {
        const containerElement = document.querySelector(`#${elementId}`) as HTMLElement;
        if (containerElement) {
          const videoElement = containerElement.tagName === 'VIDEO' 
            ? containerElement as HTMLVideoElement 
            : containerElement.querySelector('video') as HTMLVideoElement;
            
          if (videoElement) {
            videoElement.srcObject = null;
            if (containerElement.tagName !== 'VIDEO') {
              // Only remove if we created it (not if it's the original element)
              videoElement.remove();
            }
          }
          console.log('⏹️ [ZEGO] Remote stream view stopped for:', elementId);
        }
      }
    };
  }

  /**
   * Enhanced Start Playing Stream - FROM DOCUMENTATION
   * Returns the stream for use with createRemoteStreamView
   */
  async startPlayingStreamEnhanced(streamId: string, config?: {
    video?: boolean;
    audio?: boolean;
    videoCodec?: string;
  }): Promise<MediaStream> {
    if (!this.zegoEngine) {
      throw new Error('Zego Engine not initialized');
    }

    console.log('📺 [ZEGO] Starting to play stream (enhanced):', { streamId, config });

    try {
      const defaultConfig = {
        video: true,
        audio: true
      };

      const playConfig = { ...defaultConfig, ...config };
      
      const remoteStream = await this.zegoEngine.startPlayingStream(streamId, playConfig);
      
      if (!remoteStream) {
        throw new Error(`Failed to start playing stream: ${streamId}`);
      }

      console.log('✅ [ZEGO] Successfully started playing stream:', {
        streamId,
        hasVideo: remoteStream.getVideoTracks().length > 0,
        hasAudio: remoteStream.getAudioTracks().length > 0
      });

      return remoteStream;
    } catch (error) {
      console.error('❌ [ZEGO] Error starting to play stream:', error);
      throw error;
    }
  }

  // ========================================
  // EVENT HANDLERS - FROM DOCUMENTATION
  // ========================================

  /**
   * Room state changed handler - FROM DOCUMENTATION
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any
  private handleRoomStateChanged(roomID: string, reason: string, errorCode: number, _extendedData: any): void {
    console.log('🏠 [ZEGO] Handling room state change:', { roomID, reason, errorCode });

    switch (reason) {
      case 'LOGINING':
        console.log('📊 [ZEGO] Logging into room...');
        break;
      case 'LOGINED':
        console.log('✅ [ZEGO] Successfully logged into room');
        // Room is ready for stream publishing and playing
        this.emitEvent('roomReady', { roomID });
        break;
      case 'LOGIN_FAILED':
        console.error('❌ [ZEGO] Failed to login to room');
        this.emitEvent('roomError', { roomID, reason, errorCode });
        break;
      case 'RECONNECTING':
        console.log('🔄 [ZEGO] Reconnecting to room...');
        break;
      case 'RECONNECTED':
        console.log('✅ [ZEGO] Reconnected to room');
        break;
      case 'RECONNECT_FAILED':
        console.error('❌ [ZEGO] Failed to reconnect to room');
        this.emitEvent('roomError', { roomID, reason, errorCode });
        break;
      case 'KICKOUT':
        console.warn('⚠️ [ZEGO] Kicked out of room');
        this.emitEvent('roomKickout', { roomID });
        break;
      case 'LOGOUT':
        console.log('📤 [ZEGO] Logged out of room');
        this.emitEvent('roomLogout', { roomID });
        break;
      case 'LOGOUT_FAILED':
        console.error('❌ [ZEGO] Failed to logout of room');
        break;
    }
  }

  /**
   * Room user update handler - FROM DOCUMENTATION
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handleRoomUserUpdate(roomID: string, updateType: string, userList: any[]): void {
    console.log('👥 [ZEGO] Handling room user update:', { roomID, updateType, userList });

    if (updateType === 'ADD') {
      for (const user of userList) {
        console.log(`✅ [ZEGO] User ${user.userID} joined room: ${roomID}`);
      }
      this.emitEvent('userJoined', { roomID, userList });
    } else if (updateType === 'DELETE') {
      for (const user of userList) {
        console.log(`📤 [ZEGO] User ${user.userID} left room: ${roomID}`);
      }
      this.emitEvent('userLeft', { roomID, userList });
    }
  }

  /**
   * Room stream update handler - FROM DOCUMENTATION
   * This is the key missing functionality for handling remote streams
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any
  private async handleRoomStreamUpdate(roomID: string, updateType: string, streamList: any[], _extendedData: any): Promise<void> {
    console.log('📺 [ZEGO] Handling room stream update:', { roomID, updateType, streamList });

    if (updateType === 'ADD') {
      // Handle new streams - FROM DOCUMENTATION
      for (const streamInfo of streamList) {
        const streamID = streamInfo.streamID;
        console.log(`🎬 [ZEGO] New stream added: ${streamID}`);
        
        try {
          // Auto-play new streams (as per documentation example)
          const remoteStream = await this.startPlayingStreamEnhanced(streamID);
          
          // Create remote stream view
          const remoteView = this.createRemoteStreamView(remoteStream);
          
          // Emit event for UI to handle
          this.emitEvent('streamAdded', {
            roomID,
            streamID,
            remoteStream,
            remoteView,
            streamInfo
          });
          
        } catch (error) {
          console.error(`❌ [ZEGO] Failed to handle new stream ${streamID}:`, error);
        }
      }
    } else if (updateType === 'DELETE') {
      // Handle removed streams - FROM DOCUMENTATION
      for (const streamInfo of streamList) {
        const streamID = streamInfo.streamID;
        console.log(`📤 [ZEGO] Stream removed: ${streamID}`);
        
        try {
          // Stop playing the removed stream
          await this.stopPlayingStream(streamID);
          
          // Emit event for UI to handle
          this.emitEvent('streamRemoved', {
            roomID,
            streamID,
            streamInfo
          });
          
        } catch (error) {
          console.error(`❌ [ZEGO] Failed to handle removed stream ${streamID}:`, error);
        }
      }
    }
  }

  /**
   * Publisher state update handler - FROM DOCUMENTATION
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handlePublisherStateUpdate(result: any): void {
    const { state, streamID, errorCode, extendedData } = result;
    
    console.log('📤 [ZEGO] Publisher state update:', { state, streamID, errorCode });
    
    switch (state) {
      case 'PUBLISHING':
        console.log(`✅ [ZEGO] Successfully published stream: ${streamID}`);
        this.emitEvent('publishSuccess', { streamID });
        break;
      case 'NO_PUBLISH':
        console.log('📊 [ZEGO] No stream published');
        break;
      case 'PUBLISH_REQUESTING':
        console.log(`📊 [ZEGO] Requesting to publish stream: ${streamID}`);
        break;
    }
    
    if (errorCode !== 0) {
      console.error(`❌ [ZEGO] Publisher error: ${errorCode}, Stream: ${streamID}`);
      this.emitEvent('publishError', { streamID, errorCode, extendedData });
    }
  }

  /**
   * Player state update handler - FROM DOCUMENTATION
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handlePlayerStateUpdate(result: any): void {
    const { state, streamID, errorCode, extendedData } = result;
    
    console.log('📥 [ZEGO] Player state update:', { state, streamID, errorCode });
    
    switch (state) {
      case 'PLAYING':
        console.log(`✅ [ZEGO] Successfully playing stream: ${streamID}`);
        this.emitEvent('playSuccess', { streamID });
        break;
      case 'NO_PLAY':
        console.log('📊 [ZEGO] No stream playing');
        break;
      case 'PLAY_REQUESTING':
        console.log(`📊 [ZEGO] Requesting to play stream: ${streamID}`);
        break;
    }
    
    if (errorCode !== 0) {
      console.error(`❌ [ZEGO] Player error: ${errorCode}, Stream: ${streamID}`);
      this.emitEvent('playError', { streamID, errorCode, extendedData });
    }
  }

  /**
   * Publish quality update handler - FROM DOCUMENTATION
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handlePublishQualityUpdate(streamID: string, stats: any): void {
    // Log detailed quality stats
    console.log(`📊 [ZEGO] Publish quality for ${streamID}:`, {
      resolution: `${stats.videoSendWidth}x${stats.videoSendHeight}`,
      fps: stats.videoSendFPS,
      bitrate: stats.videoSendKBPS,
      audioBitrate: stats.audioSendKBPS,
      rtt: stats.rtt,
      packetLostRate: stats.packetLostRate
    });
    
    this.emitEvent('publishQuality', { streamID, stats });
  }

  /**
   * Play quality update handler - FROM DOCUMENTATION  
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handlePlayQualityUpdate(streamID: string, stats: any): void {
    // Log detailed quality stats
    console.log(`📊 [ZEGO] Play quality for ${streamID}:`, {
      resolution: `${stats.videoRecvWidth}x${stats.videoRecvHeight}`,
      fps: stats.videoRecvFPS,
      bitrate: stats.videoRecvKBPS,
      audioBitrate: stats.audioRecvKBPS,
      rtt: stats.rtt,
      packetLostRate: stats.packetLostRate
    });
    
    this.emitEvent('playQuality', { streamID, stats });
  }

  // ========================================
  // EVENT SYSTEM FOR UI INTEGRATION
  // ========================================

  /**
   * Add event listener
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  on(event: string, handler: (...args: any[]) => void): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  /**
   * Remove event listener
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  off(event: string, handler: (...args: any[]) => void): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  /**
   * Emit event to listeners
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private emitEvent(event: string, data: any): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`❌ [ZEGO] Error in event handler for ${event}:`, error);
        }
      });
    }
  }
}

export default ZegoCloudService;
