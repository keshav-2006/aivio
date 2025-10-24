"use client";
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Copy, Key, Shield, Clock, Hash, TestTube, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CommonParams {
  AppId: string;
  Signature: string;
  SignatureNonce: string;
  SignatureVersion: string;
  Timestamp: number;
}

interface TokenData {
  token: string;
  appId: number;
  userId: string;
  roomId: string;
  expires: string;
  tokenType: string;
}

interface ApiTestResult {
  success: boolean;
  endpoint: string;
  data?: any;
  error?: string;
  responseTime?: number;
}

interface DigitalHumanDetail {
  id: string;
  listInfo: any;
  details: any;
}

const ZegoSignatureGenerator: React.FC = () => {
  const { toast } = useToast();
  
  // State for inputs
  const [roomId, setRoomId] = useState<string>("test-room-123");
  const [userId, setUserId] = useState<string>("test-user-456");
  const [userName, setUserName] = useState<string>("Test User");
  const [digitalHumanId, setDigitalHumanId] = useState<string>("fa592895-d988-4584-b27b-97b8f4b921ad");
  
  // State for results
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [commonParams, setCommonParams] = useState<CommonParams | null>(null);
  const [tokenData, setTokenData] = useState<TokenData | null>(null);
  const [signatureTestResult, setSignatureTestResult] = useState<ApiTestResult | null>(null);
  const [digitalHumansData, setDigitalHumansData] = useState<any>(null);
  const [digitalHumanDetails, setDigitalHumanDetails] = useState<DigitalHumanDetail[] | null>(null);
  const [timbresData, setTimbresData] = useState<any>(null);

  // Copy to clipboard helper
  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  // Test signature generation and get common params
  const testSignatureGeneration = async () => {
    setIsLoading(true);
    try {
      console.log('🧪 Testing ZegoCloud signature generation...');
      
      const startTime = Date.now();
      const response = await fetch('http://localhost:3001/api/zego/test-signature');
      const responseTime = Date.now() - startTime;
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Signature test successful:', data);
      
      setCommonParams(data.commonParams);
      setSignatureTestResult({
        success: true,
        endpoint: '/api/zego/test-signature',
        data: data,
        responseTime
      });
      
      toast({
        title: "Signature Test Successful",
        description: `Response time: ${responseTime}ms`,
      });
      
    } catch (error) {
      console.error('❌ Signature test failed:', error);
      setSignatureTestResult({
        success: false,
        endpoint: '/api/zego/test-signature',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      
      toast({
        title: "Signature Test Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Generate ZegoCloud RTC Token
  const generateToken = async () => {
    if (!roomId || !userId) {
      toast({
        title: "Missing Parameters",
        description: "Room ID and User ID are required",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    try {
      console.log('🔑 Generating ZegoCloud RTC token...', { roomId, userId, userName });
      
      const response = await fetch('http://localhost:3001/api/zego/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomId,
          userId,
          userName: userName || userId
        }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Token generated successfully:', data);
      
      setTokenData({
        token: data.token,
        appId: data.appId,
        userId: data.userId,
        roomId: data.roomId,
        expires: data.expires,
        tokenType: data.tokenType || 'Token04'
      });
      
      toast({
        title: "Token Generated Successfully",
        description: `Token length: ${data.token.length} characters`,
      });
      
    } catch (error) {
      console.error('❌ Token generation failed:', error);
      toast({
        title: "Token Generation Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Test Digital Humans API
  const testDigitalHumansAPI = async () => {
    setIsLoading(true);
    try {
      console.log('👥 Testing Digital Humans API...');
      
      const response = await fetch('http://localhost:3001/api/zego/digital-humans');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Digital Humans API test successful:', data);
      
      setDigitalHumansData(data);
      
      toast({
        title: "Digital Humans API Test Successful",
        description: `Retrieved ${data.data?.length || 0} of ${data.total || 0} total digital humans`,
      });
      
    } catch (error) {
      console.error('❌ Digital Humans API test failed:', error);
      toast({
        title: "Digital Humans API Test Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Digital Human Details
  const fetchAllDigitalHumanDetails = async () => {
    if (!digitalHumansData?.data) {
      toast({
        title: "No Digital Humans Found",
        description: "Please fetch digital humans list first!",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      console.log('🔍 Fetching details for all digital humans...');
      
      const digitalHumans = digitalHumansData.data;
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
      
      setDigitalHumanDetails(allDetails);
      
      toast({
        title: "Digital Human Details Fetched",
        description: `Retrieved detailed information for ${allDetails.length} digital humans`,
      });
      
    } catch (error) {
      console.error('❌ Failed to fetch digital human details:', error);
      toast({
        title: "Failed to Fetch Details",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Single Digital Human Details by ID
  const fetchSingleDigitalHumanDetails = async () => {
    if (!digitalHumanId.trim()) {
      toast({
        title: "Missing Digital Human ID",
        description: "Please enter a Digital Human ID!",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      console.log('🎯 Fetching details for digital human:', digitalHumanId);
      
      const response = await fetch(`http://localhost:3001/api/zego/digital-human/${digitalHumanId}`);
      const detailData = await response.json();
      const singleDetail = [{
        id: digitalHumanId,
        listInfo: null, // We don't have list info for single fetch
        details: detailData
      }];

      console.log('✅ Single digital human details fetched:', singleDetail);
      setDigitalHumanDetails(singleDetail);
      
      toast({
        title: "Digital Human Details Fetched",
        description: `Retrieved details for Digital Human: ${digitalHumanId}`,
      });
      
    } catch (error) {
      console.error('❌ Failed to fetch single digital human details:', error);
      toast({
        title: "Failed to Fetch Details",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Test Timbres API
  const testTimbresAPI = async () => {
    setIsLoading(true);
    try {
      console.log('🎵 Testing Timbres API...');
      
      const response = await fetch('http://localhost:3001/api/zego/timbres');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Timbres API test successful:', data);
      
      setTimbresData(data);
      
      toast({
        title: "Timbres API Test Successful",
        description: `Retrieved ${data.timbres?.length || 0} of ${data.total || 0} total timbres`,
      });
      
    } catch (error) {
      console.error('❌ Timbres API test failed:', error);
      toast({
        title: "Timbres API Test Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Run all tests
  const runAllTests = async () => {
    await testSignatureGeneration();
    await generateToken();
    await testDigitalHumansAPI();
    await testTimbresAPI();
    await fetchAllDigitalHumanDetails();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            ZegoCloud Signature & Token Generation
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Test ZegoCloud signature generation, common parameters, and API integration from the existing dual architecture implementation.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
            <div>
              <Label htmlFor="userName">User Name</Label>
              <Input
                id="userName"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter user name"
              />
            </div>
            <div>
              <Label htmlFor="digitalHumanId">Digital Human ID</Label>
              <Input
                id="digitalHumanId"
                value={digitalHumanId}
                onChange={(e) => setDigitalHumanId(e.target.value)}
                placeholder="Enter Digital Human ID"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex gap-2 flex-wrap">
              <Button 
                onClick={testSignatureGeneration} 
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                <Hash className="w-4 h-4" />
                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                Test Signature
              </Button>
              <Button 
                onClick={generateToken} 
                disabled={isLoading || !roomId || !userId}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Key className="w-4 h-4" />
                Generate Token
              </Button>
              <Button 
                onClick={testDigitalHumansAPI} 
                disabled={isLoading}
                variant="outline"
                className="flex items-center gap-2"
              >
                <TestTube className="w-4 h-4" />
                Get All Digital Humans
              </Button>
              <Button 
                onClick={testTimbresAPI} 
                disabled={isLoading}
                variant="outline"
                className="flex items-center gap-2"
              >
                <TestTube className="w-4 h-4" />
                🎵 Get Timbres
              </Button>
              <Button 
                onClick={fetchAllDigitalHumanDetails} 
                disabled={isLoading || !digitalHumansData?.data}
                variant="outline"
                className="flex items-center gap-2"
              >
                <TestTube className="w-4 h-4" />
                🔍 Get All Details
              </Button>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <Button 
                onClick={fetchSingleDigitalHumanDetails} 
                disabled={isLoading || !digitalHumanId.trim()}
                variant="outline"
                className="flex items-center gap-2"
              >
                <TestTube className="w-4 h-4" />
                🎯 Get Details by ID
              </Button>
              <Button 
                onClick={runAllTests} 
                disabled={isLoading}
                variant="secondary"
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <RefreshCw className="w-4 h-4" />
                🚀 Run All Tests
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Common Parameters Display */}
      {commonParams && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              ZegoCloud Common Parameters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="font-medium">App ID:</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{commonParams.AppId}</Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(commonParams.AppId, "App ID")}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="font-medium">Signature Version:</Label>
                  <Badge variant="outline">{commonParams.SignatureVersion}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="font-medium">Timestamp:</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{commonParams.Timestamp}</Badge>
                    <Badge variant="secondary" className="text-xs">
                      {new Date(commonParams.Timestamp * 1000).toLocaleString()}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <Label className="font-medium">Signature Nonce:</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Input 
                      value={commonParams.SignatureNonce} 
                      readOnly 
                      className="text-sm font-mono"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(commonParams.SignatureNonce, "Signature Nonce")}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label className="font-medium">Generated Signature:</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Input 
                      value={commonParams.Signature} 
                      readOnly 
                      className="text-sm font-mono"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(commonParams.Signature, "Signature")}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Token Display */}
      {tokenData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="w-5 h-5" />
              Generated ZegoCloud RTC Token
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center justify-between">
                  <Label className="font-medium">Token Type:</Label>
                  <Badge variant="default">{tokenData.tokenType}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="font-medium">App ID:</Label>
                  <Badge variant="outline">{tokenData.appId}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="font-medium">Expires:</Label>
                  <Badge variant="secondary" className="text-xs">
                    {new Date(tokenData.expires).toLocaleString()}
                  </Badge>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="font-medium">Room ID:</Label>
                  <Badge variant="outline">{tokenData.roomId}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="font-medium">User ID:</Label>
                  <Badge variant="outline">{tokenData.userId}</Badge>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <Label className="font-medium">Generated Token:</Label>
                <div className="flex items-center gap-2 mt-2">
                  <Textarea 
                    value={tokenData.token} 
                    readOnly 
                    className="text-sm font-mono resize-none min-h-[100px]"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(tokenData.token, "Token")}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Token length: {tokenData.token.length} characters
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test Results */}
      {signatureTestResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="w-5 h-5" />
              Signature Test Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="font-medium">Endpoint:</Label>
                <Badge variant="outline">{signatureTestResult.endpoint}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <Label className="font-medium">Status:</Label>
                <Badge variant={signatureTestResult.success ? "default" : "destructive"}>
                  {signatureTestResult.success ? "✅ Success" : "❌ Failed"}
                </Badge>
              </div>
              {signatureTestResult.responseTime && (
                <div className="flex items-center justify-between">
                  <Label className="font-medium">Response Time:</Label>
                  <Badge variant="secondary">{signatureTestResult.responseTime}ms</Badge>
                </div>
              )}
              {signatureTestResult.error && (
                <div>
                  <Label className="font-medium text-destructive">Error:</Label>
                  <p className="text-sm text-destructive mt-1">{signatureTestResult.error}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Digital Humans API Results */}
      {digitalHumansData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="w-5 h-5" />
              Digital Humans API Test Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="font-medium">Total Available:</Label>
                <Badge variant="default">{digitalHumansData.total || 0}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <Label className="font-medium">Retrieved:</Label>
                <Badge variant="outline">{digitalHumansData.data?.length || 0}</Badge>
              </div>
              {digitalHumansData.data && digitalHumansData.data.length > 0 && (
                <div>
                  <Label className="font-medium">All Available Digital Humans:</Label>
                  <div className="mt-2 space-y-2 max-h-80 overflow-y-auto">
                    {digitalHumansData.data.map((human: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                        <span className="text-sm">{human.Name || `Digital Human ${index + 1}`}</span>
                        <Badge variant="secondary" className="text-xs">
                          ID: {human.DigitalHumanId || 'N/A'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Digital Human Details */}
      {digitalHumanDetails && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="w-5 h-5" />
              Digital Human Detailed Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {digitalHumanDetails.map((humanDetail, index) => (
                <div key={index} className="p-4 border rounded-lg bg-gradient-to-r from-blue-50 to-purple-50">
                  {humanDetail.details.error ? (
                    <div className="text-red-600 text-sm">
                      Error fetching details for {humanDetail.id}: {humanDetail.details.error}
                    </div>
                  ) : (
                    <div>
                      {/* Header with avatar and basic info */}
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-800">
                            {humanDetail.details.Data?.Name || 'Unknown Digital Human'}
                          </h3>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                            <span>ID: <code className="bg-gray-200 px-1 rounded">{humanDetail.id}</code></span>
                            <span>Public: <Badge variant={humanDetail.details.Data?.IsPublic ? "default" : "secondary"}>
                              {humanDetail.details.Data?.IsPublic ? "Yes" : "No"}
                            </Badge></span>
                          </div>
                        </div>
                        {humanDetail.details.Data?.AvatarUrl && (
                          <div className="flex-shrink-0">
                            <img 
                              src={humanDetail.details.Data.AvatarUrl} 
                              alt={humanDetail.details.Data.Name}
                              className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-lg"
                              onError={(e) => { 
                                (e.target as HTMLImageElement).style.display = 'none'; 
                              }}
                            />
                          </div>
                        )}
                      </div>

                      {/* Actions section */}
                      {humanDetail.details.Data?.Actions && humanDetail.details.Data.Actions.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-semibold text-gray-700 mb-3">
                            Available Actions ({humanDetail.details.Data.Actions.length})
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {humanDetail.details.Data.Actions.map((action: any, actionIndex: number) => (
                              <div key={actionIndex} className="p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                                <div className="font-medium text-gray-800 mb-1">{action.Action}</div>
                                {action.PreviewUrl && (
                                  <a 
                                    href={action.PreviewUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs hover:underline"
                                  >
                                    🎬 Preview Video
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Raw data toggle */}
                      <div className="pt-4 border-t border-gray-200">
                        <details className="cursor-pointer">
                          <summary className="font-medium text-sm text-gray-600 hover:text-gray-800">
                            🔍 View Raw API Response
                          </summary>
                          <div className="mt-3 p-3 bg-gray-100 rounded-lg">
                            <pre className="text-xs overflow-auto text-gray-700">
                              {JSON.stringify(humanDetail.details, null, 2)}
                            </pre>
                          </div>
                        </details>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Timbres Results */}
      {timbresData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="w-5 h-5" />
              Timbres (Voice Options) Test Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded">
                  <Label className="font-medium">Total Available:</Label>
                  <Badge variant="default" className="bg-orange-600">{timbresData.total || 0}</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded">
                  <Label className="font-medium">Retrieved:</Label>
                  <Badge variant="outline">{timbresData.timbres?.length || 0}</Badge>
                </div>
              </div>

              {timbresData.timbres && timbresData.timbres.length > 0 && (
                <div>
                  <Label className="font-medium text-lg">Available Voice Timbres:</Label>
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                    {timbresData.timbres.map((timbre: any, index: number) => (
                      <div key={index} className="p-4 border rounded-lg bg-gradient-to-r from-orange-50 to-yellow-50 shadow-sm">
                        <div className="font-semibold text-gray-800 mb-2">
                          {timbre.Name || `Timbre ${index + 1}`}
                        </div>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">ID:</span>{' '}
                            <code className="bg-gray-200 px-1 rounded text-xs">
                              {timbre.TimbreId || 'N/A'}
                            </code>
                          </div>
                          {timbre.Language && (
                            <div>
                              <span className="font-medium">Language:</span>{' '}
                              <Badge variant="secondary" className="text-xs">
                                {timbre.Language}
                              </Badge>
                            </div>
                          )}
                          {timbre.Gender && (
                            <div>
                              <span className="font-medium">Gender:</span>{' '}
                              <Badge variant="outline" className="text-xs">
                                {timbre.Gender}
                              </Badge>
                            </div>
                          )}
                          {timbre.Age && (
                            <div className="text-xs text-gray-500">Age: {timbre.Age}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {timbresData.pagination && (
                <div className="p-3 bg-gray-50 rounded border">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Pagination:</span> Offset: {timbresData.pagination.offset}, 
                    Limit: {timbresData.pagination.limit}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t">
                <details className="cursor-pointer">
                  <summary className="font-medium text-sm text-gray-600 hover:text-gray-800">
                    🔍 View Raw API Response
                  </summary>
                  <div className="mt-3 p-3 bg-gray-100 rounded-lg">
                    <pre className="text-xs overflow-auto text-gray-700">
                      {JSON.stringify(timbresData, null, 2)}
                    </pre>
                  </div>
                </details>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ZegoSignatureGenerator;
