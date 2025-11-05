"use client";
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from 'next/image';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type

interface SignatureTestProps {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
} 

interface TestResults {
  signature?: any;
  token?: any;
  digitalHumans?: any;
  digitalHumanDetails?: any[];
  timbres?: any;
  streamTask?: any;
  streamTaskStatus?: any;
  stopStreamTask?: any;
  driveByAudio?: any;
}

const ZegoSignatureTest: React.FC<SignatureTestProps> = () => {
  const [roomId, setRoomId] = useState("test-room-123");
  const [userId, setUserId] = useState("test-user-456");
  const [userName, setUserName] = useState("Test User");
  const [digitalHumanId, setDigitalHumanId] = useState("fa592895-d988-4584-b27b-97b8f4b921ad");
  const [streamId, setStreamId] = useState("test-stream-001");
  const [videoWidth, setVideoWidth] = useState("1080");
  const [videoHeight, setVideoHeight] = useState("1920");
  const [taskId, setTaskId] = useState("6a5898fa-3e1d-4a6f-b949-05f39f1c10cb");
  const [audioUrl, setAudioUrl] = useState("");
  const [interruptMode, setInterruptMode] = useState(0);
  const [createdTaskIds, setCreatedTaskIds] = useState<string[]>([]);
  const [results, setResults] = useState<TestResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Helper functions for status display
  const getStatusDisplay = (status: number): string => {
    const statusMap: { [key: number]: string } = {
      1: '🔄 Initializing',
      2: '❌ Initialization Failed',
      3: '🔴 Publishing Stream',
      4: '⏹️ Stopping Stream',
      5: '✅ Stream Stopped'
    };
    return statusMap[status] || '❓ Unknown Status';
  };

  const getStatusColor = (status: number): string => {
    const colorMap: { [key: number]: string } = {
      1: 'bg-yellow-200 text-yellow-800',
      2: 'bg-red-200 text-red-800',
      3: 'bg-green-200 text-green-800',
      4: 'bg-orange-200 text-orange-800',
      5: 'bg-gray-200 text-gray-800'
    };
    return colorMap[status] || 'bg-gray-200 text-gray-800';
  };

  const testSignature = async () => {
    setIsLoading(true);
    try {
      console.log('🧪 Testing ZegoCloud signature...');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/test-signature`);
      const data = await response.json();
      
      console.log('✅ Signature test result:', data);
      setResults((prev) => ({ ...prev, signature: data }));
      
    } catch (error) {
      console.error('❌ Signature test failed:', error);
      setResults((prev) => ({ ...prev, signature: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const generateToken = async () => {
    setIsLoading(true);
    try {
      console.log('🔑 Generating token...');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, userId, userName })
      });
      const data = await response.json();
      
      console.log('✅ Token generated:', data);
      setResults((prev) => ({ ...prev, token: data }));
      
    } catch (error) {
      console.error('❌ Token generation failed:', error);
      setResults((prev) => ({ ...prev, token: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const testDigitalHumans = async () => {
    setIsLoading(true);
    try {
      console.log('👥 Testing Digital Humans API...');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/digital-humans`);
      const data = await response.json();
      
      console.log('✅ Digital Humans test result:', data);
      setResults((prev) => ({ ...prev, digitalHumans: data }));
      
    } catch (error) {
      console.error('❌ Digital Humans test failed:', error);
      setResults((prev) => ({ ...prev, digitalHumans: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const fetchDigitalHumanDetails = async () => {
    if (!results?.digitalHumans?.data) {
      alert('Please fetch digital humans list first!');
      return;
    }

    setIsLoading(true);
    try {
      console.log('🔍 Fetching details for all digital humans...');
      
      const digitalHumans = results.digitalHumans.data;
      const detailsPromises = digitalHumans.map(async (human: any) => {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/digital-human/${human.DigitalHumanId}`);
        const detailData = await response.json();
        return {
          id: human.DigitalHumanId,
          listInfo: human,
          details: detailData
        };
      });

      const allDetails = await Promise.all(detailsPromises);
      console.log('✅ All digital human details fetched:', allDetails);
      
      setResults((prev) => ({ ...prev, digitalHumanDetails: allDetails }));
      
    } catch (error) {
      console.error('❌ Failed to fetch digital human details:', error);
      setResults((prev) => ({ ...prev, digitalHumanDetails: [{ error: (error as Error).message }] }));
    }
    setIsLoading(false);
  };

  const fetchSingleDigitalHumanDetails = async () => {
    if (!digitalHumanId.trim()) {
      alert('Please enter a Digital Human ID!');
      return;
    }

    setIsLoading(true);
    try {
      console.log('🔍 Fetching details for digital human:', digitalHumanId);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/digital-human/${digitalHumanId}`);
      const detailData = await response.json();
      const singleDetail = [{
        id: digitalHumanId,
        listInfo: null, // We don't have list info for single fetch
        details: detailData
      }];

      console.log('✅ Single digital human details fetched:', singleDetail);
      setResults((prev) => ({ ...prev, digitalHumanDetails: singleDetail }));
      
    } catch (error) {
      console.error('❌ Failed to fetch single digital human details:', error);
      setResults((prev) => ({ ...prev, digitalHumanDetails: [{ error: (error as Error).message }] }));
    }
    setIsLoading(false);
  };

  const testTimbres = async () => {
    setIsLoading(true);
    try {
      console.log('🎵 Testing Timbres API...');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/timbres`);
      const data = await response.json();
      
      console.log('✅ Timbres test result:', data);
      setResults((prev) => ({ ...prev, timbres: data }));
      
    } catch (error) {
      console.error('❌ Timbres test failed:', error);
      setResults((prev) => ({ ...prev, timbres: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const createStreamTask = async () => {
    setIsLoading(true);
    try {
      console.log('🎬 Creating Digital Human Stream Task...');
      
      const requestBody = {
        digitalHumanId,
        roomId,
        streamId,
        videoWidth: parseInt(videoWidth),
        videoHeight: parseInt(videoHeight),
        backgroundColor: '#00000000',
        ttl: 86400,
        assets: []
      };
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/create-stream-task`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });
      const data = await response.json();
      
      console.log('✅ Stream Task creation result:', data);
      setResults((prev) => ({ ...prev, streamTask: data }));
      
      // Auto-set taskId if stream task was created successfully
      if (data.taskId) {
        setTaskId(data.taskId);
        // Track this task ID for bulk operations
        setCreatedTaskIds(prev => [...prev, data.taskId]);
      }
      
    } catch (error) {
      console.error('❌ Stream Task creation failed:', error);
      setResults((prev) => ({ ...prev, streamTask: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const getStreamTaskStatus = async () => {
    if (!taskId.trim()) {
      alert('Please enter a Task ID!');
      return;
    }

    setIsLoading(true);
    try {
      console.log('📊 Getting Stream Task Status...');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/stream-task/${taskId}/status`);
      const data = await response.json();
      
      console.log('✅ Stream Task status result:', data);
      setResults((prev) => ({ ...prev, streamTaskStatus: data }));
      
    } catch (error) {
      console.error('❌ Stream Task status failed:', error);
      setResults((prev) => ({ ...prev, streamTaskStatus: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const stopStreamTask = async () => {
    if (!taskId.trim()) {
      alert('Please enter a Task ID!');
      return;
    }

    setIsLoading(true);
    try {
      console.log('🛑 Stopping Stream Task...');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/stop-stream-task`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ taskId })
      });
      const data = await response.json();
      
      console.log('✅ Stream Task stop result:', data);
      setResults((prev) => ({ ...prev, stopStreamTask: data }));
      
      // Remove stopped task from tracked list
      setCreatedTaskIds(prev => prev.filter(id => id !== taskId));
      
    } catch (error) {
      console.error('❌ Stream Task stop failed:', error);
      setResults((prev) => ({ ...prev, stopStreamTask: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const stopAllStreamTasks = async () => {
    const allTaskIds = [...createdTaskIds];
    
    // Also include the current taskId if it's not in the list
    if (taskId.trim() && !allTaskIds.includes(taskId)) {
      allTaskIds.push(taskId);
    }

    if (allTaskIds.length === 0) {
      alert('No task IDs available to stop. Please create a stream task first or enter a Task ID manually.');
      return;
    }

    setIsLoading(true);
    const stopResults: any[] = [];
    
    try {
      console.log('🛑 Stopping all stream tasks...', allTaskIds);
      
      // Stop all tasks in parallel
      const stopPromises = allTaskIds.map(async (id) => {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/stop-stream-task`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ taskId: id })
          });
          const data = await response.json();
          return { taskId: id, success: true, data };
        } catch (error) {
          return { taskId: id, success: false, error: (error as Error).message };
        }
      });

      const results = await Promise.all(stopPromises);
      stopResults.push(...results);
      
      console.log('✅ All stream tasks stop results:', stopResults);
      setResults((prev) => ({ ...prev, stopStreamTask: { bulkStop: true, results: stopResults } }));
      
      // Clear all tracked task IDs
      setCreatedTaskIds([]);
      
    } catch (error) {
      console.error('❌ Bulk stream task stop failed:', error);
      setResults((prev) => ({ ...prev, stopStreamTask: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const driveByAudio = async () => {
    if (!taskId.trim()) {
      alert('Please enter a Task ID!');
      return;
    }

    if (!audioUrl.trim()) {
      alert('Please enter an Audio URL!');
      return;
    }

    setIsLoading(true);
    try {
      console.log('🎵 Driving Digital Human by Audio...');
      
      const requestBody = {
        taskId,
        audioUrl,
        interruptMode
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/zego/drive-by-audio`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });
      const data = await response.json();
      
      console.log('✅ Drive by audio result:', data);
      setResults((prev) => ({ ...prev, driveByAudio: data }));
      
    } catch (error) {
      console.error('❌ Drive by audio failed:', error);
      setResults((prev) => ({ ...prev, driveByAudio: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const runAllTests = async () => {
    await testSignature();
    await generateToken();
    await testDigitalHumans();
    await testTimbres();
    await createStreamTask();
    // Only get status if we have a taskId (either from input or from created stream task)
    if (taskId.trim()) {
      await getStreamTaskStatus();
    }
    await fetchDigitalHumanDetails();
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>🔐 ZegoCloud Signature & Token Generation Test</CardTitle>
        <p className="text-sm text-gray-600">
          Testing the existing ZegoCloud signature generation from the dual architecture backend
        </p>
        <div className="bg-blue-50 p-3 rounded text-sm">
          ⚠️ <strong>Important:</strong> Make sure your backend server is running on <code>localhost:3001</code> before testing!
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Input Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Room ID</Label>
              <Input value={roomId} onChange={(e) => setRoomId(e.target.value)} />
            </div>
            <div>
              <Label>User ID</Label>
              <Input value={userId} onChange={(e) => setUserId(e.target.value)} />
            </div>
            <div>
              <Label>User Name</Label>
              <Input value={userName} onChange={(e) => setUserName(e.target.value)} />
            </div>
            <div>
              <Label>Digital Human ID</Label>
              <Input 
                value={digitalHumanId} 
                onChange={(e) => setDigitalHumanId(e.target.value)}
                placeholder="Enter Digital Human ID"
              />
            </div>
            <div>
              <Label>Stream ID</Label>
              <Input 
                value={streamId} 
                onChange={(e) => setStreamId(e.target.value)}
                placeholder="Enter Stream ID"
              />
            </div>
            <div>
              <Label>Video Dimensions</Label>
              <div className="flex gap-2">
                <Input 
                  value={videoWidth} 
                  onChange={(e) => setVideoWidth(e.target.value)}
                  placeholder="Width"
                  className="w-1/2"
                />
                <Input 
                  value={videoHeight} 
                  onChange={(e) => setVideoHeight(e.target.value)}
                  placeholder="Height"
                  className="w-1/2"
                />
              </div>
            </div>
            <div>
              <Label>Task ID (for status check)</Label>
              <Input 
                value={taskId} 
                onChange={(e) => setTaskId(e.target.value)}
                placeholder="Enter Task ID from created stream"
              />
            </div>
            <div>
              <Label>Audio URL (MP3/WAV)</Label>
              <Input 
                value={audioUrl} 
                onChange={(e) => setAudioUrl(e.target.value)}
                placeholder="Enter audio file URL (.mp3 or .wav)"
              />
            </div>
            <div>
              <Label>Interrupt Mode</Label>
              <select 
                value={interruptMode} 
                onChange={(e) => setInterruptMode(Number(e.target.value))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value={0}>0 - Queue (Wait for previous task)</option>
                <option value={1}>1 - Interrupt (Execute immediately)</option>
              </select>
            </div>
          </div>

           {/* Action Buttons */}
           <div className="space-y-2">
             <div className="flex gap-2 flex-wrap">
               <Button onClick={testSignature} disabled={isLoading}>
                 🔐 Test Signature
               </Button>
               <Button onClick={generateToken} disabled={isLoading}>
                 🔑 Generate Token
               </Button>
               <Button onClick={testDigitalHumans} disabled={isLoading}>
                 👥 Get All Digital Humans
               </Button>
               <Button onClick={testTimbres} disabled={isLoading} variant="outline">
                 🎵 Get Timbres
               </Button>
               <Button 
                 onClick={createStreamTask} 
                 disabled={isLoading || !digitalHumanId.trim() || !roomId.trim() || !streamId.trim()}
                 variant="outline"
               >
                 🎬 Create Stream Task
               </Button>
               <Button 
                 onClick={getStreamTaskStatus} 
                 disabled={isLoading || !taskId.trim()}
                 variant="outline"
               >
                 📊 Get Task Status
               </Button>
             </div>
             
             <div className="flex gap-2 flex-wrap">
               <Button 
                 onClick={fetchDigitalHumanDetails} 
                 disabled={isLoading || !results?.digitalHumans?.data}
                 variant="outline"
               >
                 🔍 Get All Details
               </Button>
              <Button 
                onClick={fetchSingleDigitalHumanDetails} 
                disabled={isLoading || !digitalHumanId.trim()}
                variant="outline"
              >
                🎯 Get Details by ID
              </Button>
              <Button 
                onClick={driveByAudio} 
                disabled={isLoading || !taskId.trim() || !audioUrl.trim()}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                🎵 Drive by Audio
              </Button>
              <Button 
                onClick={stopStreamTask} 
                disabled={isLoading || !taskId.trim()}
                variant="destructive"
              >
                🛑 Stop Task
              </Button>
               <Button 
                 onClick={stopAllStreamTasks} 
                 disabled={isLoading}
                 variant="destructive"
                 className="bg-red-600 hover:bg-red-700 text-white"
               >
                 🚫 Stop All Tasks ({createdTaskIds.length + (taskId && !createdTaskIds.includes(taskId) ? 1 : 0)})
               </Button>
               <Button 
                 onClick={runAllTests} 
                 disabled={isLoading}
                 variant="secondary"
                 className="bg-blue-600 hover:bg-blue-700 text-white"
               >
                 🚀 Run All Tests
               </Button>
             </div>
           </div>

          {/* Results Display */}
          {results && (
            <div className="space-y-4 mt-6">
              {results.signature && (
                <div className="bg-gray-50 p-4 rounded">
                  <h4 className="font-semibold mb-2">🔐 Signature Test Results:</h4>
                  <pre className="text-sm overflow-auto">
                    {JSON.stringify(results.signature, null, 2)}
                  </pre>
                </div>
              )}

              {results.token && (
                <div className="bg-green-50 p-4 rounded">
                  <h4 className="font-semibold mb-2">🔑 Token Generation Results:</h4>
                  <pre className="text-sm overflow-auto">
                    {JSON.stringify(results.token, null, 2)}
                  </pre>
                </div>
              )}

               {results.digitalHumans && (
                 <div className="bg-blue-50 p-4 rounded">
                   <h4 className="font-semibold mb-2">👥 Digital Humans API Results:</h4>
                   <pre className="text-sm overflow-auto">
                     {JSON.stringify(results.digitalHumans, null, 2)}
                   </pre>
                 </div>
               )}

               {results.digitalHumanDetails && (
                 <div className="bg-purple-50 p-4 rounded">
                   <h4 className="font-semibold mb-2">🔍 Digital Human Details:</h4>
                   {results.digitalHumanDetails.map((humanDetail: any, index: number) => (
                     <div key={index} className="mb-6 p-4 bg-white rounded border">
                       {humanDetail.error ? (
                         <div className="text-red-600 text-sm">Error: {humanDetail.error}</div>
                       ) : (
                         <div>
                           <div className="flex items-center gap-4 mb-4">
                             <div>
                               <h5 className="font-semibold text-lg">{humanDetail.details.Data?.Name || 'Unknown'}</h5>
                               <p className="text-sm text-gray-600">ID: {humanDetail.id}</p>
                               <p className="text-sm text-gray-600">Public: {humanDetail.details.Data?.IsPublic ? 'Yes' : 'No'}</p>
                             </div>
                             {humanDetail.details.Data?.AvatarUrl && (
                               <Image
                                 src={humanDetail.details.Data.AvatarUrl} 
                                 alt={humanDetail.details.Data.Name}
                                 className="w-16 h-16 rounded-full object-cover"
                                 onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                               />
                             )}
                           </div>
                           
                           {humanDetail.details.Data?.Actions && humanDetail.details.Data.Actions.length > 0 && (
                             <div>
                               <h6 className="font-medium mb-2">Available Actions ({humanDetail.details.Data.Actions.length}):</h6>
                               <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                 {humanDetail.details.Data.Actions.map((action: any, actionIndex: number) => (
                                   <div key={actionIndex} className="p-2 bg-gray-50 rounded text-sm">
                                     <div className="font-medium">{action.Action}</div>
                                     {action.PreviewUrl && (
                                       <a 
                                         href={action.PreviewUrl} 
                                         target="_blank" 
                                         rel="noopener noreferrer"
                                         className="text-blue-600 hover:underline text-xs"
                                       >
                                         🎬 Preview Video
                                       </a>
                                     )}
                                   </div>
                                 ))}
                               </div>
                             </div>
                           )}
                           
                           <div className="mt-4 pt-4 border-t">
                             <details className="cursor-pointer">
                               <summary className="font-medium text-sm text-gray-600">🔍 Raw API Response</summary>
                               <pre className="text-xs overflow-auto mt-2 bg-gray-100 p-2 rounded">
                                 {JSON.stringify(humanDetail.details, null, 2)}
                               </pre>
                             </details>
                           </div>
                         </div>
                       )}
                     </div>
                   ))}
                 </div>
               )}

               {results.timbres && (
                 <div className="bg-orange-50 p-4 rounded">
                   <h4 className="font-semibold mb-2">🎵 Timbres API Results:</h4>
                   {results.timbres.error ? (
                     <div className="text-red-600 text-sm">Error: {results.timbres.error}</div>
                   ) : (
                     <div>
                       <div className="mb-4 grid grid-cols-2 gap-4">
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Total Available:</span>
                           <span className="bg-orange-200 px-2 py-1 rounded text-sm">{results.timbres.total || 0}</span>
                         </div>
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Retrieved:</span>
                           <span className="bg-orange-200 px-2 py-1 rounded text-sm">{results.timbres.timbres?.length || 0}</span>
                         </div>
                       </div>
                       
                       {results.timbres.timbres && results.timbres.timbres.length > 0 && (
                         <div className="mb-4">
                           <h5 className="font-medium mb-2">Available Timbres:</h5>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                             {results.timbres.timbres.map((timbre: any, index: number) => (
                               <div key={index} className="p-3 bg-white rounded border">
                                 <div className="font-medium text-sm">{timbre.Name || `Timbre ${index + 1}`}</div>
                                 <div className="text-xs text-gray-600 mt-1">
                                   ID: <code className="bg-gray-100 px-1 rounded">{timbre.TimbreId || 'N/A'}</code>
                                 </div>
                                 {timbre.Language && (
                                   <div className="text-xs text-gray-600">Language: {timbre.Language}</div>
                                 )}
                                 {timbre.Gender && (
                                   <div className="text-xs text-gray-600">Gender: {timbre.Gender}</div>
                                 )}
                               </div>
                             ))}
                           </div>
                         </div>
                       )}
                       
                       <details className="cursor-pointer">
                         <summary className="font-medium text-sm text-gray-600">🔍 Raw API Response</summary>
                         <pre className="text-xs overflow-auto mt-2 bg-gray-100 p-2 rounded">
                           {JSON.stringify(results.timbres, null, 2)}
                         </pre>
                       </details>
                     </div>
                   )}
                 </div>
               )}

               {results.streamTask && (
                 <div className="bg-blue-50 p-4 rounded">
                   <h4 className="font-semibold mb-2">🎬 Digital Human Stream Task Results:</h4>
                   {results.streamTask.error ? (
                     <div className="text-red-600 text-sm">Error: {results.streamTask.error}</div>
                   ) : (
                     <div>
                       <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Task Status:</span>
                           <span className="bg-green-200 px-2 py-1 rounded text-sm">
                             {results.streamTask.success ? '✅ Created' : '❌ Failed'}
                           </span>
                         </div>
                         {results.streamTask.taskId && (
                           <div className="flex items-center justify-between">
                             <span className="font-medium">Task ID:</span>
                             <code className="bg-blue-200 px-2 py-1 rounded text-sm">{results.streamTask.taskId}</code>
                           </div>
                         )}
                       </div>
                       
                       {results.streamTask.success && (
                         <div className="mb-4 p-3 bg-white rounded border">
                           <h5 className="font-medium mb-2">📋 Stream Task Configuration:</h5>
                           <div className="grid grid-cols-2 gap-2 text-sm">
                             <div><span className="font-medium">Digital Human ID:</span> {digitalHumanId}</div>
                             <div><span className="font-medium">Room ID:</span> {roomId}</div>
                             <div><span className="font-medium">Stream ID:</span> {streamId}</div>
                             <div><span className="font-medium">Video Size:</span> {videoWidth}×{videoHeight}</div>
                           </div>
                         </div>
                       )}
                       
                       <details className="cursor-pointer">
                         <summary className="font-medium text-sm text-gray-600">🔍 Raw API Response</summary>
                         <pre className="text-xs overflow-auto mt-2 bg-gray-100 p-2 rounded">
                           {JSON.stringify(results.streamTask, null, 2)}
                         </pre>
                       </details>
                     </div>
                   )}
                 </div>
               )}

               {results.streamTaskStatus && (
                 <div className="bg-green-50 p-4 rounded">
                   <h4 className="font-semibold mb-2">📊 Stream Task Status Results:</h4>
                   {results.streamTaskStatus.error ? (
                     <div className="text-red-600 text-sm">Error: {results.streamTaskStatus.error}</div>
                   ) : (
                     <div>
                       <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Status:</span>
                           <span className={`px-2 py-1 rounded text-sm ${getStatusColor(results.streamTaskStatus.stream_task?.status)}`}>
                             {getStatusDisplay(results.streamTaskStatus.stream_task?.status)} ({results.streamTaskStatus.stream_task?.status})
                           </span>
                         </div>
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Task ID:</span>
                           <code className="bg-green-200 px-2 py-1 rounded text-sm">{results.streamTaskStatus.stream_task?.task_id}</code>
                         </div>
                       </div>
                       
                       {results.streamTaskStatus.stream_task && (
                         <div className="mb-4 p-3 bg-white rounded border">
                           <h5 className="font-medium mb-2">📋 Task Information:</h5>
                           <div className="grid grid-cols-2 gap-2 text-sm">
                             <div><span className="font-medium">Room ID:</span> {results.streamTaskStatus.stream_task.room_id}</div>
                             <div><span className="font-medium">Stream ID:</span> {results.streamTaskStatus.stream_task.stream_id}</div>
                             <div><span className="font-medium">Created:</span> {new Date(results.streamTaskStatus.stream_task.create_time * 1000).toLocaleString()}</div>
                             {results.streamTaskStatus.stream_task.fail_reason && (
                               <div><span className="font-medium text-red-600">Fail Reason:</span> {results.streamTaskStatus.stream_task.fail_reason}</div>
                             )}
                           </div>
                         </div>
                       )}
                       
                       <details className="cursor-pointer">
                         <summary className="font-medium text-sm text-gray-600">🔍 Raw API Response</summary>
                         <pre className="text-xs overflow-auto mt-2 bg-gray-100 p-2 rounded">
                           {JSON.stringify(results.streamTaskStatus, null, 2)}
                         </pre>
                       </details>
                     </div>
                   )}
                 </div>
               )}

               {results.stopStreamTask && (
                 <div className="bg-red-50 p-4 rounded">
                   <h4 className="font-semibold mb-2">🛑 Stop Stream Task Results:</h4>
                   {results.stopStreamTask.error ? (
                     <div className="text-red-600 text-sm">Error: {results.stopStreamTask.error}</div>
                   ) : results.stopStreamTask.bulkStop ? (
                     <div>
                       <div className="mb-4">
                         <span className="font-medium">Bulk Stop Operation:</span>
                         <span className="ml-2 bg-red-200 px-2 py-1 rounded text-sm">
                           {results.stopStreamTask.results.filter((r: any) => r.success).length} of {results.stopStreamTask.results.length} tasks stopped
                         </span>
                       </div>
                       
                       <div className="space-y-2">
                         {results.stopStreamTask.results.map((result: any, index: number) => (
                           <div key={index} className="p-2 bg-white rounded border">
                             <div className="flex items-center justify-between">
                               <code className="text-sm">{result.taskId}</code>
                               <span className={`px-2 py-1 rounded text-sm ${result.success ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                                 {result.success ? '✅ Stopped' : '❌ Failed'}
                               </span>
                             </div>
                             {result.error && <div className="text-red-600 text-xs mt-1">{result.error}</div>}
                           </div>
                         ))}
                       </div>
                     </div>
                   ) : (
                     <div>
                       <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Stop Status:</span>
                           <span className="bg-green-200 px-2 py-1 rounded text-sm">
                             {results.stopStreamTask.success ? '✅ Stopped' : '❌ Failed'}
                           </span>
                         </div>
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Task ID:</span>
                           <code className="bg-red-200 px-2 py-1 rounded text-sm">{results.stopStreamTask.taskId}</code>
                         </div>
                       </div>
                     </div>
                   )}
                   
                   <details className="cursor-pointer mt-4">
                     <summary className="font-medium text-sm text-gray-600">🔍 Raw API Response</summary>
                     <pre className="text-xs overflow-auto mt-2 bg-gray-100 p-2 rounded">
                       {JSON.stringify(results.stopStreamTask, null, 2)}
                     </pre>
                   </details>
                 </div>
               )}

               {results.driveByAudio && (
                 <div className="bg-purple-50 p-4 rounded">
                   <h4 className="font-semibold mb-2">🎵 Drive by Audio Results:</h4>
                   {results.driveByAudio.error ? (
                     <div className="text-red-600 text-sm">Error: {results.driveByAudio.error}</div>
                   ) : (
                     <div>
                       <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Drive Status:</span>
                           <span className="bg-purple-200 px-2 py-1 rounded text-sm">
                             {results.driveByAudio.success ? '✅ Started' : '❌ Failed'}
                           </span>
                         </div>
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Drive ID:</span>
                           <code className="bg-purple-200 px-2 py-1 rounded text-sm">{results.driveByAudio.drive_task?.drive_id}</code>
                         </div>
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Task ID:</span>
                           <code className="bg-purple-200 px-2 py-1 rounded text-sm">{results.driveByAudio.drive_task?.task_id}</code>
                         </div>
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Interrupt Mode:</span>
                           <span className="bg-purple-200 px-2 py-1 rounded text-sm">
                             {results.driveByAudio.drive_task?.interrupt_mode === 1 ? '🔄 Interrupt' : '⏳ Queue'}
                           </span>
                         </div>
                       </div>
                       
                       <div className="mb-4">
                         <div className="flex items-center justify-between">
                           <span className="font-medium">Audio URL:</span>
                           <a 
                             href={results.driveByAudio.drive_task?.audio_url} 
                             target="_blank" 
                             rel="noopener noreferrer"
                             className="text-purple-600 hover:text-purple-800 underline text-sm"
                           >
                             🎵 {results.driveByAudio.drive_task?.audio_url?.substring(0, 50)}...
                           </a>
                         </div>
                       </div>
                     </div>
                   )}
                   
                   <details className="cursor-pointer mt-4">
                     <summary className="font-medium text-sm text-gray-600">🔍 Raw API Response</summary>
                     <pre className="text-xs overflow-auto mt-2 bg-gray-100 p-2 rounded">
                       {JSON.stringify(results.driveByAudio, null, 2)}
                     </pre>
                   </details>
                 </div>
               )}
            </div>
          )}

          {/* Info */}
          <div className="bg-yellow-50 p-4 rounded mt-4">
            <h4 className="font-semibold mb-2">📋 Available Backend Endpoints (localhost:3001):</h4>
             <ul className="text-sm space-y-1">
               <li>✅ <code>POST http://localhost:3001/api/zego/token</code> - Generate RTC tokens</li>
               <li>✅ <code>GET http://localhost:3001/api/zego/test-signature</code> - Test signature generation</li>
               <li>✅ <code>GET http://localhost:3001/api/zego/digital-humans</code> - Get all digital humans list</li>
               <li>✅ <code>GET http://localhost:3001/api/zego/digital-human/:id</code> - Get digital human details</li>
               <li>✅ <code>GET http://localhost:3001/api/zego/timbres</code> - Get timbres list (voice options)</li>
               <li>✅ <code>POST http://localhost:3001/api/zego/create-stream-task</code> - Create digital human stream task</li>
               <li>✅ <code>GET http://localhost:3001/api/zego/stream-task/:taskId/status</code> - Get stream task status</li>
               <li>✅ <code>POST http://localhost:3001/api/zego/stop-stream-task</code> - Stop digital human stream task</li>
               <li>✅ <code>POST http://localhost:3001/api/zego/drive-by-audio</code> - Drive digital human by audio</li>
               <li>✅ <code>GET http://localhost:3001/api/zego/test-token</code> - Test various token formats</li>
               <li>✅ Common parameters (AppId, Signature, SignatureNonce, Timestamp)</li>
             </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ZegoSignatureTest;
