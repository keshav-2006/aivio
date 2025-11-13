"use client";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Video, Phone, PhoneOff, Settings, CheckCircle, AlertCircle, Hash, TestTube, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ZegoCloudService from '@/lib/zegoService';

interface SystemRequirements {
  webRTC: boolean;
  customCapture: boolean;
  camera: boolean;
  microphone: boolean;
  videoCodec: {
    H264: boolean;
    H265: boolean;
    VP8: boolean;
    VP9: boolean;
  };
  screenSharing: boolean;
  errInfo: Record<string, any>;
}

interface ZegoRoomSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
}

const ZegoRoomSetupModal: React.FC<ZegoRoomSetupModalProps> = ({ isOpen, onClose, onContinue }) => {
  const router = useRouter();
  
  // ZegoCloud service
  const zegoServiceRef = useRef<ZegoCloudService | null>(null);
  const localVideoRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);
  
  // ZegoCloud state
  const [isInitialized, setIsInitialized] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedStreamId, setPublishedStreamId] = useState<string | null>(null);
  const [connectedUsers, setConnectedUsers] = useState<any[]>([]);
  const [activeStreams, setActiveStreams] = useState<any[]>([]);
  const [systemRequirements, setSystemRequirements] = useState<SystemRequirements | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string>('disconnected');
  
  // Room configuration from localStorage
  const [roomConfig, setRoomConfig] = useState<{
    roomId: string;
    userId: string;
    userName: string;
    videoQuality: 1 | 2 | 3 | 4;
    appId: number;
    serverSecret: string;
  } | null>(null);

  // New states for signature testing and digital human setup
  const [isLoading, setIsLoading] = useState(false);
  const [signatureTestResult, setSignatureTestResult] = useState<any>(null);
  const [digitalHumansData, setDigitalHumansData] = useState<any>(null);
  const [selectedDigitalHumanId, setSelectedDigitalHumanId] = useState<string>('');
  const [videoWidth, setVideoWidth] = useState<string>('1080');
  const [videoHeight, setVideoHeight] = useState<string>('1920');
  const [streamTaskData, setStreamTaskData] = useState<any>(null);
  const [taskId, setTaskId] = useState<string>('');
  const [selectedTaskId, setSelectedTaskId] = useState<string>(''); // For dropdown selection
  const [streamTaskStatus, setStreamTaskStatus] = useState<any>(null);
  const [stopTaskResult, setStopTaskResult] = useState<any>(null);
  const [setupStep, setSetupStep] = useState<number>(1); // 1: ZegoCloud, 2: Signature, 3: Digital Human, 4: Stream Task

  // Load room configuration on mount
  useEffect(() => {
    const roomId = localStorage.getItem('zego_room_id');
    const userId = localStorage.getItem('zego_user_id');
    const userName = localStorage.getItem('zego_user_name');
    const videoQuality = parseInt(localStorage.getItem('zego_video_quality') || '2') as 1 | 2 | 3 | 4;
    const appId = parseInt(process.env.NEXT_PUBLIC_ZEGO_APP_ID || '0');
    const serverSecret = process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET || '';

    if (roomId && userId && userName && appId && serverSecret) {
      setRoomConfig({
        roomId,
        userId,
        userName,
        videoQuality,
        appId,
        serverSecret
      });
      console.log('🏠 [ZEGO-MODAL] Room configuration loaded:', {
        roomId,
        userId,
        userName,
        videoQuality
      });
    }
  }, []);

  // Test Signature Generation
  const testSignature = async () => {
    setIsLoading(true);
    try {
      console.log('🧪 [ZEGO-MODAL] Testing ZegoCloud signature generation...');
      
      const startTime = Date.now();
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/zego/test-signature`);
      const responseTime = Date.now() - startTime;
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ [ZEGO-MODAL] Signature test successful:', data);
      
      setSignatureTestResult({
        success: true,
        data: data,
        responseTime
      });
      
      toast.success(`Signature test successful! (${responseTime}ms)`);
      setSetupStep(3); // Move to digital human selection
      
    } catch (error) {
      console.error('❌ [ZEGO-MODAL] Signature test failed:', error);
      setSignatureTestResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      
      toast.error("Signature test failed: " + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Digital Humans
  const fetchDigitalHumans = async () => {
    setIsLoading(true);
    try {
      console.log('👥 [ZEGO-MODAL] Fetching digital humans...');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/zego/digital-humans`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ [ZEGO-MODAL] Digital humans fetched:', data);
      
      setDigitalHumansData(data);
      
      toast.success(`Retrieved ${data.digital_humans?.length || 0} digital humans`);
      
    } catch (error) {
      console.error('❌ [ZEGO-MODAL] Failed to fetch digital humans:', error);
      toast.error("Failed to fetch digital humans: " + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  // Create Stream Task
  const createStreamTask = async () => {
    if (!selectedDigitalHumanId || !roomConfig) {
      toast.error("Please select a digital human first");
      return;
    }

    setIsLoading(true);
    try {
      console.log('🎬 [ZEGO-MODAL] Creating Digital Human Stream Task...');
      
      // Auto-generate stream ID for digital human
      const digitalHumanStreamId = `dh_stream_${Date.now()}`;
      
      // Get interview_session_id from localStorage
      const interview_session_id = typeof window !== 'undefined' 
        ? (localStorage.getItem('interview_session_id') || localStorage.getItem('interview_id'))
        : null;

      // Use the SAME room ID as the user so digital human joins the same room
      const requestBody = {
        digitalHumanId: selectedDigitalHumanId,
        roomId: roomConfig.roomId, // Same room as user
        streamId: digitalHumanStreamId,
        videoWidth: parseInt(videoWidth),
        videoHeight: parseInt(videoHeight),
        backgroundColor: '#00000000',
        ttl: 86400,
        assets: [],
        interview_session_id: interview_session_id || undefined
      };
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/zego/create-stream-task`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });
      const data = await response.json();
      
      console.log('✅ [ZEGO-MODAL] Stream Task creation result:', data);
      setStreamTaskData(data);
      
      // Set taskId if stream task was created successfully
      if (data.stream_task?.task_id) {
        const newTaskId = data.stream_task.task_id;
        setTaskId(newTaskId);
        setSelectedTaskId(newTaskId); // Auto-select the newly created task
        // Store for later use
        localStorage.setItem('zego_digital_human_task_id', newTaskId);
        localStorage.setItem('zego_digital_human_id', selectedDigitalHumanId);
        localStorage.setItem('zego_digital_human_stream_id', digitalHumanStreamId);
        
        toast.success(`Stream task created! Task ID: ${newTaskId}`);
        // Stream task completed - setup is done
      } else {
        throw new Error('No task ID returned from stream task creation');
      }
      
    } catch (error) {
      console.error('❌ [ZEGO-MODAL] Stream Task creation failed:', error);
      toast.error("Stream task creation failed: " + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  // Get Stream Task Status
  const getStreamTaskStatus = async () => {
    if (!selectedTaskId) {
      toast.error("Please select a task ID first");
      return;
    }

    setIsLoading(true);
    try {
      console.log('📊 [ZEGO-MODAL] Getting stream task status...', selectedTaskId);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/zego/stream-task/${selectedTaskId}/status`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ [ZEGO-MODAL] Stream task status:', data);
      
      setStreamTaskStatus(data);
      toast.success(`Task status retrieved! Status: ${data.stream_task?.status_text || 'Unknown'}`);
      
    } catch (error) {
      console.error('❌ [ZEGO-MODAL] Failed to get stream task status:', error);
      toast.error("Failed to get stream task status: " + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  // Stop Stream Task
  const stopStreamTask = async () => {
    if (!selectedTaskId) {
      toast.error("Please select a task ID first");
      return;
    }

    setIsLoading(true);
    try {
      console.log('🛑 [ZEGO-MODAL] Stopping stream task...', selectedTaskId);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/zego/stop-stream-task`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ taskId: selectedTaskId })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ [ZEGO-MODAL] Stream task stopped:', data);
      
      setStopTaskResult(data);
      toast.success(`Stream task stopped successfully!`);
      
      // Clear the task ID from localStorage if this was the active task
      const storedTaskId = localStorage.getItem('zego_digital_human_task_id');
      if (storedTaskId === selectedTaskId) {
        localStorage.removeItem('zego_digital_human_task_id');
        localStorage.removeItem('zego_digital_human_id');
        localStorage.removeItem('zego_digital_human_stream_id');
      }
      
    } catch (error) {
      console.error('❌ [ZEGO-MODAL] Failed to stop stream task:', error);
      toast.error("Failed to stop stream task: " + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  // Setup Event Listeners - MATCHING zego-test pattern
  const setupEventListeners = useCallback((service: ZegoCloudService) => {
    console.log('🎧 [ZEGO-MODAL] Setting up event listeners...');

    // Room state events - FROM zego-test
    service.on('roomReady', (data: any) => {
      console.log('✅ [ZEGO-MODAL] Room ready:', data);
      setIsConnected(true);
      setConnectionStatus('connected');
      toast.success("Connected to ZegoCloud room!");
    });

    service.on('roomError', (data: any) => {
      console.error('❌ [ZEGO-MODAL] Room error:', data);
      setConnectionStatus('error');
      toast.error("Failed to connect to ZegoCloud room");
    });

    service.on('roomLogout', (data: any) => {
      console.log('📤 [ZEGO-MODAL] Logged out of room:', data);
      setIsConnected(false);
      setConnectionStatus('disconnected');
      setConnectedUsers([]);
      setActiveStreams([]);
    });

    // User events - FROM zego-test (ONLY shows other users, not yourself)
    service.on('userJoined', (data: any) => {
      console.log('👥 [ZEGO-MODAL] Users joined:', data.userList);
      setConnectedUsers(prev => [...prev, ...data.userList]);
    });

    service.on('userLeft', (data: any) => {
      console.log('👋 [ZEGO-MODAL] Users left:', data.userList);
      setConnectedUsers(prev => 
        prev.filter(user => !data.userList.some((leftUser: any) => leftUser.userID === user.userID))
      );
    });

    // Stream events - FROM zego-test (ONLY shows remote streams, not your own)
    service.on('streamAdded', (data: any) => {
      console.log('🎬 [ZEGO-MODAL] New stream added:', data);
      setActiveStreams(prev => [...prev, data]);
      
      // Auto-play remote stream - FROM zego-test
      if (remoteVideoRef.current && data.remoteView) {
        data.remoteView.play('remote-video');
        console.log('✅ [ZEGO-MODAL] Remote stream (Digital Human) playing in remote video');
        toast.success("Digital Human joined the room!");
      }
    });

    service.on('streamRemoved', (data: any) => {
      console.log('📤 [ZEGO-MODAL] Stream removed:', data);
      setActiveStreams(prev => 
        prev.filter(stream => stream.streamID !== data.streamID)
      );
      
      // Clear remote video when streams are removed
      if (remoteVideoRef.current) {
        remoteVideoRef.current.innerHTML = '';
        console.log('📤 [ZEGO-MODAL] Remote video cleared');
      }
    });

    // Publishing events - FROM zego-test
    service.on('publishSuccess', (data: any) => {
      console.log('📤 [ZEGO-MODAL] Publish successful:', data);
      setIsPublishing(true);
    });

    service.on('publishError', (data: any) => {
      console.error('❌ [ZEGO-MODAL] Publish error:', data);
      setIsPublishing(false);
    });
  }, []);

  // Check System Requirements
  const checkSystemCompatibility = useCallback(async (service: ZegoCloudService) => {
    try {
      console.log('🔍 [ZEGO-MODAL] Checking system requirements...');
      const requirements = await service.checkSystemRequirements();
      setSystemRequirements(requirements);
      
      if (!requirements.webRTC) {
        console.error('❌ [ZEGO-MODAL] WebRTC not supported in this browser');
      }
      
      console.log('✅ [ZEGO-MODAL] System requirements:', requirements);
    } catch (error) {
      console.error('❌ [ZEGO-MODAL] Failed to check system requirements:', error);
    }
  }, []);

  // Initialize ZegoCloud Service
  const initializeZego = useCallback(async () => {
    if (!roomConfig) return;

    try {
      console.log('🚀 [ZEGO-MODAL] Initializing ZegoCloud service...');
      
      // Create ZegoCloud service instance
      const service = new ZegoCloudService(roomConfig.appId, roomConfig.serverSecret);
      
      // Initialize the engine
      await service.initializeZegoEngine();
      zegoServiceRef.current = service;
      setIsInitialized(true);
      
      // Set up event listeners
      setupEventListeners(service);
      
      // Check system requirements
      await checkSystemCompatibility(service);
      
      console.log('✅ [ZEGO-MODAL] ZegoCloud service initialized successfully');
      toast.success("ZegoCloud service initialized!");
      
    } catch (error) {
      console.error('❌ [ZEGO-MODAL] Failed to initialize ZegoCloud:', error);
      toast.error("Failed to initialize ZegoCloud service");
    }
  }, [roomConfig, setupEventListeners, checkSystemCompatibility]);

  // Join Room
  const joinRoom = async () => {
    if (!zegoServiceRef.current || !roomConfig) return;

    try {
      console.log('🚪 [ZEGO-MODAL] Joining room...', roomConfig);
      setConnectionStatus('connecting');
      
      const success = await zegoServiceRef.current.joinRoom(roomConfig.roomId, roomConfig.userId, roomConfig.userName);
      
      if (success) {
        console.log('✅ [ZEGO-MODAL] Successfully joined room');
        setIsConnected(true);
        setConnectionStatus('connected');
      } else {
        throw new Error('Failed to join room');
      }
      
    } catch (error) {
      console.error('❌ [ZEGO-MODAL] Failed to join room:', error);
      setConnectionStatus('error');
      toast.error("Failed to join room");
    }
  };

  // Start Publishing
  const startPublishing = async () => {
    if (!zegoServiceRef.current || !isConnected || !roomConfig) return;

    try {
      console.log('🎥 [ZEGO-MODAL] Starting to publish stream...');
      
      // Create local stream using selected quality preset
      const qualityConfig = zegoServiceRef.current.getVideoQualityPreset(roomConfig.videoQuality);
      
      const streamConfig = {
        ...qualityConfig,
        camera: {
          ...qualityConfig.camera,
          audio: true,
          video: true
        }
      };
      
      const stream = await zegoServiceRef.current.createZegoStream(streamConfig);
      
      // Preview local stream
      if (localVideoRef.current && stream) {
        (stream as any).playVideo(localVideoRef.current, { enableAutoplayDialog: false });
      }
      
      // Start publishing
      const streamId = `stream_${roomConfig.userId}_${Date.now()}`;
      await zegoServiceRef.current.startPublishingStream(streamId, stream);
      
      // Store stream ID for later use in StreamingInterview
      localStorage.setItem('zego_stream_id', streamId);
      setPublishedStreamId(streamId);
      localStorage.setItem('zego_stream_active', 'true');
      
      setIsPublishing(true);
      console.log('✅ [ZEGO-MODAL] Started publishing stream:', streamId);
      toast.success("Video stream started successfully!");
      
      // Auto-advance to signature testing after publishing starts
      setTimeout(() => {
        setSetupStep(2);
        toast.info("Now let's test the ZegoCloud signature...");
      }, 1000);
      
    } catch (error) {
      console.error('❌ [ZEGO-MODAL] Failed to start publishing:', error);
      toast.error("Failed to start video stream");
    }
  };

  // Continue to Interview
  const handleContinue = () => {
    if (!isConnected || !isPublishing) {
      toast.error("Please join room and start publishing before continuing");
      return;
    }

    // Store the ZegoCloud service reference globally for StreamingInterview
    if (zegoServiceRef.current) {
      // We can't directly pass the service, but we can store connection status
      localStorage.setItem('zego_service_ready', 'true');
      console.log('✅ [ZEGO-MODAL] ZegoCloud service ready for interview');
    }

    onContinue();
  };

  // Initialize on mount
  useEffect(() => {
    if (isOpen && roomConfig) {
      initializeZego();
    }
  }, [isOpen, roomConfig, initializeZego]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (zegoServiceRef.current) {
        console.log('🧹 [ZEGO-MODAL] Cleaning up ZegoCloud service...');
        // Don't destroy the service here - we need it for StreamingInterview
      }
    };
  }, []);

  if (!roomConfig) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Configuration Error</DialogTitle>
          </DialogHeader>
          <div className="text-center p-4">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p>ZegoCloud configuration not found. Please go back to permissions setup.</p>
            <Button onClick={onClose} className="mt-4">Go Back</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            🎥 ZegoCloud Digital Human Setup
          </DialogTitle>
          <div className="flex justify-center gap-2 mt-2">
            <Badge variant={setupStep >= 1 ? "default" : "outline"}>1. ZegoCloud</Badge>
            <Badge variant={setupStep >= 2 ? "default" : "outline"}>2. Signature</Badge>
            <Badge variant={setupStep >= 3 ? "default" : "outline"}>3. Digital Human</Badge>
            <Badge variant={setupStep >= 4 ? "default" : "outline"}>4. Stream Task</Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Room Configuration */}
          {roomConfig && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Room Configuration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-semibold">Room ID:</span>
                    <p className="text-gray-600 break-all">{roomConfig.roomId}</p>
                  </div>
                  <div>
                    <span className="font-semibold">User ID:</span>
                    <p className="text-gray-600">{roomConfig.userId}</p>
                  </div>
                  <div>
                    <span className="font-semibold">User Name:</span>
                    <p className="text-gray-600">{roomConfig.userName}</p>
                  </div>
                  <div>
                    <span className="font-semibold">Video Quality:</span>
                    <p className="text-gray-600">
                      {roomConfig.videoQuality === 1 && "Low (320×240)"}
                      {roomConfig.videoQuality === 2 && "Medium (640×480)"}
                      {roomConfig.videoQuality === 3 && "High (1280×720)"}
                      {roomConfig.videoQuality === 4 && "Custom"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Video Displays - Always Visible (Like zego-test) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Local Video - FROM zego-test */}
            <Card>
              <CardHeader>
                <CardTitle className="text-center">Local video</CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  id="local-video"
                  ref={localVideoRef}
                  className="w-full h-64 bg-gray-100 border border-gray-300 rounded flex items-center justify-center"
                  style={{ transform: 'scaleX(-1)' }}
                >
                  {!isPublishing && (
                    <div className="text-gray-500 text-center">
                      <Video className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>Local video preview</p>
                      <p className="text-sm">Start publishing to see your video</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Remote Video - FROM zego-test */}
            <Card>
              <CardHeader>
                <CardTitle className="text-center">Remote video</CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  id="remote-video"
                  ref={remoteVideoRef}
                  className="w-full h-64 bg-gray-100 border border-gray-300 rounded flex items-center justify-center"
                >
                  {activeStreams.length === 0 && (
                    <div className="text-gray-500 text-center">
                      <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>Remote video</p>
                      <p className="text-sm">Waiting for remote streams...</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Information - Always Visible (Like zego-test) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             {/* Connected Users - MATCHING zego-test (only other users, not yourself) */}
             <Card>
               <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                   <Users className="w-5 h-5" />
                   Connected Users ({connectedUsers.length})
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 {connectedUsers.length === 0 ? (
                   <p className="text-gray-500 text-sm">No other users in room</p>
                 ) : (
                   <div className="space-y-2">
                     {connectedUsers.map((user, index) => (
                       <div key={index} className="flex items-center gap-2">
                         <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                         <span className="text-sm">{user.userID}</span>
                       </div>
                     ))}
                   </div>
                 )}
               </CardContent>
             </Card>

            {/* Active Streams - MATCHING zego-test (only remote streams, not your own) */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="w-5 h-5" />
                  Active Streams ({activeStreams.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activeStreams.length === 0 ? (
                  <p className="text-gray-500 text-sm">No active streams</p>
                ) : (
                  <div className="space-y-2">
                    {activeStreams.map((stream, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-sm">{stream.streamID}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* System Support */}
            <Card>
              <CardHeader>
                <CardTitle>System Support</CardTitle>
              </CardHeader>
              <CardContent>
                {systemRequirements ? (
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>WebRTC:</span>
                      <Badge variant={systemRequirements.webRTC ? "default" : "destructive"}>
                        {systemRequirements.webRTC ? "✓" : "✗"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Camera:</span>
                      <Badge variant={systemRequirements.camera ? "default" : "destructive"}>
                        {systemRequirements.camera ? "✓" : "✗"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Microphone:</span>
                      <Badge variant={systemRequirements.microphone ? "default" : "destructive"}>
                        {systemRequirements.microphone ? "✓" : "✗"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>H.264:</span>
                      <Badge variant={systemRequirements.videoCodec.H264 ? "default" : "destructive"}>
                        {systemRequirements.videoCodec.H264 ? "✓" : "✗"}
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">Checking compatibility...</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Step 1: ZegoCloud Setup */}
          {setupStep === 1 && (
            <div className="space-y-6">
              {/* ZegoCloud Engine Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="w-5 h-5" />
                    Step 1: ZegoCloud Video Call Setup
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                      First, let&apos;s connect to ZegoCloud and start your video stream. The digital human will join the same room later.
                    </p>
                    
                    <div className="flex items-center gap-4 mb-4">
                      <Badge variant={isInitialized ? "default" : "secondary"}>
                        Engine: {isInitialized ? "Ready" : "Initializing..."}
                      </Badge>
                      <Badge variant={
                        connectionStatus === 'connected' ? "default" : 
                        connectionStatus === 'connecting' ? "secondary" : 
                        connectionStatus === 'error' ? "destructive" : "outline"
                      }>
                        Status: {connectionStatus}
                      </Badge>
                    </div>

                    {/* Control Buttons */}
                    <div className="flex gap-4 justify-center">
                      {!isConnected ? (
                        <Button 
                          onClick={joinRoom} 
                          disabled={!isInitialized} 
                          className="flex items-center gap-2"
                        >
                          <Phone className="w-4 h-4" />
                          Join Room
                        </Button>
                      ) : (
                        <Button 
                          onClick={joinRoom} 
                          variant="outline" 
                          className="flex items-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Room Joined
                        </Button>
                      )}

                      {isConnected && !isPublishing && (
                        <Button 
                          onClick={startPublishing}
                          className="flex items-center gap-2"
                        >
                          <Video className="w-4 h-4" />
                          Start Publishing
                        </Button>
                      )}

                      {isPublishing && (
                        <Button 
                          onClick={startPublishing}
                          variant="outline"
                          className="flex items-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Publishing Active
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

            </div>
          )}

          {/* Step 2: Signature Testing */}
          {setupStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hash className="w-5 h-5" />
                  Step 2: Test ZegoCloud Signature
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    First, let&apos;s test the ZegoCloud signature generation to ensure the backend is properly configured.
                  </p>
                  
                  <Button 
                    onClick={testSignature} 
                    disabled={isLoading}
                    className="flex items-center gap-2"
                  >
                    <Hash className="w-4 h-4" />
                    {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                    Test Signature
                  </Button>

                  {signatureTestResult && (
                    <div className={`p-4 rounded ${signatureTestResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                      <div className="flex items-center gap-2">
                        <Badge variant={signatureTestResult.success ? "default" : "destructive"}>
                          {signatureTestResult.success ? "✅ Success" : "❌ Failed"}
                        </Badge>
                        {signatureTestResult.responseTime && (
                          <Badge variant="secondary">{signatureTestResult.responseTime}ms</Badge>
                        )}
                      </div>
                      {signatureTestResult.error && (
                        <p className="text-red-600 text-sm mt-2">{signatureTestResult.error}</p>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Digital Human Selection */}
          {setupStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TestTube className="w-5 h-5" />
                  Step 3: Select Digital Human
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Fetch all available digital humans and select one for your interview.
                  </p>
                  
                  <Button 
                    onClick={fetchDigitalHumans} 
                    disabled={isLoading}
                    className="flex items-center gap-2"
                  >
                    <TestTube className="w-4 h-4" />
                    {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                    Get All Digital Humans
                  </Button>

                  {digitalHumansData && (
                    <div className="space-y-4">
                      <div className="p-3 bg-blue-50 rounded">
                        <p className="text-sm">
                          <span className="font-semibold">Total Available:</span> {digitalHumansData.total || 0} | 
                          <span className="font-semibold"> Retrieved:</span> {digitalHumansData.digital_humans?.length || 0}
                        </p>
                      </div>

                      <div>
                        <Label htmlFor="digitalHuman">Select Digital Human</Label>
                        <Select value={selectedDigitalHumanId} onValueChange={setSelectedDigitalHumanId}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a digital human..." />
                          </SelectTrigger>
                          <SelectContent>
                            {digitalHumansData.digital_humans?.map((human: any) => (
                              <SelectItem key={human.DigitalHumanId} value={human.DigitalHumanId}>
                                {human.Name || `Digital Human ${human.DigitalHumanId.substring(0, 8)}`}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {selectedDigitalHumanId && (
                        <Button 
                          onClick={() => setSetupStep(4)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Continue to Stream Setup
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Stream Task Creation */}
          {setupStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="w-5 h-5" />
                  Step 4: Create Digital Human Stream Task
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Configure video dimensions and create the digital human stream task.
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="videoWidth">Video Width</Label>
                      <Input
                        id="videoWidth"
                        value={videoWidth}
                        onChange={(e) => setVideoWidth(e.target.value)}
                        placeholder="1080"
                      />
                    </div>
                    <div>
                      <Label htmlFor="videoHeight">Video Height</Label>
                      <Input
                        id="videoHeight"
                        value={videoHeight}
                        onChange={(e) => setVideoHeight(e.target.value)}
                        placeholder="1920"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-sm">
                      <span className="font-semibold">Selected Digital Human:</span> {selectedDigitalHumanId}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold">Room ID:</span> {roomConfig?.roomId} (Same as your room)
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold">Stream ID:</span> Auto-generated (dh_stream_...)
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold">Interrupt Mode:</span> 1 (Immediate execution)
                    </p>
                  </div>
                  
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                    <p className="text-sm text-blue-700">
                      <strong>Note:</strong> The digital human will join the same room as you ({roomConfig?.roomId}) and appear in the remote video area above.
                    </p>
                  </div>
                  
                  <div className="flex justify-center">
                    <Button 
                      onClick={createStreamTask} 
                      disabled={isLoading || !selectedDigitalHumanId}
                      className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3"
                      size="lg"
                    >
                      <Video className="w-5 h-5" />
                      {isLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : null}
                      {isLoading ? "Creating Stream Task..." : "Create Digital Human Stream Task"}
                    </Button>
                  </div>

                  {streamTaskData && (
                    <div className="space-y-4">
                      <div className="p-4 bg-green-50 border border-green-200 rounded">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="default">✅ Stream Task Created</Badge>
                          {taskId && <Badge variant="outline" className="font-mono text-xs">{taskId}</Badge>}
                        </div>
                        <p className="text-sm text-green-700">
                          Digital human stream task created successfully! The digital human should join your room shortly and appear in the remote video above.
                        </p>
                      </div>

                      {/* Task Management Section */}
                      <div className="space-y-4 border-t pt-4">
                        <h4 className="font-semibold text-sm">Manage Stream Task</h4>
                        
                        {/* Task ID Selection Dropdown */}
                        <div>
                          <Label htmlFor="taskIdSelect">Select Task ID</Label>
                          <Select value={selectedTaskId} onValueChange={setSelectedTaskId}>
                            <SelectTrigger id="taskIdSelect">
                              <SelectValue placeholder="Select or enter task ID..." />
                            </SelectTrigger>
                            <SelectContent>
                              {taskId && (
                                <SelectItem value={taskId}>
                                  {taskId}
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-gray-500 mt-1">
                            Current task from localStorage: {taskId || 'None'}
                          </p>
                        </div>

                        {/* Task Management Buttons */}
                        <div className="grid grid-cols-2 gap-3">
                          <Button 
                            onClick={getStreamTaskStatus}
                            disabled={isLoading || !selectedTaskId}
                            variant="outline"
                            className="flex items-center gap-2"
                          >
                            <RefreshCw className="w-4 h-4" />
                            {isLoading ? "Loading..." : "Get Status"}
                          </Button>

                          <Button 
                            onClick={stopStreamTask}
                            disabled={isLoading || !selectedTaskId}
                            variant="destructive"
                            className="flex items-center gap-2"
                          >
                            <Video className="w-4 h-4" />
                            {isLoading ? "Stopping..." : "Stop Task"}
                          </Button>
                        </div>

                        {/* Display Results */}
                        {streamTaskStatus && (
                          <div className="p-4 bg-blue-50 border border-blue-200 rounded">
                            <h5 className="font-semibold text-sm mb-2">Task Status</h5>
                            <div className="text-sm space-y-1">
                              <p><span className="font-semibold">Status:</span> {streamTaskStatus.stream_task?.status_text || 'Unknown'}</p>
                              <p><span className="font-semibold">Room ID:</span> {streamTaskStatus.stream_task?.room_id || 'N/A'}</p>
                              <p><span className="font-semibold">Stream ID:</span> {streamTaskStatus.stream_task?.stream_id || 'N/A'}</p>
                              <p><span className="font-semibold">Created:</span> {streamTaskStatus.stream_task?.create_time ? new Date(streamTaskStatus.stream_task.create_time * 1000).toLocaleString() : 'N/A'}</p>
                              {streamTaskStatus.stream_task?.fail_reason && (
                                <p className="text-red-600"><span className="font-semibold">Fail Reason:</span> {streamTaskStatus.stream_task.fail_reason}</p>
                              )}
                            </div>
                          </div>
                        )}

                        {stopTaskResult && (
                          <div className="p-4 bg-red-50 border border-red-200 rounded">
                            <h5 className="font-semibold text-sm mb-2">Stop Task Result</h5>
                            <p className="text-sm text-green-700">
                              ✅ {stopTaskResult.message || 'Task stopped successfully'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}


          {/* Navigation Buttons */}
          <div className="flex justify-center gap-4">
            <Button onClick={onClose} variant="outline">
              Cancel
            </Button>
            
            {setupStep > 1 && (
              <Button 
                onClick={() => setSetupStep(setupStep - 1)}
                variant="outline"
              >
                Back
              </Button>
            )}
            
            {setupStep === 4 && streamTaskData && (
              <Button 
                onClick={handleContinue}
                disabled={!isConnected || !isPublishing || !taskId}
                className="bg-green-600 hover:bg-green-700"
              >
                Continue to Interview
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ZegoRoomSetupModal;
