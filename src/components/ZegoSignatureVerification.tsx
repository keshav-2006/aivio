'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface SignatureTestResult {
  success: boolean;
  message: string;
  timestamp: string;
  details?: any;
}

export default function ZegoSignatureVerification() {
  const [isLoading, setIsLoading] = useState(false);
  const [testResults, setTestResults] = useState<SignatureTestResult[]>([]);
  const [overallStatus, setOverallStatus] = useState<'unknown' | 'success' | 'error'>('unknown');

  const runSignatureTests = async () => {
    setIsLoading(true);
    setTestResults([]);
    setOverallStatus('unknown');

    const tests = [
      {
        name: 'Get Digital Humans List',
        endpoint: '/api/zego/digital-humans?fetchMode=1&limit=5',
        method: 'GET'
      },
      {
        name: 'Get Timbres List',
        endpoint: '/api/zego/timbres?limit=5',
        method: 'GET'
      }
    ];

    const results: SignatureTestResult[] = [];

    for (const test of tests) {
      try {
        console.log(`🧪 Testing: ${test.name}`);
        
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
        const response = await fetch(`${backendUrl}${test.endpoint}`, {
          method: test.method,
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();
        
        if (response.ok && data.success) {
          results.push({
            success: true,
            message: `${test.name} - Signature verified successfully`,
            timestamp: new Date().toISOString(),
            details: {
              status: response.status,
              hasData: !!data.digital_humans || !!data.timbres,
              count: data.digital_humans?.length || data.timbres?.length || 0
            }
          });
        } else {
          results.push({
            success: false,
            message: `${test.name} - Signature verification failed: ${data.error || 'Unknown error'}`,
            timestamp: new Date().toISOString(),
            details: {
              status: response.status,
              error: data.error,
              code: data.Code
            }
          });
        }
      } catch (error) {
        results.push({
          success: false,
          message: `${test.name} - Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          timestamp: new Date().toISOString(),
          details: {
            error: error instanceof Error ? error.message : 'Unknown error'
          }
        });
      }
    }

    setTestResults(results);
    
    // Determine overall status
    const hasErrors = results.some(r => !r.success);
    setOverallStatus(hasErrors ? 'error' : 'success');
    setIsLoading(false);
  };

  const getStatusIcon = (success: boolean) => {
    if (success) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    } else {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getStatusBadge = (status: 'unknown' | 'success' | 'error') => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-100 text-green-800">All Tests Passed</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800">Some Tests Failed</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Not Tested</Badge>;
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            ZegoCloud Signature Verification
          </span>
          {getStatusBadge(overallStatus)}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Test Button */}
          <div className="flex items-center space-x-4">
            <Button
              onClick={runSignatureTests}
              disabled={isLoading}
              className="flex items-center space-x-2"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span>{isLoading ? 'Testing...' : 'Test Signature Generation'}</span>
            </Button>
            
            {testResults.length > 0 && (
              <span className="text-sm text-gray-500">
                Last tested: {new Date(testResults[0]?.timestamp).toLocaleTimeString()}
              </span>
            )}
          </div>

          {/* Test Results */}
          {testResults.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Test Results:</h4>
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border ${
                    result.success
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {getStatusIcon(result.success)}
                    <div className="flex-1">
                      <p className={`font-medium ${
                        result.success ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {result.message}
                      </p>
                      {result.details && (
                        <div className="mt-2 text-sm text-gray-600">
                          <details>
                            <summary className="cursor-pointer hover:text-gray-800">
                              View Details
                            </summary>
                            <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                              {JSON.stringify(result.details, null, 2)}
                            </pre>
                          </details>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Instructions */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">How Signature Verification Works:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <strong>Signature Generation:</strong> MD5(AppId + SignatureNonce + ServerSecret + Timestamp)</li>
              <li>• <strong>Request Format:</strong> POST with Action parameter in URL query string</li>
              <li>• <strong>Authentication:</strong> All requests include signature, timestamp, and nonce</li>
              <li>• <strong>Validation:</strong> ZegoCloud validates signature and timestamp (10-minute window)</li>
            </ul>
          </div>

          {/* Environment Check */}
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-medium text-yellow-900 mb-2">Environment Variables Required:</h4>
            <div className="text-sm text-yellow-800 space-y-1">
              <div className="flex items-center space-x-2">
                <span>ZEGO_APP_ID:</span>
                <Badge variant={process.env.NEXT_PUBLIC_ZEGO_APP_ID ? 'default' : 'destructive'}>
                  {process.env.NEXT_PUBLIC_ZEGO_APP_ID ? 'Set' : 'Missing'}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>ZEGO_SERVER_SECRET:</span>
                <Badge variant={process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET ? 'default' : 'destructive'}>
                  {process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET ? 'Set' : 'Missing'}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>NEXT_PUBLIC_BACKEND_URL:</span>
                <Badge variant={process.env.NEXT_PUBLIC_BACKEND_URL ? 'default' : 'secondary'}>
                  {process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
