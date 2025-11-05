import { Download, FileText, User, Briefcase, TrendingUp, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authStorage } from "@/lib/authStorage";

interface ReportHeaderProps {
  candidateName: string;
  candidateImage: string;
  overallScore: number;
  duration: string;
  domain?: string;
  domainRank?: number;
  totalCandidatesInDomain?: number;
  domainPercentile?: number;
  interviewId?: string;
  isDomainBased?: boolean;
  strengths?: Array<{ name: string; score: number; category: string }>;
  improvementAreas?: Array<{ name: string; score: number; category: string }>;
  isPaidVersion?: boolean;
  onDownloadPDF: () => void;
  onDownloadCSV: () => void;
}

export const ReportHeader = ({
  candidateName,
  candidateImage,
  overallScore,
  // duration,
  domain = "Marketing & Communications",
  domainRank = 4,
  totalCandidatesInDomain = 25,
  domainPercentile = 84,
  interviewId = 'N/A',
  isDomainBased = false,
  strengths = [],
  improvementAreas = [],
  isPaidVersion = true,
  onDownloadPDF,
  onDownloadCSV
}: ReportHeaderProps) => {
  // ...existing code...
  const handleLogout = () => {
    // Clear all auth data from both localStorage and sessionStorage
    authStorage.clearAuth();
    // Redirect to login page
    window.location.href = "/login";
  };

  // Use passed interviewId or fallback to storage
  const displayInterviewId = interviewId !== 'N/A' ? interviewId : (authStorage.getItem('interview_session_id') || authStorage.getItem('interview_id') || 'N/A');
  
  // Get logged-in user's username and email from storage
  const loggedInUsername = authStorage.getItem('username') || 'User';
  const loggedInEmail = authStorage.getItem('email') || '';

  console.log("Candidate Name:", candidateName);
  console.log("Candidate Image:", candidateImage);
  console.log("Overall Score:", overallScore);
  // console.log("Duration:", duration);
  console.log("Domain:", domain);
  console.log("Domain Rank:", domainRank);
  console.log("Total Candidates in Domain:", totalCandidatesInDomain);
  console.log("Logged in Username:", loggedInUsername);
  console.log("Logged in Email:", loggedInEmail);

  // Use passed strengths and improvement areas from main component
  const strengthsList = strengths.map(s => s.name);
  const improvementsList = improvementAreas.map(a => a.name);

  return (
    <div className="relative overflow-visible">
      {/* Logout Button - Fixed Top Right */}
      <div className="fixed top-6 right-6 z-50">
        <button
          onClick={handleLogout}
          className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-xl shadow-2xl border border-yellow-400 transition-all duration-300 hover:shadow-3xl hover:scale-105 font-semibold text-sm uppercase tracking-wide px-6 py-3 backdrop-blur-sm"
          style={{
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15), 0 4px 10px rgba(0, 0, 0, 0.1)',
          }}
        >
          Logout
        </button>
      </div>

      {/* Background with animated gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-100 via-yellow-200 to-yellow-400 opacity-30 animate-pulse-glow"></div>

      <div className="relative bg-gradient-to-br from-yellow-50 via-yellow-100 to-yellow-200 rounded-3xl shadow-2xl border-2 border-yellow-300 p-8 backdrop-blur-md animate-fade-in">

        <div className="flex flex-col gap-6">

          {/* Candidate Info & Stats */}
          <div className="flex-1 text-center animate-slide-up">
            <div className="mb-6">
              <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-4 border border-yellow-200 shadow-md">
                <h1 className="text-2xl font-bold text-yellow-800 mb-3">
                  Interview Performance Report
                </h1>
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-md">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-lg text-yellow-800 font-semibold">{loggedInUsername}</p>
                    {loggedInEmail && (
                      <p className="text-sm text-yellow-600">{loggedInEmail}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Stats */}
            <div className={`grid gap-4 mb-6 ${isDomainBased ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3'}`}>
              <div className="bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-lg p-4 shadow-sm border border-yellow-300">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-4 h-4 text-yellow-700" />
                  <span className="text-sm font-semibold text-yellow-800">Overall Score</span>
                </div>
                <div className="text-2xl font-bold text-yellow-900">{overallScore}/10</div>
              </div>
              {/* <div className="group bg-gradient-to-br from-yellow-100 via-yellow-200 to-yellow-300 backdrop-blur-sm rounded-2xl p-4 shadow-lg border-2 border-yellow-300 hover:shadow-2xl hover:scale-105 transition-all duration-300"> */}
                {/* <div className="flex items-center gap-2 mb-2"> */}
                  {/* <User className="w-5 h-5 text-yellow-600 group-hover:text-yellow-700 transition-colors" /> */}
                  {/* <span className="text-sm font-semibold text-yellow-800">Duration</span> */}
                {/* </div> */}
                {/* <div className="text-2xl font-extrabold text-yellow-900">{duration}</div> */}
              {/* </div> */}
              {isDomainBased && (
                <>
                  <div className="bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-lg p-4 shadow-sm border border-yellow-300 col-span-2">
                    <div className="flex items-center gap-2 mb-2">
                      <Briefcase className="w-4 h-4 text-yellow-700" />
                      <span className="text-sm font-semibold text-yellow-800">Domain</span>
                    </div>
                    <div className="text-lg font-bold text-yellow-900">{domain}</div>
                  </div>
                  <div className="bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-lg p-4 shadow-sm border border-yellow-300">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-yellow-700" />
                      <span className="text-sm font-semibold text-yellow-800">Domain Rank</span>
                    </div>
                    <div className="text-2xl font-bold text-yellow-900">#{domainRank}</div>
                  </div>
                </>
              )}
            </div>

            {/* Domain Statistics - Only show if domain-based */}
            {isDomainBased && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-lg p-4 shadow-sm border border-yellow-300">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-yellow-700 font-bold text-sm">#</span>
                      <span className="text-sm font-semibold text-yellow-800">Total Candidates</span>
                    </div>
                    <div className="text-2xl font-bold text-yellow-900">{totalCandidatesInDomain}</div>
                  </div>
                  <div className="bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-lg p-4 shadow-sm border border-yellow-300">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-yellow-700 font-bold text-sm">%</span>
                      <span className="text-sm font-semibold text-yellow-800">Percentile</span>
                    </div>
                    <div className="text-2xl font-bold text-yellow-900">{domainPercentile}%</div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Three Horizontal Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Interview ID Card */}
            <div className="bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-lg p-4 shadow-sm border border-yellow-300">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span className="text-yellow-700 font-bold text-sm">Interview ID</span>
                </div>
                <div className="bg-white/80 rounded-lg p-2 border border-yellow-400">
                  <div className="text-xs text-yellow-800 font-mono font-medium break-all leading-tight">{displayInterviewId}</div>
                </div>
              </div>
            </div>

            {/* Strengths Card */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 shadow-sm border border-green-300">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xs">✓</span>
                  </div>
                  <div className="text-sm font-semibold text-green-800">Strengths</div>
                </div>
                <div className="bg-white/90 rounded-lg p-3 border border-green-400 max-h-24 overflow-y-auto">
                  <div className="text-xs text-green-800 font-medium text-left">
                    {strengthsList.length > 0 ? (
                      <ul className="space-y-1">
                        {strengthsList.map((strength, index) => (
                          <li key={index} className="font-medium">• {strength}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="font-medium text-center text-green-600">No strengths identified</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Areas of Improvement Card */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 shadow-sm border border-orange-300">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xs">!</span>
                  </div>
                  <div className="text-sm font-semibold text-orange-800">Areas of Improvement</div>
                </div>
                <div className="bg-white/90 rounded-lg p-3 border border-orange-400 max-h-24 overflow-y-auto">
                  <div className="text-xs text-orange-800 font-medium text-left">
                    {improvementsList.length > 0 ? (
                      <ul className="space-y-1">
                        {improvementsList.map((improvement, index) => (
                          <li key={index} className="font-medium">• {improvement}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="font-medium text-center text-orange-600">No areas for improvement</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Download Buttons - Only show for paid version */}
          {isPaidVersion ? (
            <div className="flex flex-col gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg p-4 border border-yellow-200 shadow-sm">
                <h3 className="text-sm font-semibold text-yellow-800 mb-3 text-center">Download Your Report</h3>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    onClick={onDownloadPDF}
                    className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:opacity-90 text-white font-semibold px-6 py-3 rounded-lg shadow-md transition-all duration-300 hover:scale-105 flex items-center gap-2 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF Report
                  </Button>
                  {/* <Button
                    onClick={() => {
                      // Get the real video URL from localStorage
                      const videoUrl = localStorage.getItem('interview_video_public_url') || localStorage.getItem('uploaded_video_url');
                      const fileName = localStorage.getItem('interview_video_file_name') || localStorage.getItem('uploaded_video_filename') || 'interview_video.webm';
                      
                      if (videoUrl) {
                        // Create download link for the real video
                        const a = document.createElement('a');
                        a.href = videoUrl;
                        a.download = fileName;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                      } else {
                        // Fallback if no video URL found
                        console.warn('No video URL found in localStorage');
                        alert('No interview video found. Please ensure the interview was recorded.');
                      }
                    }}
                    className="bg-gradient-to-r from-yellow-600 to-yellow-700 hover:opacity-90 text-white font-semibold px-6 py-3 rounded-lg shadow-md transition-all duration-300 hover:scale-105 flex items-center gap-2 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Download Video
                  </Button> */}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="bg-gradient-to-r from-orange-100 to-red-100 rounded-lg p-4 border border-orange-300 shadow-sm">
                <h3 className="text-sm font-semibold text-orange-800 mb-3 text-center">🔒 Download Not Available in Free Trial</h3>
                <div className="flex flex-col gap-2 justify-center text-center">
                  <p className="text-orange-700 text-sm">
                    Upgrade to download your complete interview report
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

