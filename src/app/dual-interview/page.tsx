'use client';
export const dynamic = 'force-dynamic'

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import DualArchitectureInterview from '@/components/DualArchitectureInterview';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Settings, Info } from 'lucide-react';

const DualInterviewPage: React.FC = () => {
  const searchParams = useSearchParams();
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const domain = searchParams.get('domain') || 'Computer Networks';
  const role = searchParams.get('role') || undefined;
  const interviewId = searchParams.get('interview_id') || `dual_interview_${Date.now()}`;

  useEffect(() => {
    // Check if required environment variables are available
    const checkConfiguration = () => {
      const missingVars = [];
      
      if (!process.env.NEXT_PUBLIC_ZEGO_APP_ID) {
        missingVars.push('NEXT_PUBLIC_ZEGO_APP_ID');
      }
      
      if (!process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET) {
        missingVars.push('NEXT_PUBLIC_ZEGO_SERVER_SECRET');
      }

      if (missingVars.length > 0) {
        setError(`Missing environment variables: ${missingVars.join(', ')}. Please configure ZegoCloud settings.`);
        return false;
      }

      return true;
    };

    if (checkConfiguration()) {
      setIsReady(true);
    }
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleComplete = (data: any) => {
    console.log('Interview completed:', data);
    // Handle interview completion
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center text-red-600">
              <Info className="w-5 h-5 mr-2" />
              Configuration Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertDescription>
                {error}
              </AlertDescription>
            </Alert>
            <div className="mt-4">
              <Button 
                onClick={() => window.history.back()} 
                variant="outline" 
                className="w-full"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p>Preparing dual architecture interview...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={() => window.history.back()} 
                  variant="outline" 
                  size="sm"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <div>
                  <h1 className="text-xl font-semibold">Dual Architecture Interview</h1>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge variant="outline">{domain}</Badge>
                    {role && <Badge variant="secondary">{role}</Badge>}
                    <Badge variant="default">WebRTC + Zego RTC</Badge>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Interview Component */}
        <DualArchitectureInterview
          domain={domain}
          role={role}
          interviewId={interviewId}
          onComplete={handleComplete}
        />
      </div>
    </ProtectedRoute>
  );
};

export default DualInterviewPage;
