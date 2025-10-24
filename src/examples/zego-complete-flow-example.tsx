// Complete ZegoCloud Implementation Example - Following Official Documentation
"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// This example follows the EXACT flow from ZegoCloud documentation

const ZegoCompleteFlowExample: React.FC = () => {
  // Configuration
  const [appId] = useState<number>(1234567890); // Replace with your actual AppID
  const [server] = useState<string>("wss://webliveroom1234567890-api.coolzcloud.com/ws"); // Replace with your server
  const [roomId, setRoomId] = useState<string>("room123");
  const [userId, setUserId] = useState<string>("user123");
  
  // State
  const [zg, setZg] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [localStream, setLocalStream] = useState<any>(null);
  const [systemRequirements, setSystemRequirements] = useState<any>(null);
  const [logs, setLogs] = useState<string[]>([]);
  
  // Refs
  const localVideoRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);

  // Helper function to add logs
  const addLog = (message: string) => {
    console.log(message);
    setLogs(prev => [...prev.slice(-9), message]); // Keep last 10 logs
  };

  // Initialize ZegoExpressEngine - FROM DOCUMENTATION
  useEffect(() => {
    // @ts-ignore - ZegoExpressEngine is loaded via CDN
    if (typeof ZegoExpressEngine !== 'undefined') {
      // @ts-ignore
      const zegoEngine = new ZegoExpressEngine(appId, server);
      setZg(zegoEngine);
      
      addLog("✅ ZegoExpressEngine initialized");
      
      // Listen for callback events immediately - FROM DOCUMENTATION
      setupEventListeners(zegoEngine);
    } else {
      addLog("❌ ZegoExpressEngine not loaded. Include the SDK first.");
    }
    
    return () => {
      if (zg) {
        zg.logoutRoom();
        zg.destroyEngine();
      }
    };
  }, []);

  // Setup event listeners - FROM DOCUMENTATION
  const setupEventListeners = (zegoEngine: any) => {
    // Room status update callback - FROM DOCUMENTATION
    zegoEngine.on('roomStateChanged', (roomID: string, reason: string, errorCode: number, extendData: any) => {
      addLog(`Room state changed: ${reason} (${errorCode})`);
      
      if (reason === 'LOGINING') {
        addLog("🔄 Logging in...");
      } else if (reason === 'LOGINED') {
        addLog("✅ Login successful");
        setIsConnected(true);
        // Only after a user successfully logs in to a room can `startPublishingStream` be called
      } else if (reason === 'LOGIN_FAILED') {
        addLog("❌ Login failed");
        setIsConnected(false);
      } else if (reason === 'RECONNECTING') {
        addLog("🔄 Reconnecting...");
      } else if (reason === 'RECONNECTED') {
        addLog("✅ Reconnection successful");
      } else if (reason === 'RECONNECT_FAILED') {
        addLog("❌ Reconnection failed");
      } else if (reason === 'KICKOUT') {
        addLog("⚠️ Forced to log out of room");
        setIsConnected(false);
      } else if (reason === 'LOGOUT') {
        addLog("✅ Logout successful");
        setIsConnected(false);
      } else if (reason === 'LOGOUT_FAILED') {
        addLog("❌ Logout failed");
      }
    });

    // Notification of users joining or leaving a room - FROM DOCUMENTATION
    zegoEngine.on('roomUserUpdate', (roomID: string, updateType: string, userList: any[]) => {
      if (updateType === 'ADD') {
        userList.forEach(user => {
          addLog(`👤 ${user.userID} joined room: ${roomID}`);
        });
      } else if (updateType === 'DELETE') {
        userList.forEach(user => {
          addLog(`👤 ${user.userID} left room: ${roomID}`);
        });
      }
    });

    // Stream status update callback - FROM DOCUMENTATION
    zegoEngine.on('roomStreamUpdate', async (roomID: string, updateType: string, streamList: any[], extendedData: any) => {
      addLog(`Stream update: ${updateType}, streams: ${streamList.length}`);
      
      if (updateType === 'ADD') {
        // When streams are added, play them - FROM DOCUMENTATION
        for (const streamInfo of streamList) {
          const streamID = streamInfo.streamID;
          addLog(`🎬 Playing remote stream: ${streamID}`);
          
          try {
            // Start playing the remote stream - FROM DOCUMENTATION
            const remoteStream = await zegoEngine.startPlayingStream(streamID);
            
            // Create a media stream player object - FROM DOCUMENTATION
            const remoteView = zegoEngine.createRemoteStreamView(remoteStream);
            
            // Mount the player to the page - FROM DOCUMENTATION
            remoteView.play("remote-video", { enableAutoplayDialog: true });
            
            addLog(`✅ Remote stream playing: ${streamID}`);
          } catch (error) {
            addLog(`❌ Failed to play remote stream ${streamID}: ${error}`);
          }
        }
      } else if (updateType === 'DELETE') {
        // When streams are deleted, stop playing them - FROM DOCUMENTATION
        streamList.forEach(streamInfo => {
          addLog(`🛑 Remote stream removed: ${streamInfo.streamID}`);
        });
      }
    });
  };

  // Check browser's WebRTC compatibility - FROM DOCUMENTATION
  const checkSystemRequirements = async () => {
    if (!zg) return;
    
    try {
      addLog("🔍 Checking system requirements...");
      const result = await zg.checkSystemRequirements();
      setSystemRequirements(result);
      
      addLog(`WebRTC supported: ${result.webRTC}`);
      addLog(`Camera supported: ${result.camera}`);
      addLog(`Microphone supported: ${result.microphone}`);
      
      if (!result.webRTC) {
        addLog("❌ WebRTC not supported by this browser");
      }
    } catch (error) {
      addLog(`❌ System requirements check failed: ${error}`);
    }
  };

  // Join room - FROM DOCUMENTATION
  const joinRoom = async () => {
    if (!zg || !roomId || !userId) return;
    
    try {
      addLog(`🚪 Joining room: ${roomId} as user: ${userId}`);
      
      // Generate token (in production, get this from your server)
      const token = ""; // Empty token for testing - replace with actual token
      
      // Login to room - FROM DOCUMENTATION
      const result = await zg.loginRoom(roomId, token, { 
        userID: userId, 
        userName: userId 
      }, { 
        userUpdate: true // Enable user update notifications
      });
      
      if (result) {
        addLog("✅ Successfully joined room");
        // Room state will be updated via roomStateChanged callback
      }
    } catch (error) {
      addLog(`❌ Failed to join room: ${error}`);
    }
  };

  // Start publishing - FROM DOCUMENTATION
  const startPublishing = async () => {
    if (!zg || !isConnected) {
      addLog("❌ Not connected to room");
      return;
    }
    
    try {
      addLog("🎥 Creating local stream...");
      
      // Create a stream and start the preview - FROM DOCUMENTATION
      const stream = await zg.createZegoStream();
      setLocalStream(stream);
      
      // Preview the stream and mount the playback component to the page - FROM DOCUMENTATION
      addLog("📺 Starting local video preview...");
      stream.playVideo(document.querySelector("#local-video"), { enableAutoplayDialog: true });
      
      // Start to publish an audio and video stream - FROM DOCUMENTATION
      const streamID = new Date().getTime().toString(); // Generate unique stream ID
      addLog(`📡 Publishing stream: ${streamID}`);
      
      const publishResult = zg.startPublishingStream(streamID, stream);
      
      if (publishResult) {
        setIsPublishing(true);
        addLog("✅ Stream published successfully");
      }
    } catch (error) {
      addLog(`❌ Failed to start publishing: ${error}`);
    }
  };

  // Stop publishing
  const stopPublishing = async () => {
    if (!zg || !localStream) return;
    
    try {
      addLog("🛑 Stopping stream publishing...");
      
      // Stop publishing
      zg.stopPublishingStream();
      
      // Stop local stream
      if (localStream) {
        localStream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
        setLocalStream(null);
      }
      
      // Clear local video
      const localVideoElement = document.querySelector("#local-video video");
      if (localVideoElement) {
        (localVideoElement as HTMLVideoElement).srcObject = null;
      }
      
      setIsPublishing(false);
      addLog("✅ Stream publishing stopped");
    } catch (error) {
      addLog(`❌ Failed to stop publishing: ${error}`);
    }
  };

  // Leave room
  const leaveRoom = async () => {
    if (!zg) return;
    
    try {
      addLog("🚪 Leaving room...");
      
      // Stop publishing first if active
      if (isPublishing) {
        await stopPublishing();
      }
      
      // Logout from room
      zg.logoutRoom();
      
      addLog("✅ Left room successfully");
    } catch (error) {
      addLog(`❌ Failed to leave room: ${error}`);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>ZegoCloud Complete Flow Example</CardTitle>
          <p className="text-sm text-muted-foreground">
            Following the official ZegoCloud documentation step by step
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <Label htmlFor="roomId">Room ID</Label>
              <Input
                id="roomId"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="Enter room ID"
              />
            </div>
            <div>
              <Label htmlFor="userId">User ID</Label>
              <Input
                id="userId"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter user ID"
              />
            </div>
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Button onClick={checkSystemRequirements} variant="outline">
              Check System Requirements
            </Button>
            <Button onClick={joinRoom} disabled={!zg || isConnected}>
              Join Room
            </Button>
            <Button onClick={startPublishing} disabled={!isConnected || isPublishing}>
              Start Publishing
            </Button>
            <Button onClick={stopPublishing} disabled={!isPublishing}>
              Stop Publishing
            </Button>
            <Button onClick={leaveRoom} disabled={!isConnected}>
              Leave Room
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Video Display */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Local Video</CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              id="local-video" 
              ref={localVideoRef}
              className="w-full h-64 bg-gray-100 border rounded flex items-center justify-center"
            >
              {!localStream && <span className="text-gray-500">No local video</span>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Remote Video</CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              id="remote-video" 
              ref={remoteVideoRef}
              className="w-full h-64 bg-gray-100 border rounded flex items-center justify-center"
            >
              <span className="text-gray-500">No remote video</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Requirements */}
      {systemRequirements && (
        <Card>
          <CardHeader>
            <CardTitle>System Requirements Check</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>WebRTC: {systemRequirements.webRTC ? '✅' : '❌'}</div>
              <div>Camera: {systemRequirements.camera ? '✅' : '❌'}</div>
              <div>Microphone: {systemRequirements.microphone ? '✅' : '❌'}</div>
              <div>Screen Sharing: {systemRequirements.screenSharing ? '✅' : '❌'}</div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-100 p-4 rounded h-40 overflow-y-auto">
            {logs.map((log, index) => (
              <div key={index} className="text-sm font-mono mb-1">
                {log}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ZegoCompleteFlowExample;
