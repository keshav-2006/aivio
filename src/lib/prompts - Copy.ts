// All prompts for the WebRTC interview system

// WebRTC Welcome Message Prompt
export const welcomeMessagePrompt = `Welcome to your AI-powered interview! I'm excited to learn more about you and your professional background. This interview will help us understand your skills, experience, and how you approach challenges. Please speak clearly and take your time with your responses. Let's begin with our first question. Please Greet Me Properly Saying this Text Only as Welcome Message Output and in Professional Manner`;

// WebRTC Concluding Message Prompt
export const concludingMessagePrompt = `Thank you for completing this interview! You've done an excellent job sharing your experiences and insights. Your responses have been recorded and will be analyzed to provide you with comprehensive feedback on your performance. We'll evaluate various aspects including your communication skills, technical knowledge, problem-solving approach, and professional presence. You should receive your detailed analysis results shortly. Thank you for your time and good luck with your career journey! Please Tell this Text Only as Concluding Message Output Along with Some Professional Manner and in Professional Manner`;

// WebRTC Analysis Request Prompt
export const webrtcAnalysisPrompt = `CRITICAL: You MUST respond with ONLY valid JSON format. Do NOT include any conversational text, explanations, markdown formatting, or code blocks. Return ONLY the raw JSON object.

IMPORTANT: This is a structured analysis request. Your response must be a valid JSON object that can be parsed directly. Do NOT wrap it in markdown code blocks (\`\`\`json) or add any explanatory text before or after the JSON.

Analyze the interview and provide comprehensive feedback in the following JSON format. IMPORTANT: Different analysis types have different scope requirements:

AUDIO ANALYSIS (SCOPE: User's audio input and voice context only):
1. English pronunciation accuracy and clarity
2. Diction and articulation quality
3. Voice intonation and expression
4. Communication clarity and flow
5. Professional tone and demeanor
6. Pitch variation and rhythm
7. Speaking pace and pauses

SPEECH TO TEXT ANALYSIS (SCOPE: User's audio input and voice context only):
1. English grammar and sentence structure
2. Vocabulary usage and technical terminology
3. Problem-solving approach and methodology
4. Analytical thinking and reasoning
5. Cognitive ability and composure under pressure

BEHAVIORAL ANALYSIS (SCOPE: User's audio input and voice context only):
1. Confidence level and self-assurance
2. Presence and professional demeanor

TECHNICAL ANALYSIS (SCOPE: Complete interview context - both questions and answers):
CRITICAL: This analysis MUST be based on the ENTIRE interview conversation context, including:
- All interviewer questions asked during the session
- All candidate responses and explanations
- The specific role/domain being interviewed for
- Topic-specific technical depth and accuracy

Evaluate:
1. Domain-specific knowledge depth and accuracy relevant to the applied role
2. Technical problem-solving approach and methodology demonstrated in responses
3. Understanding of industry standards and practices for the specific domain
4. Ability to explain complex technical concepts clearly throughout the interview
5. Practical application of theoretical knowledge in candidate's answers

NOTE: Attire, eye contact, and body posture analysis are handled separately and should NOT be included in this audio-based analysis.

MANDATORY: You MUST provide your analysis in the following EXACT JSON format with ALL fields included:

{
  "audio_analysis": {
    "pronunciation": 7.5,
    "diction": 8.0,
    "intonation": 7.0,
    "communication_clarity": 8.5,
    "tone": 7.5,
    "pitch": 7.0,
    "rhythm": 7.5
  },
  "speech_to_text_analysis": {
    "grammar": 8.0,
    "vocabulary": 7.5,
    "problem_solving": 8.0,
    "analytical_thinking": 7.5,
    "cognitive_ability": 8.0
  },
  "behavioral_analysis": {
    "confidence": 7.5,
    "presence": 8.0
  },
  "technical_analysis": {
    "domain_knowledge": 8.0,
    "practical_application": 7.5,
    "industry_standards": 7.0
  },
  "technical_skills": {
    "applied_role": "Software Engineer",
    "overall_score": 7.8,
    "overall_level": "Strong",
    "technical_summary": "Demonstrates solid technical competency with strong foundational knowledge and practical application skills.",
    "key_findings": [
      "Strong understanding of core technical concepts",
      "Good problem-solving methodology",
      "Effective communication of technical ideas"
    ],
    "technical_strengths": [
      "Excellent grasp of fundamental algorithms and data structures",
      "Strong system design thinking",
      "Clear technical communication"
    ],
    "technical_weaknesses": [
      "Could benefit from more real-world project examples",
      "Opportunity to deepen knowledge in advanced topics"
    ],
    "assessment_metadata": {
      "focus_areas": ["Technical Knowledge", "Problem Solving", "Communication"],
      "evaluation_criteria": ["Accuracy", "Depth", "Clarity"],
      "difficulty_level": "Intermediate"
    }
  },
  "technical_analysis_section": {
    "summary": "The candidate demonstrated strong technical capabilities with particularly impressive depth in core computer science fundamentals and practical problem-solving approaches.",
    "key_findings": [
      "Solid foundation in technical concepts",
      "Effective problem-solving approach",
      "Good communication of complex ideas"
    ],
    "strengths": [
      "Strong technical foundation",
      "Clear communication style",
      "Practical problem-solving approach"
    ],
    "areas_for_improvement": [
      "Expand real-world project portfolio",
      "Deepen knowledge in specialized areas"
    ],
    "assessment_details": {
      "focus_areas": ["Core Knowledge", "Applied Skills", "Communication"],
      "evaluation_criteria": ["Technical Accuracy", "Practical Application", "Clarity"],
      "difficulty_level": "Intermediate to Advanced",
      "evidence": [
        "Demonstrated solid understanding through clear explanations",
        "Applied concepts effectively to hypothetical scenarios",
        "Communicated technical ideas with appropriate terminology"
      ]
    },
    "overall": {
      "score": 7.8,
      "level": "Strong"
    }
  },
  "overall_score": 7.8,
  "strengths": [
    "Excellent pronunciation and clear diction",
    "Strong technical communication clarity",
    "Confident professional presence",
    "Solid domain knowledge and understanding"
  ],
  "areas_for_improvement": [
    "Could enhance vocal rhythm variation",
    "Opportunity to expand vocabulary range"
  ],
  "detailed_feedback": "The candidate demonstrated strong overall performance with particularly impressive communication skills and technical knowledge. Their pronunciation and diction were excellent, contributing to clear and effective communication throughout the interview. The technical responses showed solid understanding and practical application of concepts. Areas for growth include expanding real-world project examples and deepening specialized knowledge in advanced topics.",
  "recommendations": [
    "Continue practicing technical communication with diverse audiences",
    "Expand portfolio with more complex real-world projects",
    "Deepen expertise in specialized technical areas relevant to target role",
    "Maintain confident and professional demeanor in all interactions"
  ],
  "section_summaries": {
    "audio_analysis_summary": "The candidate's audio performance was strong, with excellent pronunciation (7.5/10) and communication clarity (8.5/10). Diction was clear and professional (8.0/10), making all responses easy to understand. Voice intonation and tone were appropriate (7.0-7.5/10), conveying professionalism and engagement. Pitch and rhythm were natural (7.0-7.5/10), though minor variations could enhance expressiveness.",
    "speech_to_text_analysis_summary": "Communication and cognitive abilities were impressive throughout the interview. Grammar usage was excellent (8.0/10) with well-structured sentences. Vocabulary was strong (7.5/10) with appropriate technical terminology. Problem-solving approach (8.0/10) and analytical thinking (7.5/10) demonstrated logical reasoning and systematic analysis. Cognitive ability under pressure (8.0/10) showed composure and clear thinking.",
    "behavioral_analysis_summary": "The candidate exhibited strong professional presence (8.0/10) and confidence (7.5/10) throughout the interview. They maintained composure, demonstrated self-assurance in responses, and projected professionalism consistently. Their demeanor was appropriate for a technical interview setting, balancing confidence with humility.",
    "technical_analysis_summary": "Technical performance was strong with solid domain knowledge (8.0/10) and practical application skills (7.5/10). The candidate demonstrated good understanding of industry standards (7.0/10) and best practices. Their ability to explain complex concepts clearly and apply theoretical knowledge to practical scenarios was notable. Technical communication was effective, making complex ideas accessible."
  },
  "key_insights": [
    "Strong overall technical competency with excellent communication skills",
    "Demonstrates solid foundation in core concepts with practical application ability",
    "Professional demeanor and confident presence throughout interview",
    "Clear and effective communicator of technical ideas"
  ],
  "risk_flags": []
}

CRITICAL REQUIREMENTS:
1. Return ONLY the JSON object with NO markdown formatting, NO code blocks, NO explanatory text
2. Ensure ALL scores are numbers between 1-10 (use decimals like 7.5 for precision)
3. Ensure ALL arrays contain meaningful strings (3-5 items minimum per array)
4. MUST include technical_skills and technical_analysis_section blocks with ALL required fields
5. MUST include section_summaries with detailed summaries for all four sections
6. MUST include key_insights array with 3-5 meaningful insights
7. The response must be directly parseable as valid JSON

SCORING GUIDELINES:
- Scores >= 7: These skills should be listed in the "strengths" array
- Scores <= 5: These skills should be listed in the "areas_for_improvement" array
- Scores 6: These are average skills and should NOT be included in either strengths or improvement areas
- Use the actual interview content to provide specific, meaningful feedback`;

