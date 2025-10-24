"use client";
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SignatureTestProps {}

interface TestResults {
  signature?: any;
  token?: any;
  digitalHumans?: any;
  digitalHumanDetails?: any[];
  timbres?: any;
}

const ZegoSignatureTest: React.FC<SignatureTestProps> = () => {
  const [roomId, setRoomId] = useState("test-room-123");
  const [userId, setUserId] = useState("test-user-456");
  const [userName, setUserName] = useState("Test User");
  const [digitalHumanId, setDigitalHumanId] = useState("fa592895-d988-4584-b27b-97b8f4b921ad");
  const [results, setResults] = useState<TestResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const testSignature = async () => {
    setIsLoading(true);
    try {
      console.log('🧪 Testing ZegoCloud signature...');
      
      const response = await fetch('http://localhost:3001/api/zego/test-signature');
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
      
      const response = await fetch('http://localhost:3001/api/zego/token', {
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
      
      const response = await fetch('http://localhost:3001/api/zego/digital-humans');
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
        const response = await fetch(`http://localhost:3001/api/zego/digital-human/${human.DigitalHumanId}`);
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
      
      const response = await fetch(`http://localhost:3001/api/zego/digital-human/${digitalHumanId}`);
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
      
      const response = await fetch('http://localhost:3001/api/zego/timbres');
      const data = await response.json();
      
      console.log('✅ Timbres test result:', data);
      setResults((prev) => ({ ...prev, timbres: data }));
      
    } catch (error) {
      console.error('❌ Timbres test failed:', error);
      setResults((prev) => ({ ...prev, timbres: { error: (error as Error).message } }));
    }
    setIsLoading(false);
  };

  const runAllTests = async () => {
    await testSignature();
    await generateToken();
    await testDigitalHumans();
    await testTimbres();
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
                 onClick={fetchDigitalHumanDetails} 
                 disabled={isLoading || !results?.digitalHumans?.data}
                 variant="outline"
               >
                 🔍 Get All Details
               </Button>
             </div>
             
             <div className="flex gap-2 flex-wrap">
               <Button 
                 onClick={fetchSingleDigitalHumanDetails} 
                 disabled={isLoading || !digitalHumanId.trim()}
                 variant="outline"
               >
                 🎯 Get Details by ID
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
                               <img 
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
