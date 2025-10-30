import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, BarChart3, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { toast, Toaster } from "sonner";
import { apiService } from "@/services/apiService";
import "@/utils/debugAPIs"; // Load debug tools 

const InterviewComplete = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [interviewData, setInterviewData] = useState({
    duration: "N/A",
    questionsAnswered: "N/A", 
    totalQuestions: "N/A",
    interviewType: "N/A",
    domain: "N/A"
  });

  // Load interview data from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const duration = localStorage.getItem('duration_minutes') || 'N/A';
      const domain = localStorage.getItem('domain') || 'N/A';
      const questionCount = localStorage.getItem('question_count') || 'N/A';
      const interviewType = localStorage.getItem('interview_type') || 'N/A';
      const role = localStorage.getItem('role') || 'N/A';
      
      const durationDisplay = duration !== 'N/A' ? `${duration} minutes` : 'N/A';
      const typeDisplay = interviewType === 'domain' ? 'Domain Based' : 
                         interviewType === 'profile' ? 'Profile Based' : 
                         interviewType || 'N/A';
      
      setInterviewData({
        duration: durationDisplay,
        questionsAnswered: questionCount,
        totalQuestions: questionCount,
        interviewType: typeDisplay,
        domain: domain !== 'N/A' ? domain : role
      });
    }
  }, []);

  const fetchVideoFile = async (): Promise<File | null> => {
    try {
      const fileUrl = localStorage.getItem('interview_video_public_url');
      const fileName = localStorage.getItem('interview_video_file_name') || `interview_full_video_${Date.now()}.webm`;
      if (!fileUrl) return null;
      
      const res = await fetch(fileUrl);
      if (!res.ok) return null;
      
      const blob = await res.blob();
      const file = new File([blob], fileName, { type: blob.type || 'video/webm' });
      return file;
    } catch (error) {
      console.error('Error fetching video file:', error);
      return null;
    }
  };

  const handleViewAnalysis = async () => {
    if (isLoading) return;
    setIsLoading(true);
    
    try {
      const sessionId = localStorage.getItem('interview_session_id');
      
      console.log('🔍 Debug Info:');
      console.log('Session ID:', sessionId);
      console.log('Video URL:', localStorage.getItem('interview_video_public_url'));
      console.log('Video Filename:', localStorage.getItem('interview_video_file_name'));
      console.log('Duration:', localStorage.getItem('duration_minutes'));
      console.log('Domain:', localStorage.getItem('domain'));
      
      if (!sessionId) {
        toast.error("❌ Missing session ID - Cannot proceed with analysis");
        console.error('No session ID found in localStorage');
        return;
      }

      // Show loading toast
      const loadingToast = toast.loading('🔄 Processing interview analysis... This may take a few moments.');
      
      console.log('🚀 Starting comprehensive interview analysis with direct server calls...');
      console.log(`🎯 Session ID: ${sessionId}`);

      // Try to upload video first if needed (as user mentioned this is required)
      let videoFile: File | null = null;
      
      try {
        const videoUrl = localStorage.getItem('interview_video_public_url');
        const videoFilename = localStorage.getItem('interview_video_file_name');
        
        if (videoUrl && videoFilename) {
          console.log('📹 Attempting to fetch video file...');
          console.log(`📹 Video URL: ${videoUrl}`);
          console.log(`📹 Video Filename: ${videoFilename}`);
          
          // First upload the video to our local server as user mentioned this is required
          const videoRes = await fetch(videoUrl);
          if (videoRes.ok) {
            const videoBlob = await videoRes.blob();
            console.log(`📹 Video blob size: ${videoBlob.size} bytes`);
            
            // Upload to local server first (as this seems to be required)
            const uploadForm = new FormData();
            uploadForm.append('file', videoBlob, videoFilename);
            
            console.log('📤 Uploading video to local server...');
            const uploadRes = await fetch('/api/upload-video', {
              method: 'POST',
              body: uploadForm,
            });
            
            if (uploadRes.ok) {
              const uploadData = await uploadRes.json();
              console.log('✅ Video uploaded to local server:', uploadData);
              
              // Now fetch it back as a File object for API calls
              const fullVideoUrl = window.location.origin + uploadData.fileUrl;
              const finalVideoRes = await fetch(fullVideoUrl);
              if (finalVideoRes.ok) {
                const finalVideoBlob = await finalVideoRes.blob();
                videoFile = new File([finalVideoBlob], uploadData.fileName, { type: finalVideoBlob.type });
                console.log('✅ Video file prepared for analysis:', {
                  name: videoFile.name,
                  size: videoFile.size,
                  type: videoFile.type
                });
              }
            } else {
              console.error('❌ Failed to upload video to local server:', await uploadRes.text());
            }
          } else {
            console.error('❌ Failed to fetch video from URL:', videoRes.status);
          }
        } else {
          console.warn('⚠️ No video URL or filename found in localStorage');
        }
      } catch (videoError) {
        console.error('❌ Error preparing video file:', videoError);
      }

      if (!videoFile) {
        console.warn('⚠️ No video file available - proceeding with text-based analysis only');
      }

      // Perform comprehensive analysis using centralized API service
      const results = await apiService.performComprehensiveAnalysis(
        sessionId,
        videoFile || undefined,
        (step, progress) => {
          console.log(`📊 Progress: ${step} (${progress}%)`);
          toast.dismiss(loadingToast);
          const newToast = toast.loading(`${step} (${progress}%)`);
          setTimeout(() => toast.dismiss(newToast), 1000);
        }
      );

      // Store metadata for report
      const metadata = {
        sessionId,
        duration: localStorage.getItem('duration_minutes'),
        domain: localStorage.getItem('domain'),
        questionCount: localStorage.getItem('question_count'),
        recordingPreference: localStorage.getItem('interview_record_option')
      };

      // Save all results to localStorage for report generation
      apiService.saveAnalysisResults(results, metadata);

      toast.dismiss(loadingToast);
      
      // Check how many APIs succeeded
      const successCount = [
        results.sessionEvaluation && Object.keys(results.sessionEvaluation).length > 0,
        results.emotionData && results.emotionData.eq_score !== undefined,
        results.confidenceData && results.confidenceData.analytical_thinking_score !== undefined,
        results.grammarData && results.grammarData.result !== null,
        results.attireData && results.attireData.eye_contact_score !== undefined,
        results.combinedScore && Object.keys(results.combinedScore).length > 0
      ].filter(Boolean).length;
      
      if (successCount >= 3) {
        toast.success(`✅ Analysis complete! ${successCount}/6 servers responded successfully. Generating report...`);
      } else {
        toast.warning(`⚠️ Partial analysis complete. ${successCount}/6 servers responded. Generating report with available data...`);
      }
      
      console.log(`🎯 Final Results Summary (${successCount}/6 successful):`, {
        sessionEvaluation: !!results.sessionEvaluation && Object.keys(results.sessionEvaluation).length > 0,
        emotionData: !!results.emotionData && results.emotionData.eq_score !== undefined,
        confidenceData: !!results.confidenceData && results.confidenceData.analytical_thinking_score !== undefined,
        grammarData: !!results.grammarData && results.grammarData.result !== null,
        attireData: !!results.attireData && results.attireData.eye_contact_score !== undefined,
        combinedScore: !!results.combinedScore && Object.keys(results.combinedScore).length > 0
      });
      
      // Navigate to report page
      setTimeout(() => {
        router.push("/InterviewReport");
      }, 1500);
      
    } catch (error) {
      console.error('❌ Critical error in analysis process:', error);
      toast.error('❌ Analysis process failed. Generating report with available data...');
      setTimeout(() => {
        router.push("/InterviewReport");
      }, 2000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-2xl bg-gradient-card shadow-interview border-0">
          <CardHeader className="text-center pb-6">
            <div className="w-24 h-24 mx-auto bg-success/20 rounded-full flex items-center justify-center mb-6">
              <CheckCircle className="w-12 h-12 text-success" />
            </div>
            <CardTitle className="text-3xl font-bold text-foreground">
              Thank You for Your  Interview!
            </CardTitle>
            <p className="text-muted-foreground mt-4 text-lg">
              Your interview has been completed and recorded successfully. 
              Our AI is now analyzing your responses to provide detailed feedback.
            </p>
          </CardHeader>
          
          <CardContent className="space-y-8">
            {/* Interview Summary */}
            <div className="bg-accent/20 rounded-lg p-6">
              <h3 className="font-semibold text-foreground mb-4">📊 Interview Summary</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Duration:</span>
                  <p className="font-medium text-foreground">{interviewData.duration}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Questions Answered:</span>
                  <p className="font-medium text-foreground">{interviewData.questionsAnswered}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Interview Type:</span>
                  <p className="font-medium text-foreground">{interviewData.interviewType}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>
                  <p className="font-medium text-success">Completed</p>
                </div>
                {interviewData.domain !== 'N/A' && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Domain/Role:</span>
                    <p className="font-medium text-foreground">{interviewData.domain}</p>
                  </div>
                )}
              </div>
            </div>

            {/* What's Next */}
            <div className="text-center space-y-4">
              <h3 className="text-xl font-semibold text-foreground">What&apos;s Next?</h3>
              <p className="text-muted-foreground">
                Our AI has analyzed your responses across multiple dimensions including 
                technical skills, communication, problem-solving, and more.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <Button
                onClick={handleViewAnalysis}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 hover:opacity-90 text-white font-bold px-8 py-4 rounded-xl shadow-lg transition-all duration-300 hover:scale-105"
              >
                <BarChart3 className="w-5 h-5 mr-2" />
                {isLoading ? 'Preparing Analysis…' : 'View Detailed Analysis'}
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                className="w-full"
              >
                <Download className="w-5 h-5 mr-2" />
                Download Interview Report
              </Button>
            </div>

            {/* Additional Info */}
            <div className="text-center text-sm text-muted-foreground">
              <p>
                Your interview data is secure and will be used only for generating 
                your personalized feedback report.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Sonner Toast Container */}
      <Toaster 
        position="bottom-right"
        richColors
        expand={false}
        duration={4000}
        visibleToasts={5}
        theme="light"
        toastOptions={{
          style: {
            background: 'linear-gradient(to right, rgb(249 115 22), rgb(234 179 8))',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          },
        }}
      />
    </div>
  );
};

export default InterviewComplete;