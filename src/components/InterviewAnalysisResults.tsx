"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Mic, 
  Volume2, 
  MessageSquare, 
  Brain, 
  Target, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Star
} from "lucide-react";

interface AnalysisData {
  audio_analysis: {
    pronunciation: number;
    diction: number;
    intonation: number;
    communication_clarity: number;
    tone: number;
    pitch: number;
    rhythm: number;
  };
  speech_to_text_analysis: {
    grammar: number;
    vocabulary: number;
    problem_solving: number;
    analytical_thinking: number;
    cognitive_ability: number;
    technical_knowledge: number;
    communication_effectiveness: number;
  };
  behavioral_analysis: {
    confidence: number;
    presence: number;
    engagement: number;
    leadership_qualities: number;
    adaptability: number;
    stress_management: number;
  };
  overall_score: number;
  strengths: string[];
  areas_for_improvement: string[];
  detailed_feedback: string;
  recommendations: string[];
  timestamp: string;
  interviewId: string;
  role: string;
  duration: string;
}

interface InterviewAnalysisResultsProps {
  analysisData?: AnalysisData;
  interviewId?: string;
}

const InterviewAnalysisResults = ({ analysisData, interviewId }: InterviewAnalysisResultsProps) => {
  const [analysis, setAnalysis] = useState<AnalysisData | null>(analysisData || null);
  const [loading, setLoading] = useState(!analysisData);

  useEffect(() => {
    if (!analysisData && interviewId) {
      // Try to load analysis from localStorage
      const analysisKey = `interview_analysis_${interviewId}`;
      const storedAnalysis = localStorage.getItem(analysisKey);
      if (storedAnalysis) {
        try {
          setAnalysis(JSON.parse(storedAnalysis));
        } catch (error) {
          console.error('Error parsing stored analysis:', error);
        }
      }
      setLoading(false);
    }
  }, [analysisData, interviewId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analysis results...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center p-8">
        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">Analysis Not Available</h3>
        <p className="text-gray-600">No analysis results found for this interview.</p>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-green-600";
    if (score >= 6) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 8) return "bg-green-100 text-green-800";
    if (score >= 6) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getOverallRating = (score: number) => {
    if (score >= 9) return "Excellent";
    if (score >= 8) return "Very Good";
    if (score >= 7) return "Good";
    if (score >= 6) return "Fair";
    return "Needs Improvement";
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Interview Analysis Results</h1>
        <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
          <span>Role: {analysis.role}</span>
          <span>•</span>
          <span>Duration: {analysis.duration} mins</span>
          <span>•</span>
          <span>{new Date(analysis.timestamp).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Overall Score */}
      <Card className="bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-orange-600" />
            Overall Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-4xl font-bold text-orange-600">
                {analysis.overall_score.toFixed(1)}
              </div>
              <div>
                <div className="text-lg font-semibold text-gray-800">
                  {getOverallRating(analysis.overall_score)}
                </div>
                <div className="text-sm text-gray-600">out of 10</div>
              </div>
            </div>
            <div className="w-32">
              <Progress value={analysis.overall_score * 10} className="h-3" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Audio Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="w-5 h-5 text-blue-600" />
              Audio Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(analysis.audio_analysis).map(([key, score]) => (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {key.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getScoreBadgeColor(score)}>
                    {score.toFixed(1)}
                  </Badge>
                  <div className="w-20">
                    <Progress value={score * 10} className="h-2" />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Speech-to-Text Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-green-600" />
              Speech-to-Text Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(analysis.speech_to_text_analysis).map(([key, score]) => (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {key.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getScoreBadgeColor(score)}>
                    {score.toFixed(1)}
                  </Badge>
                  <div className="w-20">
                    <Progress value={score * 10} className="h-2" />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Behavioral Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-600" />
              Behavioral Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(analysis.behavioral_analysis).map(([key, score]) => (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {key.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getScoreBadgeColor(score)}>
                    {score.toFixed(1)}
                  </Badge>
                  <div className="w-20">
                    <Progress value={score * 10} className="h-2" />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Strengths and Areas for Improvement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strengths */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.strengths.map((strength, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-sm text-gray-700">{strength}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Areas for Improvement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-orange-600" />
              Areas for Improvement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.areas_for_improvement.map((area, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-sm text-gray-700">{area}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            Detailed Feedback
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 leading-relaxed">{analysis.detailed_feedback}</p>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {analysis.recommendations.map((recommendation, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                  {index + 1}
                </div>
                <span className="text-gray-700">{recommendation}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default InterviewAnalysisResults;
