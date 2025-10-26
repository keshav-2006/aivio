"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Mic, User, Brain, FileText, Volume2, Users, Code, ArrowLeft } from "lucide-react";
import jsPDF from 'jspdf';
import { ReportHeader } from "@/components/InterviewReport/Reportheader";
import { PerformanceSection } from "@/components/InterviewReport/PerformanceSection";
import { ChartsSection } from "@/components/InterviewReport/ChartsSection";
import { StrengthSection } from "@/components/InterviewReport/StrengthSection";
import { ImprovementSuggestions } from "@/components/InterviewReport/ImprovementSuggestions";
import { apiService } from "@/services/apiService";

const InterviewReport = () => {
  const router = useRouter();
  
  // Check if this is a free trial or paid version
  const [isPaidVersion, setIsPaidVersion] = useState(true); // Default to paid
  
  // Function to handle navigation back to dashboard
  const handleReturnToDashboard = () => {
    // Navigate to candidate dashboard by default, but this could be dynamic based on user role
    router.push('/candidate-dashboard');
  };
  
  // State for real data
  const [candidateData, setCandidateData] = useState({
    name: "Candidate",
    image: "",
    overallScore: 0,
    percentile: 0,
    duration: "0 minutes",
    domain: "Not specified",
    domainRank: 0,
    totalCandidatesInDomain: 0,
    domainPercentile: 0,
    interviewId: "N/A"
  });

  const [skillCategories, setSkillCategories] = useState([
    {
      title: "Communication & Language Proficiency",
      icon: MessageSquare,
      skills: [
        { name: "English Vocabulary", score: 0, description: "Vocabulary assessment" },
        { name: "English Grammar", score: 0, description: "Grammar accuracy" },
        { name: "English Pronunciation", score: 0, description: "Pronunciation clarity" },
        { name: "Diction", score: 0, description: "Word choice and articulation" },
        { name: "Communication Clarity", score: 0, description: "Message clarity" }
      ]
    },
    {
      title: "Vocal Performance",
      icon: Mic,
      skills: [
        { name: "Voice Intonation", score: 0, description: "Tone variation" },
        { name: "Tone", score: 0, description: "Voice quality" },
        { name: "Pitch", score: 0, description: "Pitch control" },
        { name: "Rhythm", score: 0, description: "Speech rhythm" }
      ]
    },
    {
      title: "Non-Verbal Behaviour Features",
      icon: User,
      skills: [
        { name: "Professional Attire", score: 0, description: "Dress code adherence" },
        { name: "Body Posture", score: 0, description: "Posture quality" },
        { name: "Eye Contact", score: 0, description: "Eye contact maintenance" },
        { name: "Confidence & Presence", score: 0, description: "Overall presence" }
      ]
    },
    {
      title: "Cognitive & Composure",
      icon: Brain,
      skills: [
        { name: "Problem Solving", score: 0, description: "Problem-solving ability" },
        { name: "Analytical Thinking", score: 0, description: "Analytical skills" },
        { name: "Cognitive & Composure", score: 0, description: "Composure assessment" }
      ]
    },
    {
      title: "Technical Analysis",
      icon: Brain,
      skills: [
        { name: "Domain Knowledge", score: 0, description: "Technical domain expertise" },
        { name: "Practical Application", score: 0, description: "Application of theoretical knowledge" },
        { name: "Industry Standards", score: 0, description: "Understanding of industry practices" }
      ]
    }
  ]);

  const [improvementAreasState, setImprovementAreasState] = useState<any[]>([]);
  const [technicalSkills, setTechnicalSkills] = useState<any>(null);
  
  // Structured analysis state
  const [structuredAnalysisData, setStructuredAnalysisData] = useState<any>(null);
  const [analysisStrengths, setAnalysisStrengths] = useState<string[]>([]);
  const [analysisImprovementAreas, setAnalysisImprovementAreas] = useState<string[]>([]);
  const [detailedFeedbackText, setDetailedFeedbackText] = useState<string>('');
  const [recommendationsList, setRecommendationsList] = useState<string[]>([]);
  const [keyInsightsList, setKeyInsightsList] = useState<string[]>([]);
  const [riskFlagsList, setRiskFlagsList] = useState<string[]>([]);
  const [sectionSummaries, setSectionSummaries] = useState<{
    audio_analysis_summary?: string;
    speech_to_text_analysis_summary?: string;
    behavioral_analysis_summary?: string;
    technical_analysis_summary?: string;
  }>({});
  
  // Toggle states for sections
  const [showProfessionalPresentation, setShowProfessionalPresentation] = useState(false);
  const [showAdditionalInsights, setShowAdditionalInsights] = useState(false);
  // Loading states removed since analysis is done in Thank You page

  // All API calls are handled in Thank You page, this component only loads from localStorage

  // Analysis is already performed in Thank You page, so we just load data from localStorage

  useEffect(() => {
    // Check interview mode to determine if it's free trial or paid
    const interviewMode = localStorage.getItem('interviewMode') || 'paid';
    const isPaid = interviewMode.toLowerCase() === 'paid';
    setIsPaidVersion(isPaid);
    
    console.log('💰 Interview Mode Check:', {
      interviewMode,
      isPaidVersion: isPaid,
      willBlur: !isPaid
    });
    
    // Analysis is already performed in Thank You page, just load data from localStorage
    loadReportData();
  }, []);

  const loadReportData = () => {
    try {
      // Load metadata
      const metadata = JSON.parse(localStorage.getItem('interview_metadata') || '{}');
      
      // Load API responses
      const emotionData = JSON.parse(localStorage.getItem('interview_emotion_response') || '{}');
      const confidenceData = JSON.parse(localStorage.getItem('interview_confidence_response') || '{}');
      const grammarData = JSON.parse(localStorage.getItem('interview_grammar_response') || '{}');
      const attireData = JSON.parse(localStorage.getItem('interview_attire_response') || '{}');
      const combinedScore = JSON.parse(localStorage.getItem('interview_combined_score') || '{}');
      const sessionEvaluation = JSON.parse(localStorage.getItem('interview_session_evaluation') || '{}');
      
      // Also check for enhanced professional analysis data
      const professionalAnalysis = JSON.parse(localStorage.getItem('interview_professional_analysis') || '{}');
      
      // Load comprehensive structured analysis data (from structure-analysis API)
      const structuredAnalysis = JSON.parse(localStorage.getItem('interview_structured_analysis') || '{}');
      
      console.log('🔍 LocalStorage Keys Debug:', {
        interview_attire_response: !!localStorage.getItem('interview_attire_response'),
        interview_professional_analysis: !!localStorage.getItem('interview_professional_analysis'),
        interview_session_evaluation: !!localStorage.getItem('interview_session_evaluation'),
        interview_combined_score: !!localStorage.getItem('interview_combined_score'),
        interview_structured_analysis: !!localStorage.getItem('interview_structured_analysis')
      });
      
      console.log('🔍 Enhanced Analysis Data Check:', {
        attireData_has_body_posture: !!attireData.body_posture_score,
        attireData_has_eye_contact: !!attireData.eye_contact_score,
        professionalAnalysis_has_body_posture: !!professionalAnalysis.body_posture_score,
        professionalAnalysis_has_eye_contact: !!professionalAnalysis.eye_contact_score,
        structuredAnalysis_has_attire_analysis: !!structuredAnalysis.attire_analysis,
        structuredAnalysis_body_posture: structuredAnalysis.attire_analysis?.body_posture_score,
        structuredAnalysis_eye_contact: structuredAnalysis.attire_analysis?.eye_contact_score
      });

      // Load technical skills data from structured analysis first, then session evaluation
      if (sessionEvaluation && Object.keys(sessionEvaluation).length > 0) {
        setTechnicalSkills(sessionEvaluation);
        console.log('✅ Technical skills data loaded:', sessionEvaluation);
        if (sessionEvaluation.report_overview) {
          console.log('📝 Report Overview:', sessionEvaluation.report_overview);
        }
        if (sessionEvaluation.metadata) {
          console.log('ℹ️ Report Metadata:', sessionEvaluation.metadata);
        }
      }

      // If structured includes technical blocks, merge them in a normalized object for rendering
      if (structuredAnalysis && Object.keys(structuredAnalysis).length > 0) {
        const normalized = {
          technical_skills: structuredAnalysis.technical_skills || null,
          technical_analysis_section: structuredAnalysis.technical_analysis_section || null,
          report_overview: structuredAnalysis.report_overview || null,
          key_insights: structuredAnalysis.key_insights || [],
          risk_flags: structuredAnalysis.risk_flags || [],
          attire_analysis: structuredAnalysis.attire_analysis || null,
          overall_score: structuredAnalysis.overall_score || 0,
          domain: structuredAnalysis.metadata?.domain_or_role || 'General',
          interview_id: structuredAnalysis.interview_id || localStorage.getItem('interview_id') || 'N/A'
        };
        setTechnicalSkills(normalized);
        console.log('✅ Normalized technical blocks from structured analysis loaded');
      }

      // Update candidate data
      const duration = metadata.duration ? `${metadata.duration} minutes` : "N/A";
      const domain = (structuredAnalysis?.metadata?.domain_or_role) || sessionEvaluation.domain || metadata.domain || "General";
      
      // Use structured analysis data if available (highest priority), then session evaluation, then calculated scores
      let overallScore = 0;
      let percentile = 0;
      let domainRank = 0;
      let reportOverview = null;
      let keyInsights = [];
      let riskFlags = [];
      let detailedFeedbackText = '';
      let strengthsList = [];
      let improvementsList = [];
      let recommendationsList = [];

      // Check for structured analysis data first (from structure-analysis API)
      if (structuredAnalysis && Object.keys(structuredAnalysis).length > 0) {
        overallScore = structuredAnalysis.overall_score || 0;
        percentile = structuredAnalysis.report_overview?.percentile_estimate || 0;
        reportOverview = structuredAnalysis.report_overview || null;
        const keyInsights = structuredAnalysis.key_insights || [];
        const riskFlags = structuredAnalysis.risk_flags || [];
        detailedFeedbackText = structuredAnalysis.detailed_feedback || '';
        const strengthsList = structuredAnalysis.strengths || [];
        const improvementsList = structuredAnalysis.areas_for_improvement || [];
        const recommendationsList = structuredAnalysis.recommendations || [];
        
        // Set state variables
        setStructuredAnalysisData(structuredAnalysis);
        setAnalysisStrengths(strengthsList);
        setAnalysisImprovementAreas(improvementsList);
        setDetailedFeedbackText(detailedFeedbackText);
        setRecommendationsList(recommendationsList);
        setKeyInsightsList(keyInsights);
        setRiskFlagsList(riskFlags);
        setSectionSummaries(structuredAnalysis.section_summaries || {});
        
        console.log('✅ Using structured analysis data from structure-analysis API:', {
          overall_score: overallScore,
          percentile: percentile,
          has_attire_analysis: !!structuredAnalysis.attire_analysis,
          strengths_count: strengthsList.length,
          improvements_count: improvementsList.length,
          recommendations_count: recommendationsList.length
        });
      }
      
      let totalCandidatesInDomain = 0;
      let domainPercentile = 0;

      // Fallback to session evaluation data if structured analysis not available
      if (!structuredAnalysis || Object.keys(structuredAnalysis).length === 0) {
        if (sessionEvaluation.overall_score !== undefined) {
          overallScore = parseFloat(sessionEvaluation.overall_score);
          reportOverview = sessionEvaluation.report_overview || null;
          const keyInsights = sessionEvaluation.key_insights || [];
          const riskFlags = sessionEvaluation.risk_flags || [];
          detailedFeedbackText = sessionEvaluation.detailed_feedback || '';
          const strengthsList = sessionEvaluation.strengths || [];
          const improvementsList = sessionEvaluation.areas_for_improvement || [];
          const recommendationsList = sessionEvaluation.recommendations || [];
          
          // Set state variables for fallback data
          setAnalysisStrengths(strengthsList);
          setAnalysisImprovementAreas(improvementsList);
          setDetailedFeedbackText(detailedFeedbackText);
          setRecommendationsList(recommendationsList);
          setKeyInsightsList(keyInsights);
          setRiskFlagsList(riskFlags);
          
          console.log('✅ Using session evaluation data as fallback');
        }
        percentile = parseFloat(sessionEvaluation.report_overview?.percentile_estimate || sessionEvaluation.percentile || 0);
        domainRank = sessionEvaluation.domain_rank || 0;
        totalCandidatesInDomain = sessionEvaluation.total_candidates_in_domain || 0;
        domainPercentile = percentile; // Use same percentile for domain
        
        console.log('✅ Using session evaluation data:', {
          overallScore,
          percentile,
          domainRank,
          totalCandidatesInDomain,
          percentileMessage: sessionEvaluation.percentile_message,
          rankingMessage: sessionEvaluation.ranking_message,
          reportOverview: sessionEvaluation.report_overview
        });
      } else {
        // Fallback: Calculate overall score from available data
        const scores = [];
        if (emotionData.eq_score) scores.push(parseFloat(emotionData.eq_score)); 
        if (confidenceData.analytical_thinking_score) scores.push(parseFloat(confidenceData.analytical_thinking_score));
        if (confidenceData.problem_solving_score) scores.push(parseFloat(confidenceData.problem_solving_score));
        if (attireData.eye_contact_score) scores.push(parseFloat(attireData.eye_contact_score));
        if (attireData.body_posture_score || attireData.posture_score) scores.push(parseFloat(attireData.body_posture_score || attireData.posture_score));
        
        overallScore = scores.length > 0 
          ? parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1))
          : 0;
        
        // Calculate percentile (mock calculation)
        percentile = Math.max(0, Math.min(100, Math.round(overallScore * 10)));
        
        // Use combined score data as fallback
        if (combinedScore.confidence_presence_score) {
          // Use confidence/presence score as additional factor
          overallScore = parseFloat(((overallScore + combinedScore.confidence_presence_score) / 2).toFixed(1));
        }
        
        console.log('⚠️ Using fallback calculation:', { overallScore, percentile, calculatedFromScores: scores });
      }

      setCandidateData({
        name: confidenceData.email ? confidenceData.email.split('@')[0] : 
              sessionEvaluation.applied_role ? sessionEvaluation.applied_role.split(' ')[0] : "Candidate",
        image: "",
        overallScore: overallScore,
        percentile: percentile,
        duration: duration,
        domain: domain,
        domainRank: domainRank,
        totalCandidatesInDomain: totalCandidatesInDomain,
        domainPercentile: domainPercentile,
        interviewId: sessionEvaluation.interview_id || localStorage.getItem('interview_id') || 'N/A'
      });

      console.log('📋 Complete Interview Report Data Summary:');
      console.log('Session Evaluation:', sessionEvaluation);
      console.log('Confidence Data:', {
        analytical_thinking_score: confidenceData.analytical_thinking_score,
        problem_solving_score: confidenceData.problem_solving_score,
        email: confidenceData.email,
        session_id: confidenceData.session_id
      });
      console.log('Emotion Data:', { eq_score: emotionData.eq_score });
      
      console.log('🎯 Enhanced Professional Presentation Data Summary:', {
        availableScores: {
          attire_score: attireData.attire_score || 'Not Available',
          body_posture_score: attireData.body_posture_score || 'Not Available',
          eye_contact_score: attireData.eye_contact_score || 'Not Available',
          overall_professional_score: attireData.overall_professional_score || 'Not Available',
          legacy_posture_score: attireData.posture_score || 'Not Available'
        },
        availableFeedback: {
          attire_feedback: attireData.attire_feedback ? 'Present' : 'Not Available',
          body_posture_feedback: attireData.body_posture_feedback ? 'Present' : 'Not Available',
          eye_contact_feedback: attireData.eye_contact_feedback ? 'Present' : 'Not Available',
          legacy_feedback: attireData.feedback ? 'Present' : 'Not Available'
        },
        comprehensiveAnalysis: {
          start_analysis: attireData.start_analysis ? 'Present' : 'Not Available',
          end_analysis: attireData.end_analysis ? 'Present' : 'Not Available',
          comparison: attireData.comparison ? 'Present' : 'Not Available',
          recommendations: attireData.recommendations ? 'Present' : 'Not Available'
        },
        enhancementStatus: {
          hasEnhancedData: !!(attireData.body_posture_score && attireData.eye_contact_score),
          hasDetailedFeedback: !!(attireData.attire_feedback && attireData.body_posture_feedback && attireData.eye_contact_feedback),
          isFullyEnhanced: !!(attireData.body_posture_score && attireData.eye_contact_score && attireData.attire_feedback && attireData.body_posture_feedback && attireData.eye_contact_feedback)
        }
      });
      
      console.log('Combined Score:', combinedScore);

      // Update skill categories with real data
      const updatedCategories = [...skillCategories];
      
      // Communication & Language - prioritize structured analysis, then session evaluation, then legacy APIs
      console.log('Loading Communication & Language scores - checking structured analysis first');
      let structuredAudio = structuredAnalysis?.audio_analysis || {};
      let structuredText = structuredAnalysis?.speech_to_text_analysis || {};
      const seAudio = sessionEvaluation?.audio_analysis || {};
      const seText = sessionEvaluation?.speech_to_text_analysis || {};
      
      if (Object.keys(structuredAudio).length > 0 || Object.keys(structuredText).length > 0) {
        updatedCategories[0].skills[0].score = parseFloat(structuredText.vocabulary) || 0; // English Vocabulary
        updatedCategories[0].skills[1].score = parseFloat(structuredText.grammar) || 0;    // English Grammar
        updatedCategories[0].skills[2].score = parseFloat(structuredAudio.pronunciation) || 0; // English Pronunciation
        updatedCategories[0].skills[3].score = parseFloat(structuredAudio.diction) || 0;             // Diction
        updatedCategories[0].skills[4].score = parseFloat(structuredAudio.communication_clarity) || 0; // Communication Clarity
        console.log('✅ Communication & Language scores from structured analysis (highest priority):', {
          source: 'structured_analysis',
          vocabulary: updatedCategories[0].skills[0].score,
          grammar: updatedCategories[0].skills[1].score,
          pronunciation: updatedCategories[0].skills[2].score,
          diction: updatedCategories[0].skills[3].score,
          communication_clarity: updatedCategories[0].skills[4].score
        });
      } else if (Object.keys(seAudio).length || Object.keys(seText).length) {
        updatedCategories[0].skills[0].score = parseFloat(seText.vocabulary) || 0; // English Vocabulary
        updatedCategories[0].skills[1].score = parseFloat(seText.grammar) || 0;    // English Grammar
        updatedCategories[0].skills[2].score = parseFloat(seAudio.pronunciation) || 0; // English Pronunciation
        updatedCategories[0].skills[3].score = parseFloat(seAudio.diction) || 0;             // Diction
        updatedCategories[0].skills[4].score = parseFloat(seAudio.communication_clarity) || 0; // Communication Clarity
        console.log('✅ Communication & Language scores from structured evaluation:', {
          vocabulary: updatedCategories[0].skills[0].score,
          grammar: updatedCategories[0].skills[1].score,
          pronunciation: updatedCategories[0].skills[2].score,
          diction: updatedCategories[0].skills[3].score,
          communication_clarity: updatedCategories[0].skills[4].score
        });
      } else if (grammarData.result) {
        // Fallback to grammar API if structured data not available
        const result = grammarData.result;
        updatedCategories[0].skills[0].score = parseFloat(result.english_vocabulary) || 0;
        updatedCategories[0].skills[1].score = parseFloat(result.english_grammar) || 0;
        updatedCategories[0].skills[2].score = parseFloat(result.english_pronunciation) || 0;
        updatedCategories[0].skills[3].score = parseFloat(result.diction) || 0;
        updatedCategories[0].skills[4].score = parseFloat(result.communication_clarity) || 0;
        console.log('⬇️ Communication & Language scores from grammar API fallback');
      } else {
        console.log('❌ No communication data available, using zeros');
      }
      
      // Vocal Performance - prioritize structured analysis, then session evaluation
      let structuredAudioVocal = structuredAnalysis?.audio_analysis || {};
      const seAudioVocal = sessionEvaluation?.audio_analysis || {};
      
      if (Object.keys(structuredAudioVocal).length > 0) {
        updatedCategories[1].skills[0].score = parseFloat(structuredAudioVocal.intonation) || 0; // Voice Intonation
        updatedCategories[1].skills[1].score = parseFloat(structuredAudioVocal.tone) || 0;       // Tone
        updatedCategories[1].skills[2].score = parseFloat(structuredAudioVocal.pitch) || 0;      // Pitch
        updatedCategories[1].skills[3].score = parseFloat(structuredAudioVocal.rhythm) || 0;     // Rhythm
        console.log('✅ Vocal Performance scores from structured analysis (highest priority):', {
          source: 'structured_analysis',
          intonation: updatedCategories[1].skills[0].score,
          tone: updatedCategories[1].skills[1].score,
          pitch: updatedCategories[1].skills[2].score,
          rhythm: updatedCategories[1].skills[3].score
        });
      } else if (Object.keys(seAudioVocal).length) {
        updatedCategories[1].skills[0].score = parseFloat(seAudioVocal.intonation) || 0; // Voice Intonation
        updatedCategories[1].skills[1].score = parseFloat(seAudioVocal.tone) || 0;       // Tone
        updatedCategories[1].skills[2].score = parseFloat(seAudioVocal.pitch) || 0;      // Pitch
        updatedCategories[1].skills[3].score = parseFloat(seAudioVocal.rhythm) || 0;     // Rhythm
        console.log('✅ Vocal Performance scores from structured evaluation:', {
          intonation: updatedCategories[1].skills[0].score,
          tone: updatedCategories[1].skills[1].score,
          pitch: updatedCategories[1].skills[2].score,
          rhythm: updatedCategories[1].skills[3].score
        });
      } else if (grammarData.result) {
        // Fallback to grammar API if structured data not available
        const result = grammarData.result;
        updatedCategories[1].skills[0].score = parseFloat(result.voice_intonation_and_modulation) || 0;
        updatedCategories[1].skills[1].score = parseFloat(result.tone) || 0;
        updatedCategories[1].skills[2].score = parseFloat(result.pitch) || 0;
        updatedCategories[1].skills[3].score = parseFloat(result.rhythm) || 0;
        console.log('⬇️ Vocal Performance scores from grammar API fallback');
      } else {
        console.log('❌ No vocal data available, using zeros');
      }
      
      // Non-Verbal Behaviour - prioritize structured session evaluation
      const seAttire = sessionEvaluation?.attire_analysis || {};
      const seNonVerbal = sessionEvaluation?.non_verbal || {};
      const seBehavioral = sessionEvaluation?.behavioral_analysis || {};
      
      // Always try to get attire score from structured analysis first, then structured evaluation, then legacy data
      if (structuredAnalysis && structuredAnalysis.attire_analysis && Object.keys(structuredAnalysis.attire_analysis).length > 0) {
        const structuredAttire = structuredAnalysis.attire_analysis;
        updatedCategories[2].skills[0].score = parseFloat(structuredAttire.attire_score) || 0; // Professional Attire
        updatedCategories[2].skills[1].score = parseFloat(structuredAttire.body_posture_score) || 0; // Body Posture
        updatedCategories[2].skills[2].score = parseFloat(structuredAttire.eye_contact_score) || 0; // Eye Contact
        
        // Confidence & Presence from behavioral analysis in structured data
        const structuredBehavioral = structuredAnalysis.behavioral_analysis || {};
        const confidenceScore = parseFloat(structuredBehavioral.confidence) || 0;
        const presenceScore = parseFloat(structuredBehavioral.presence) || 0;
        updatedCategories[2].skills[3].score = confidenceScore && presenceScore ? 
          parseFloat(((confidenceScore + presenceScore) / 2).toFixed(1)) : 
          (confidenceScore || presenceScore || 0);
          
        console.log('✅ Non-Verbal Behaviour scores from structured analysis (highest priority):', {
          source: 'structured_analysis',
          attire: updatedCategories[2].skills[0].score,
          body_posture: updatedCategories[2].skills[1].score,
          eye_contact: updatedCategories[2].skills[2].score,
          confidence_presence: updatedCategories[2].skills[3].score,
          overall_professional: structuredAttire.overall_professional_score
        });
      } else if (Object.keys(seAttire).length || Object.keys(seNonVerbal).length || Object.keys(seBehavioral).length) {
        updatedCategories[2].skills[0].score = parseFloat(seAttire.attire_score) || 0; // Professional Attire
        // Get body posture and eye contact scores from attire_analysis first, then fall back to non_verbal
        updatedCategories[2].skills[1].score = parseFloat(seAttire.body_posture_score) || parseFloat(seNonVerbal.body_posture_score) || 0; // Body Posture
        updatedCategories[2].skills[2].score = parseFloat(seAttire.eye_contact_score) || parseFloat(seNonVerbal.eye_contact_score) || 0; // Eye Contact
        
        // Confidence & Presence from behavioral analysis
        const confidenceScore = parseFloat(seBehavioral.confidence) || 0;
        const presenceScore = parseFloat(seBehavioral.presence) || 0;
        updatedCategories[2].skills[3].score = confidenceScore && presenceScore ? 
          parseFloat(((confidenceScore + presenceScore) / 2).toFixed(1)) : 
          (confidenceScore || presenceScore || 0);
          
      console.log('✅ Enhanced Professional Presentation Analysis from Structured Evaluation:', {
        rawScores: {
          seAttire_attire_score: seAttire.attire_score,
          seAttire_body_posture_score: seAttire.body_posture_score,
          seAttire_eye_contact_score: seAttire.eye_contact_score,
          seNonVerbal_body_posture_score: seNonVerbal.body_posture_score,
          seNonVerbal_eye_contact_score: seNonVerbal.eye_contact_score
        },
        finalScores: {
          attire: updatedCategories[2].skills[0].score,
          body_posture: updatedCategories[2].skills[1].score,
          eye_contact: updatedCategories[2].skills[2].score,
          confidence_presence: updatedCategories[2].skills[3].score,
          overall_professional: seAttire.overall_professional_score
        },
        feedback: {
          attire: seAttire.attire_feedback ? 'Present' : 'Missing',
          body_posture: seAttire.body_posture_feedback ? 'Present' : 'Missing',
          eye_contact: seAttire.eye_contact_feedback ? 'Present' : 'Missing',
          legacy_feedback: seAttire.feedback ? 'Present' : 'Missing'
        },
        analysis: {
          start_analysis: seAttire.start_analysis ? 'Present' : 'Missing',
          end_analysis: seAttire.end_analysis ? 'Present' : 'Missing',
          comparison: seAttire.comparison ? 'Present' : 'Missing',
          recommendations: seAttire.recommendations ? 'Present' : 'Missing'
        }
      });
      } else if ((attireData && (attireData.eye_contact_score !== undefined || attireData.attire_score !== undefined)) || 
                 (professionalAnalysis && (professionalAnalysis.body_posture_score !== undefined || professionalAnalysis.eye_contact_score !== undefined))) {
        // Fallback to enhanced professional analysis data or legacy attire data
        // Try professionalAnalysis first if attireData doesn't have enhanced scores, then fallback to attireData
        const dataSource = (attireData.body_posture_score || attireData.eye_contact_score) ? attireData : 
                          (professionalAnalysis.body_posture_score || professionalAnalysis.eye_contact_score) ? professionalAnalysis : attireData;
        
        updatedCategories[2].skills[0].score = parseFloat(dataSource.attire_score) || 0;
        updatedCategories[2].skills[1].score = parseFloat(dataSource.body_posture_score || dataSource.posture_score) || 0;
        updatedCategories[2].skills[2].score = parseFloat(dataSource.eye_contact_score) || 0;
        updatedCategories[2].skills[3].score = parseFloat(combinedScore?.confidence_presence_score) || 0;
        console.log('⬇️ Non-Verbal Behaviour scores from enhanced professional analysis or legacy APIs:', {
          dataSource: dataSource === attireData ? 'attireData' : dataSource === professionalAnalysis ? 'professionalAnalysis' : 'unknown',
          rawScores: {
            attireData: {
              attire_score: attireData.attire_score,
              body_posture_score: attireData.body_posture_score,
              legacy_posture_score: attireData.posture_score,
              eye_contact_score: attireData.eye_contact_score
            },
            professionalAnalysis: {
              attire_score: professionalAnalysis.attire_score,
              body_posture_score: professionalAnalysis.body_posture_score,
              eye_contact_score: professionalAnalysis.eye_contact_score
            },
            selectedSource: {
              attire_score: dataSource.attire_score,
              body_posture_score: dataSource.body_posture_score,
              posture_score: dataSource.posture_score,
              eye_contact_score: dataSource.eye_contact_score
            }
          },
          finalScores: {
            attire: updatedCategories[2].skills[0].score,
            body_posture: updatedCategories[2].skills[1].score,
            eye_contact: updatedCategories[2].skills[2].score,
            confidence_presence: updatedCategories[2].skills[3].score
          }
        });
      } else {
        console.log('❌ No non-verbal data available, using zeros');
      }
      
      // Cognitive & Composure - prioritize structured analysis, then session evaluation
      let structuredTextAnalysis = structuredAnalysis?.speech_to_text_analysis || {};
      let structuredBehavioralCognitive = structuredAnalysis?.behavioral_analysis || {};
      const seTextAnalysis = sessionEvaluation?.speech_to_text_analysis || {};
      const seBehavioralCognitive = sessionEvaluation?.behavioral_analysis || {};
      
      if (Object.keys(structuredTextAnalysis).length > 0 || Object.keys(structuredBehavioralCognitive).length > 0) {
        updatedCategories[3].skills[0].score = parseFloat(structuredTextAnalysis.problem_solving) || 0; // Problem Solving
        updatedCategories[3].skills[1].score = parseFloat(structuredTextAnalysis.analytical_thinking) || 0; // Analytical Thinking
        
        // Cognitive & Composure - use confidence and presence from behavioral analysis
        const confidenceScore = parseFloat(structuredBehavioralCognitive.confidence) || 0;
        const presenceScore = parseFloat(structuredBehavioralCognitive.presence) || 0;
        updatedCategories[3].skills[2].score = confidenceScore && presenceScore ? 
          parseFloat(((confidenceScore + presenceScore) / 2).toFixed(1)) : 
          (confidenceScore || presenceScore || 0);
          
        console.log('✅ Cognitive & Composure scores from structured analysis (highest priority):', {
          source: 'structured_analysis',
          problem_solving: updatedCategories[3].skills[0].score,
          analytical_thinking: updatedCategories[3].skills[1].score,
          cognitive_composure: updatedCategories[3].skills[2].score
        });
      } else if (Object.keys(seTextAnalysis).length || Object.keys(seBehavioralCognitive).length) {
        updatedCategories[3].skills[0].score = parseFloat(seTextAnalysis.problem_solving) || 0; // Problem Solving
        updatedCategories[3].skills[1].score = parseFloat(seTextAnalysis.analytical_thinking) || 0; // Analytical Thinking
        
        // Cognitive & Composure - use confidence and presence from behavioral analysis
        const confidenceScore = parseFloat(seBehavioralCognitive.confidence) || 0;
        const presenceScore = parseFloat(seBehavioralCognitive.presence) || 0;
        updatedCategories[3].skills[2].score = confidenceScore && presenceScore ? 
          parseFloat(((confidenceScore + presenceScore) / 2).toFixed(1)) : 
          (confidenceScore || presenceScore || 0);
          
        console.log('✅ Cognitive & Composure scores from structured evaluation:', {
          problem_solving: updatedCategories[3].skills[0].score,
          analytical_thinking: updatedCategories[3].skills[1].score,
          cognitive_composure: updatedCategories[3].skills[2].score
        });
      } else if (confidenceData.problem_solving_score !== undefined) {
        // Fallback to legacy confidence API
        updatedCategories[3].skills[0].score = parseFloat(confidenceData.problem_solving_score) || 0;
        updatedCategories[3].skills[1].score = parseFloat(confidenceData.analytical_thinking_score) || 0;
        
        // EQ score from emotion analysis
        const eqScore = parseFloat(emotionData.eq_score) || 0;
        updatedCategories[3].skills[2].score = parseFloat(eqScore.toFixed(1));
        console.log('⬇️ Cognitive & Composure scores from legacy APIs');
      } else {
        console.log('❌ No cognitive data available, using zeros');
      }
      
      // Technical Analysis - prioritize structured analysis, then session evaluation
      let structuredTechnicalAnalysis = structuredAnalysis?.technical_analysis || {};
      const seTechnicalAnalysis = sessionEvaluation?.technical_analysis || {};
      
      if (Object.keys(structuredTechnicalAnalysis).length > 0) {
        updatedCategories[4].skills[0].score = parseFloat(structuredTechnicalAnalysis.domain_knowledge) || 0; // Domain Knowledge
        updatedCategories[4].skills[1].score = parseFloat(structuredTechnicalAnalysis.practical_application) || 0; // Practical Application
        updatedCategories[4].skills[2].score = parseFloat(structuredTechnicalAnalysis.industry_standards) || 0; // Industry Standards
        
        console.log('✅ Technical Analysis scores from structured analysis (highest priority):', {
          source: 'structured_analysis',
          domain_knowledge: updatedCategories[4].skills[0].score,
          practical_application: updatedCategories[4].skills[1].score,
          industry_standards: updatedCategories[4].skills[2].score
        });
      } else if (Object.keys(seTechnicalAnalysis).length > 0) {
        updatedCategories[4].skills[0].score = parseFloat(seTechnicalAnalysis.domain_knowledge) || 0; // Domain Knowledge
        updatedCategories[4].skills[1].score = parseFloat(seTechnicalAnalysis.practical_application) || 0; // Practical Application
        updatedCategories[4].skills[2].score = parseFloat(seTechnicalAnalysis.industry_standards) || 0; // Industry Standards
        
        console.log('✅ Technical Analysis scores from structured evaluation:', {
          domain_knowledge: updatedCategories[4].skills[0].score,
          practical_application: updatedCategories[4].skills[1].score,
          industry_standards: updatedCategories[4].skills[2].score
        });
      } else {
        console.log('❌ No technical analysis data available, using zeros');
      }
      
      setSkillCategories(updatedCategories);
      
      // Final verification of Non-Verbal Behaviour scores
      console.log('🎯 FINAL Non-Verbal Behaviour Scores Verification:', {
        professionalAttire: updatedCategories[2].skills[0].score,
        bodyPosture: updatedCategories[2].skills[1].score,
        eyeContact: updatedCategories[2].skills[2].score,
        confidencePresence: updatedCategories[2].skills[3].score,
        skillNames: updatedCategories[2].skills.map(skill => skill.name)
      });
      
      // Generate improvement areas based on low scores (score < 4, matching 0-3.9 range)
      const areas = updatedCategories.flatMap(category => 
        category.skills
          .filter(skill => skill.score >= 0 && skill.score < 4)
          .map(skill => ({
            title: skill.name,
            description: skill.description,
            category: category.title,
            score: skill.score
          }))
      );
      setImprovementAreasState(areas);
      
    } catch (error) {
      console.error('Error loading interview data:', error);
    }
  };

    // Determine if this is a domain-based interview
    const sessionEvaluation = JSON.parse(localStorage.getItem('interview_session_evaluation') || '{}');
    const isDomainBased = sessionEvaluation.is_domain_based_interview === true;

  // Calculate dynamic data
  const allSkills = skillCategories.flatMap(category => 
    category.skills.map(skill => ({
      name: skill.name,
      score: skill.score,
      category: category.title
    }))
  );

  const totalScore = allSkills.reduce((sum, skill) => sum + skill.score, 0);
  const maxPossibleScore = allSkills.length * 10;

  // Calculate strengths (scores > 6) and improvement areas (scores 0-3.9) from skill scores ONLY
  // This matches the sample implementation - strengths and improvements are determined by skill scores in frontend
  const strengths = allSkills.filter(skill => skill.score > 6 && skill.score <= 10);
  const improvementAreas = allSkills.filter(skill => skill.score >= 0 && skill.score < 4);
  
  console.log('📊 Strengths & Improvements Separation (Skill Score-Based Only):', {
    allSkillsCount: allSkills.length,
    strengths: strengths.map((s: any) => `${s.name}: ${s.score}`),
    improvementAreas: improvementAreas.map((a: any) => `${a.name}: ${a.score}`),
    strengthsCount: strengths.length,
    improvementsCount: improvementAreas.length,
    averageSkills: allSkills.filter(skill => skill.score >= 4 && skill.score <= 6).map((s: any) => `${s.name}: ${s.score}`)
  });
  
  // Extract other analysis data for additional sections (not for strengths/improvements)
  const finalAnalysisStrengths = analysisStrengths.length > 0 ? analysisStrengths : (technicalSkills?.strengths || []);
  const finalAnalysisImprovementAreas = analysisImprovementAreas.length > 0 ? analysisImprovementAreas : (technicalSkills?.areas_for_improvement || []);
  const detailedFeedback = detailedFeedbackText || technicalSkills?.detailed_feedback || '';
  const recommendations = recommendationsList.length > 0 ? recommendationsList : (technicalSkills?.recommendations || []);
  const displayKeyInsights = keyInsightsList.length > 0 ? keyInsightsList : (technicalSkills?.key_insights || []);
  const displayRiskFlags = riskFlagsList.length > 0 ? riskFlagsList : (technicalSkills?.risk_flags || []);
  
  console.log('📋 Other Analysis Data (For Additional Sections Only):', {
    detailedFeedback: detailedFeedback.substring(0, 100) + '...',
    recommendations,
    keyInsights: displayKeyInsights,
    riskFlags: displayRiskFlags,
    note: 'These are NOT used for strengths/improvements display - those come from skill scores only'
  });

  const handleDownloadPDF = async () => {
    try {
      // Generate the PDF
      const doc = new jsPDF();
      doc.setProperties({
        title: `Interview Report - ${candidateData.name}`,
        subject: 'Interview Performance Analysis',
        author: 'AI Interview Assessment System',
        creator: 'Smart AI Interview Platform'
      });

      // Helper function to add header to each page
      const addHeader = (pageNum: number) => {
        // Header background with gradient effect
        doc.setFillColor(255, 193, 7); // Orange color
        doc.rect(0, 0, 210, 22, 'F');
        
        // Header border
        doc.setDrawColor(255, 140, 0);
        doc.setLineWidth(2);
        doc.rect(0, 0, 210, 22);
        
        // Header text
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("AI Interview Assessment System", 20, 13);
        
        // Page number in header
        doc.setFontSize(10);
        doc.text(`Page ${pageNum}`, 180, 13);
        
        // Reset text color
        doc.setTextColor(0, 0, 0);
      };

      // Helper function to add footer to each page
      const addFooter = (pageNum: number) => {
        // Footer background
        doc.setFillColor(255, 248, 220);
        doc.rect(0, 285, 210, 10, 'F');
        
        // Footer border
        doc.setDrawColor(255, 193, 7);
        doc.setLineWidth(1);
        doc.rect(0, 285, 210, 10);
        
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(128, 128, 128);
        doc.text(`Page ${pageNum}`, 20, 292);
        doc.text("Generated by Smart AI Interview Platform", 120, 292);
      };

      // Helper function to add colored section header
      const addSectionHeader = (title: string, yPos: number) => {
        // Background rectangle with rounded corners effect
        doc.setFillColor(255, 193, 7); // Orange background
        doc.rect(15, yPos - 8, 180, 14, 'F');
        
        // Header border
        doc.setDrawColor(255, 140, 0);
        doc.setLineWidth(1.5);
        doc.rect(15, yPos - 8, 180, 14);
        
        // Header text with shadow effect
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(13);
        doc.setFont("helvetica", "bold");
        doc.text(title, 20, yPos + 3);
        
        // Reset text color
        doc.setTextColor(0, 0, 0);
        return yPos + 16; // Increased return spacing for better separation
      };

      // Helper function to add colored box for content
      const addContentBox = (content: string[], yPos: number, title: string) => {
        const boxHeight = content.length * 7 + 16;
        
        // Box background with gradient effect
        doc.setFillColor(255, 248, 220); // Light orange background
        doc.rect(15, yPos, 180, boxHeight, 'F');
        
        // Box border with enhanced styling
        doc.setDrawColor(255, 193, 7);
        doc.setLineWidth(1.5);
        doc.rect(15, yPos, 180, boxHeight);
        
        // Title with enhanced styling
        doc.setTextColor(255, 140, 0);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(title, 20, yPos + 6);
        
        // Title underline
        doc.setDrawColor(255, 140, 0);
        doc.setLineWidth(0.5);
        doc.line(20, yPos + 7, 190, yPos + 7);
        
        // Content with attractive formatting
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        content.forEach((line, index) => {
          // Check if line contains a colon
          if (line.includes(':')) {
            const colonIndex = line.indexOf(':');
            const beforeColon = line.substring(0, colonIndex + 1);
            const afterColon = line.substring(colonIndex + 1);
            
            // Text before colon in yellow and bold
            doc.setTextColor(255, 193, 7); // Yellow color
            doc.setFont("helvetica", "bold");
            doc.text(beforeColon, 20, yPos + 12 + (index * 7));
            
            // Get width of text before colon to position after colon text
            const beforeColonWidth = doc.getTextWidth(beforeColon);
            
            // Text after colon in different color and font style
            doc.setTextColor(75, 85, 99); // Slate gray color
            doc.setFont("times", "normal"); // Different font style
            doc.text(afterColon, 20 + beforeColonWidth, yPos + 12 + (index * 7));
          } else {
            // Regular text without colon
            doc.setTextColor(75, 85, 99); // Slate gray color
            doc.setFont("times", "normal"); // Different font style
            doc.text(line, 20, yPos + 12 + (index * 7));
          }
        });
        
        return yPos + boxHeight + 8; // Increased spacing after content boxes
      };

      // Helper function to add skill card
      const addSkillCard = (skillName: string, score: number, statement: string, yPos: number) => {
        // Calculate dynamic card height based on statement length
        const maxWidth = 160;
        const lines = doc.splitTextToSize(statement, maxWidth);
        const cardHeight = 16 + (lines.length * 5); // Base height + lines
        
        // Card background with subtle gradient effect
        doc.setFillColor(255, 248, 220);
        doc.rect(15, yPos, 180, cardHeight, 'F');
        
        // Card border with enhanced styling
        doc.setDrawColor(255, 193, 7);
        doc.setLineWidth(1.2);
        doc.rect(15, yPos, 180, cardHeight);
        
        // Skill name (bold and yellow)
        doc.setTextColor(255, 193, 7); // Yellow color
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(skillName, 20, yPos + 6);
        
        // Score badge
        doc.setFillColor(255, 193, 7);
        doc.rect(160, yPos + 2, 30, 8, 'F');
        doc.setDrawColor(255, 140, 0);
        doc.setLineWidth(0.5);
        doc.rect(160, yPos + 2, 30, 8);
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont("helvetica", "bold");
        doc.text(`${score.toFixed(1)}/10`, 165, yPos + 7);
        
        // Statement
        doc.setTextColor(75, 85, 99); // Slate gray color
        doc.setFontSize(8);
        doc.setFont("times", "italic"); // Different font style
        doc.text(lines, 20, yPos + 18);
        
        return yPos + cardHeight + 5; // Increased spacing after skill cards
      };

      // Helper function to add table
      const addTable = (headers: string[], rows: string[][], yPos: number) => {
        const colWidths = [30, 60, 100]; // Question, Evaluation, Remarks
        const rowHeight = 12;
        const tableWidth = colWidths.reduce((sum, width) => sum + width, 0);
        const startX = 15;
        
        // Table header background
        doc.setFillColor(255, 193, 7);
        doc.rect(startX, yPos, tableWidth, rowHeight, 'F');
        
        // Table header text
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        
        let currentX = startX;
        headers.forEach((header, index) => {
          doc.text(header, currentX + 2, yPos + 8);
          currentX += colWidths[index];
        });
        
        // Table rows
        doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "normal");
        
        rows.forEach((row, rowIndex) => {
          const rowY = yPos + rowHeight + (rowIndex * rowHeight);
          
          // Alternate row background
          if (rowIndex % 2 === 0) {
            doc.setFillColor(255, 248, 220);
            doc.rect(startX, rowY, tableWidth, rowHeight, 'F');
          }
          
          // Row border
          doc.setDrawColor(255, 193, 7);
          doc.setLineWidth(0.5);
          doc.rect(startX, rowY, tableWidth, rowHeight);
          
          // Row content
          currentX = startX;
          row.forEach((cell, colIndex) => {
            doc.text(cell, currentX + 2, rowY + 8);
            currentX += colWidths[colIndex];
          });
        });
        
        return yPos + rowHeight + (rows.length * rowHeight) + 10;
      };

      // Helper function to check if new page needed
      const checkNewPage = (requiredSpace: number) => {
        if (yPosition + requiredSpace > 260) {
          doc.addPage();
          currentPage++;
          addHeader(currentPage);
          yPosition = 35;
          return true;
        }
        return false;
      };

      let currentPage = 1;
      let yPosition = 35;

      // Page 1: Introduction and Candidate Details
      addHeader(currentPage);
      
      // // Introduction
      // yPosition += 5; // Add space before first section
      // yPosition = addSectionHeader("Introduction", yPosition);
      // const introContent = [
      //   "Thank you for using our Smart AI Interview Platform!",
      //   "This comprehensive report provides detailed insights into your interview performance,",
      //   "helping you understand your strengths and areas for improvement."
      // ];
      // yPosition = addContentBox(introContent, yPosition, "Thank You Note");

      // Candidate & Interview Details
      yPosition += 8; // Add space before section header
      yPosition = addSectionHeader("i) Candidate & Interview Details", yPosition);
      
      // Create professional candidate details with better formatting
      const candidateDetails = [
        `Candidate Name: ${candidateData.name}`,
        `Interview ID: ${localStorage.getItem('interview_id') || 'N/A'}`,
        `Overall Score: ${candidateData.overallScore}/10`,
        `Duration: ${candidateData.duration}`,
        `Domain: ${candidateData.domain}`,
        `Interview Date: ${new Date().toLocaleDateString()}`
      ];
      
      if (candidateData.domainRank > 0) {
        candidateDetails.push(`Domain Rank: #${candidateData.domainRank}`);
        candidateDetails.push(`Total Candidates in Domain: ${candidateData.totalCandidatesInDomain}`);
        candidateDetails.push(`Domain Percentile: ${candidateData.domainPercentile}%`);
      }
      
      yPosition = addContentBox(candidateDetails, yPosition, "Interview Information");

      // Behavioral & Verbal Skill Analysis
      yPosition += 8; // Add space before section header
      yPosition = addSectionHeader("ii) Behavioral & Verbal Skill Analysis", yPosition);
      
      const getGenericStatement = (skillName: string, score: number) => {
        const statements: { [key: string]: { [key: string]: string } } = {
          "English Vocabulary": {
            excellent: "Range, Relevance and Words used are excellent",
            moderate: "Range, Relevance and Words used are moderate",
            poor: "Range, Relevance and Words used are not satisfactory"
          },
          "English Grammar": {
            excellent: "Accuracy, Structure and Rules are excellent",
            moderate: "Accuracy, Structure and Rules are moderate",
            poor: "Accuracy, Structure and Rules are not satisfactory"
          },
          "English Pronunciation": {
            excellent: "Clarity, Articulation and Flow are excellent",
            moderate: "Clarity, Articulation and Flow are moderate",
            poor: "Clarity, Articulation and Flow are not satisfactory"
          },
          "Diction": {
            excellent: "Word Choice, Precision and Impact are excellent",
            moderate: "Word Choice, Precision and Impact are moderate",
            poor: "Word Choice, Precision and Impact are not satisfactory"
          },
          "Communication Clarity": {
            excellent: "Message Delivery and Structure are excellent",
            moderate: "Message Delivery and Structure are moderate",
            poor: "Message Delivery and Structure are not satisfactory"
          },
          "Voice Intonation": {
            excellent: "Variation, Expressiveness and Engagement are excellent",
            moderate: "Variation, Expressiveness and Engagement are moderate",
            poor: "Variation, Expressiveness and Engagement are not satisfactory"
          },
          "Tone": {
            excellent: "Consistency, Appropriateness and Quality are excellent",
            moderate: "Consistency, Appropriateness and Quality are moderate",
            poor: "Consistency, Appropriateness and Quality are not satisfactory"
          },
          "Pitch": {
            excellent: "Control, Variation and Presence are excellent",
            moderate: "Control, Variation and Presence are moderate",
            poor: "Control, Variation and Presence are not satisfactory"
          },
          "Rhythm": {
            excellent: "Pacing, Flow and Naturalness are excellent",
            moderate: "Pacing, Flow and Naturalness are moderate",
            poor: "Pacing, Flow and Naturalness are not satisfactory"
          },
          "Professional Attire": {
            excellent: "Standards, Appropriateness and Presentation are excellent",
            moderate: "Standards, Appropriateness and Presentation are moderate",
            poor: "Standards, Appropriateness and Presentation are not satisfactory"
          },
          "Body Posture": {
            excellent: "Confidence, Presence and Professionalism are excellent",
            moderate: "Confidence, Presence and Professionalism are moderate",
            poor: "Confidence, Presence and Professionalism are not satisfactory"
          },
          "Eye Contact": {
            excellent: "Consistency, Engagement and Trust are excellent",
            moderate: "Consistency, Engagement and Trust are moderate",
            poor: "Consistency, Engagement and Trust are not satisfactory"
          },
          "Confidence & Presence": {
            excellent: "Overall Demeanor and Leadership are excellent",
            moderate: "Overall Demeanor and Leadership are moderate",
            poor: "Overall Demeanor and Leadership are not satisfactory"
          },
          "Problem Solving": {
            excellent: "Analytical Thinking and Creativity are excellent",
            moderate: "Analytical Thinking and Creativity are moderate",
            poor: "Analytical Thinking and Creativity are not satisfactory"
          },
          "Analytical Thinking": {
            excellent: "Logical Reasoning and Decision Making are excellent",
            moderate: "Logical Reasoning and Decision Making are moderate",
            poor: "Logical Reasoning and Decision Making are not satisfactory"
          },
          "Cognitive & Composure": {
            excellent: "Mental Resilience and Focus are excellent",
            moderate: "Mental Resilience and Focus are moderate",
            poor: "Mental Resilience and Focus are not satisfactory"
          },
          "Domain Knowledge": {
            excellent: "Technical domain expertise and depth of knowledge are excellent",
            moderate: "Technical domain expertise and depth of knowledge are moderate",
            poor: "Technical domain expertise and depth of knowledge are not satisfactory"
          },
          "Practical Application": {
            excellent: "Application of theoretical knowledge in practice is excellent",
            moderate: "Application of theoretical knowledge in practice is moderate",
            poor: "Application of theoretical knowledge in practice is not satisfactory"
          },
          "Industry Standards": {
            excellent: "Understanding of industry practices and standards are excellent",
            moderate: "Understanding of industry practices and standards are moderate",
            poor: "Understanding of industry practices and standards are not satisfactory"
          }
        };

        const skillStatements = statements[skillName];
        if (!skillStatements) return "Performance assessment is moderate";

        if (score >= 7) return skillStatements.excellent;
        if (score >= 4) return skillStatements.moderate;
        return skillStatements.poor;
      };
      
      // Add individual skill cards
      allSkills.forEach((skill, index) => {
        // Check if we need a new page (each card needs ~40 units of space)
        if (checkNewPage(40)) {
          // New page added, continue
        }
        
        const statement = getGenericStatement(skill.name, skill.score);
        yPosition = addSkillCard(skill.name, skill.score, statement, yPosition);
      });

      // Add minimal space before next section to prevent overlapping
      yPosition += 8;
      
      // Check if we need a new page
      if (yPosition > 240) {
        doc.addPage();
        currentPage++;
        addHeader(currentPage);
        yPosition = 35;
      }

  // Technical Skill Analysis (concise) + Detailed Technical Analysis Section
  if (technicalSkills && Object.keys(technicalSkills).length > 0) {
        yPosition += 8; // Add space before section header
        yPosition = addSectionHeader("iii) Technical Skill Analysis", yPosition);
        
        const technicalDetails = [
          `Applied Role: ${technicalSkills.applied_role || 'N/A'}`,
          `Overall Score: ${technicalSkills.overall_score || 0}/10`,
          `Overall Level: ${technicalSkills.overall_level || 'N/A'}`,
          `Total Questions: ${technicalSkills.total_evaluated_questions || 0}`,
          `Questions Answered: ${technicalSkills.total_answered_questions || 0}`
        ];
        
        yPosition = addContentBox(technicalDetails, yPosition, "Technical Assessment Summary");
        
        // Question-wise analysis in improved format
        if (technicalSkills.question_levels) {
          const getRemarks = (level: string) => {
            switch(level) {
              case 'Good': return 'Excellent understanding and clear communication of concepts.';
              case 'Moderate': return 'Good grasp of fundamentals with room for improvement in depth.';
              case 'Satisfactory': return 'Basic understanding demonstrated with some gaps in knowledge.';
              case 'Not Satisfactory': return 'Limited understanding and needs significant improvement.';
              default: return 'Basic understanding demonstrated with some gaps in knowledge.';
            }
          };
          
          // Create individual question cards for better formatting
          Object.entries(technicalSkills.question_levels).forEach(([questionNum, level]: [string, any]) => {
            if (checkNewPage(35)) {
              // New page added, continue
            }
            
            const remarks = getRemarks(level);
            const cardHeight = 30;
            
            // Question card background
            doc.setFillColor(255, 248, 220);
            doc.rect(15, yPosition, 180, cardHeight, 'F');
            
            // Question card border
            doc.setDrawColor(255, 193, 7);
            doc.setLineWidth(1);
            doc.rect(15, yPosition, 180, cardHeight);
            
            // Question number (yellow and bold)
            doc.setTextColor(255, 193, 7);
            doc.setFontSize(11);
            doc.setFont("helvetica", "bold");
            doc.text(`Question ${questionNum}:`, 20, yPosition + 8);
            
            // Evaluation (yellow and bold)
            doc.setTextColor(255, 193, 7);
            doc.setFontSize(10);
            doc.setFont("helvetica", "bold");
            doc.text(`Evaluation: ${level}`, 20, yPosition + 18);
            
            // Remarks (different color and font style)
            doc.setTextColor(75, 85, 99); // Slate gray color
            doc.setFontSize(9);
            doc.setFont("times", "italic"); // Different font style
            const maxWidth = 160;
            const remarkLines = doc.splitTextToSize(`Remarks: ${remarks}`, maxWidth);
            doc.text(remarkLines, 20, yPosition + 25);
            
            yPosition += cardHeight + 5;
          });
        }
      }

      // Check if we need a new page
      if (yPosition > 240) {
        doc.addPage();
        currentPage++;
        addHeader(currentPage);
        yPosition = 35;
      }

      // Strengths
      if (strengths.length > 0) {
        yPosition += 8; // Add space before section header
        yPosition = addSectionHeader("iv) You can excel in (Strengths)", yPosition);
        
        // Add individual strength cards with generic statements
        strengths.forEach((strength: any) => {
          if (checkNewPage(30)) {
            // New page added, continue
          }
          
          const strengthStatements: { [key: string]: string } = {
            "English Vocabulary": "Your vocabulary demonstrates excellent command of language with precise word selection. This strong foundation enhances your professional communication effectiveness.",
            "English Grammar": "Your grammar usage shows exceptional accuracy and consistency in sentence structure. This linguistic precision reflects your attention to detail and professionalism.",
            "English Pronunciation": "Your pronunciation is clear and articulate, making your speech easily understandable. This clarity significantly improves your communication impact and professional presence.",
            "Diction": "Your word choice and articulation demonstrate sophisticated language skills. This refined diction elevates your professional communication and conveys expertise effectively.",
            "Communication Clarity": "Your message delivery is exceptionally clear and well-structured. This clarity ensures your ideas are conveyed effectively and professionally to any audience.",
            "Voice Intonation": "Your voice intonation shows excellent variation and expressiveness. This dynamic vocal delivery keeps your audience engaged and enhances message impact.",
            "Tone": "Your tone is consistently professional and appropriate for the context. This vocal quality creates a positive impression and builds trust with your audience.",
            "Pitch": "Your pitch control demonstrates excellent vocal management and confidence. This controlled delivery enhances your professional presence and communication effectiveness.",
            "Rhythm": "Your speech rhythm is well-paced and natural, making your delivery engaging. This rhythmic flow improves audience comprehension and maintains attention.",
            "Professional Attire": "Your professional attire demonstrates excellent understanding of workplace standards. This attention to appearance reflects your professionalism and respect for the environment.",
            "Body Posture": "Your body posture conveys confidence and professionalism throughout the interaction. This strong presence enhances your credibility and professional image.",
            "Eye Contact": "Your eye contact is consistent and appropriate, showing confidence and engagement. This non-verbal skill builds trust and demonstrates active listening.",
            "Confidence & Presence": "Your overall presence exudes confidence and professionalism. This strong demeanor creates a positive impression and enhances your leadership potential.",
            "Problem Solving": "Your problem-solving approach demonstrates excellent analytical thinking and creativity. This skill shows your ability to handle complex challenges effectively.",
            "Analytical Thinking": "Your analytical thinking shows exceptional logical reasoning and systematic approach. This cognitive strength enables you to make well-informed decisions.",
            "Cognitive & Composure": "Your cognitive composure under pressure demonstrates excellent mental resilience. This stability allows you to perform consistently in challenging situations.",
            "Domain Knowledge": "Your technical domain expertise shows exceptional depth and breadth of knowledge. This strong foundation enables you to tackle complex technical challenges with confidence and authority.",
            "Practical Application": "Your practical application of theoretical knowledge shows excellent understanding and implementation skills. This ability to bridge theory and practice is essential for technical success.",
            "Industry Standards": "Your understanding of industry practices and standards demonstrates excellent professional awareness. This knowledge ensures your work meets and exceeds industry expectations."
          };
          
          const statement = strengthStatements[strength.name] || "You excel in this area with strong performance and professional competence.";
          yPosition = addSkillCard(strength.name, strength.score, statement, yPosition);
        });
      }

      // Add proper spacing after strengths section to prevent overlapping
      if (strengths.length > 0) {
        yPosition += 12; // Increased spacing for better separation
      }

      // Areas of Improvement
      if (improvementAreas.length > 0) {
        // Check if we need a new page before adding the section header
        if (yPosition > 220) {
          doc.addPage();
          currentPage++;
          addHeader(currentPage);
          yPosition = 35;
        }
        yPosition += 8; // Add space before section header
        yPosition = addSectionHeader("v) Areas of Improvement", yPosition);
        
                // Add individual improvement cards with generic statements
      improvementAreas.forEach((area: any) => {
          if (checkNewPage(40)) {
            // New page added, continue
          }
          
          const improvementStatements: { [key: string]: string } = {
            "English Vocabulary": "Your vocabulary needs expansion to enhance professional communication. Focus on learning industry-specific terms and advanced vocabulary to improve your expression.",
            "English Grammar": "Grammar accuracy requires attention to improve professional communication. Practice sentence structure and grammar rules to enhance clarity and professionalism.",
            "English Pronunciation": "Pronunciation clarity needs improvement for better communication. Practice speaking exercises and consider pronunciation training to enhance understanding.",
            "Diction": "Word choice and articulation need refinement for professional communication. Focus on selecting precise words and improving articulation for better impact.",
            "Communication Clarity": "Message clarity requires improvement for effective communication. Practice structuring your thoughts and delivering clear, concise messages.",
            "Voice Intonation": "Voice intonation needs variation to maintain audience engagement. Practice dynamic vocal delivery to enhance message impact and interest.",
            "Tone": "Tone consistency needs improvement for professional communication. Work on maintaining appropriate tone throughout your interactions.",
            "Pitch": "Pitch control requires development for better vocal presence. Practice pitch variation and control to enhance your professional delivery.",
            "Rhythm": "Speech rhythm needs improvement for better flow and engagement. Practice pacing and rhythm to maintain audience attention and comprehension.",
            "Professional Attire": "Professional attire needs attention to meet workplace standards. Focus on appropriate dressing to reflect professionalism and respect.",
            "Body Posture": "Body posture requires improvement to convey confidence. Practice maintaining upright posture and professional body language.",
            "Eye Contact": "Eye contact consistency needs development for better engagement. Practice maintaining appropriate eye contact to build trust and show active listening.",
            "Confidence & Presence": "Overall presence needs strengthening to project confidence. Work on body language, voice projection, and professional demeanor.",
            "Problem Solving": "Problem-solving approach needs development for better analytical thinking. Practice structured problem-solving methods and creative thinking techniques.",
            "Analytical Thinking": "Analytical thinking requires improvement for better decision-making. Focus on logical reasoning and systematic analysis approaches.",
            "Cognitive & Composure": "Cognitive composure under pressure needs development. Practice stress management and maintaining focus in challenging situations.",
            "Domain Knowledge": "Technical domain expertise needs expansion to enhance professional competence. Focus on deepening your knowledge in core areas and staying updated with industry trends.",
            "Practical Application": "Application of theoretical knowledge in practice needs improvement for better implementation. Focus on bridging the gap between theory and real-world application.",
            "Industry Standards": "Understanding of industry practices and standards needs improvement for professional awareness. Study industry best practices and stay updated with current standards."
          };
          
          const statement = improvementStatements[area.name] || "This area requires focused improvement to enhance your professional performance.";
          yPosition = addSkillCard(area.name, area.score, statement, yPosition);
        });
      }

      // Add Key Insights section to PDF
      if (displayKeyInsights.length > 0) {
        yPosition += 8; // Add space before section header
        yPosition = addSectionHeader("vi) Key Insights", yPosition);
        
        displayKeyInsights.forEach((insight: string, index: number) => {
          if (checkNewPage(30)) {
            // New page added, continue
          }
          
          // Add insight item
          doc.setFontSize(12);
          doc.setFont("helvetica", "bold");
          const insightTitle = `Insight ${index + 1}:`;
          doc.text(insightTitle, 20, yPosition);
          yPosition += 6;
          
          // Add insight content
          doc.setFontSize(11);
          doc.setFont("helvetica", "normal");
          const splitInsight = doc.splitTextToSize(insight, 170);
          doc.text(splitInsight, 20, yPosition);
          yPosition += splitInsight.length * 5 + 8;
        });
      }

      // Add Detailed Section Summaries to PDF
      if (Object.keys(sectionSummaries).length > 0) {
        yPosition += 8; // Add space before section header
        yPosition = addSectionHeader("vii) Detailed Analysis Summaries", yPosition);
        
        // Audio Analysis Summary
        if (sectionSummaries.audio_analysis_summary) {
          if (checkNewPage(40)) {
            // New page added, continue
          }
          
          doc.setFontSize(12);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(34, 197, 94); // Green color
          doc.text("🎤 Audio Analysis Summary:", 20, yPosition);
          yPosition += 6;
          
          doc.setFontSize(11);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(0, 0, 0); // Black color
          const splitAudio = doc.splitTextToSize(sectionSummaries.audio_analysis_summary, 170);
          doc.text(splitAudio, 20, yPosition);
          yPosition += splitAudio.length * 5 + 12;
        }
        
        // Speech to Text Analysis Summary
        if (sectionSummaries.speech_to_text_analysis_summary) {
          if (checkNewPage(40)) {
            // New page added, continue
          }
          
          doc.setFontSize(12);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(59, 130, 246); // Blue color
          doc.text("💬 Communication & Cognitive Analysis Summary:", 20, yPosition);
          yPosition += 6;
          
          doc.setFontSize(11);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(0, 0, 0); // Black color
          const splitSpeech = doc.splitTextToSize(sectionSummaries.speech_to_text_analysis_summary, 170);
          doc.text(splitSpeech, 20, yPosition);
          yPosition += splitSpeech.length * 5 + 12;
        }
        
        // Behavioral Analysis Summary
        if (sectionSummaries.behavioral_analysis_summary) {
          if (checkNewPage(40)) {
            // New page added, continue
          }
          
          doc.setFontSize(12);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(249, 115, 22); // Orange color
          doc.text("👥 Behavioral Analysis Summary:", 20, yPosition);
          yPosition += 6;
          
          doc.setFontSize(11);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(0, 0, 0); // Black color
          const splitBehavioral = doc.splitTextToSize(sectionSummaries.behavioral_analysis_summary, 170);
          doc.text(splitBehavioral, 20, yPosition);
          yPosition += splitBehavioral.length * 5 + 12;
        }
        
        // Technical Analysis Summary
        if (sectionSummaries.technical_analysis_summary) {
          if (checkNewPage(40)) {
            // New page added, continue
          }
          
          doc.setFontSize(12);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(147, 51, 234); // Purple color
          doc.text("💻 Technical Analysis Summary:", 20, yPosition);
          yPosition += 6;
          
          doc.setFontSize(11);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(0, 0, 0); // Black color
          const splitTechnical = doc.splitTextToSize(sectionSummaries.technical_analysis_summary, 170);
          doc.text(splitTechnical, 20, yPosition);
          yPosition += splitTechnical.length * 5 + 12;
        }
      }

      // Add Risk Flags section to PDF
      if (displayRiskFlags.length > 0) {
        yPosition += 8; // Add space before section header
        yPosition = addSectionHeader("viii) Risk Flags", yPosition);
        
        displayRiskFlags.forEach((risk: string, index: number) => {
          if (checkNewPage(30)) {
            // New page added, continue
          }
          
          // Add risk flag item with warning symbol
          doc.setFontSize(12);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(184, 134, 11); // Amber color
          const riskTitle = `⚠️ Risk Flag ${index + 1}:`;
          doc.text(riskTitle, 20, yPosition);
          yPosition += 6;
          
          // Add risk content
          doc.setFontSize(11);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(120, 113, 108); // Dark gray
          const splitRisk = doc.splitTextToSize(risk, 170);
          doc.text(splitRisk, 20, yPosition);
          yPosition += splitRisk.length * 5 + 8;
          
          // Reset text color
          doc.setTextColor(0, 0, 0);
        });
      }

      // Add footer to all pages
      for (let i = 1; i <= currentPage; i++) {
        doc.setPage(i);
        addFooter(i);
      }
      
      // Convert PDF to blob for API submission
      const pdfBlob = doc.output('blob');
      const fileName = `Interview_Report_${candidateData.name}_${new Date().toISOString().split('T')[0]}.pdf`;

      // Upload report to backend using centralized API service
      try {
        const sessionId = localStorage.getItem('interview_id');
        const body = `Please find the interview report for ${candidateData.name} attached.`;
        
        if (sessionId) {
          console.log('📤 Uploading report to backend via direct API call...');
          const uploadResult = await apiService.uploadReport(sessionId, pdfBlob, fileName);

          if (uploadResult.success) {
            console.log('✅ Report successfully sent to backend');
          } else {
            console.error('❌ Failed to send report to backend:', uploadResult.error);
          }
        } else {
          console.warn('⚠️ No session_id found in localStorage');
        }
      } catch (apiError) {
        console.error('❌ Error uploading report:', apiError);
      }

      const sessionId = localStorage.getItem("interview_id") as string;
      const email = localStorage.getItem("email") as string;
      const body = `Please find the interview report for ${candidateData.name} attached.`;

      console.log("📧 Sending report email...");
    const emailResult = await apiService.emailReport(email, sessionId, body);

    if (emailResult.success) {
      console.log("✅ Report emailed successfully");
    } else {
      console.error("❌ Failed to send report email:", emailResult.error);
    }
      
      // Save the PDF to user's device
      doc.save(fileName);

    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 p-8 relative overflow-hidden">
      {/* Floating Return to Dashboard Button */}
      <div className="fixed top-6 left-6 z-50">
        <button
          onClick={handleReturnToDashboard}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-xl shadow-2xl border border-yellow-400 transition-all duration-300 hover:shadow-3xl hover:scale-105 font-semibold text-sm uppercase tracking-wide backdrop-blur-sm"
          style={{
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15), 0 4px 10px rgba(0, 0, 0, 0.1)',
          }}
        >
          <ArrowLeft className="w-5 h-5" />
          Return to Dashboard
        </button>
      </div>
      
      {/* Enhanced background with multiple gradient layers */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-100/30 via-yellow-100/20 to-orange-200/30"></div>
      <div className="absolute inset-0 bg-gradient-to-tr from-yellow-100/20 via-orange-100/10 to-yellow-200/20"></div>
      <div className="absolute inset-0 bg-gradient-to-bl from-orange-200/10 via-yellow-100/10 to-orange-100/20"></div>
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <ReportHeader
          candidateName={candidateData.name}
          candidateImage={candidateData.image}
          overallScore={candidateData.overallScore}
          duration={candidateData.duration}
          domain={candidateData.domain}
          domainRank={candidateData.domainRank}
          totalCandidatesInDomain={candidateData.totalCandidatesInDomain}
          domainPercentile={candidateData.domainPercentile}
          interviewId={candidateData.interviewId}
          isDomainBased={isDomainBased}
          strengths={strengths}
          improvementAreas={improvementAreas}
          isPaidVersion={isPaidVersion}
          onDownloadPDF={handleDownloadPDF}
          onDownloadCSV={() => console.log('CSV download not implemented')}
        />

        <PerformanceSection 
          categories={skillCategories}
          isPaidVersion={isPaidVersion}
        />

        {/* Blur wrapper for free trial - everything after first 4 skills */}
        <div className={`${!isPaidVersion ? 'relative' : ''}`}>
          {/* Blur overlay for free trial */}
          {!isPaidVersion && (
            <div className="absolute inset-0 backdrop-blur-md bg-white/30 z-10 flex items-center justify-center rounded-2xl">
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-8 py-6 rounded-2xl shadow-2xl text-center border-4 border-white">
                <h3 className="text-2xl font-bold mb-2">🔒 Upgrade to View Full Report</h3>
                <p className="text-lg mb-4">Get complete analysis with detailed insights</p>
                <button 
                  onClick={() => {
                    // Change to paid mode in localStorage
                    localStorage.setItem('interviewMode', 'paid');
                    console.log('✅ Upgraded to paid mode');
                    
                    // Update state to remove blur and show full report
                    setIsPaidVersion(true);
                  }}
                  className="bg-white text-orange-600 font-bold px-6 py-3 rounded-full hover:bg-orange-50 transition-all hover:scale-105"
                >
                  Upgrade Now
                </button>
              </div>
            </div>
          )}

          {/* Technical Skill Analysis Section */}
          {technicalSkills && technicalSkills.technical_skills && (
          <div className="mt-10">
            <div className="bg-gradient-to-br from-orange-200 via-yellow-200 to-orange-300 rounded-2xl shadow-2xl border-4 border-orange-500 p-8">
              <h2 className="text-2xl font-extrabold text-orange-900 mb-6 flex items-center gap-3" style={{textShadow: '0 2px 8px #f59e0b'}}>
                <span className="inline-flex items-center justify-center w-10 h-10 bg-orange-300 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="#f59e0b" className="w-8 h-8">
                    <circle cx="12" cy="12" r="10" stroke="#f59e0b" strokeWidth="2" fill="#fed7aa" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h8M8 16h8" stroke="#f59e0b" strokeWidth="2" />
                  </svg>
                </span>
                Technical Skill Analysis
              </h2>
              
              {/* Technical Summary */}
              {technicalSkills.technical_skills?.technical_summary && (
                <div className="mb-6 p-4 bg-orange-50 rounded-lg border-2 border-orange-200">
                  <h3 className="text-lg font-bold text-orange-900 mb-2">Technical Summary</h3>
                  <p className="text-orange-800">{technicalSkills.technical_skills?.technical_summary}</p>
                </div>
              )}

              {/* Key Findings */}
              {technicalSkills.technical_skills?.key_findings && technicalSkills.technical_skills.key_findings.length > 0 && (
                <div className="mb-6 p-4 bg-orange-50 rounded-lg border-2 border-orange-200">
                  <h3 className="text-lg font-bold text-orange-900 mb-2">Key Findings</h3>
                  <ul className="list-disc list-inside text-orange-800 space-y-1">
                    {technicalSkills.technical_skills?.key_findings.map((finding: string, index: number) => (
                      <li key={index}>{finding}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technical Strengths and Weaknesses */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Technical Strengths */}
                {technicalSkills.technical_skills?.technical_strengths && technicalSkills.technical_skills.technical_strengths.length > 0 && (
                  <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200">
                    <h3 className="text-lg font-bold text-green-900 mb-2">Technical Strengths</h3>
                    <ul className="list-disc list-inside text-green-800 space-y-1">
                      {technicalSkills.technical_skills?.technical_strengths.map((strength: string, index: number) => (
                        <li key={index}>{strength}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Technical Weaknesses */}
                {technicalSkills.technical_skills?.technical_weaknesses && technicalSkills.technical_skills.technical_weaknesses.length > 0 && (
                  <div className="p-4 bg-red-50 rounded-lg border-2 border-red-200">
                    <h3 className="text-lg font-bold text-red-900 mb-2">Areas for Technical Improvement</h3>
                    <ul className="list-disc list-inside text-red-800 space-y-1">
                      {technicalSkills.technical_skills?.technical_weaknesses.map((weakness: string, index: number) => (
                        <li key={index}>{weakness}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Assessment Metadata */}
              {technicalSkills.technical_skills?.assessment_metadata && (
                <div className="mb-6 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <h3 className="text-lg font-bold text-blue-900 mb-2">Assessment Details</h3>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    {technicalSkills.technical_skills?.assessment_metadata?.focus_areas && (
                      <div>
                        <strong className="text-blue-900">Focus Areas:</strong>
                        <ul className="list-disc list-inside text-blue-800 mt-1">
                          {technicalSkills.technical_skills?.assessment_metadata?.focus_areas.map((area: string, index: number) => (
                            <li key={index}>{area}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {technicalSkills.technical_skills?.assessment_metadata?.evaluation_criteria && (
                      <div>
                        <strong className="text-blue-900">Evaluation Criteria:</strong>
                        <ul className="list-disc list-inside text-blue-800 mt-1">
                          {technicalSkills.technical_skills?.assessment_metadata?.evaluation_criteria.map((criteria: string, index: number) => (
                            <li key={index}>{criteria}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {technicalSkills.technical_skills?.assessment_metadata?.difficulty_level && (
                      <div>
                        <strong className="text-blue-900">Difficulty Level:</strong>
                        <p className="text-blue-800 mt-1">{technicalSkills.technical_skills?.assessment_metadata?.difficulty_level}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Overall Technical Score & Grade */}
              <div className="mt-10 flex flex-col items-center">
                <div className="text-2xl font-extrabold text-orange-900 mb-2 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-8 h-8 bg-orange-300 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="#f59e0b" className="w-6 h-6">
                      <circle cx="12" cy="12" r="10" stroke="#f59e0b" strokeWidth="2" fill="#fed7aa" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h8" stroke="#f59e0b" strokeWidth="2" />
                    </svg>
                  </span>
                  Overall Technical Score
                </div>
                <div className="inline-block bg-gradient-to-r from-orange-200 via-orange-300 to-orange-400 text-orange-900 font-extrabold px-12 py-6 rounded-full shadow-2xl text-3xl border-4 border-orange-500 mb-2">
                  {technicalSkills.technical_skills?.overall_score || 0} / 10
                </div>
                <div className="mt-2 text-xl font-extrabold text-orange-700 flex items-center gap-2">
                  <span className="inline-block px-5 py-2 rounded-full bg-orange-300 text-orange-900 font-bold shadow border-2 border-orange-400">
                    Grade: {technicalSkills.technical_skills?.overall_level || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <ChartsSection 
          skillsData={allSkills}
          totalScore={totalScore}
          maxPossibleScore={maxPossibleScore}
        />



      

        {/* Detailed Technical Analysis Section intentionally removed */}

        {/* Strength Section */}
        <div className="mt-10">
          <StrengthSection strengths={strengths} />
        </div>

        {/* Improvement Recommendations Section */}
        <div className="mt-10">
        <ImprovementSuggestions 
            improvementAreas={improvementAreas}
        />
        </div>

        {/* Professional Presentation Analysis Section */}
        {technicalSkills && technicalSkills.attire_analysis && (
          <div className="mt-10">
            <div className="bg-gradient-to-br from-teal-200 via-cyan-200 to-teal-300 rounded-2xl shadow-2xl border-4 border-teal-500 p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-extrabold text-teal-900 flex items-center gap-3" style={{textShadow: '0 2px 8px #0d9488'}}>
                  <span className="inline-flex items-center justify-center w-10 h-10 bg-teal-300 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="#0d9488" className="w-8 h-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </span>
                  Professional Presentation Analysis
                </h2>
                <button
                  onClick={() => setShowProfessionalPresentation(!showProfessionalPresentation)}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors duration-200 font-medium"
                >
                  <span>{showProfessionalPresentation ? 'Hide' : 'Show'}</span>
                  <svg 
                    className={`w-4 h-4 transition-transform duration-200 ${showProfessionalPresentation ? 'rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>

              {/* Content - only show when toggle is on */}
              {showProfessionalPresentation && (
                <>
                  {/* Detailed Feedback for Each Area */}
                  <div className="mb-6 grid md:grid-cols-3 gap-4">
                {/* Attire Feedback */}
                {technicalSkills.attire_analysis.attire_feedback && (
                  <div className="p-4 bg-teal-50 rounded-lg border-2 border-teal-200">
                    <h3 className="text-lg font-bold text-teal-900 mb-2">👔 Attire Analysis ({technicalSkills.attire_analysis.attire_score || 0}/10)</h3>
                    <p className="text-teal-800 text-sm">{technicalSkills.attire_analysis.attire_feedback}</p>
                  </div>
                )}

                {/* Body Posture Feedback */}
                {technicalSkills.attire_analysis.body_posture_feedback && (
                  <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                    <h3 className="text-lg font-bold text-blue-900 mb-2">🏋️ Body Posture Analysis ({technicalSkills.attire_analysis.body_posture_score || 0}/10)</h3>
                    <p className="text-blue-800 text-sm">{technicalSkills.attire_analysis.body_posture_feedback}</p>
                  </div>
                )}

                {/* Eye Contact Feedback */}
                {technicalSkills.attire_analysis.eye_contact_feedback && (
                  <div className="p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                    <h3 className="text-lg font-bold text-purple-900 mb-2">👁️ Eye Contact Analysis ({technicalSkills.attire_analysis.eye_contact_score || 0}/10)</h3>
                    <p className="text-purple-800 text-sm">{technicalSkills.attire_analysis.eye_contact_feedback}</p>
                  </div>
                )}
              </div>

              {/* Legacy Overall Feedback (fallback) */}
              {technicalSkills.attire_analysis.feedback && !technicalSkills.attire_analysis.attire_feedback && (
                <div className="mb-6 p-4 bg-teal-50 rounded-lg border-2 border-teal-200">
                  <h3 className="text-lg font-bold text-teal-900 mb-2">Overall Feedback</h3>
                  <p className="text-teal-800">{technicalSkills.attire_analysis.feedback}</p>
                </div>
              )}

              {/* Start and End Analysis */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Start Analysis */}
                {technicalSkills.attire_analysis.start_analysis && (
                  <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                    <h3 className="text-lg font-bold text-blue-900 mb-2">Start of Interview</h3>
                    <p className="text-blue-800 text-sm">{technicalSkills.attire_analysis.start_analysis}</p>
                  </div>
                )}

                {/* End Analysis */}
                {technicalSkills.attire_analysis.end_analysis && (
                  <div className="p-4 bg-indigo-50 rounded-lg border-2 border-indigo-200">
                    <h3 className="text-lg font-bold text-indigo-900 mb-2">End of Interview</h3>
                    <p className="text-indigo-800 text-sm">{technicalSkills.attire_analysis.end_analysis}</p>
                  </div>
                )}
              </div>

                  {/* Comparison */}
                  {technicalSkills.attire_analysis.comparison && (
                    <div className="mb-6 p-4 bg-yellow-50 rounded-lg border-2 border-yellow-200">
                      <h3 className="text-lg font-bold text-yellow-900 mb-2">Comparison Analysis</h3>
                      <p className="text-yellow-800">{technicalSkills.attire_analysis.comparison}</p>
                    </div>
                  )}
                </>
              )}

            </div>
          </div>
        )}





        {/* Additional Insights Section */}
        {technicalSkills && (technicalSkills.report_overview || technicalSkills.key_insights || technicalSkills.risk_flags) && (
          <div className="mt-10">
            <div className="bg-gradient-to-br from-purple-200 via-indigo-200 to-purple-300 rounded-2xl shadow-2xl border-4 border-purple-500 p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-extrabold text-purple-900 flex items-center gap-3" style={{textShadow: '0 2px 8px #8b5cf6'}}>
                  <span className="inline-flex items-center justify-center w-10 h-10 bg-purple-300 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="#8b5cf6" className="w-8 h-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </span>
                  Additional Insights & Analysis
                </h2>
                <button
                  onClick={() => setShowAdditionalInsights(!showAdditionalInsights)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors duration-200 font-medium"
                >
                  <span>{showAdditionalInsights ? 'Hide' : 'Show'}</span>
                  <svg 
                    className={`w-4 h-4 transition-transform duration-200 ${showAdditionalInsights ? 'rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>

              {/* Content - only show when toggle is on */}
              {showAdditionalInsights && (
                <>
                  {/* Executive Summary */}
                  {technicalSkills.report_overview?.executive_summary && (
                <div className="mb-6 p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                  <h3 className="text-lg font-bold text-purple-900 mb-2">Executive Summary</h3>
                  <p className="text-purple-800">{technicalSkills.report_overview.executive_summary}</p>
                  {technicalSkills.report_overview.overall_rating_label && (
                    <div className="mt-3">
                      <span className="inline-block px-4 py-2 rounded-full bg-purple-300 text-purple-900 font-bold shadow border-2 border-purple-400">
                        Overall Rating: {technicalSkills.report_overview.overall_rating_label}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Key Insights and Risk Flags */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Key Insights */}
                {technicalSkills.key_insights && technicalSkills.key_insights.length > 0 && (
                  <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                    <h3 className="text-lg font-bold text-blue-900 mb-2">Key Insights</h3>
                    <ul className="list-disc list-inside text-blue-800 space-y-1">
                      {technicalSkills.key_insights.map((insight: string, index: number) => (
                        <li key={index}>{insight}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Risk Flags */}
                {technicalSkills.risk_flags && technicalSkills.risk_flags.length > 0 && (
                  <div className="p-4 bg-red-50 rounded-lg border-2 border-red-200">
                    <h3 className="text-lg font-bold text-red-900 mb-2">Risk Flags</h3>
                    <ul className="list-disc list-inside text-red-800 space-y-1">
                      {technicalSkills.risk_flags.map((risk: string, index: number) => (
                        <li key={index}>{risk}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Detailed Feedback */}
              {technicalSkills.detailed_feedback && (
                <div className="mt-6 p-4 bg-indigo-50 rounded-lg border-2 border-indigo-200">
                  <h3 className="text-lg font-bold text-indigo-900 mb-2">Detailed Feedback</h3>
                  <p className="text-indigo-800">{technicalSkills.detailed_feedback}</p>
                </div>
              )}

              {/* Recommendations */}
              {(technicalSkills.recommendations && technicalSkills.recommendations.length > 0) || technicalSkills.attire_analysis?.recommendations ? (
                <div className="mt-6 p-4 bg-green-50 rounded-lg border-2 border-green-200">
                  <h3 className="text-lg font-bold text-green-900 mb-2">Recommendations</h3>
                  
                  {/* General Recommendations */}
                  {technicalSkills.recommendations && technicalSkills.recommendations.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-md font-semibold text-green-800 mb-2">General Recommendations</h4>
                      <ul className="list-disc list-inside text-green-800 space-y-1">
                        {technicalSkills.recommendations.map((recommendation: string, index: number) => (
                          <li key={index}>{recommendation}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Professional Presentation Recommendations */}
                  {technicalSkills.attire_analysis?.recommendations && (
                    <div>
                      <h4 className="text-md font-semibold text-green-800 mb-2">Professional Presentation Recommendations</h4>
                      <p className="text-green-800">{technicalSkills.attire_analysis.recommendations}</p>
                    </div>
                  )}
                </div>
              ) : null}
                </>
              )}

            </div>
          </div>
        )}
        </div>
        {/* End blur wrapper for free trial */}
      </div>
    </div>
  );
};

export default InterviewReport;

