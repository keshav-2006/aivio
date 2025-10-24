import { useMemo } from "react";

interface CircularScoreProps {
  score: number;
  maxScore?: number;
  size?: number;
  strokeWidth?: number;
  title: string;
  description?: string;
}

export const CircularScore = ({
  score,
  maxScore = 10,
  size = 120,
  strokeWidth = 8,
  title,
  description
}: CircularScoreProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = (score / maxScore) * 100;
  const strokeDasharray = `${circumference} ${circumference}`;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getScoreColor = (score: number) => {
    if (score >= 7 && score <= 10) return "#D97706"; // Dark orange - Excellent
    if (score >= 4 && score < 7) return "#F59E0B"; // Orange - Moderate
    if (score >= 0 && score < 4) return "#FBBF24"; // Light orange/yellow - Not satisfactory
    return "#FBBF24"; // Default to Not satisfactory
  };

  const getScoreLevel = (score: number) => {
    if (score >= 7 && score <= 10) return "Excellent";
    if (score >= 4 && score < 7) return "Moderate";
    if (score >= 0 && score < 4) return "Not Satisfactory";
    return "Not Satisfactory";
  };

  const getGenericStatement = (skillName: string, score: number) => {
    const statements: { [key: string]: { [key: string]: string } } = {
      "English Vocabulary": {
        excellent: "Range, Relevance and Words used are excellent",
        moderate: "Range, Relevance and Words used are moderate",
        poor: "Range, Relevance and Words used are not satisfactory"
      },
      "English Grammar": {
        excellent: "Grammatical Accuracy is excellent",
        moderate: "Grammatical Accuracy is moderate",
        poor: "Grammatical Accuracy is not satisfactory"
      },
      "English Pronunciation": {
        excellent: "Correct Pronunciation is excellent",
        moderate: "Correct Pronunciation is moderate",
        poor: "Correct Pronunciation is not satisfactory"
      },
      "Diction": {
        excellent: "Clarity & Articulation of Speech is excellent",
        moderate: "Clarity & Articulation of Speech is moderate",
        poor: "Clarity & Articulation of Speech is not satisfactory"
      },
      "Communication Clarity": {
        excellent: "Ease of understanding & Structured Ideas are excellent",
        moderate: "Ease of understanding & Structured Ideas are moderate",
        poor: "Ease of understanding & Structured Ideas are not satisfactory"
      },
      "Voice Intonation": {
        excellent: "Natural Variation in tone is excellent",
        moderate: "Natural Variation in tone is moderate",
        poor: "Natural Variation in tone is not satisfactory"
      },
      "Tone": {
        excellent: "Emotional Tone is excellent",
        moderate: "Emotional Tone is moderate",
        poor: "Emotional Tone is not satisfactory"
      },
      "Pitch": {
        excellent: "High/low voice pitch , pitch steadiness are excellent",
        moderate: "High/low voice pitch , pitch steadiness are moderate",
        poor: "High/low voice pitch , pitch steadiness are not satisfactory"
      },
      "Rhythm": {
        excellent: "Speech flow & pause is excellent",
        moderate: "Speech flow & pause is moderate",
        poor: "Speech flow & pause is not satisfactory"
      },
      "Professional Attire": {
        excellent: "Professionalism in dress is excellent",
        moderate: "Professionalism in dress is moderate",
        poor: "Professionalism in dress is not satisfactory"
      },
      "Body Posture": {
        excellent: "Upright vs slouched , movement is excellent",
        moderate: "Upright vs slouched , movement is moderate",
        poor: "Upright vs slouched , movement is not satisfactory"
      },
      "Eye Contact": {
        excellent: "Looking at Screen vs away is excellent",
        moderate: "Looking at Screen vs away is moderate",
        poor: "Looking at Screen vs away is not satisfactory"
      },
      "Confidence & Presence": {
        excellent: "Overall Demeanor and Leadership are excellent",
        moderate: "Overall Demeanor and Leadership are moderate",
        poor: "Overall Demeanor and Leadership are not satisfactory"
      },
      "Problem Solving": {
        excellent: "Logical Structure of responses is excellent",
        moderate: "Logical Structure of responses is moderate",
        poor: "Logical Structure of responses is not satisfactory"
      },
      "Analytical Thinking": {
        excellent: "Ability to breakdown complex ideas is excellent",
        moderate: "Ability to breakdown complex ideas is moderate",
        poor: "Ability to breakdown complex ideas is not satisfactory"
      },
      "Cognitive & Composure": {
        excellent: "Empathy , Composure , Emotional awareness are excellent",
        moderate: "Empathy , Composure , Emotional awareness are moderate",
        poor: "Empathy , Composure , Emotional awareness are not satisfactory"
      }
    };

    const skillStatements = statements[skillName];
    if (!skillStatements) return "Performance assessment is moderate";

    if (score >= 7) return skillStatements.excellent;
    if (score >= 4) return skillStatements.moderate;
    return skillStatements.poor;
  };

  const scoreColor = useMemo(() => getScoreColor(score), [score]);
  const scoreLevel = useMemo(() => getScoreLevel(score), [score]);

  return (
    <div className="relative group">
      {/* Main Card */}
      <div className="bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-orange-200 backdrop-blur-sm">
        {/* Score Circle */}
        <div className="flex justify-center mb-4">
          <div className="relative" style={{ width: size, height: size }}>
            {/* Outer glow ring */}
            <div 
              className="absolute inset-0 rounded-full opacity-20 group-hover:opacity-30 transition-opacity duration-300"
              style={{
                background: `conic-gradient(from 0deg, ${scoreColor} ${percentage}%, transparent ${percentage}%)`,
                filter: 'blur(8px)',
                transform: 'scale(1.1)'
              }}
            />
            
            <svg
              className="transform -rotate-90 relative z-10"
              width={size}
              height={size}
            >
              {/* Background circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="#FED7AA"
                strokeWidth={strokeWidth}
                fill="none"
                className="opacity-40"
              />
              {/* Progress circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={scoreColor}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-1000 ease-out group-hover:drop-shadow-lg"
                style={{ 
                  transitionDelay: "0.2s",
                  filter: `drop-shadow(0 0 4px ${scoreColor}40)`
                }}
              />
            </svg>
            
            {/* Score in center */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div 
                  className="text-2xl font-bold transition-all duration-300 group-hover:scale-110"
                  style={{ color: scoreColor }}
                >
                  {score.toFixed(1)}/{maxScore}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Title and Description */}
        <div className="text-center space-y-2">
          {/* Score Level Badge */}
          <div className="inline-flex items-center justify-center">
            <span 
              className="px-2 py-1 rounded text-xs font-bold transition-all duration-300 group-hover:scale-105"
              style={{ 
                backgroundColor: `${scoreColor}20`,
                color: scoreColor,
                border: `1px solid ${scoreColor}40`
              }}
            >
{scoreLevel}
            </span>
          </div>
          
          <h3 className="font-semibold text-orange-900 group-hover:text-orange-700 transition-colors text-sm">
            {title}
          </h3>
          
          <p className="text-xs text-orange-700 leading-relaxed font-medium">
            {getGenericStatement(title, score)}
          </p>
        </div>

        {/* Progress indicator dots */}
        <div className="flex justify-center mt-4 space-x-1">
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                i < Math.ceil(score / 2) 
                  ? 'bg-current opacity-80' 
                  : 'bg-orange-200 opacity-30'
              }`}
              style={{ 
                color: i < Math.ceil(score / 2) ? scoreColor : undefined 
              }}
            />
          ))}
        </div>
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-400/5 to-yellow-400/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  );
};

// Demo component to showcase the circular scores
const CircularScoreDemo = () => {
  const scores = [
    { score: 9.2, title: "Performance", description: "System efficiency rating" },
    { score: 8.1, title: "Quality", description: "Overall quality metrics" },
    { score: 6.8, title: "Reliability", description: "Uptime and stability" },
    { score: 5.2, title: "Security", description: "Safety and protection level" },
    { score: 3.7, title: "Compatibility", description: "Cross-platform support" },
    { score: 2.1, title: "User Experience", description: "Interface and usability" },
    { score: 7.4, title: "Documentation", description: "Help and guide quality" },
    { score: 4.5, title: "Support", description: "Customer service rating" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-amber-50 to-yellow-50 dark:from-red-900/20 dark:via-amber-900/20 dark:to-yellow-900/20 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 via-amber-600 to-yellow-500 bg-clip-text text-transparent mb-4">
            Red-Brown-Yellow Score Gauges
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Warm color palette from red (poor) through brown to yellow (excellent)
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {scores.map((item, index) => (
            <CircularScore
              key={index}
              score={item.score}
              title={item.title}
              description={item.description}
              size={140}
              strokeWidth={10}
            />
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-4 px-6 py-3 bg-white/80 dark:bg-slate-800/80 rounded-full backdrop-blur-sm border border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-orange-600"></div>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Excellent (7-10)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Moderate (4-7)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-orange-300"></div>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Not satisfactory (0-4)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CircularScoreDemo;