"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import { toast, Toaster } from "sonner";
// import { useNavigate } from "react-router-dom";
import { useRouter } from "next/navigation";
import Image from 'next/image';

const InterviewComplete = () => {
  // const navigate = useNavigate();
  const router = useRouter();
  
  // State for interview data from localStorage
  const [interviewData, setInterviewData] = useState({
    duration: "N/A",
    questionsAnswered: "N/A",
    totalQuestions: "N/A", 
    interviewType: "N/A",
    domain: "N/A",
    interviewId: "N/A"
  });

  // Loading state for analysis
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Handle feedback form popup
  const handleFeedbackForm = () => {
    // Replace with your actual Google Form URL
    const googleFormUrl = "https://forms.gle/WojL4tcip12htGyt9";
    window.open(googleFormUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');
  };

  // Get real data from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const duration = localStorage.getItem('duration_minutes') || 'N/A';
      const domain = localStorage.getItem('domain') || 'N/A';
      const questionCount = localStorage.getItem('question_count') || 'N/A';
      const interviewType = localStorage.getItem('interview_type') || 'N/A';
      const role = localStorage.getItem('role') || 'N/A';
      const interviewId = localStorage.getItem('interview_id') || 'N/A';
      
      // Calculate duration display
      const durationDisplay = duration !== 'N/A' ? `${duration} minutes` : 'N/A';
      
      // Determine interview type display
      const typeDisplay = interviewType === 'domain' ? 'Domain Based' : 
                         interviewType === 'profile' ? 'Profile Based' : 
                         interviewType || 'N/A';
      
      setInterviewData({
        duration: durationDisplay,
        questionsAnswered: questionCount,
        totalQuestions: questionCount,
        interviewType: typeDisplay,
        domain: domain !== 'N/A' ? domain : role,
        interviewId: interviewId
      });
    }
  }, []);

  const handleViewAnalysis = async () => {
    try {
      const sessionId = typeof window !== 'undefined' ? localStorage.getItem('interview_id') : null;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const publicUrl = typeof window !== 'undefined' ? localStorage.getItem('interview_video_public_url') : null;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const fileName = typeof window !== 'undefined' ? localStorage.getItem('interview_video_file_name') : null;
      const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
      
      if (!sessionId) {
        toast.error("Missing session id");
        return;
      }
      
      // Fast-path: If any precomputed analyses are present in localStorage, consolidate via backend and skip heavy analysis
      const precomputedCore = typeof window !== 'undefined' ? localStorage.getItem('new_interview_analysis') : null;
      const precomputedAttire = typeof window !== 'undefined' ? localStorage.getItem('interview_attire_openai_analysis') : null;

      console.log('🔍 Checking for precomputed analyses:', {
        hasCore: !!precomputedCore,
        hasAttire: !!precomputedAttire,
        coreLength: precomputedCore?.length || 0,
        attireLength: precomputedAttire?.length || 0
      });

      if (precomputedCore || precomputedAttire) {
        setIsAnalyzing(true);
        const t = toast.loading('Structuring your analysis report...');
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const payload: any = {
            interview_id: sessionId
          };
          if (precomputedCore) { 
            try { 
              const coreData = JSON.parse(precomputedCore);
              payload.interview_analysis = coreData;
              console.log('✅ Parsed core analysis data:', {
                hasAudioAnalysis: !!coreData.audio_analysis,
                hasBehavioralAnalysis: !!coreData.behavioral_analysis,
                overallScore: coreData.overall_score,
                source: coreData.source,
                isFallback: coreData.is_fallback
              });
            } catch (e) {
              console.error('❌ Failed to parse core analysis:', e);
            }
          }
          if (precomputedAttire) {
            try { 
              const attireData = JSON.parse(precomputedAttire);
              payload.attire_openai_analysis = attireData;
          console.log('✅ Enhanced Professional Analysis Data Processing:', {
            attireScore: attireData.attire_score,
            bodyPostureScore: attireData.body_posture_score,
            eyeContactScore: attireData.eye_contact_score,
            overallProfessionalScore: attireData.overall_professional_score,
            hasAttireFeedback: !!attireData.attire_feedback,
            hasBodyPostureFeedback: !!attireData.body_posture_feedback,
            hasEyeContactFeedback: !!attireData.eye_contact_feedback,
            analysisCompletion: {
              allScoresPresent: !!(attireData.attire_score && attireData.body_posture_score && attireData.eye_contact_score),
              allFeedbackPresent: !!(attireData.attire_feedback && attireData.body_posture_feedback && attireData.eye_contact_feedback),
              hasStartAnalysis: !!attireData.start_analysis,
              hasEndAnalysis: !!attireData.end_analysis,
              hasComparison: !!attireData.comparison,
              hasRecommendations: !!attireData.recommendations
            }
          });
          
          // Log specific feedback snippets for verification
          console.log('📝 Professional Analysis Feedback Samples:', {
            attireSample: attireData.attire_feedback?.substring(0, 100) + '...',
            postureSample: attireData.body_posture_feedback?.substring(0, 100) + '...',
            eyeContactSample: attireData.eye_contact_feedback?.substring(0, 100) + '...'
          });
            } catch (e) {
              console.error('❌ Failed to parse professional analysis:', e);
            }
          }

          console.log('📤 Sending payload to structure-analysis API:', payload);
          
          const res = await fetch(`${BACKEND_URL}/api/structure-analysis`, {
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          
          console.log('📥 Structure-analysis API response status:', res.status);
          if (!res.ok) {
            throw new Error('Failed to structure analysis');
          }
          const data = await res.json();
          const report = data.report || {};
          console.log('✅ Structured Interview Report (from /api/structure-analysis):', report);
          console.log('🔍 Analysis scores in structured report:', {
            overallScore: report.overall_score,
            audioScores: report.audio_analysis,
            speechScores: report.speech_to_text_analysis,
            behavioralScores: report.behavioral_analysis,
            professionalAnalysis: {
              attireScore: report.attire_analysis?.attire_score,
              bodyPostureScore: report.attire_analysis?.body_posture_score,
              eyeContactScore: report.attire_analysis?.eye_contact_score,
              overallProfessionalScore: report.attire_analysis?.overall_professional_score
            },
            nonVerbalScores: report.non_verbal,
            source: report.metadata?.source_keys
          });

          // Persist in keys consumed by InterviewReport
          localStorage.setItem('interview_session_evaluation', JSON.stringify(report));
          console.log('💾 Saved structured report to localStorage key: interview_session_evaluation');
          
          // Also save with the structured analysis key for enhanced data access
          localStorage.setItem('interview_structured_analysis', JSON.stringify(report));
          console.log('💾 Saved comprehensive structured analysis to localStorage key: interview_structured_analysis');

          // Map professional analysis section (if present) to existing keys
          if (report.attire_analysis) {
            localStorage.setItem('interview_attire_response', JSON.stringify({
              success: true,
              message: 'Professional analysis consolidated',
              attire_score: report.attire_analysis.attire_score ?? 0,
              body_posture_score: report.attire_analysis.body_posture_score ?? 0,
              eye_contact_score: report.attire_analysis.eye_contact_score ?? 0,
              overall_professional_score: report.attire_analysis.overall_professional_score ?? 0,
              attire_feedback: report.attire_analysis.attire_feedback ?? '',
              body_posture_feedback: report.attire_analysis.body_posture_feedback ?? '',
              eye_contact_feedback: report.attire_analysis.eye_contact_feedback ?? '',
              feedback: report.attire_analysis.attire_feedback ?? '', // Backwards compatibility
              start_analysis: report.attire_analysis.start_analysis ?? '',
              end_analysis: report.attire_analysis.end_analysis ?? '',
              comparison: report.attire_analysis.comparison ?? '',
              recommendations: report.attire_analysis.recommendations ?? '',
              interview_id: sessionId,
              analysis_timestamp: new Date().toISOString()
            }));
            console.log('💾 Saved professional analysis report to localStorage key: interview_attire_response');
          }

          // Update non-verbal scores with actual analysis values
          const bodyPostureScore = report.attire_analysis?.body_posture_score ?? 
                                   report.non_verbal?.body_posture_score ?? 0;
          const eyeContactScore = report.attire_analysis?.eye_contact_score ?? 
                                 report.non_verbal?.eye_contact_score ?? 0;
          
          localStorage.setItem('interview_combined_score', JSON.stringify({
            body_posture_score: bodyPostureScore,
            eye_contact_score: eyeContactScore
          }));
          console.log('💾 Updated non-verbal scores:', {
            body_posture_score: bodyPostureScore,
            eye_contact_score: eyeContactScore
          });

          toast.dismiss(t);
          toast.success('Report ready! Redirecting...');
          setIsAnalyzing(false);
          router.push('/InterviewReport');
          return;
        } catch (err) {
          console.error('Structure-analysis error:', err);
          toast.dismiss(t);
          // Fall through to legacy pipeline if structuring fails
        }
      }
      // No video-based pipeline needed; if we reach here, required analysis is not present
      toast.error('Required analysis data not found in local storage.');
      setIsAnalyzing(false);
      return;

      // Set loading state
      setIsAnalyzing(true);

      // Show loading toast
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const loadingToast = toast.loading('Processing interview analysis... This may take a few moments.');
      
      // Unreachable in current flow
    } catch (e) {
      console.error('Failed to process analysis:', e);
      toast.error('Failed to process analysis');
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-200 via-yellow-200 to-orange-300">
      <div className="flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-2xl bg-white/90 backdrop-blur-sm shadow-2xl border border-white/20">
          <CardHeader className="text-center pb-6">
            <div className="w-40 h-40 mx-auto bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center mb-8 shadow-2xl border-4 border-yellow-400 animate-pulse">
              <span className="text-[7rem] drop-shadow-lg"><Image src="/namastey.png" alt="namastey" width={100} height={100} className="w-28 h-28 object-contain justify-center align-middle" /></span>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-800">
              Thank You for Your  Interview!
            </CardTitle>
            
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Status and Interview ID */}
            <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-6 border border-orange-200/50">
              <h3 className="font-semibold text-gray-800 mb-4">📊 Interview Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Status:</span>
                  <p className="font-medium text-green-600">Completed</p>
                </div>
                <div>
                  <span className="text-gray-600">Interview ID:</span>
                  <p className="font-mono text-sm text-gray-800 break-all">{interviewData.interviewId}</p>
                </div>
              </div>
            </div>



            {/* Action Buttons */}
            <div className="space-y-4">
              <div className="flex justify-center">
                <Button
                  size="lg"
                  onClick={handleViewAnalysis}
                  disabled={isAnalyzing}
                  className="min-w-[320px] min-h-[60px] text-lg font-bold rounded-xl bg-gradient-to-r from-orange-500 via-yellow-400 to-orange-600 border-2 border-yellow-400 shadow-xl hover:from-orange-600 hover:to-yellow-600 hover:border-orange-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <BarChart3 className="w-5 h-5 mr-2" />
                      Generate Interview Report
                    </>
                  )}
                </Button>
              </div>

              {/* Loading Message */}
              {isAnalyzing && (
                <div className="text-center p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg border border-orange-200">
                  <div className="flex items-center justify-center mb-2">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500 mr-2"></div>
                    <span className="text-orange-700 font-semibold">We are preparing your  report</span>
                  </div>
                  <p className="text-sm text-orange-600">
                    This may take a few moments while we analyze your interview performance...
                  </p>
                </div>
              )}

              <div className="flex justify-center">
                <div className="relative max-w-xl w-full mx-auto">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-300/40 via-blue-100/60 to-blue-200/40 blur opacity-60 pointer-events-none"></div>
                  <div className="relative bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 border-2 border-blue-400 rounded-2xl px-8 py-6 text-center shadow-xl">
                    <p className="text-blue-900 font-medium text-sm tracking-wide">
                      Your interview is complete. Click on the <span className="font-bold text-blue-700">Generate Interview Report</span> button.<br />
                      Hold your patience—our system is now analyzing your interview responses & preparing a detailed interview report.<br />
                      Meanwhile, please fill up the interview self-assessment form below.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feedback Form Button */}
              <Button
                size="lg"
                variant="outline"
                onClick={handleFeedbackForm}
                className="w-full border-2 border-orange-300 text-orange-700 hover:bg-orange-50 hover:border-orange-400 transition-all duration-300"
              >
                📝 Open Self Assessment and Feedback Form
              </Button>

              
              
            </div>

            {/* Additional Info */}
            <div className="flex justify-center mt-8">
              <div className="relative max-w-xl w-full mx-auto">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-red-400/40 via-red-200/60 to-red-500/40 blur opacity-60 pointer-events-none"></div>
                <div className="relative bg-gradient-to-br from-red-50 via-red-100 to-red-300 border-2 border-red-500 rounded-2xl px-8 py-6 text-center shadow-xl">
                  <p className="text-red-900 font-semibold text-base tracking-wide">
                    <span className="font-bold">N.B.:</span> Your interview data is <span className="underline">secure</span> and will be used only for generating your personalized Interview report.
                  </p>
                </div>
              </div>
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