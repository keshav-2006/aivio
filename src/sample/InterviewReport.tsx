"use client";
import { useState, useEffect } from "react";
import { MessageSquare, Mic, User, Brain } from "lucide-react";
import jsPDF from 'jspdf';
import { ReportHeader } from "@/components/InterviewReport/Reportheader";
import { PerformanceSection } from "@/components/InterviewReport/PerformanceSection";
import { ChartsSection } from "@/components/InterviewReport/ChartsSection";
import { StrengthSection } from "@/components/InterviewReport/StrengthSection";
import { ImprovementSuggestions } from "@/components/InterviewReport/ImprovementSuggestions";
import { apiService } from "@/services/apiService";

const InterviewReport = () => {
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
    domainPercentile: 0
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
    }
  ]);

  const [improvementAreasState, setImprovementAreasState] = useState<any[]>([]);
  const [technicalSkills, setTechnicalSkills] = useState<any>(null);
  // Loading states removed since analysis is done in Thank You page

  // All API calls are handled in Thank You page, this component only loads from localStorage

  // Analysis is already performed in Thank You page, so we just load data from localStorage

  useEffect(() => {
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

      // Load technical skills data from session evaluation
      if (sessionEvaluation && Object.keys(sessionEvaluation).length > 0) {
        setTechnicalSkills(sessionEvaluation);
        console.log('✅ Technical skills data loaded:', sessionEvaluation);
      }

      // Update candidate data
      const duration = metadata.duration ? `${metadata.duration} minutes` : "N/A";
      const domain = sessionEvaluation.domain || metadata.domain || "General";
      
      // Use session evaluation data if available, otherwise calculate from individual scores
      let overallScore = 0;
      let percentile = 0;
      let domainRank = 0;
      let totalCandidatesInDomain = 0;
      let domainPercentile = 0;

      if (sessionEvaluation.overall_score !== undefined) {
        overallScore = parseFloat(sessionEvaluation.overall_score);
        percentile = parseFloat(sessionEvaluation.percentile || 0);
        domainRank = sessionEvaluation.domain_rank || 0;
        totalCandidatesInDomain = sessionEvaluation.total_candidates_in_domain || 0;
        domainPercentile = percentile; // Use same percentile for domain
        
        console.log('✅ Using session evaluation data:', {
          overallScore,
          percentile,
          domainRank,
          totalCandidatesInDomain,
          percentileMessage: sessionEvaluation.percentile_message,
          rankingMessage: sessionEvaluation.ranking_message
        });
      } else {
        // Fallback: Calculate overall score from available data
        const scores = [];
        if (emotionData.eq_score) scores.push(parseFloat(emotionData.eq_score)); 
        if (confidenceData.analytical_thinking_score) scores.push(parseFloat(confidenceData.analytical_thinking_score));
        if (confidenceData.problem_solving_score) scores.push(parseFloat(confidenceData.problem_solving_score));
        if (attireData.eye_contact_score) scores.push(parseFloat(attireData.eye_contact_score));
        if (attireData.posture_score) scores.push(parseFloat(attireData.posture_score));
        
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
        domainPercentile: domainPercentile
      });

      console.log('📋 All API Response Data Summary:');
      console.log('Session Evaluation:', sessionEvaluation);
      console.log('Confidence Data:', {
        analytical_thinking_score: confidenceData.analytical_thinking_score,
        problem_solving_score: confidenceData.problem_solving_score,
        email: confidenceData.email,
        session_id: confidenceData.session_id
      });
      console.log('Emotion Data:', { eq_score: emotionData.eq_score });
      console.log('Attire Data:', { 
        eye_contact_score: attireData.eye_contact_score,
        posture_score: attireData.posture_score 
      });
      console.log('Combined Score:', combinedScore);

      // Update skill categories with real data
      const updatedCategories = [...skillCategories];
      
      // Communication & Language (from grammar analysis)
      console.log('Grammar data for communication scores:', grammarData);
      if (grammarData.result) {
        const result = grammarData.result;
        
        // Map actual grammar API fields to our categories
        updatedCategories[0].skills[0].score = parseFloat(result.english_vocabulary) || 0; // English Vocabulary
        updatedCategories[0].skills[1].score = parseFloat(result.english_grammar) || 0;    // English Grammar  
        updatedCategories[0].skills[2].score = parseFloat(result.english_pronunciation) || 0; // English Pronunciation
        updatedCategories[0].skills[3].score = parseFloat(result.diction) || 0;             // Diction
        updatedCategories[0].skills[4].score = parseFloat(result.communication_clarity) || 0; // Communication Clarity
        
        console.log('Updated Communication & Language scores:');
        console.log('- English Vocabulary:', updatedCategories[0].skills[0].score);
        console.log('- English Grammar:', updatedCategories[0].skills[1].score);
        console.log('- English Pronunciation:', updatedCategories[0].skills[2].score);
        console.log('- Diction:', updatedCategories[0].skills[3].score);
        console.log('- Communication Clarity:', updatedCategories[0].skills[4].score);
      } else {
        console.log('No grammar result data available, using default scores');
      }
      
      // Vocal Performance (from grammar analysis vocal data)
      if (grammarData.result) {
        const result = grammarData.result;
        
        updatedCategories[1].skills[0].score = parseFloat(result.voice_intonation_and_modulation) || 0; // Voice Intonation
        updatedCategories[1].skills[1].score = parseFloat(result.tone) || 0;       // Tone
        updatedCategories[1].skills[2].score = parseFloat(result.pitch) || 0;      // Pitch
        updatedCategories[1].skills[3].score = parseFloat(result.rhythm) || 0;     // Rhythm
        
        console.log('Updated Vocal Performance scores:');
        console.log('- Voice Intonation:', updatedCategories[1].skills[0].score);
        console.log('- Tone:', updatedCategories[1].skills[1].score);
        console.log('- Pitch:', updatedCategories[1].skills[2].score);
        console.log('- Rhythm:', updatedCategories[1].skills[3].score);
      } else {
        // Fallback to default if no vocal data
        updatedCategories[1].skills[0].score = 0;
        updatedCategories[1].skills[1].score = 0;
        updatedCategories[1].skills[2].score = 0;
        updatedCategories[1].skills[3].score = 0;
        console.log('No vocal data available, using zeros');
      }
      
      // Non-Verbal Behaviour (from attire analysis)
      if (attireData.eye_contact_score !== undefined) {
        updatedCategories[2].skills[0].score = parseFloat(attireData.attire_score) || 0; // Professional attire (mock)
        updatedCategories[2].skills[1].score = parseFloat(attireData.posture_score) || 0;
        updatedCategories[2].skills[2].score = parseFloat(attireData.eye_contact_score) || 0;
        updatedCategories[2].skills[3].score = parseFloat(combinedScore.confidence_presence_score) || 0; // Confidence (mock)
      }
      
      // Cognitive & Composure (from confidence and emotion analysis)
      if (confidenceData.problem_solving_score !== undefined) {
        updatedCategories[3].skills[0].score = parseFloat(confidenceData.problem_solving_score) || 0;
        updatedCategories[3].skills[1].score = parseFloat(confidenceData.analytical_thinking_score) || 0;
        
        console.log('✅ Updated Cognitive scores from confidence API:');
        console.log('- Problem Solving:', updatedCategories[3].skills[0].score);
        console.log('- Analytical Thinking:', updatedCategories[3].skills[1].score);
      } else {
        console.log('⚠️ No confidence data available, using default scores');
      }
      
      // Cognitive & Composure score from emotion analysis
      console.log('📊 Processing emotion data for EQ score:', emotionData);
      if (emotionData.eq_score !== undefined) {
        // Convert from 0-1 scale to 0-10 scale
        const eqScore = parseFloat(emotionData.eq_score) || 0;
        updatedCategories[3].skills[2].score = parseFloat(eqScore.toFixed(1));
        console.log('✅ Setting Cognitive & Composure score to:', eqScore, '(converted from', emotionData.eq_score, ')');
      } else {
        console.log('⚠️ No eq_score found in emotion data, using default');
        updatedCategories[3].skills[2].score = 5.0;
      }
      
      setSkillCategories(updatedCategories);
      
      // Generate improvement areas based on low scores
      const areas = updatedCategories.flatMap(category => 
        category.skills
          .filter(skill => skill.score < 6)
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

  // Calculate strengths (scores 7-10) and improvement areas (scores 0-4)
  const strengths = allSkills.filter(skill => skill.score >= 7 && skill.score <= 10);
  const improvementAreas = allSkills.filter(skill => skill.score >= 0 && skill.score < 4);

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
        `Interview ID: ${localStorage.getItem('interview_session_id') || 'N/A'}`,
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

      // Technical Skill Analysis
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
        strengths.forEach((strength) => {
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
            "Cognitive & Composure": "Your cognitive composure under pressure demonstrates excellent mental resilience. This stability allows you to perform consistently in challenging situations."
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
      improvementAreas.forEach((area) => {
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
            "Cognitive & Composure": "Cognitive composure under pressure needs development. Practice stress management and maintaining focus in challenging situations."
          };
          
          const statement = improvementStatements[area.name] || "This area requires focused improvement to enhance your professional performance.";
          yPosition = addSkillCard(area.name, area.score, statement, yPosition);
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
        const sessionId = localStorage.getItem('interview_session_id');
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

      const sessionId = localStorage.getItem("interview_session_id") as string;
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
          isDomainBased={isDomainBased}
          onDownloadPDF={handleDownloadPDF}
          onDownloadCSV={() => console.log('CSV download not implemented')}
        />

        <PerformanceSection 
          categories={skillCategories}
        />

        <ChartsSection 
          skillsData={allSkills}
          totalScore={totalScore}
          maxPossibleScore={maxPossibleScore}
        />



        {/* Technical Skill Analysis Section */}
        {technicalSkills && (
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
              <div className="overflow-x-auto">
                <table className="min-w-full rounded-xl shadow-lg border-2 border-orange-400" style={{background: 'linear-gradient(135deg, #fff7ed 70%, #fed7aa 100%)'}}>
                  <thead>
                    <tr className="bg-gradient-to-r from-orange-200 via-orange-300 to-orange-400">
                      <th className="py-4 px-6 text-left text-orange-900 font-bold text-lg border-b-2 border-orange-400 border-r-2">Question</th>
                      <th className="py-4 px-6 text-left text-orange-900 font-bold text-lg border-b-2 border-orange-400 border-r-2">Evaluation</th>
                      <th className="py-4 px-6 text-left text-orange-900 font-bold text-lg border-b-2 border-orange-400">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                                         {technicalSkills.question_levels && Object.entries(technicalSkills.question_levels).map(([questionNum, level]: [string, any]) => {
                       const getGradeStyle = (level: string) => {
                         switch(level) {
                           case 'Good': return 'bg-orange-300 text-orange-900';
                           case 'Moderate': return 'bg-orange-200 text-orange-900';
                           case 'Satisfactory': return 'bg-orange-100 text-orange-900';
                           case 'Not Satisfactory': return 'bg-orange-50 text-orange-900';
                           default: return 'bg-orange-100 text-orange-900';
                         }
                       };

                       const getRemarks = (level: string) => {
                         switch(level) {
                           case 'Good': return 'Excellent understanding and clear communication of concepts.';
                           case 'Moderate': return 'Good grasp of fundamentals with room for improvement in depth.';
                           case 'Satisfactory': return 'Basic understanding demonstrated with some gaps in knowledge.';
                           case 'Not Satisfactory': return 'Limited understanding and needs significant improvement.';
                           default: return 'Basic understanding demonstrated with some gaps in knowledge.';
                         }
                       };
                       
                       return (
                         <tr key={questionNum} className="hover:bg-orange-300 transition-all">
                           <td className="py-3 px-6 text-orange-800 font-semibold border-b border-orange-100 border-r-2 text-center">{questionNum}</td>
                           <td className="py-3 px-6 border-b border-orange-200 text-center border-r-2">
                             <span className={`inline-block px-5 py-2 rounded-full font-bold shadow border-2 border-orange-400 ${getGradeStyle(level)}`}>{level}</span>
                           </td>
                           <td className="py-3 px-6 border-b border-orange-200 text-left">
                             <span className="text-orange-800 font-medium text-sm leading-relaxed">{getRemarks(level)}</span>
                           </td>
                         </tr>
                       );
                     })}
                  </tbody>
                </table>
              </div>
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
                   {technicalSkills.overall_score || 0} / 10
                 </div>
                 <div className="mt-2 text-xl font-extrabold text-orange-700 flex items-center gap-2">
                   <span className="inline-block px-5 py-2 rounded-full bg-orange-300 text-orange-900 font-bold shadow border-2 border-orange-400">
                     Grade: {technicalSkills.overall_level || 'N/A'}
                   </span>
                 </div>
                 <div className="mt-4 text-lg text-orange-800 text-center">
                   <p><strong>Applied Role:</strong> {technicalSkills.applied_role || 'N/A'}</p>
                   <p><strong>Total Questions:</strong> {technicalSkills.total_evaluated_questions || 0}</p>
                   <p><strong>Questions Answered:</strong> {technicalSkills.total_answered_questions || 0}</p>
                 </div>
               </div>
            </div>
          </div>
        )}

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
      </div>
    </div>
  );
};

export default InterviewReport;

