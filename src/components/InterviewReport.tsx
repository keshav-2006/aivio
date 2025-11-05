"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Mic, User, Brain, ArrowLeft } from "lucide-react";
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
      title: "Communication and Language Proficiency",
      icon: MessageSquare,
      skills: [
        { name: "English Vocabulary", score: 0, description: "Vocabulary assessment: Knowledge and understanding of English words and their meanings." },
        { name: "English Grammar", score: 0, description: "Grammar accuracy: Knowledge and understanding of English grammar and sentence structure." },
        { name: "English Pronunciation", score: 0, description: "Pronunciation clarity: Knowledge and understanding of English pronunciation and intonation." },
        { name: "Diction", score: 0, description: "Word choice and articulation: Knowledge and understanding of English diction and articulation." },
        { name: "Communication Clarity", score: 0, description: "Message clarity: Knowledge and understanding of English communication and clarity." }
      ]
    },
    {
      title: "Vocal Performance",
      icon: Mic,
      skills: [
        { name: "Voice Intonation", score: 0, description: "Tone variation: Rise and fall of pitch in speech that conveys emotion, meaning or emphasis." },
        { name: "Tone", score: 0, description: "Voice quality: Attitude or emotion expressed through their voice or choice of words." },
        { name: "Pitch", score: 0, description: "Pitch control: Highness or lowness of a speaker’s voice. Consistent and varied pitch makes speech sound more expressive." },
        { name: "Rhythm", score: 0, description: "Speech rhythm: Pattern of stressed and unstressed sounds that gives speech its flow and pace." }
      ]
    },
    {
      title: "Non-Verbal Behaviour Features",
      icon: User,
      skills: [
        { name: "Professional Attire", score: 0, description: "Dress code adherence: Reflects a polished and respectful appearance in the workplace." },
        { name: "Body Posture", score: 0, description: "Posture quality: The way a person positions and holds their body while standing or sitting." },
        { name: "Eye Contact", score: 0, description: "Eye contact maintenance: The act of looking directly into someone’s eyes to convey attention, confidence, and engagement." },
        { name: "Confidence and Presence", score: 0, description: "Overall presence: Self-assuredness and impactful demeanor a person displays in their speech, actions, and body language." }
      ]
    },
    {
      title: "Cognitive and Composure",
      icon: Brain,
      skills: [
        { name: "Problem Solving", score: 0, description: "Problem-solving ability: The ability to identify, analyze, and find effective solutions to challenges or obstacles." },
        { name: "Analytical Thinking", score: 0, description: "Analytical skills: The ability to think critically, analyze information, and draw logical conclusions." },
        { name: "Cognitive and Composure", score: 0, description: "Composure assessment: The ability to maintain composure and control in stressful or challenging situations." }
      ]
    },
    {
      title: "Technical Analysis",
      icon: Brain,
      skills: [
        { name: "Domain Knowledge", score: 0, description: "Technical domain expertise: Ability to understand and apply technical knowledge in a specific domain or industry." },
        { name: "Practical Application", score: 0, description: "Application of theoretical knowledge: The ability to apply theoretical knowledge to practical situations." },
        { name: "Industry Standards", score: 0, description: "Understanding of industry practices: The ability to understand and apply industry practices and standards." }
      ]
    }
  ]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [improvementAreasState, setImprovementAreasState] = useState<unknown[]>([]);
  const [technicalSkills, setTechnicalSkills] = useState<unknown>(null);
  
  // Structured analysis state
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [structuredAnalysisData, setStructuredAnalysisData] = useState<unknown>(null);
  const [analysisStrengths, setAnalysisStrengths] = useState<string[]>([]);
  const [analysisImprovementAreas, setAnalysisImprovementAreas] = useState<string[]>([]);
  const [detailedFeedbackText, setDetailedFeedbackText] = useState<string>('');
  const [recommendationsList, setRecommendationsList] = useState<string[]>([]);
  const [keyInsightsList, setKeyInsightsList] = useState<string[]>([]);
  const [riskFlagsList, setRiskFlagsList] = useState<string[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      let reportOverview = null;
      let keyInsights: unknown[] = [];
      let riskFlags: unknown[] = [];
      let detailedFeedbackText = '';
      let strengthsList: unknown[] = [];
      let improvementsList: unknown[] = [];
      let recommendationsList: unknown[] = [];

      // Check for structured analysis data first (from structure-analysis API)
      if (structuredAnalysis && Object.keys(structuredAnalysis).length > 0) {
        overallScore = structuredAnalysis.overall_score || 0;
        percentile = structuredAnalysis.report_overview?.percentile_estimate || 0;
        reportOverview = structuredAnalysis.report_overview || null;
        keyInsights = structuredAnalysis.key_insights || [];
        riskFlags = structuredAnalysis.risk_flags || [];
        detailedFeedbackText = structuredAnalysis.detailed_feedback || '';
        strengthsList = structuredAnalysis.strengths || [];
        improvementsList = structuredAnalysis.areas_for_improvement || [];
        recommendationsList = structuredAnalysis.recommendations || [];
        
        // Set state variables
        setStructuredAnalysisData(structuredAnalysis);
        setAnalysisStrengths(strengthsList as string[]);
        setAnalysisImprovementAreas(improvementsList as string[]);
        setDetailedFeedbackText(detailedFeedbackText);
        setRecommendationsList(recommendationsList as string[]);
        setKeyInsightsList(keyInsights as string[]);
        setRiskFlagsList(riskFlags as string[]);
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
          keyInsights = sessionEvaluation.key_insights || [];
          riskFlags = sessionEvaluation.risk_flags || [];
          detailedFeedbackText = sessionEvaluation.detailed_feedback || '';
          strengthsList = sessionEvaluation.strengths || [];
          improvementsList = sessionEvaluation.areas_for_improvement || [];
          recommendationsList = sessionEvaluation.recommendations || [];
          
          // Set state variables for fallback data
          setAnalysisStrengths(Array.isArray(strengthsList) ? strengthsList.map(String) : []);
          setAnalysisImprovementAreas(Array.isArray(improvementsList) ? improvementsList.map(String) : []);
          setDetailedFeedbackText(detailedFeedbackText || '');
          setRecommendationsList(Array.isArray(recommendationsList) ? recommendationsList.map(String) : []);
          setKeyInsightsList(Array.isArray(keyInsights) ? keyInsights.map(String) : []);
          setRiskFlagsList(Array.isArray(riskFlags) ? riskFlags.map(String) : []);
          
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
      const structuredAudio = structuredAnalysis?.audio_analysis || {};
      const structuredText = structuredAnalysis?.speech_to_text_analysis || {};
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
      const structuredAudioVocal = structuredAnalysis?.audio_analysis || {};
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
      const structuredTextAnalysis = structuredAnalysis?.speech_to_text_analysis || {};
      const structuredBehavioralCognitive = structuredAnalysis?.behavioral_analysis || {};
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
      const structuredTechnicalAnalysis = structuredAnalysis?.technical_analysis || {};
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    strengths: strengths.map((s: any) => `${s.name}: ${s.score}`),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    improvementAreas: improvementAreas.map((a: any) => `${a.name}: ${a.score}`),
    strengthsCount: strengths.length,
    improvementsCount: improvementAreas.length,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    averageSkills: allSkills.filter(skill => skill.score >= 4 && skill.score <= 6).map((s: any) => `${s.name}: ${s.score}`)
  });
  
  // Extract other analysis data for additional sections (not for strengths/improvements)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const finalAnalysisStrengths = analysisStrengths.length > 0 ? analysisStrengths : (// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
