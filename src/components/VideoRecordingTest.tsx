"use client";
import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VideoRecordingService, createVideoRecordingService } from "@/lib/videoRecordingService";

const VideoRecordingTest = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRecordingServiceRef = useRef<VideoRecordingService | null>(null);

  const addLog = useCallback((message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    console.log(message);
  }, []);

  const initializeCamera = useCallback(async () => {
    try {
      addLog('Requesting camera access...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }

      addLog(`Camera initialized: ${stream.getVideoTracks().length} video tracks, ${stream.getAudioTracks().length} audio tracks`);
      setIsInitialized(true);
    } catch (error) {
      addLog(`Camera initialization failed: ${error}`);
      setError(`Camera initialization failed: ${error}`);
    }
  }, [addLog]);

  const initializeVideoRecording = useCallback(async () => {
    if (!streamRef.current) {
      addLog('No stream available for video recording');
      return;
    }

    try {
      addLog('Initializing video recording service...');
      videoRecordingServiceRef.current = createVideoRecordingService({
        onStart: () => {
          addLog('Video recording started');
          setIsRecording(true);
        },
        onStop: () => {
          addLog('Video recording stopped');
          setIsRecording(false);
        },
        onProgress: (duration) => {
          setRecordingDuration(duration);
        },
        onError: (error) => {
          addLog(`Video recording error: ${error.message}`);
          setError(error.message);
        }
      });

      await videoRecordingServiceRef.current.initialize(streamRef.current, {
        videoBitsPerSecond: 2500000,
        audioBitsPerSecond: 128000,
        mimeType: 'video/webm;codecs=vp9,opus'
      });

      addLog('Video recording service initialized successfully');
    } catch (error) {
      addLog(`Video recording initialization failed: ${error}`);
      setError(`Video recording initialization failed: ${error}`);
    }
  }, [addLog]);

  const startRecording = useCallback(async () => {
    if (!videoRecordingServiceRef.current) {
      addLog('Video recording service not initialized');
      return;
    }

    try {
      addLog('Starting video recording...');
      videoRecordingServiceRef.current.startRecording();
    } catch (error) {
      addLog(`Failed to start recording: ${error}`);
      setError(`Failed to start recording: ${error}`);
    }
  }, [addLog]);

  const stopRecording = useCallback(async () => {
    if (!videoRecordingServiceRef.current) {
      addLog('Video recording service not available');
      return;
    }

    try {
      addLog('Stopping video recording...');
      const videoBlob = await videoRecordingServiceRef.current.stopRecording();
      
      if (videoBlob) {
        addLog(`Video blob created: ${videoBlob.size} bytes, type: ${videoBlob.type}`);
        
        // Create download link
        const url = URL.createObjectURL(videoBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `test-recording-${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        addLog('Video download started');
      } else {
        addLog('No video blob received');
      }
    } catch (error) {
      addLog(`Failed to stop recording: ${error}`);
      setError(`Failed to stop recording: ${error}`);
    }
  }, [addLog]);

  const cleanup = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRecordingServiceRef.current) {
      videoRecordingServiceRef.current.cleanup();
    }
    setIsInitialized(false);
    setIsRecording(false);
    setRecordingDuration(0);
    addLog('Cleanup completed');
  }, [addLog]);

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Video Recording Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <video
                ref={videoRef}
                autoPlay
                muted
                className="w-full h-64 bg-gray-200 rounded"
                style={{ transform: 'scaleX(-1)' }}
              />
            </div>
            <div className="space-y-2">
              <div className="text-sm">
                <strong>Status:</strong> {isInitialized ? 'Initialized' : 'Not Initialized'} | 
                {isRecording ? ' Recording' : ' Not Recording'}
              </div>
              <div className="text-sm">
                <strong>Duration:</strong> {Math.floor(recordingDuration / 1000)}s
              </div>
              {error && (
                <div className="text-sm text-red-600">
                  <strong>Error:</strong> {error}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button onClick={initializeCamera} disabled={isInitialized}>
              Initialize Camera
            </Button>
            <Button onClick={initializeVideoRecording} disabled={!isInitialized || !!videoRecordingServiceRef.current}>
              Initialize Recording
            </Button>
            <Button onClick={startRecording} disabled={!videoRecordingServiceRef.current || isRecording}>
              Start Recording
            </Button>
            <Button onClick={stopRecording} disabled={!isRecording}>
              Stop Recording
            </Button>
            <Button onClick={cleanup} variant="destructive">
              Cleanup
            </Button>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Logs:</h3>
            <div className="bg-gray-100 p-2 rounded max-h-64 overflow-y-auto text-sm font-mono">
              {logs.map((log, index) => (
                <div key={index}>{log}</div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VideoRecordingTest;