(technicalSkills as any)?.strengths || []);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any
  const finalAnalysisImprovementAreas = analysisImprovementAreas.length > 0 ? analysisImprovementAreas : ((technicalSkills as any)?.areas_for_improvement || []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const technical: any = technicalSkills as any;
  const detailedFeedback = detailedFeedbackText || technical?.detailed_feedback || '';
  const recommendations = recommendationsList.length > 0 ? recommendationsList : (technical?.recommendations || []);
  const displayKeyInsights = keyInsightsList.length > 0 ? keyInsightsList : (technical?.key_insights || []);
  const displayRiskFlags = riskFlagsList.length > 0 ? riskFlagsList : (technical?.risk_flags || []);
  
  console.log('📋 Other Analysis Data (For Additional Sections Only):', {
    detailedFeedback: detailedFeedback.substring(0, 100) + '...',
    recommendations,
    keyInsights: displayKeyInsights,
    riskFlags: displayRiskFlags,
    note: 'These are NOT used for strengths/improvements display - those come from skill scores only'
  });

  const handleDownloadPDF = async () => {
    try {
      const doc = new jsPDF();
      doc.setProperties({
        title: `Interview Report - ${candidateData.name}`,
        subject: 'Interview Performance Analysis',
        author: 'AI Interview Assessment System',
        creator: 'Aivio Platform'
      });
  
      // Color scheme
      const yellowBg = [255, 193, 7];
      const yellowDark = [245, 158, 11];
      const textDark = [30, 30, 30];
      const textGray = [100, 100, 100];
      const bgLight = [255, 252, 240];
      const greenColor = [34, 197, 94];
      const redColor = [239, 68, 68];
      const orangeColor = [245, 158, 11];
  
      let yPos = 15;
      const pageWidth = 210;
      const margin = 15;
      const contentWidth = pageWidth - (2 * margin);
      let currentPage = 1;
  
       // Helper: Add header box
       const addHeader = () => {
         doc.setFillColor(yellowBg[0], yellowBg[1], yellowBg[2]);
         doc.rect(5, 5, pageWidth - 10, 25, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Aivio", margin, 17);
        
        doc.setFontSize(12);
        doc.text("Interview Assessment Report", margin, 25);
        
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`Report ID:`, pageWidth - margin - 65, 17, { align: 'left' });
        doc.text(candidateData.interviewId.substring(0, 25), pageWidth - margin - 65, 22, { align: 'left' });
        doc.text(`Generated: ${new Date().toLocaleDateString('en-US')}`, pageWidth - margin - 65, 27, { align: 'left' });
      };
  
       // Helper: Add footer
      const addFooter = (pageNum: number) => {
         doc.setFillColor(yellowBg[0], yellowBg[1], yellowBg[2]);
         doc.rect(5, 272, pageWidth - 10, 15, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.text(`Generated by Aivio Platform`, pageWidth / 2, 279, { align: 'center' });
        doc.text(`Page ${pageNum}`, pageWidth - margin, 279, { align: 'right' });
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US');
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        doc.text(`${dateStr}, ${timeStr}`, margin, 279);
      };
  
       // Helper: Check page space
       const checkSpace = (needed: number) => {
         if (yPos + needed > 262) { // Reduced from 272 to account for footer
           doc.addPage();
           currentPage++;
           addHeader();
           addFooter(currentPage);
           
           // Add standard border around entire page
           doc.setDrawColor(0, 0, 0); // Black color
           doc.setLineWidth(0.5); // 0.5mm width
           doc.rect(5, 5, pageWidth - 10, 282, 'S'); // Border with 5mm margin from edges
           
           yPos = 35; // Adjusted to start below header
           return true;
         }
         return false;
       };
  
      // Helper: Draw performance circle
      const drawPerformanceCircle = (x: number, y: number, score: number, radius: number = 15) => {
        // Outer circle (border)
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.circle(x, y, radius, 'S');
        
        // Determine color based on score
        let color = redColor;
        if (score >= 7) color = greenColor;
        else if (score >= 4) color = orangeColor;
        
         // Draw colored arc (simplified to full circle with color)
         doc.setFillColor(color[0], color[1], color[2]);
         const percentage = score / 10;
         
         // Draw arc approximation
         if (percentage > 0) {
           const startAngle = -90;
           // eslint-disable-next-line @typescript-eslint/no-unused-vars
           const endAngle = startAngle + (360 * percentage);
           
           // Simple filled circle for the score representation
           doc.setFillColor(color[0], color[1], color[2]);
           doc.setDrawColor(color[0], color[1], color[2]);
          doc.setLineWidth(2); // Reduced line width
          doc.circle(x, y, radius - 1, 'S'); // Adjusted inner circle
        }
        
        // Inner white circle
        doc.setFillColor(255, 255, 255);
        doc.circle(x, y, radius - 3, 'F'); // Adjusted inner circle size
        
         // Score text - adjusted font size based on radius
         doc.setTextColor(textDark[0], textDark[1], textDark[2]);
         const fontSize = radius > 10 ? 10 : 8; // Dynamic font size
         doc.setFontSize(fontSize);
         doc.setFont("helvetica", "bold");
         doc.text(score.toFixed(1), x, y + 0.5, { align: 'center' }); // Adjusted vertical position
      };
  
        // Helper: Decode HTML entities
        const decodeHTMLEntities = (text: string): string => {
          const textarea = document.createElement('textarea');
          textarea.innerHTML = text;
          return textarea.value;
        };

        // Helper: Draw skill badge (responsive)
        const drawSkillBadge = (x: number, y: number, width: number, 
                               skillName: string, score: number, description: string) => {
          // Decode HTML entities in skill name and description
          const cleanSkillName = decodeHTMLEntities(skillName);
          const cleanDescription = decodeHTMLEntities(description);
          
          // Calculate dynamic height based on content with better spacing
          doc.setFontSize(7);
          doc.setFont("helvetica", "bold");
          const skillNameLines = doc.splitTextToSize(cleanSkillName, width - 35); // More space for badge
          
          doc.setFontSize(7);
          doc.setFont("helvetica", "normal");
          const descLines = doc.splitTextToSize(cleanDescription, width - 35); // More space for badge
          
          // Calculate height with better spacing: badge(6) + padding(3) + skillName + gap(2) + description + gap(3) + stars(8) + padding(4)
          const skillNameHeight = skillNameLines.length * 3.5;
          const descHeight = descLines.length * 3.5;
          const height = Math.max(28, 6 + 3 + skillNameHeight + 2 + descHeight + 3 + 8 + 4); // Increased minimum height
          
          // Background with border
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(x, y, width, height, 1, 1, 'F');
          doc.setDrawColor(230, 230, 230);
          doc.setLineWidth(0.3);
          doc.roundedRect(x, y, width, height, 1, 1, 'S');
          
          // Score badge at top right
          const badgeColor = score >= 7 ? greenColor : score >= 4 ? orangeColor : redColor;
          const badgeText = score >= 7 ? 'EXCELLENT' : score >= 4 ? 'MODERATE' : 'NEEDS WORK';
          
          doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
          doc.roundedRect(x + width - 30, y + 2, 28, 6, 1, 1, 'F'); // Slightly wider badge
         doc.setTextColor(255, 255, 255);
          doc.setFontSize(6);
         doc.setFont("helvetica", "bold");
          doc.text(badgeText, x + width - 16, y + 5.5, { align: 'center' });
          
          // Score circle on left - positioned better
          drawPerformanceCircle(x + 12, y + 15, score, 6); // Smaller circle, better positioned
          
          // Skill name - positioned to avoid badge overlap
          doc.setTextColor(textDark[0], textDark[1], textDark[2]);
          doc.setFontSize(7);
          doc.setFont("helvetica", "bold");
          doc.text(skillNameLines, x + 25, y + 9); // Moved right to avoid circle
          
          // Description - positioned below skill name with gap
          doc.setFontSize(7);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(textGray[0], textGray[1], textGray[2]);
          doc.text(descLines, x + 25, y + 9 + skillNameHeight + 2); // Added gap
          
          // Star rating at bottom with proper spacing
          // const stars = Math.round((score / 10) * 5);
          // doc.setTextColor(yellowDark[0], yellowDark[1], yellowDark[2]);
          // doc.setFontSize(8);
          // const starText = '★'.repeat(stars) + '☆'.repeat(5 - stars);
          // doc.text(starText, x + 25, y + height - 4); // Better bottom spacing
          
          return height; // Return calculated height for spacing
        };
  
       // Page 1: Header and Overview
       addHeader();
       addFooter(currentPage);
       
       // Add standard border around entire page
       doc.setDrawColor(0, 0, 0); // Black color
       doc.setLineWidth(0.5); // 0.5mm width
       doc.rect(5, 5, pageWidth - 10, 282, 'S'); // Border with 5mm margin from edges
       
       yPos = 35; // Adjusted to start below header
  
      // Three column layout for overview
      const colWidth = contentWidth / 3 - 3;
  
       // Column 1: Candidate Info
       doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
       doc.roundedRect(margin, yPos, colWidth, 48, 2, 2, 'F');
      doc.setDrawColor(220, 220, 220);
      doc.roundedRect(margin, yPos, colWidth, 48, 2, 2, 'S');
      
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
      doc.text("Candidate ID:", margin + 3, yPos + 7);
        doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text(candidateData.name, margin + 3, yPos + 12);
      
            doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
      doc.text("Email:", margin + 3, yPos + 20);
        doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      const emailLines = doc.splitTextToSize(localStorage.getItem('email') || 'N/A', colWidth - 6);
      doc.text(emailLines, margin + 3, yPos + 25);
      
            doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("ID/Interview:", margin + 3, yPos + 35);
            doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      const idLines = doc.splitTextToSize(candidateData.interviewId, colWidth - 6);
      doc.text(idLines, margin + 3, yPos + 40);
  
      // Column 2: Strengths
      const col2X = margin + colWidth + 3;
      doc.setFillColor(240, 253, 244);
      doc.roundedRect(col2X, yPos, colWidth, 48, 2, 2, 'F');
      doc.setDrawColor(greenColor[0], greenColor[1], greenColor[2]);
      doc.setLineWidth(0.5);
      doc.roundedRect(col2X, yPos, colWidth, 48, 2, 2, 'S');
      
      doc.setTextColor(22, 163, 74);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text("Strengths", col2X + 3, yPos + 7);
      
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      doc.setFontSize(6.5);
            doc.setFont("helvetica", "normal");
      const topStrengths = strengths.slice(0, 5);
      if (topStrengths.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        topStrengths.forEach((strength: any, idx: number) => {
          const cleanStrengthName = decodeHTMLEntities(strength.name);
          const bulletText = `• ${cleanStrengthName}`;
          const lines = doc.splitTextToSize(bulletText, colWidth - 6);
          doc.text(lines, col2X + 3, yPos + 13 + (idx * 6.5));
        });
          } else {
        doc.setTextColor(textGray[0], textGray[1], textGray[2]);
        doc.text("No significant strengths identified", col2X + 3, yPos + 13);
      }
  
      // Column 3: Areas of Improvement
      const col3X = col2X + colWidth + 3;
      doc.setFillColor(254, 242, 242);
      doc.roundedRect(col3X, yPos, colWidth, 48, 2, 2, 'F');
      doc.setDrawColor(redColor[0], redColor[1], redColor[2]);
      doc.setLineWidth(0.5);
      doc.roundedRect(col3X, yPos, colWidth, 48, 2, 2, 'S');
      
      doc.setTextColor(220, 38, 38);
      doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
      doc.text("Areas of Improvement", col3X + 3, yPos + 7);
      
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      doc.setFontSize(6.5);
      doc.setFont("helvetica", "normal");
      const topImprovements = improvementAreas.slice(0, 5);
      if (topImprovements.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        topImprovements.forEach((area: any, idx: number) => {
          const cleanAreaName = decodeHTMLEntities(area.name);
          const bulletText = `• ${cleanAreaName}`;
          const lines = doc.splitTextToSize(bulletText, colWidth - 6);
          doc.text(lines, col3X + 3, yPos + 13 + (idx * 6.5));
        });
        } else {
        doc.setTextColor(textGray[0], textGray[1], textGray[2]);
        doc.text("All areas performing well", col3X + 3, yPos + 13);
      }
  
      yPos += 53;
  
      // Performance section (left) and Metrics (right)
      const perfWidth = colWidth;
      doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
      doc.roundedRect(margin, yPos, perfWidth, 45, 2, 2, 'F'); // Increased height from 38 to 45
      doc.setDrawColor(220, 220, 220);
      doc.roundedRect(margin, yPos, perfWidth, 45, 2, 2, 'S');
      
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
      doc.text("Performance", margin + perfWidth / 2, yPos + 8, { align: 'center' }); // Moved down
        
      drawPerformanceCircle(margin + perfWidth / 2, yPos + 25, candidateData.overallScore, 10); // Smaller circle, better positioned
        
      doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
      const perfLabel = candidateData.overallScore >= 7 ? "Excellent" : 
                       candidateData.overallScore >= 4 ? "Average" : "Needs Improvement";
      doc.text(perfLabel, margin + perfWidth / 2, yPos + 40, { align: 'center' }); // Moved down
  
      // Performance Metrics (right side)
      const metricsX = margin + perfWidth + 3;
      const metricsWidth = contentWidth - perfWidth - 3;
      doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
      doc.roundedRect(metricsX, yPos, metricsWidth, 45, 2, 2, 'F'); // Increased height to match
      doc.setDrawColor(220, 220, 220);
      doc.roundedRect(metricsX, yPos, metricsWidth, 45, 2, 2, 'S');
      
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
      doc.text("Performance Metrics", metricsX + 3, yPos + 6);
      
      // Calculate average scores for each category
      const calcCategoryAvg = (categoryIndex: number) => {
        const skills = skillCategories[categoryIndex].skills;
        const total = skills.reduce((sum, skill) => sum + skill.score, 0);
        return total / skills.length;
      };
      
       const metrics = [
         { label: "Communication and Language Proficiency", score: calcCategoryAvg(0) },
         { label: "Vocal Performance", score: calcCategoryAvg(1) },
         { label: "Non-Verbal Behaviour Features", score: calcCategoryAvg(2) },
         { label: "Cognitive and Composure", score: calcCategoryAvg(3) },
         { label: "Technical Analysis", score: calcCategoryAvg(4) }
       ];
      
      doc.setFontSize(6);
      metrics.forEach((metric, idx) => {
        const metricY = yPos + 12 + (idx * 5.5);
        
         // Label
        doc.setFont("helvetica", "normal");
         doc.setTextColor(textDark[0], textDark[1], textDark[2]);
         const labelLines = doc.splitTextToSize(metric.label + ":", 45);
         doc.text(labelLines[0], metricsX + 3, metricY);
         
         // Value
         const value = metric.score >= 7 ? "Excellent" : 
                      metric.score >= 4 ? "Average" : "Needs Work";
         doc.setFont("helvetica", "bold");
         doc.setTextColor(yellowDark[0], yellowDark[1], yellowDark[2]);
         doc.text(value, metricsX + 48, metricY);
         
         // Progress bar
         const barX = metricsX + 68;
         const barWidth = metricsWidth - 71;
         const fillWidth = (metric.score / 10) * barWidth;
         
         doc.setFillColor(240, 240, 240);
         doc.roundedRect(barX, metricY - 2, barWidth, 2.5, 0.5, 0.5, 'F');
         
         const barColor = metric.score >= 7 ? greenColor : 
                       metric.score >= 4 ? orangeColor : redColor;
         doc.setFillColor(barColor[0], barColor[1], barColor[2]);
         doc.roundedRect(barX, metricY - 2, fillWidth, 2.5, 0.5, 0.5, 'F');
      });
  
      yPos += 50; // Increased spacing to match new height
  
      // Detailed Performance Analysis Header
      checkSpace(20); // Ensure enough space for header
      doc.setFillColor(yellowBg[0], yellowBg[1], yellowBg[2]);
      doc.rect(margin, yPos, contentWidth, 12, 'F');
      doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
      doc.text("Detailed Performance Analysis", margin + 3, yPos + 6);
      
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.text("Comprehensive evaluation across key competency areas", margin + 3, yPos + 10);
      
      yPos += 17; // Increased spacing after header
  
       // Skill sections with proper icons
       const skillSections = [
         { title: "Communication and Language Proficiency", icon: "COMM", skills: skillCategories[0].skills },
         { title: "Vocal Performance", icon: "VOC", skills: skillCategories[1].skills },
         { title: "Non-Verbal Behaviour Features", icon: "NVB", skills: skillCategories[2].skills },
         { title: "Cognitive and Composure", icon: "COG", skills: skillCategories[3].skills },
         { title: "Technical Analysis", icon: "TECH", skills: skillCategories[4].skills }
       ];
  
       const skillsPerRow = 2;
       const skillCardWidth = (contentWidth - 10) / skillsPerRow; // Increased spacing between cards

       skillSections.forEach((section) => {
         checkSpace(35); // Increased space check
         
         // Section header
         doc.setFillColor(250, 250, 250);
         doc.rect(margin, yPos, contentWidth, 10, 'F'); // Increased header height
         doc.setDrawColor(220, 220, 220);
         doc.line(margin, yPos + 10, margin + contentWidth, yPos + 10);
         
          // Icon box
          doc.setFillColor(yellowDark[0], yellowDark[1], yellowDark[2]);
          doc.roundedRect(margin + 3, yPos + 2, 12, 6, 1, 1, 'F'); // Larger icon box
        doc.setTextColor(255, 255, 255);
          doc.setFontSize(7);
        doc.setFont("helvetica", "bold");
          doc.text(section.icon, margin + 9, yPos + 5.5, { align: 'center' });
          
          // Section title
          doc.setTextColor(yellowDark[0], yellowDark[1], yellowDark[2]);
          doc.setFontSize(9);
          doc.setFont("helvetica", "bold");
          doc.text(section.title, margin + 18, yPos + 5);
          
          // Criteria count
          doc.setTextColor(textGray[0], textGray[1], textGray[2]);
          doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
          doc.text(`${section.skills.length} assessment criteria`, margin + 18, yPos + 8);
         
         yPos += 13; // Increased spacing after section header
         
         // Skills grid with responsive heights
         let currentRowHeight = 0;
         section.skills.forEach((skill, idx) => {
           const col = idx % skillsPerRow;
           const xPos = margin + (col * (skillCardWidth + 10)); // Increased spacing between cards
           
            // Calculate card height for this skill with improved spacing
            doc.setFontSize(7);
            doc.setFont("helvetica", "bold");
            const skillNameLines = doc.splitTextToSize(skill.name, skillCardWidth - 35);
            doc.setFontSize(7);
            doc.setFont("helvetica", "normal");
            const descLines = doc.splitTextToSize(skill.description, skillCardWidth - 35);
            
            const skillNameHeight = skillNameLines.length * 3.5;
            const descHeight = descLines.length * 3.5;
            const cardHeight = Math.max(28, 6 + 3 + skillNameHeight + 2 + descHeight + 3 + 8 + 4); // Improved calculation
           
           // Check space for this card
           checkSpace(cardHeight + 8);
           
           // Draw the skill badge and get its actual height
           const actualHeight = drawSkillBadge(xPos, yPos, skillCardWidth, skill.name, skill.score, skill.description);
           
           // Track the maximum height in current row
           currentRowHeight = Math.max(currentRowHeight, actualHeight);
           
           // Move to next row when we've filled the current row
           if (col === skillsPerRow - 1 || idx === section.skills.length - 1) {
             yPos += currentRowHeight + 5; // Use the maximum height of the row
             currentRowHeight = 0; // Reset for next row
           }
         });
         
         yPos += 8; // Increased spacing between sections
       });

      // Technical Skill Analysis Section
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const techAny: any = technicalSkills as any;
      if (techAny && techAny.technical_skills) {
        checkSpace(50); // Ensure enough space for technical section
        
        // Technical Analysis Header with gradient background (orange-200 via yellow-200 to orange-300)
        doc.setFillColor(254, 215, 170); // orange-200
        doc.roundedRect(margin, yPos, contentWidth, 15, 2, 2, 'F');
        doc.setDrawColor(245, 158, 11); // orange-500 border
        doc.setLineWidth(1);
        doc.roundedRect(margin, yPos, contentWidth, 15, 2, 2, 'S');
        
        doc.setTextColor(146, 64, 14); // orange-900 text
        doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
        doc.text("Technical Skill Analysis", margin + 5, yPos + 8);
        
        // Technical icon
        doc.setFillColor(253, 186, 116); // orange-300
        doc.circle(margin + contentWidth - 20, yPos + 7.5, 4, 'F');
        doc.setTextColor(146, 64, 14); // orange-900
        doc.setFontSize(8);
        doc.text("TECH", margin + contentWidth - 20, yPos + 8.5, { align: 'center' });
        
        yPos += 20;
        
         // Technical Summary and Key Findings side by side
        const hasSummary = techAny.technical_skills?.technical_summary;
        const hasFindings = techAny.technical_skills?.key_findings && techAny.technical_skills.key_findings.length > 0;
         
         if (hasSummary || hasFindings) {
           checkSpace(30);
           const cardWidth = (contentWidth - 10) / 2; // Split into two cards with gap
           
           // Technical Summary Card (left)
          if (hasSummary) {
            const cleanSummary = decodeHTMLEntities(techAny.technical_skills.technical_summary);
            const summaryLines = doc.splitTextToSize(cleanSummary, cardWidth - 10);
             const summaryHeight = Math.max(25, 6 + (summaryLines.length * 4) + 5); // Dynamic height based on content
             
             doc.setFillColor(255, 248, 220);
             doc.roundedRect(margin, yPos, cardWidth, summaryHeight, 2, 2, 'F');
             doc.setDrawColor(orangeColor[0], orangeColor[1], orangeColor[2]);
             doc.setLineWidth(0.5);
             doc.roundedRect(margin, yPos, cardWidth, summaryHeight, 2, 2, 'S');
             
             doc.setTextColor(146, 64, 14);
            doc.setFontSize(9);
            doc.setFont("helvetica", "bold");
             doc.text("Technical Summary", margin + 5, yPos + 6);
            
             doc.setTextColor(146, 64, 14);
             doc.setFontSize(7);
            doc.setFont("helvetica", "normal");
             doc.text(summaryLines, margin + 5, yPos + 12);
           }
           
           // Key Findings Card (right)
           if (hasFindings) {
             const findingsX = hasSummary ? margin + cardWidth + 10 : margin;
             const findingsWidth = hasSummary ? cardWidth : contentWidth;
             
             // Calculate dynamic height based on findings content
             let findingsHeight = 6; // Header height
            techAny.technical_skills.key_findings.forEach((finding: string) => {
               const cleanFinding = decodeHTMLEntities(finding);
               const bulletText = `• ${cleanFinding}`;
               const lines = doc.splitTextToSize(bulletText, findingsWidth - 10);
               findingsHeight += lines.length * 4;
             });
             findingsHeight = Math.max(25, findingsHeight + 5); // Minimum height with padding
             
             doc.setFillColor(255, 248, 220);
             doc.roundedRect(findingsX, yPos, findingsWidth, findingsHeight, 2, 2, 'F');
             doc.setDrawColor(orangeColor[0], orangeColor[1], orangeColor[2]);
             doc.setLineWidth(0.5);
             doc.roundedRect(findingsX, yPos, findingsWidth, findingsHeight, 2, 2, 'S');
             
             doc.setTextColor(146, 64, 14);
             doc.setFontSize(9);
            doc.setFont("helvetica", "bold");
             doc.text("Key Findings", findingsX + 5, yPos + 6);
            
             doc.setTextColor(146, 64, 14);
             doc.setFontSize(7);
            doc.setFont("helvetica", "normal");
             let findingsY = yPos + 12;
            techAny.technical_skills.key_findings.forEach((finding: string) => {
               const cleanFinding = decodeHTMLEntities(finding);
               const bulletText = `• ${cleanFinding}`;
               const lines = doc.splitTextToSize(bulletText, findingsWidth - 10);
               doc.text(lines, findingsX + 5, findingsY);
               findingsY += lines.length * 4;
             });
           }
           
           // Use the maximum height of both cards for yPos increment
          const maxHeight = Math.max(
            hasSummary ? Math.max(25, 6 + (doc.splitTextToSize(decodeHTMLEntities(techAny.technical_skills.technical_summary), cardWidth - 10).length * 4) + 5) : 0,
            hasFindings ? Math.max(25, 6 + techAny.technical_skills.key_findings.reduce((total: number, finding: string) => {
               const cleanFinding = decodeHTMLEntities(finding);
               const lines = doc.splitTextToSize(`• ${cleanFinding}`, cardWidth - 10);
               return total + lines.length * 4;
             }, 0) + 5) : 0
           );
           yPos += maxHeight + 5;
         }
        
        // Technical Strengths and Weaknesses Grid
        const hasStrengths = techAny.technical_skills?.technical_strengths && techAny.technical_skills.technical_strengths.length > 0;
        const hasWeaknesses = techAny.technical_skills?.technical_weaknesses && techAny.technical_skills.technical_weaknesses.length > 0;
        
        if (hasStrengths || hasWeaknesses) {
          checkSpace(40);
          const gridWidth = contentWidth / 2 - 5;
          
          // Technical Strengths
          if (hasStrengths) {
            doc.setFillColor(240, 253, 244);
            doc.roundedRect(margin, yPos, gridWidth, 35, 2, 2, 'F');
            doc.setDrawColor(greenColor[0], greenColor[1], greenColor[2]);
            doc.setLineWidth(0.5);
            doc.roundedRect(margin, yPos, gridWidth, 35, 2, 2, 'S');
            
            doc.setTextColor(22, 163, 74);
            doc.setFontSize(9);
            doc.setFont("helvetica", "bold");
            doc.text("Technical Strengths", margin + 5, yPos + 6);
            
            doc.setTextColor(22, 101, 52);
            doc.setFontSize(7);
            doc.setFont("helvetica", "normal");
            techAny.technical_skills.technical_strengths.forEach((strength: string, index: number) => {
              const cleanStrength = decodeHTMLEntities(strength);
              const bulletText = `• ${cleanStrength}`;
              const lines = doc.splitTextToSize(bulletText, gridWidth - 10);
              doc.text(lines, margin + 5, yPos + 12 + (index * 4));
            });
          }
          
          // Technical Weaknesses
          if (hasWeaknesses) {
            const weaknessX = hasStrengths ? margin + gridWidth + 10 : margin;
            doc.setFillColor(254, 242, 242);
            doc.roundedRect(weaknessX, yPos, gridWidth, 35, 2, 2, 'F');
            doc.setDrawColor(redColor[0], redColor[1], redColor[2]);
            doc.setLineWidth(0.5);
            doc.roundedRect(weaknessX, yPos, gridWidth, 35, 2, 2, 'S');
            
            doc.setTextColor(220, 38, 38);
            doc.setFontSize(9);
            doc.setFont("helvetica", "bold");
            doc.text("Areas for Technical Improvement", weaknessX + 5, yPos + 6);
            
            doc.setTextColor(153, 27, 27);
            doc.setFontSize(7);
            doc.setFont("helvetica", "normal");
            techAny.technical_skills.technical_weaknesses.forEach((weakness: string, index: number) => {
              const cleanWeakness = decodeHTMLEntities(weakness);
              const bulletText = `• ${cleanWeakness}`;
              const lines = doc.splitTextToSize(bulletText, gridWidth - 10);
              doc.text(lines, weaknessX + 5, yPos + 12 + (index * 4));
            });
          }
          
          yPos += 40;
        }
        
        // Assessment Metadata - Dynamic height based on content
        const metadata = techAny.technical_skills?.assessment_metadata;
        let metadataHeight = 6; // Header height
        
        if (metadata && (metadata.focus_areas?.length > 0 || metadata.evaluation_criteria?.length > 0 || metadata.difficulty_level)) {
          if (metadata.focus_areas && metadata.focus_areas.length > 0) {
            metadataHeight += 4; // "Focus Areas:" label
            metadata.focus_areas.forEach((area: string) => {
              const cleanArea = decodeHTMLEntities(area);
              const bulletText = `• ${cleanArea}`;
              const lines = doc.splitTextToSize(bulletText, contentWidth - 10);
              metadataHeight += lines.length * 3.5;
            });
          }
          
          if (metadata.evaluation_criteria && metadata.evaluation_criteria.length > 0) {
            metadataHeight += 4; // "Evaluation Criteria:" label
            metadata.evaluation_criteria.forEach((criteria: string) => {
              const cleanCriteria = decodeHTMLEntities(criteria);
              const bulletText = `• ${cleanCriteria}`;
              const lines = doc.splitTextToSize(bulletText, contentWidth - 10);
              metadataHeight += lines.length * 3.5;
            });
          }
          
          if (metadata.difficulty_level) {
            metadataHeight += 8; // "Difficulty Level:" label + value
          }
          
          metadataHeight += 5; // Bottom padding
        } else {
          metadataHeight = 20; // Fixed height for N/A case
        }
        
        checkSpace(metadataHeight);
        doc.setFillColor(239, 246, 255);
        doc.roundedRect(margin, yPos, contentWidth, metadataHeight, 2, 2, 'F');
          doc.setDrawColor(59, 130, 246);
        doc.setLineWidth(0.5);
        doc.roundedRect(margin, yPos, contentWidth, metadataHeight, 2, 2, 'S');
        
        doc.setTextColor(30, 58, 138);
        doc.setFontSize(9);
          doc.setFont("helvetica", "bold");
        doc.text("Assessment Details", margin + 5, yPos + 6);
          
          doc.setTextColor(30, 58, 138);
        doc.setFontSize(7);
          doc.setFont("helvetica", "normal");
        
        let metadataY = yPos + 12;
        
        if (metadata && (metadata.focus_areas?.length > 0 || metadata.evaluation_criteria?.length > 0 || metadata.difficulty_level)) {
          if (metadata.focus_areas && metadata.focus_areas.length > 0) {
            doc.setFont("helvetica", "bold");
            doc.text("Focus Areas:", margin + 5, metadataY);
            doc.setFont("helvetica", "normal");
            metadata.focus_areas.forEach((area: string, index: number) => {
              const cleanArea = decodeHTMLEntities(area);
              const bulletText = `• ${cleanArea}`;
              const lines = doc.splitTextToSize(bulletText, contentWidth - 10);
              doc.text(lines, margin + 5, metadataY + 4 + (index * 3.5));
            });
            metadataY += 4 + (metadata.focus_areas.length * 3.5);
          }
          
          if (metadata.evaluation_criteria && metadata.evaluation_criteria.length > 0) {
            doc.setFont("helvetica", "bold");
            doc.text("Evaluation Criteria:", margin + 5, metadataY);
            doc.setFont("helvetica", "normal");
            metadata.evaluation_criteria.forEach((criteria: string, index: number) => {
              const cleanCriteria = decodeHTMLEntities(criteria);
              const bulletText = `• ${cleanCriteria}`;
              const lines = doc.splitTextToSize(bulletText, contentWidth - 10);
              doc.text(lines, margin + 5, metadataY + 4 + (index * 3.5));
            });
            metadataY += 4 + (metadata.evaluation_criteria.length * 3.5);
          }
          
          if (metadata.difficulty_level) {
            doc.setFont("helvetica", "bold");
            doc.text("Difficulty Level:", margin + 5, metadataY);
            doc.setFont("helvetica", "normal");
            const cleanDifficulty = decodeHTMLEntities(metadata.difficulty_level);
            doc.text(cleanDifficulty, margin + 5, metadataY + 4);
          }
        } else {
          // Show N/A if no assessment details available
          doc.setTextColor(100, 100, 100);
          doc.setFontSize(7);
          doc.setFont("helvetica", "normal");
          doc.text("N/A - No assessment details available", margin + 5, metadataY);
        }
        
        yPos += metadataHeight + 5;
        
        // Overall Technical Score & Grade
        checkSpace(40); // Increased space check
        doc.setFillColor(255, 248, 220);
        doc.roundedRect(margin, yPos, contentWidth, 35, 2, 2, 'F'); // Increased height to 35
        doc.setDrawColor(orangeColor[0], orangeColor[1], orangeColor[2]);
          doc.setLineWidth(1);
        doc.roundedRect(margin, yPos, contentWidth, 35, 2, 2, 'S');
        
        // Score text
        doc.setTextColor(146, 64, 14);
        doc.setFontSize(10);
          doc.setFont("helvetica", "bold");
        doc.text("Overall Technical Score", margin + contentWidth / 2, yPos + 8, { align: 'center' });
        
        // Score circle - positioned higher to avoid overlap
        const scoreCircleX = margin + contentWidth / 2;
        const scoreCircleY = yPos + 16; // Positioned higher
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        drawPerformanceCircle(scoreCircleX, scoreCircleY, (techAny.technical_skills?.overall_score as number) || 0, 7); // Slightly smaller circle
        
        // Grade badge - positioned lower to avoid overlap
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const grade = techAny.technical_skills?.overall_level || 'N/A';
        doc.setFillColor(orangeColor[0], orangeColor[1], orangeColor[2]);
        doc.roundedRect(scoreCircleX - 15, yPos + 28, 30, 5, 1, 1, 'F'); // Positioned much lower
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(7);
        doc.setFont("helvetica", "bold");
        doc.text(`Grade: ${grade}`, scoreCircleX, yPos + 30.5, { align: 'center' }); // Adjusted position
        
        yPos += 40; // Increased spacing after section
      }

      // Generate filename and save PDF immediately for faster download
      const fileName = `Interview_Report_${candidateData.name}_${new Date().toISOString().split('T')[0]}.pdf`;
      
      // Save PDF immediately
      doc.save(fileName);
      
      // Optional: Upload and email in background (non-blocking)
      setTimeout(async () => {
        try {
          const pdfBlob = doc.output('blob');
          const sessionId = localStorage.getItem('interview_id');
          const email = localStorage.getItem("email") as string;
          const body = `Please find the interview report for ${candidateData.name} attached.`;
          
          if (sessionId) {
            console.log('📤 Uploading report to backend in background...');
            const uploadResult = await apiService.uploadReport(sessionId, pdfBlob, fileName);
            
            if (uploadResult.success) {
              console.log('✅ Report successfully sent to backend');
            } else {
              console.error('❌ Failed to send report to backend:', uploadResult.error);
            }
          }
          
          console.log("📧 Sending report email in background...");
          const emailResult = await apiService.emailReport(email, sessionId || '', body);
          
          if (emailResult.success) {
            console.log("✅ Report emailed successfully");
          } else {
            console.error("❌ Failed to send report email:", emailResult.error);
          }
        } catch (error) {
          console.error('❌ Background upload/email error:', error);
        }
      }, 100); // Small delay to ensure PDF download starts first
  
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
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {(() => { const t: any = technicalSkills as any; return t && t.technical_skills; })() && (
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
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(technicalSkills as any).technical_skills?.technical_summary && (
                <div className="mb-6 p-4 bg-orange-50 rounded-lg border-2 border-orange-200">
                  <h3 className="text-lg font-bold text-orange-900 mb-2">Technical Summary</h3>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <p className="text-orange-800">{(technicalSkills as any).technical_skills?.technical_summary}</p>
                </div>
              )}

              {/* Key Findings */}
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(technicalSkills as any).technical_skills?.key_findings && (technicalSkills as any).technical_skills.key_findings.length > 0 && (
                <div className="mb-6 p-4 bg-orange-50 rounded-lg border-2 border-orange-200">
                  <h3 className="text-lg font-bold text-orange-900 mb-2">Key Findings</h3>
                  <ul className="list-disc list-inside text-orange-800 space-y-1">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(technicalSkills as any).technical_skills?.key_findings.map((finding: string, index: number) => (
                      <li key={index}>{finding}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technical Strengths and Weaknesses */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Technical Strengths */}
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {(technicalSkills as any).technical_skills?.technical_strengths && (technicalSkills as any).technical_skills.technical_strengths.length > 0 && (
                  <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200">
                    <h3 className="text-lg font-bold text-green-900 mb-2">Technical Strengths</h3>
                    <ul className="list-disc list-inside text-green-800 space-y-1">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(technicalSkills as any).technical_skills?.technical_strengths.map((strength: string, index: number) => (
                        <li key={index}>{strength}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Technical Weaknesses */}
               {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
               {(technicalSkills as any).technical_skills?.technical_weaknesses && (technicalSkills as any).technical_skills.technical_weaknesses.length > 0 && (
                  <div className="p-4 bg-red-50 rounded-lg border-2 border-red-200">
                    <h3 className="text-lg font-bold text-red-900 mb-2">Areas for Technical Improvement</h3>
                    <ul className="list-disc list-inside text-red-800 space-y-1">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(technicalSkills as any).technical_skills?.technical_weaknesses.map((weakness: string, index: number) => (
                        <li key={index}>{weakness}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Assessment Metadata */}
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(technicalSkills as any).technical_skills?.assessment_metadata && (
                <div className="mb-6 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <h3 className="text-lg font-bold text-blue-900 mb-2">Assessment Details</h3>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(technicalSkills as any).technical_skills?.assessment_metadata?.focus_areas && (
                      <div>
                        <strong className="text-blue-900">Focus Areas:</strong>
                        <ul className="list-disc list-inside text-blue-800 mt-1">
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          {(technicalSkills as any).technical_skills?.assessment_metadata?.focus_areas.map((area: string, index: number) => (
                            <li key={index}>{area}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(technicalSkills as any).technical_skills?.assessment_metadata?.evaluation_criteria && (
                      <div>
                        <strong className="text-blue-900">Evaluation Criteria:</strong>
                        <ul className="list-disc list-inside text-blue-800 mt-1">
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          {(technicalSkills as any).technical_skills?.assessment_metadata?.evaluation_criteria.map((criteria: string, index: number) => (
                            <li key={index}>{criteria}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(technicalSkills as any).technical_skills?.assessment_metadata?.difficulty_level && (
                      <div>
                        <strong className="text-blue-900">Difficulty Level:</strong>
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        <p className="text-blue-800 mt-1">{(technicalSkills as any).technical_skills?.assessment_metadata?.difficulty_level}</p>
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
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(technicalSkills as any).technical_skills?.overall_score || 0} / 10
                </div>
                <div className="mt-2 text-xl font-extrabold text-orange-700 flex items-center gap-2">
                  <span className="inline-block px-5 py-2 rounded-full bg-orange-300 text-orange-900 font-bold shadow border-2 border-orange-400">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    Grade: {(technicalSkills as any).technical_skills?.overall_level || 'N/A'}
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
       {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
       {technicalSkills && (technicalSkills as any).attire_analysis && (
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
               {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
               {(technicalSkills as any).attire_analysis.attire_feedback && (
                  <div className="p-4 bg-teal-50 rounded-lg border-2 border-teal-200">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    <h3 className="text-lg font-bold text-teal-900 mb-2">👔 Attire Analysis ({(technicalSkills as any).attire_analysis.attire_score || 0}/10)</h3>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <p className="text-teal-800 text-sm">{(technicalSkills as any).attire_analysis.attire_feedback}</p>
                  </div>
                )}

                {/* Body Posture Feedback */}
               {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
               {(technicalSkills as any).attire_analysis.body_posture_feedback && (
                  <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <h3 className="text-lg font-bold text-blue-900 mb-2">🏋️ Body Posture Analysis ({(technicalSkills as any).attire_analysis.body_posture_score || 0}/10)</h3>
                  <p className="text-blue-800 text-sm">{(technicalSkills as any).attire_analysis.body_posture_feedback}</p>
                  </div>
                )}

                {/* Eye Contact Feedback */}
               {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
               {(technicalSkills as any).attire_analysis.eye_contact_feedback && (
                  <div className="p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                  <h3 className="text-lg font-bold text-purple-900 mb-2">👁️ Eye Contact Analysis ({(technicalSkills as any).attire_analysis.eye_contact_score || 0}/10)</h3>
                  <p className="text-purple-800 text-sm">{(technicalSkills as any).attire_analysis.eye_contact_feedback}</p>
                  </div>
                )}
              </div>

              {/* Legacy Overall Feedback (fallback) */}
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(technicalSkills as any).attire_analysis.feedback && !(technicalSkills as any).attire_analysis.attire_feedback && (
                <div className="mb-6 p-4 bg-teal-50 rounded-lg border-2 border-teal-200">
                  <h3 className="text-lg font-bold text-teal-900 mb-2">Overall Feedback</h3>
                  <p className="text-teal-800">{(technicalSkills as any).attire_analysis.feedback}</p>
                </div>
              )}

              {/* Start and End Analysis */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Start Analysis */}
               {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
               {(technicalSkills as any).attire_analysis.start_analysis && (
                  <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                    <h3 className="text-lg font-bold text-blue-900 mb-2">Start of Interview</h3>
                  <p className="text-blue-800 text-sm">{(technicalSkills as any).attire_analysis.start_analysis}</p>
                  </div>
                )}

                {/* End Analysis */}
               {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
               {(technicalSkills as any).attire_analysis.end_analysis && (
                  <div className="p-4 bg-indigo-50 rounded-lg border-2 border-indigo-200">
                    <h3 className="text-lg font-bold text-indigo-900 mb-2">End of Interview</h3>
                  <p className="text-indigo-800 text-sm">{(technicalSkills as any).attire_analysis.end_analysis}</p>
                  </div>
                )}
              </div>

                  {/* Comparison */}
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(technicalSkills as any).attire_analysis.comparison && (
                    <div className="mb-6 p-4 bg-yellow-50 rounded-lg border-2 border-yellow-200">
                      <h3 className="text-lg font-bold text-yellow-900 mb-2">Comparison Analysis</h3>
                      <p className="text-yellow-800">{(technicalSkills as any).attire_analysis.comparison}</p>
                    </div>
                  )}
                </>
              )}

            </div>
          </div>
        )}





        {/* Additional Insights Section */}
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {(() => { const techAny: any = technicalSkills as any; return (techAny && (techAny.report_overview || techAny.key_insights || techAny.risk_flags)); })() && (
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
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {((technicalSkills as any).report_overview?.executive_summary) && (
                <div className="mb-6 p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                  <h3 className="text-lg font-bold text-purple-900 mb-2">Executive Summary</h3>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <p className="text-purple-800">{(technicalSkills as any).report_overview.executive_summary}</p>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(technicalSkills as any).report_overview.overall_rating_label && (
                    <div className="mt-3">
                      <span className="inline-block px-4 py-2 rounded-full bg-purple-300 text-purple-900 font-bold shadow border-2 border-purple-400">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        Overall Rating: {(technicalSkills as any).report_overview.overall_rating_label}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Key Insights and Risk Flags */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Key Insights */}
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {(technicalSkills as any).key_insights && (technicalSkills as any).key_insights.length > 0 && (
                  <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                    <h3 className="text-lg font-bold text-blue-900 mb-2">Key Insights</h3>
                    <ul className="list-disc list-inside text-blue-800 space-y-1">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(technicalSkills as any).key_insights.map((insight: string, index: number) => (
                        <li key={index}>{insight}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Risk Flags */}
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {(technicalSkills as any).risk_flags && (technicalSkills as any).risk_flags.length > 0 && (
                  <div className="p-4 bg-red-50 rounded-lg border-2 border-red-200">
                    <h3 className="text-lg font-bold text-red-900 mb-2">Risk Flags</h3>
                    <ul className="list-disc list-inside text-red-800 space-y-1">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(technicalSkills as any).risk_flags.map((risk: string, index: number) => (
                        <li key={index}>{risk}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Detailed Feedback */}
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(technicalSkills as any).detailed_feedback && (
                <div className="mt-6 p-4 bg-indigo-50 rounded-lg border-2 border-indigo-200">
                  <h3 className="text-lg font-bold text-indigo-900 mb-2">Detailed Feedback</h3>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <p className="text-indigo-800">{(technicalSkills as any).detailed_feedback}</p>
                </div>
              )}

              {/* Recommendations */}
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(((technicalSkills as any).recommendations && (technicalSkills as any).recommendations.length > 0) || (technicalSkills as any).attire_analysis?.recommendations) ? (
                <div className="mt-6 p-4 bg-green-50 rounded-lg border-2 border-green-200">
                  <h3 className="text-lg font-bold text-green-900 mb-2">Recommendations</h3>
                  
                  {/* General Recommendations */}
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {( (technicalSkills as any).recommendations && (technicalSkills as any).recommendations.length > 0) && (
                    <div className="mb-4">
                      <h4 className="text-md font-semibold text-green-800 mb-2">General Recommendations</h4>
                      <ul className="list-disc list-inside text-green-800 space-y-1">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {(technicalSkills as any).recommendations.map((recommendation: string, index: number) => (
                          <li key={index}>{recommendation}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Professional Presentation Recommendations */}
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(technicalSkills as any).attire_analysis?.recommendations && (
                    <div>
                      <h4 className="text-md font-semibold text-green-800 mb-2">Professional Presentation Recommendations</h4>
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      <p className="text-green-800">{(technicalSkills as any).attire_analysis.recommendations}</p>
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

