const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const crypto = require('crypto');
require('dotenv').config();

// Import all prompts from prompts.js
const {
  hrRound,
  scoringCriteria,
  domainPrompts,
  rolePrompts,
  structureAnalysisPrompt,
  attireAnalysisPrompt,
  getResumeAnalysisPrompt,
  getFallbackAnalysisPrompt
} = require('./prompts');
const {
  getUsers,
  saveUsers,
  getPasswordResets,
  savePasswordResets,
  getZegoInterviewSessions,
  createZegoInterviewSession,
  updateZegoInterviewSession,
  getZegoInterviewSessionByTaskId,
  getZegoInterviewSessionByInterviewId,
  getZegoInterviewSessionsByActivityStatus,
} = require('./utils/storage');
const {
  hashPassword,
  comparePassword,
  generateJwt,
  createPasswordResetToken,
  hashToken,
  getPasswordResetExpiry,
} = require('./utils/auth');
const { sendPasswordResetEmail } = require('./utils/mailer');

const app = express();
// const PORT = process.env.BACKEND_PORT || 3001;
const PORT = 3001;
// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for file uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  }
});

// // Middleware
// app.use(cors({
//   origin: process.env.FRONTEND_URL || 'http://localhost:3000/' || "https://aiinterviewer.skillara.asia/",
//   credentials: true
// }));   

app.use(cors({
  origin: '*',   // allow all origins
  credentials: false  // must be false if origin is '*'
}));


app.use(express.json({ limit: '50mb' })); // Increase body size limit to handle large profile data
app.use(express.text({ type: ["application/sdp", "text/plain"] }));

// In-memory storage for interview sessions (in production, use a database)
const interviewSessions = new Map();

function generateId() {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return crypto.randomBytes(16).toString('hex');
}

function sanitizeUser(user) {
  if (!user) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

async function findUserByEmailOrUsername(identifier, username) {
  const users = await getUsers();
  const normalizedEmail = identifier?.trim().toLowerCase();
  const normalizedUsername = username?.trim().toLowerCase();

  return users.find((user) => {
    const emailMatch = normalizedEmail && user.email?.toLowerCase() === normalizedEmail;
    const usernameMatch = normalizedUsername && user.username?.toLowerCase() === normalizedUsername;
    return emailMatch || usernameMatch;
  }) || null;
}

function buildPasswordResetLink(token) {
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  return `${normalizedBase}/reset-password/${token}`;
}

// Authentication Endpoints
app.post('/api/auth/register', async (req, res) => {
  try {
    const {
      name,
      username,
      email,
      identifier,
      password,
      mobileNumber,
      photoUrl,
      role = 'candidate',
      verificationToken,
      isVerified,
    } = req.body || {};

    const resolvedEmail = (identifier || email || '').trim().toLowerCase();
    const resolvedUsername = (username || '').trim();

    if (!name || !resolvedUsername || !resolvedEmail || !password) {
      return res.status(400).json({
        success: false,
        error: 'Name, username, email, and password are required',
      });
    }

    const users = await getUsers();

    if (users.some((user) => user.email?.toLowerCase() === resolvedEmail)) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email already exists',
      });
    }

    if (users.some((user) => user.username?.toLowerCase() === resolvedUsername.toLowerCase())) {
      return res.status(409).json({
        success: false,
        error: 'An account with this username already exists',
      });
    }

    const passwordHash = await hashPassword(password);

    const newUser = {
      _id: generateId(),
      name: name.trim(),
      username: resolvedUsername,
      email: resolvedEmail,
      mobileNumber: mobileNumber?.trim() || null,
      photoUrl: photoUrl?.trim() || null,
      role: (role || 'candidate').toLowerCase(),
      passwordHash,
      isVerified: typeof isVerified === 'boolean' ? isVerified : true,
      verificationToken: verificationToken || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    console.log('✅ [AUTH] Registering new user with data:', {
      name: newUser.name,
      email: newUser.email,
      username: newUser.username,
      mobileNumber: newUser.mobileNumber,
      photoUrl: newUser.photoUrl,
      role: newUser.role
    });

    users.push(newUser);
    await saveUsers(users);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: sanitizeUser(newUser),
      },
    });
  } catch (error) {
    console.error('❌ [AUTH] Registration error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to register user',
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, username, password, role } = req.body || {};

    if (!password) {
      return res.status(400).json({
        success: false,
        error: 'Password is required',
      });
    }

    const user = await findUserByEmailOrUsername(identifier, username);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    if (role && user.role !== String(role).toLowerCase()) {
      return res.status(403).json({
        success: false,
        error: `This account belongs to the ${user.role} role. Please switch to the correct role to continue.`,
      });
    }

    const isValidPassword = await comparePassword(password, user.passwordHash);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    console.log('✅ [AUTH] Login successful, user data:', {
      _id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      mobileNumber: user.mobileNumber,
      photoUrl: user.photoUrl,
      role: user.role
    });

    const tokenData = generateJwt(user);
    
    console.log('✅ [AUTH] JWT token generated, payload includes:', {
      userId: user._id,
      email: user.email,
      mobileNumber: user.mobileNumber,
      photoUrl: user.photoUrl
    });

    return res.json({
      success: true,
      data: {
        user: sanitizeUser(user),
        token: tokenData.token,
        meta: {
          issuedAt: tokenData.issuedAt,
          expiresAt: tokenData.expiresAt,
        },
      },
    });
  } catch (error) {
    console.error('❌ [AUTH] Login error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to login',
    });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await findUserByEmailOrUsername(normalizedEmail, null);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'No account found with this email. Please register to continue.',
        action: 'register',
      });
    }

    const resets = await getPasswordResets();
    const token = createPasswordResetToken();
    const tokenHash = hashToken(token);
    const expiresAt = getPasswordResetExpiry();

    const filteredResets = resets.filter((entry) => entry.userId !== user._id);
    filteredResets.push({
      userId: user._id,
      email: user.email,
      tokenHash,
      expiresAt,
      createdAt: new Date().toISOString(),
    });

    await savePasswordResets(filteredResets);

    const resetLink = buildPasswordResetLink(token);

    if (process.env.NODE_ENV !== 'production') {
      console.log('📧 [AUTH] Password reset link (development):', resetLink);
    }

    try {
      await sendPasswordResetEmail(user.email, resetLink);
    } catch (mailError) {
      console.error('❌ [AUTH] Failed to send reset email:', mailError);
      return res.status(500).json({
        success: false,
        error: 'Unable to send password reset email. Please contact support.',
      });
    }

    return res.json({
      success: true,
      message: 'Password reset email sent successfully',
      data: {
        email: user.email,
        expiresAt,
      },
    });
  } catch (error) {
    console.error('❌ [AUTH] Forgot password error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process password reset request',
    });
  }
});

app.get('/api/auth/password-reset/:token', async (req, res) => {
  try {
    const { token } = req.params;
    if (!token) {
      return res.status(400).json({
        success: false,
        error: 'Reset token is required',
      });
    }

    const tokenHash = hashToken(token);
    const resets = await getPasswordResets();
    const entry = resets.find((candidate) => candidate.tokenHash === tokenHash);

    if (!entry) {
      return res.status(404).json({
        success: false,
        error: 'This password reset link is invalid or has already been used.',
      });
    }

    if (Date.now() > entry.expiresAt) {
      return res.status(410).json({
        success: false,
        error: 'This password reset link has expired. Please request a new one.',
      });
    }

    return res.json({
      success: true,
      data: {
        email: entry.email,
        expiresAt: entry.expiresAt,
      },
    });
  } catch (error) {
    console.error('❌ [AUTH] Password reset token validation error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to validate reset token',
    });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body || {};

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        error: 'Reset token and new password are required',
      });
    }

    const tokenHash = hashToken(token);
    const resets = await getPasswordResets();
    const resetEntryIndex = resets.findIndex((entry) => entry.tokenHash === tokenHash);

    if (resetEntryIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Invalid or already used reset link. Please request a new one.',
      });
    }

    const resetEntry = resets[resetEntryIndex];

    if (Date.now() > resetEntry.expiresAt) {
      return res.status(410).json({
        success: false,
        error: 'This password reset link has expired. Please request a new one.',
      });
    }

    const users = await getUsers();
    const userIndex = users.findIndex((candidate) => candidate._id === resetEntry.userId);

    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'User account no longer exists',
      });
    }

    const newHash = await hashPassword(password);
    users[userIndex].passwordHash = newHash;
    users[userIndex].updatedAt = new Date().toISOString();

    await saveUsers(users);

    const remainingResets = resets.filter((entry) => entry.userId !== resetEntry.userId);
    await savePasswordResets(remainingResets);

    const tokenData = generateJwt(users[userIndex]);

    return res.json({
      success: true,
      message: 'Password updated successfully',
      data: {
        user: sanitizeUser(users[userIndex]),
        token: tokenData.token,
        meta: {
          issuedAt: tokenData.issuedAt,
          expiresAt: tokenData.expiresAt,
        },
      },
    });
  } catch (error) {
    console.error('❌ [AUTH] Reset password error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to reset password',
    });
  }
});

// Normalize incoming role/domain to match prompt keys
function normalizeDomainOrRole(value) {
  if (!value || typeof value !== 'string') return '';
  const v = value.trim();
  // Domain code aliases → full names used in domainPrompts
  const DOMAIN_CODE_MAP = {
    'OS': 'Operating System',
    'DBMS': 'Database Management System',
    'Networks': 'Computer Networks',
  };

  // Common loose matches
  const LOWER_MAP = {
    'operating systems': 'Operating System',
    'operating system': 'Operating System',
    'database': 'Database Management System',
    'dbms': 'Database Management System',
    'network': 'Computer Networks',
    'networks': 'Computer Networks',
  };

  if (DOMAIN_CODE_MAP[v]) return DOMAIN_CODE_MAP[v];
  const lower = v.toLowerCase();
  if (LOWER_MAP[lower]) return LOWER_MAP[lower];
  return value; // return as-is for exact prompt key matches (e.g., role names)
}

// Function to personalize profile prompts based on profile data
function personalizeProfilePrompts(basePrompts, profileData, role) {
  let personalizedInstructions = basePrompts.instructions;
  let personalizedFirstQuestion = basePrompts.firstQuestion;

  // Extract detailed information from profileBuildResult structure
  const githubProfile = profileData.githubProfile || {};
  const linkedinProfile = profileData.linkedinProfile || {};
  const resumeData = profileData.resumeData || {};
  const githubRepos = profileData.githubRepos || [];

  // Extract specific details
  const githubUsername = githubProfile.login || profileData.githubUsername || '';
  const linkedinUsername = linkedinProfile.username || profileData.linkedinUsername || '';
  const githubBio = githubProfile.bio || '';
  const githubLocation = githubProfile.location || '';
  const githubCompany = githubProfile.company || '';
  const linkedinHeadline = linkedinProfile.headline || '';
  const linkedinLocation = linkedinProfile.location || '';
  const linkedinCompany = linkedinProfile.company || '';
  
  // Resume data - handle both old and new structure
  const skills = resumeData.skills || [];
  const experience = resumeData.experience || [];
  const education = resumeData.education || [];
  const projects = resumeData.projects || [];
  
  // Extract skills from the structured format
  let allSkills = [];
  if (skills && typeof skills === 'object') {
    allSkills = [
      ...(skills.programming_languages || []),
      ...(skills.frameworks || []),
      ...(skills.databases || []),
      ...(skills.tools || []),
      ...(skills.other || [])
    ];
  } else if (Array.isArray(skills)) {
    allSkills = skills;
  }
  
  // GitHub repositories (first 2)
  const topRepos = githubRepos.slice(0, 2);
  const repoNames = topRepos.map(repo => repo.name).join(', ');
  const repoLanguages = [...new Set(topRepos.flatMap(repo => repo.languages || []))].join(', ');
  const repoDescriptions = topRepos.map(repo => repo.description || '').filter(desc => desc).join(' | ');

  // Build comprehensive personalization context
  let personalizationContext = '';
  
  // GitHub information
  if (githubUsername) {
    personalizationContext += ` The candidate's GitHub username is ${githubUsername}. `;
    if (githubBio) {
      personalizationContext += ` Their GitHub bio: "${githubBio}". `;
    }
    if (githubLocation) {
      personalizationContext += ` They are located in ${githubLocation}. `;
    }
    if (githubCompany) {
      personalizationContext += ` They work at ${githubCompany}. `;
    }
    if (githubProfile.public_repos) {
      personalizationContext += ` They have ${githubProfile.public_repos} public repositories. `;
    }
    if (githubProfile.followers) {
      personalizationContext += ` They have ${githubProfile.followers} GitHub followers. `;
    }
    if (githubProfile.blog) {
      personalizationContext += ` Their portfolio/blog: ${githubProfile.blog}. `;
    }
  }
  
  // LinkedIn information
  if (linkedinUsername) {
    personalizationContext += ` Their LinkedIn profile is ${linkedinUsername}. `;
    if (linkedinHeadline) {
      personalizationContext += ` Their LinkedIn headline: "${linkedinHeadline}". `;
    }
    if (linkedinLocation) {
      personalizationContext += ` LinkedIn location: ${linkedinLocation}. `;
    }
    if (linkedinCompany) {
      personalizationContext += ` LinkedIn company: ${linkedinCompany}. `;
    }
  }
  
  // Resume skills and experience
  if (allSkills && allSkills.length > 0) {
    personalizationContext += ` They have technical skills in: ${allSkills.join(', ')}. `;
  }
  
  if (experience && experience.length > 0) {
    const recentExperience = experience.slice(0, 2).map(exp => 
      `${exp.title} at ${exp.company} (${exp.duration || 'Duration not specified'})`
    ).join('; ');
    personalizationContext += ` Their recent work experience includes: ${recentExperience}. `;
  }
  
  if (education && education.length > 0) {
    const recentEducation = education.slice(0, 2).map(edu => 
      `${edu.degree} in ${edu.field} from ${edu.institution}`
    ).join('; ');
    personalizationContext += ` Their education background: ${recentEducation}. `;
  }
  
  if (projects && projects.length > 0) {
    const recentProjects = projects.slice(0, 2).map(proj => 
      `${proj.name}: ${proj.description || 'No description'}`
    ).join('; ');
    personalizationContext += ` They have worked on projects: ${recentProjects}. `;
  }
  
  // GitHub repositories
  if (topRepos.length > 0) {
    personalizationContext += ` Their top GitHub repositories are: ${repoNames}. `;
    if (repoLanguages) {
      personalizationContext += ` These repos use technologies like: ${repoLanguages}. `;
    }
    if (repoDescriptions) {
      personalizationContext += ` Repository descriptions: ${repoDescriptions}. `;
    }
  }

  // Enhanced instructions with detailed personalization
  personalizedInstructions += personalizationContext;
  personalizedInstructions += ` Use this comprehensive information to ask highly targeted and relevant questions. Reference their specific GitHub activity, work experience, education, projects, and technical skills. Ask about their recent repositories, work projects, and how their background aligns with the ${role} position. Be specific about their technologies and experiences.`;

  // Create a highly personalized first question
  if (githubUsername || linkedinUsername || allSkills.length > 0 || topRepos.length > 0) {
    personalizedFirstQuestion = `Hello! I'm excited to learn about your ${role} experience. `;
    
    if (githubUsername) {
      personalizedFirstQuestion += `I see you're active on GitHub as ${githubUsername} with ${githubProfile.public_repos || 0} repositories. `;
      if (githubBio) {
        personalizedFirstQuestion += `I noticed from your bio that you're ${githubBio.toLowerCase()}. `;
      }
    }
    
    if (topRepos.length > 0) {
      personalizedFirstQuestion += `I see some interesting repositories like ${repoNames}. `;
    }
    
    if (allSkills.length > 0) {
      personalizedFirstQuestion += `I can see you have experience with ${allSkills.slice(0, 3).join(', ')}. `;
    }
    
    if (experience.length > 0) {
      const currentRole = experience[0];
      personalizedFirstQuestion += `I see you're currently working as ${currentRole.title} at ${currentRole.company}. `;
    }
    
    personalizedFirstQuestion += `Could you tell me about a recent project you're particularly proud of and how it demonstrates your expertise for this ${role} position?`;
  }

  return {
    instructions: personalizedInstructions,
    firstQuestion: personalizedFirstQuestion
  };
}

// Generate ephemeral token endpoint
app.get('/api/token', async (req, res) => {
  console.log('🔑 [BACKEND] Ephemeral token request received:', {
    domain: req.query.domain,
    interview_id: req.query.interview_id,
    timestamp: new Date().toISOString(),
    userAgent: req.get('User-Agent')?.substring(0, 100)
  });
  
  try {
    const { domain: rawDomain, interview_id } = req.query;
    const domain = normalizeDomainOrRole(rawDomain);
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      console.error('❌ [BACKEND] OpenAI API key not configured');
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    const model = "gpt-4o-mini-realtime-preview-2024-12-17"; // Use GPT-4o mini Realtime
    
    let domainConfig;
    
    // If interview_id is provided, try to get personalized instructions from the session
    if (interview_id) {
      // Find session by interview_id
      let session = null;
      for (const [sessionId, sessionData] of interviewSessions.entries()) {
        if (sessionData.interview_id === interview_id) {
          session = sessionData;
          break;
        }
      }
      
      if (session && session.instructions) {
        // For real-time speech-to-speech, the model maintains context automatically
        // No need to inject conversation history - it's handled by the WebRTC session
        domainConfig = {
          instructions: session.instructions + '\n\nThis is a real-time speech-to-speech interview. Respond naturally and conversationally, maintaining context throughout the entire conversation.\n\nCRITICAL: NEVER repeat questions you have already asked. NEVER repeat statements or information you have already mentioned. Track conversation progress mentally - remember what topics have been covered. Always move forward to new questions or deeper follow-ups. Progress through topics systematically without repeating previously asked questions. Make the interview feel like a natural, real-time conversation with continuous forward momentum.\n\nIf the candidate is silent for more than 10-15 seconds, gently remind them to respond with phrases like "Please take your time to answer" or "I\'m listening, please go ahead." Do NOT restart or loop back to the beginning if the candidate says "start from first", "start over", "begin again", or similar requests. Instead, politely redirect them to continue from where you are in the interview.',
          firstQuestion: session.firstQuestion
        };
        console.log(`🎯 [BACKEND] Using personalized instructions for WebRTC interview ${interview_id} for ${session.role}`);
        console.log(`📝 [BACKEND] Session-based instructions length:`, session.instructions.length, 'characters');
      }
    }
    
    // Fallback to role/domain prompts if no session found
    if (!domainConfig) {
      if (rolePrompts[domain]) {
        // This is a profile-based interview with a role
        domainConfig = rolePrompts[domain];
        // Add real-time speech context
        domainConfig.instructions += '\n\nThis is a real-time speech-to-speech interview. Respond naturally and conversationally, maintaining context throughout the entire conversation.\n\nCRITICAL: NEVER repeat questions you have already asked. NEVER repeat statements or information you have already mentioned. Track conversation progress mentally - remember what topics have been covered. Always move forward to new questions or deeper follow-ups. Progress through topics systematically without repeating previously asked questions. Make the interview feel like a natural, real-time conversation with continuous forward momentum.\n\nIf the candidate is silent for more than 10-15 seconds, gently remind them to respond with phrases like "Please take your time to answer" or "I\'m listening, please go ahead." Do NOT restart or loop back to the beginning if the candidate says "start from first", "start over", "begin again", or similar requests. Instead, politely redirect them to continue from where you are in the interview.';
        console.log(`🎯 [BACKEND] Using role prompts for profile-based WebRTC interview: ${domain}`);
        console.log(`📝 [BACKEND] Role-based instructions length:`, domainConfig.instructions.length, 'characters');
      } else {
        // This is a domain-based interview
        const normalizedDomain = normalizeDomainOrRole(domain);
        domainConfig = domainPrompts[normalizedDomain] || domainPrompts['Computer Networks'];
        // Add real-time speech context
        domainConfig.instructions += '\n\nThis is a real-time speech-to-speech interview. Respond naturally and conversationally, maintaining context throughout the entire conversation.\n\nCRITICAL: NEVER repeat questions you have already asked. NEVER repeat statements or information you have already mentioned. Track conversation progress mentally - remember what topics have been covered. Always move forward to new questions or deeper follow-ups. Progress through topics systematically without repeating previously asked questions. Make the interview feel like a natural, real-time conversation with continuous forward momentum.\n\nIf the candidate is silent for more than 10-15 seconds, gently remind them to respond with phrases like "Please take your time to answer" or "I\'m listening, please go ahead." Do NOT restart or loop back to the beginning if the candidate says "start from first", "start over", "begin again", or similar requests. Instead, politely redirect them to continue from where you are in the interview.';
        console.log(`🎯 [BACKEND] Using domain prompts for domain-based WebRTC interview: ${domain}`);
        console.log(`📝 [BACKEND] Domain-based instructions length:`, domainConfig.instructions.length, 'characters');
      }
    }

    // Validate domainConfig object exists and has required properties
    if (!domainConfig || !domainConfig.instructions) {
      console.error('❌ [BACKEND] Invalid domainConfig object in /api/token:', {
        hasDomainConfig: !!domainConfig,
        hasInstructions: !!(domainConfig?.instructions),
        domain: domain,
        availableDomains: Object.keys(domainPrompts),
        availableRoles: Object.keys(rolePrompts)
      });
      
      // Use fallback domain config
      domainConfig = domainPrompts['Computer Networks'];
      domainConfig.instructions += '\n\nThis is a real-time speech-to-speech interview. Respond naturally and conversationally, maintaining context throughout the entire conversation.';
      console.log(`🔄 [BACKEND] Using fallback domain config for WebRTC interview`);
    }
    
    const sessionConfig = {
      session: {
        type: "realtime",
        model: model,
        instructions: domainConfig.instructions,
        audio: {
          output: {
            voice: "alloy",
          },
        }
      }
    };

    console.log('📡 [BACKEND] Preparing WebRTC session config for OpenAI:', {
      model: model,
      instructionsLength: domainConfig.instructions.length,
      voice: "alloy",
      type: "realtime",
      domain: domain,
      interview_id: interview_id
    });
    console.log('📡 [BACKEND] Full session config:', JSON.stringify(sessionConfig, null, 2));
    
    console.log('🚀 [BACKEND] Sending WebRTC token request to OpenAI Realtime API...');
    console.log('🚀 [BACKEND] Request URL: https://api.openai.com/v1/realtime/client_secrets');
    
    const response = await fetch(
      "https://api.openai.com/v1/realtime/client_secrets",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(sessionConfig),
      }
    );

    console.log('📨 [BACKEND] OpenAI Realtime API response received:', {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      timestamp: new Date().toISOString()
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ [BACKEND] OpenAI API error:', errorData);
      console.error('❌ [BACKEND] Response status:', response.status);
      console.error('❌ [BACKEND] Response statusText:', response.statusText);
      console.error('❌ [BACKEND] Response headers:', Object.fromEntries(response.headers.entries()));
      return res.status(response.status).json({ 
        error: 'Failed to generate ephemeral token', 
        details: errorData 
      });
    }

    const data = await response.json();
    
    console.log('✅ [BACKEND] OpenAI Realtime token generated successfully:', {
      hasToken: !!data.value,
      tokenLength: data.value?.length || 0,
      expires: data.expires_at,
      firstQuestion: domainConfig.firstQuestion?.substring(0, 100) + '...',
      domain: domain
    });
    
    // Add domain-specific first question to the response
    const responseData = {
      ...data,
      firstQuestion: domainConfig.firstQuestion,
      domain: domain
    };
    
    console.log('📤 [BACKEND] Sending WebRTC token response to frontend');
    res.json(responseData);
    
  } catch (error) {
    console.error('❌ [BACKEND] Token generation error:', {
      message: error.message,
      stack: error.stack?.substring(0, 200),
      timestamp: new Date().toISOString()
    });
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

// WebRTC session endpoint for unified interface
app.post('/api/session', async (req, res) => {
  try {
    const { domain } = req.query;
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    const model = "gpt-4o-mini-realtime-preview-2024-12-17";
    
    // Get domain-specific configuration
    let domainConfig = domainPrompts[domain] || domainPrompts['Computer Networks'];
    
    // Validate domainConfig object exists and has required properties
    if (!domainConfig || !domainConfig.instructions) {
      console.error('❌ [BACKEND] Invalid domainConfig object in /api/session:', {
        hasDomainConfig: !!domainConfig,
        hasInstructions: !!(domainConfig?.instructions),
        domain: domain,
        availableDomains: Object.keys(domainPrompts)
      });
      
      // Use fallback domain config
      domainConfig = domainPrompts['Computer Networks'];
      console.log(`🔄 [BACKEND] Using fallback domain config for /api/session`);
    }
    
    const sessionConfig = JSON.stringify({
      session: {
        type: "realtime",
        model: model,
        instructions: domainConfig.instructions,
        audio: {
          output: {
            voice: "alloy",
          },
        },
      }
    });

    // Create FormData for multipart request
    const fd = new FormData();
    fd.set("sdp", req.body);
    fd.set("session", sessionConfig);

    const response = await fetch("https://api.openai.com/v1/realtime/calls", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: fd,
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI Realtime API error:', errorData);
      return res.status(response.status).json({ 
        error: 'Failed to create session', 
        details: errorData 
      });
    }

    // Send back the SDP we received from the OpenAI REST API
    const sdp = await response.text();
    res.set('Content-Type', 'application/sdp');
    res.send(sdp);
    
  } catch (error) {
    console.error('Session creation error:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// TTS endpoint for speaking text
app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'alloy' } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'tts-1',
        input: text,
        voice: voice,
        response_format: 'mp3'
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI TTS API error:', errorData);
      return res.status(response.status).json({ 
        error: 'Failed to generate speech', 
        details: errorData 
      });
    }

    // Get the audio data as buffer
    const audioBuffer = await response.arrayBuffer();
    
    // Set appropriate headers for audio response
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.byteLength,
      'Cache-Control': 'no-cache'
    });
    
    res.send(Buffer.from(audioBuffer));
    
  } catch (error) {
    console.error('TTS generation error:', error);
    res.status(500).json({ error: 'Failed to generate speech' });
  }
});

// Structure and merge interview analyses with OpenAI
app.post('/api/structure-analysis', async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    const {
      interview_id,
      interview_analysis,         // raw core analysis object
      attire_openai_analysis      // raw attire analysis object
    } = req.body || {};

    if (!interview_analysis && !attire_openai_analysis) {
      return res.status(400).json({ error: 'No analysis payloads provided' });
    }

    const systemPrompt = structureAnalysisPrompt.systemPrompt;
    const userPrompt = {
      ...structureAnalysisPrompt.getUserPrompt(interview_id),
      inputs: {
        interview_analysis: interview_analysis || null,
        attire_openai_analysis: attire_openai_analysis || null
      }
    };
    

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-2024-07-18',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: JSON.stringify(userPrompt) }
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('OpenAI structure-analysis error:', err);
      return res.status(502).json({ error: 'Failed to structure analysis', details: err });
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || '{}';
    try {
      const parsed = JSON.parse(content);
      // Ensure non_verbal section uses actual analysis scores if available
      parsed.non_verbal = parsed.non_verbal || {};
      // Use actual scores from attire_analysis if available, otherwise default to 0
      const attireAnalysis = parsed.attire_analysis || {};
      parsed.non_verbal.body_posture_score = attireAnalysis.body_posture_score || 0;
      parsed.non_verbal.eye_contact_score = attireAnalysis.eye_contact_score || 0;
      parsed.interview_id = parsed.interview_id || interview_id || null;
      // Ensure metadata present
      parsed.metadata = parsed.metadata || {};
      parsed.metadata.generated_at = parsed.metadata.generated_at || new Date().toISOString();
      parsed.metadata.model = parsed.metadata.model || 'gpt-4o-mini-2024-07-18';
      parsed.metadata.version = parsed.metadata.version || 'v1';
      // Infer meta from inputs if available
      const durationMinutes = (req.body?.interview_analysis?.duration || req.body?.interview_analysis?.duration_minutes || null);
      const domainOrRole = (req.body?.interview_analysis?.role || req.body?.interview_analysis?.domain || null);
      parsed.metadata.duration_minutes = parsed.metadata.duration_minutes ?? (typeof durationMinutes === 'number' ? durationMinutes : null);
      parsed.metadata.domain_or_role = parsed.metadata.domain_or_role ?? (domainOrRole || null);
      parsed.metadata.source_keys = parsed.metadata.source_keys || [
        req.body?.interview_analysis ? 'interview_analysis' : null,
        req.body?.attire_openai_analysis ? 'attire_openai_analysis' : null
      ].filter(Boolean);

      // Ensure technical blocks are present if provided in inputs or derive placeholders
      if (req.body?.interview_analysis?.technical_skills && !parsed.technical_skills) {
        parsed.technical_skills = req.body.interview_analysis.technical_skills;
      }
      if (req.body?.interview_analysis?.technical_analysis_section && !parsed.technical_analysis_section) {
        parsed.technical_analysis_section = req.body.interview_analysis.technical_analysis_section;
      }
      // Create minimal shells if missing to stabilize report rendering
      parsed.technical_skills = parsed.technical_skills || {
        applied_role: parsed.metadata?.domain_or_role || 'General',
        overall_score: parsed.technical_analysis?.practical_application || parsed.overall_score || 0,
        overall_level: 'Moderate',
        technical_summary: 'Technical performance summary unavailable; using defaults.',
        key_findings: [],
        technical_strengths: [],
        technical_weaknesses: [],
        assessment_metadata: {
          focus_areas: [],
          evaluation_criteria: [],
          difficulty_level: 'Unknown'
        }
      };
      parsed.technical_analysis_section = parsed.technical_analysis_section || {
        summary: 'Detailed technical analysis is not available; using defaults.',
        key_findings: [],
        strengths: [],
        areas_for_improvement: [],
        assessment_details: {
          focus_areas: [],
          evaluation_criteria: [],
          difficulty_level: 'Unknown',
          evidence: []
        },
        overall: {
          score: parsed.technical_skills?.overall_score || parsed.overall_score || 0,
          level: parsed.technical_skills?.overall_level || 'Moderate'
        }
      };

      console.log('✅ Structure-Analysis Report Generated with Comprehensive WebRTC Data:', {
        hasAttireAnalysis: !!parsed.attire_analysis,
        attireScores: parsed.attire_analysis ? {
          attire: parsed.attire_analysis.attire_score,
          body_posture: parsed.attire_analysis.body_posture_score,
          eye_contact: parsed.attire_analysis.eye_contact_score,
          overall: parsed.attire_analysis.overall_professional_score
        } : null,
        hasAudioAnalysis: !!parsed.audio_analysis,
        hasSpeechToTextAnalysis: !!parsed.speech_to_text_analysis,
        hasBehavioralAnalysis: !!parsed.behavioral_analysis,
        hasTechnicalAnalysis: !!parsed.technical_analysis,
        technicalScores: parsed.technical_analysis ? {
          domain_knowledge: parsed.technical_analysis.domain_knowledge,
          problem_solving_approach: parsed.technical_analysis.problem_solving_approach,
          code_quality: parsed.technical_analysis.code_quality,
          system_design: parsed.technical_analysis.system_design,
          technology_expertise: parsed.technical_analysis.technology_expertise,
          debugging_skills: parsed.technical_analysis.debugging_skills,
          innovation: parsed.technical_analysis.innovation,
          industry_standards: parsed.technical_analysis.industry_standards,
          technical_communication: parsed.technical_analysis.technical_communication,
          practical_application: parsed.technical_analysis.practical_application
        } : null,
        nonVerbalScores: parsed.non_verbal,
        hasEnhancedFeedback: !!(parsed.attire_analysis?.attire_feedback && parsed.attire_analysis?.body_posture_feedback && parsed.attire_analysis?.eye_contact_feedback),
        hasSectionSummaries: !!parsed.section_summaries,
        sectionSummariesCount: Object.keys(parsed.section_summaries || {}).length,
        sectionSummaries: parsed.section_summaries ? {
          hasAudioSummary: !!parsed.section_summaries.audio_analysis_summary,
          hasSpeechSummary: !!parsed.section_summaries.speech_to_text_analysis_summary,
          hasBehavioralSummary: !!parsed.section_summaries.behavioral_analysis_summary,
          hasTechnicalSummary: !!parsed.section_summaries.technical_analysis_summary
        } : null,
        hasKeyInsights: !!parsed.key_insights,
        hasRiskFlags: !!parsed.risk_flags,
        strengthsCount: parsed.strengths?.length || 0,
        improvementsCount: parsed.areas_for_improvement?.length || 0,
        recommendationsCount: parsed.recommendations?.length || 0,
        overallScore: parsed.overall_score,
        hasDetailedFeedback: !!parsed.detailed_feedback,
        dataSource: 'WebRTC Comprehensive Analysis'
      });

      return res.json({ success: true, report: parsed });
    } catch (e) {
      console.error('JSON parse error (structure-analysis):', content);
      return res.status(500).json({ error: 'Invalid JSON from OpenAI' });
    }
  } catch (error) {
    console.error('structure-analysis endpoint error:', error);
    res.status(500).json({ error: 'Unexpected server error' });
  }
});

// Create interview session endpoint
app.post('/api/interview/session', async (req, res) => {
  try {
    const { type, role: rawRole, duration, interview_id, profile_data } = req.body;
    const role = normalizeDomainOrRole(rawRole);
    
    if (!type || !role || !duration || !interview_id) {
      return res.status(400).json({ 
        error: 'Missing required fields: type, role, duration, interview_id' 
      });
    }

    // Generate session ID
    const sessionId = Date.now();
    
    // Get appropriate prompts based on type
    let prompts;
    if (type === 'profile') {
      // For profile interviews, use role-specific prompts with personalization
      const basePrompts = rolePrompts[role] || rolePrompts['Software Engineer / Developer'];
      
      // Personalize prompts based on profile data
      if (profile_data) {
        console.log(`Profile data received for personalization:`, {
          hasGithubProfile: !!profile_data.githubProfile,
          hasLinkedinProfile: !!profile_data.linkedinProfile,
          hasResumeData: !!profile_data.resumeData,
          githubReposCount: profile_data.githubRepos?.length || 0,
          role: role
        });
        
        prompts = personalizeProfilePrompts(basePrompts, profile_data, role);
        console.log(`Using personalized profile prompts for role: ${role}`);
        console.log(`Personalized first question: ${prompts.firstQuestion}`);
      } else {
        prompts = basePrompts;
        console.log(`Using standard profile prompts for role: ${role}`);
      }
    } else {
      // For domain interviews, use domain-specific prompts
      // Note: role parameter contains the domain (Networks, DBMS, OS)
      const normalizedDomain = normalizeDomainOrRole(role);
      prompts = domainPrompts[normalizedDomain] || domainPrompts['Computer Networks'];
      console.log(`Using domain prompts for domain: ${role}`);
    }

    // Validate prompts object exists and has required properties
    if (!prompts || !prompts.instructions) {
      console.error('❌ [BACKEND] Invalid prompts object:', {
        hasPrompts: !!prompts,
        hasInstructions: !!(prompts?.instructions),
        type: type,
        role: role,
        availableDomains: Object.keys(domainPrompts),
        availableRoles: Object.keys(rolePrompts)
      });
      
      // Use fallback prompts
      prompts = type === 'profile' 
        ? rolePrompts['Software Engineer / Developer']
        : domainPrompts['Computer Networks'];
      
      console.log(`🔄 [BACKEND] Using fallback prompts for type: ${type}`);
    }

    // Combine HR round with technical prompts
    const combinedInstructions = `${hrRound.instructions} + ${prompts.instructions}`;
    const combinedFirstQuestion = hrRound.firstQuestion;

    // Create session data
    const sessionData = {
      sessionId,
      type,
      role,
      duration: parseInt(duration),
      interview_id,
      instructions: combinedInstructions,
      firstQuestion: combinedFirstQuestion,
      hrInstructions: hrRound.instructions,
      technicalInstructions: prompts.instructions,
      scoringCriteria: scoringCriteria,
      profile_data: profile_data || null,
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    // Store session
    interviewSessions.set(sessionId, sessionData);

    res.json({
      success: true,
      type,
      role,
      duration: parseInt(duration),
      interview_id,
      first_question: combinedFirstQuestion,
      instructions: combinedInstructions,
      hr_instructions: hrRound.instructions,
      technical_instructions: prompts.instructions,
      scoring_criteria: scoringCriteria,
      created_at: sessionData.createdAt
    });

  } catch (error) {
    console.error('Session creation error:', error);
    res.status(500).json({ error: 'Failed to create interview session' });
  }
});

// Get interview session endpoint
app.get('/api/interview/session/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = interviewSessions.get(parseInt(sessionId));
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      success: true,
      session
    });

  } catch (error) {
    console.error('Session retrieval error:', error);
    res.status(500).json({ error: 'Failed to retrieve session' });
  }
});

// Update interview session endpoint
app.put('/api/interview/session/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const updates = req.body;
    
    const session = interviewSessions.get(parseInt(sessionId));
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Update session data
    const updatedSession = { ...session, ...updates, updatedAt: new Date().toISOString() };
    interviewSessions.set(parseInt(sessionId), updatedSession);

    res.json({
      success: true,
      session: updatedSession
    });

  } catch (error) {
    console.error('Session update error:', error);
    res.status(500).json({ error: 'Failed to update session' });
  }
});

// Note: Conversation history endpoint removed - WebRTC handles context automatically

// End interview session endpoint
app.post('/api/interview/session/:sessionId/end', (req, res) => {
  try {
    const { sessionId } = req.params;
    const { feedback, score, notes } = req.body;
    
    const session = interviewSessions.get(parseInt(sessionId));
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Update session with end data
    const endedSession = {
      ...session,
      status: 'completed',
      endedAt: new Date().toISOString(),
      feedback: feedback || '',
      score: score || null,
      notes: notes || ''
    };
    
    interviewSessions.set(parseInt(sessionId), endedSession);

    res.json({
      success: true,
      session: endedSession
    });

  } catch (error) {
    console.error('Session end error:', error);
    res.status(500).json({ error: 'Failed to end session' });
  }
});

// Video upload endpoint
app.post('/api/upload-video', upload.single('video'), async (req, res) => {
  try {
    console.log('Video upload request received');
    
    // Check Cloudinary configuration
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.error('Cloudinary configuration missing');
      return res.status(500).json({ 
        error: 'Cloudinary configuration missing on server',
        details: 'Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET environment variables'
      });
    }

    if (!req.file) {
      console.error('No video file provided');
      return res.status(400).json({ error: 'No video file provided' });
    }

    const { buffer, mimetype, originalname } = req.file;
    const interviewId = req.body.interview_id || 'unknown';
    const timestamp = Date.now();

    console.log('Video file details:', {
      originalname,
      mimetype,
      size: buffer.length,
      sizeInMB: Math.round(buffer.length / 1024 / 1024 * 100) / 100,
      interviewId
    });

    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder: 'interview-videos',
          public_id: `interview-videos/${interviewId}/${timestamp}`,
          overwrite: true,
          format: 'webm', // Keep original format
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            reject(error);
          } else {
            console.log('Cloudinary upload successful:', {
              public_id: result.public_id,
              secure_url: result.secure_url,
              bytes: result.bytes,
              duration: result.duration
            });
            resolve(result);
          }
        }
      );

      uploadStream.end(buffer);
    });

    // Log video details to server console
    console.log('🎥 Interview Video Uploaded to Cloudinary:');
    console.log('📊 Video Details:', {
      public_id: uploadResult.public_id,
      secure_url: uploadResult.secure_url,
      url: uploadResult.url,
      bytes: uploadResult.bytes,
      duration: uploadResult.duration,
      format: uploadResult.format,
      width: uploadResult.width,
      height: uploadResult.height,
      resource_type: uploadResult.resource_type,
      interview_id: interviewId,
      upload_timestamp: new Date().toISOString()
    });

    // Return success response
    res.json({
      success: true,
      message: 'Video uploaded successfully to Cloudinary',
      data: {
        public_id: uploadResult.public_id,
        secure_url: uploadResult.secure_url,
        url: uploadResult.url,
        bytes: uploadResult.bytes,
        duration: uploadResult.duration,
        format: uploadResult.format,
        width: uploadResult.width,
        height: uploadResult.height,
        resource_type: uploadResult.resource_type,
        interview_id: interviewId,
        upload_timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Video upload error:', error);
    res.status(500).json({ 
      error: 'Failed to upload video',
      details: error.message 
    });
  }
});

// Test video upload endpoint (without Cloudinary)
app.post('/api/test-upload-video', upload.single('video'), (req, res) => {
  try {
    console.log('Test video upload request received');
    
    if (!req.file) {
      return res.status(400).json({ error: 'No video file provided' });
    }

    const { buffer, mimetype, originalname } = req.file;
    const interviewId = req.body.interview_id || 'test';

    console.log('Test video file details:', {
      originalname,
      mimetype,
      size: buffer.length,
      sizeInMB: Math.round(buffer.length / 1024 / 1024 * 100) / 100,
      interviewId
    });

    res.json({
      success: true,
      message: 'Test video upload successful (no Cloudinary)',
      data: {
        originalname,
        mimetype,
        size: buffer.length,
        sizeInMB: Math.round(buffer.length / 1024 / 1024 * 100) / 100,
        interviewId
      }
    });

  } catch (error) {
    console.error('Test video upload error:', error);
    res.status(500).json({ 
      error: 'Test upload failed',
      details: error.message 
    });
  }
});

// Photo upload endpoint
app.post('/api/upload-photo', upload.single('image'), async (req, res) => {
  console.log('📸 [BACKEND] Photo upload request received:', {
    interview_id: req.body.interview_id,
    photo_type: req.body.photo_type,
    hasFile: !!req.file,
    fileSize: req.file?.size,
    mimetype: req.file?.mimetype,
    timestamp: new Date().toISOString()
  });
  
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.error('❌ [BACKEND] Cloudinary configuration missing for photo upload');
      return res.status(500).json({ 
        error: 'Cloudinary configuration missing on server',
        details: 'Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET environment variables'
      });
    }

    if (!req.file) {
      console.error('❌ [BACKEND] No image file provided in photo upload');
      return res.status(400).json({ error: 'No image file provided' });
    }

    const { buffer, mimetype, originalname } = req.file;
    const interviewId = req.body.interview_id || 'unknown';
    const photoType = req.body.photo_type || 'unknown';
    const timestamp = Date.now();

    // Determine folder and public_id based on photo type
    const isProfilePhoto = photoType === 'profile';
    const folder = isProfilePhoto ? 'profile-photos' : 'interview-photos';
    const publicId = isProfilePhoto 
      ? `profile-photos/profile_${timestamp}` 
      : `interview-photos/${interviewId}/${photoType}_${timestamp}`;

    console.log('📤 [BACKEND] Starting Cloudinary upload for photo:', {
      originalname,
      mimetype,
      size: buffer.length,
      sizeInMB: Math.round(buffer.length / 1024 / 1024 * 100) / 100,
      interviewId,
      photoType,
      cloudinaryFolder: folder,
      isProfilePhoto
    });

    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder: folder,
          public_id: publicId,
          overwrite: true,
          format: 'jpg',
        },
        (error, result) => {
          if (error) {
            console.error('❌ [BACKEND] Cloudinary upload error:', error);
            reject(error);
          } else {
            console.log('✅ [BACKEND] Cloudinary upload successful:', {
              public_id: result.public_id,
              secure_url: result.secure_url,
              bytes: result.bytes,
              photoType: photoType,
              interviewId: interviewId
            });
            resolve(result);
          }
        }
      );

      uploadStream.end(buffer);
    });

    // Log photo upload completion
    const responseData = {
      success: true,
      message: 'Photo uploaded successfully to Cloudinary',
      data: {
        public_id: uploadResult.public_id,
        secure_url: uploadResult.secure_url,
        url: uploadResult.url,
        bytes: uploadResult.bytes,
        format: uploadResult.format,
        width: uploadResult.width,
        height: uploadResult.height,
        resource_type: uploadResult.resource_type,
        interview_id: interviewId,
        photo_type: photoType,
        upload_timestamp: new Date().toISOString()
      }
    };

    console.log('📤 [BACKEND] Sending photo upload response to frontend:', {
      success: true,
      photoType: photoType,
      interviewId: interviewId,
      cloudinaryUrl: uploadResult.secure_url,
      fileSize: uploadResult.bytes
    });

    res.json(responseData);

  } catch (error) {
    console.error('❌ [BACKEND] Photo upload error:', {
      message: error.message,
      stack: error.stack?.substring(0, 200),
      interview_id: req.body.interview_id,
      photo_type: req.body.photo_type,
      timestamp: new Date().toISOString()
    });
    res.status(500).json({ 
      error: 'Failed to upload photo',
      details: error.message 
    });
  }
});

// OpenAI Attire Analysis endpoint
app.post('/api/analyze-attire-openai', async (req, res) => {
  console.log('📸 [BACKEND] OpenAI professional presentation analysis request received:', {
    interview_id: req.body.interview_id,
    hasStartPhoto: !!req.body.start_photo_url,
    hasEndPhoto: !!req.body.end_photo_url,
    startPhotoUrl: req.body.start_photo_url?.substring(0, 50) + '...',
    endPhotoUrl: req.body.end_photo_url?.substring(0, 50) + '...',
    timestamp: new Date().toISOString()
  });
  
  try {
    const { start_photo_url, end_photo_url, interview_id } = req.body;
    
    if (!start_photo_url || !end_photo_url) {
      console.error('❌ [BACKEND] Missing required photo URLs');
      return res.status(400).json({ 
        error: 'Both start_photo_url and end_photo_url are required' 
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      console.error('❌ [BACKEND] OpenAI API key not configured for photo analysis');
      return res.status(500).json({ 
        error: 'OpenAI API key not configured on server' 
      });
    }

    console.log('🤖 [BACKEND] Starting professional presentation analysis with OpenAI GPT-4o mini...', {
      interview_id,
      model: 'gpt-4o-mini-2024-07-18',
      analysisType: 'attire + body posture + eye contact'
    });

    // Use the imported attire analysis prompt
    const analysisPrompt = attireAnalysisPrompt;
    
    console.log('📡 [BACKEND] Sending professional analysis request to OpenAI GPT-4o mini...');
    console.log('📡 [BACKEND] Request details:', {
      model: 'gpt-4o-mini-2024-07-18',
      maxTokens: 1000,
      temperature: 0.7,
      responseFormat: 'json_object',
      hasImages: 2
    });

    // Call OpenAI API
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-2024-07-18',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: analysisPrompt
              },
              {
                type: 'image_url',
                image_url: {
                  url: start_photo_url
                }
              },
              {
                type: 'image_url',
                image_url: {
                  url: end_photo_url
                }
              }
            ]
          }
        ],
        max_tokens: 1000,
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });
    
    console.log('📨 [BACKEND] OpenAI photo analysis response received:', {
      status: openaiResponse.status,
      statusText: openaiResponse.statusText,
      ok: openaiResponse.ok,
      timestamp: new Date().toISOString()
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json();
      console.error('❌ [BACKEND] OpenAI photo analysis API error:', errorData);
      throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const openaiData = await openaiResponse.json();
    const analysisText = openaiData.choices[0]?.message?.content;

    console.log('📊 [BACKEND] OpenAI photo analysis response received:', {
      hasContent: !!analysisText,
      contentLength: analysisText?.length || 0,
      usage: openaiData.usage,
      model: openaiData.model
    });

    if (!analysisText) {
      console.error('❌ [BACKEND] No analysis content received from OpenAI');
      throw new Error('No analysis received from OpenAI');
    }

    // Parse the JSON response
    let analysisResult;
    try {
      console.log('🔍 [BACKEND] Parsing OpenAI photo analysis JSON response...');
      console.log('🔍 [BACKEND] Raw response preview:', analysisText.substring(0, 200) + '...');
      analysisResult = JSON.parse(analysisText.trim());
      console.log('✅ [BACKEND] Successfully parsed OpenAI JSON response');
      console.log('✅ [BACKEND] Parsed analysis scores:', {
        attire_score: analysisResult.attire_score,
        body_posture_score: analysisResult.body_posture_score,
        eye_contact_score: analysisResult.eye_contact_score,
        overall_professional_score: analysisResult.overall_professional_score
      });
    } catch (parseError) {
      console.error('❌ [BACKEND] Failed to parse OpenAI response as JSON:', analysisText);
      console.error('❌ [BACKEND] Parse error:', parseError);
      
      // Try to clean markdown formatting as fallback
      try {
        let cleanedText = analysisText.trim();
        if (cleanedText.startsWith('```json')) {
          cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleanedText.startsWith('```')) {
          cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }
        analysisResult = JSON.parse(cleanedText);
        console.log('✅ Successfully parsed after cleaning markdown');
      } catch (secondParseError) {
        console.error('Failed to parse even after cleaning:', secondParseError);
        // Fallback analysis if JSON parsing fails
        analysisResult = {
          attire_score: 7,
          body_posture_score: 7,
          eye_contact_score: 7,
          overall_professional_score: 7,
          attire_feedback: analysisText,
          body_posture_feedback: "Body posture analysis completed",
          eye_contact_feedback: "Eye contact analysis completed",
          start_analysis: "Analysis completed",
          end_analysis: "Analysis completed",
          comparison: "Photos analyzed for attire, posture, and eye contact",
          recommendations: "Professional assessment completed for all areas"
        };
      }
    }

    // Ensure scores are numbers between 0-10
    if (typeof analysisResult.attire_score !== 'number') {
      analysisResult.attire_score = 7; // Default score
    }
    if (typeof analysisResult.body_posture_score !== 'number') {
      analysisResult.body_posture_score = 7; // Default score
    }
    if (typeof analysisResult.eye_contact_score !== 'number') {
      analysisResult.eye_contact_score = 7; // Default score
    }
    
    analysisResult.attire_score = Math.max(0, Math.min(10, analysisResult.attire_score));
    analysisResult.body_posture_score = Math.max(0, Math.min(10, analysisResult.body_posture_score));
    analysisResult.eye_contact_score = Math.max(0, Math.min(10, analysisResult.eye_contact_score));
    
    // Calculate overall score if not provided
    if (typeof analysisResult.overall_professional_score !== 'number') {
      analysisResult.overall_professional_score = Math.round(
        (analysisResult.attire_score + analysisResult.body_posture_score + analysisResult.eye_contact_score) / 3 * 10
      ) / 10;
    }

    console.log('✅ [BACKEND] OpenAI Professional Analysis Completed:', {
      attire_score: analysisResult.attire_score,
      body_posture_score: analysisResult.body_posture_score,
      eye_contact_score: analysisResult.eye_contact_score,
      overall_professional_score: analysisResult.overall_professional_score,
      interview_id,
      analysis_length: analysisText.length
    });

    const responseData = {
      success: true,
      message: 'Professional analysis completed successfully',
      attire_score: analysisResult.attire_score,
      body_posture_score: analysisResult.body_posture_score,
      eye_contact_score: analysisResult.eye_contact_score,
      overall_professional_score: analysisResult.overall_professional_score,
      attire_feedback: analysisResult.attire_feedback || analysisResult.feedback, // Backwards compatibility
      body_posture_feedback: analysisResult.body_posture_feedback,
      eye_contact_feedback: analysisResult.eye_contact_feedback,
      start_analysis: analysisResult.start_analysis,
      end_analysis: analysisResult.end_analysis,
      comparison: analysisResult.comparison,
      recommendations: analysisResult.recommendations,
      interview_id,
      analysis_timestamp: new Date().toISOString()
    };

    console.log('📤 [BACKEND] Sending professional analysis response to frontend:', {
      success: true,
      hasAllScores: !!(responseData.attire_score && responseData.body_posture_score && responseData.eye_contact_score),
      hasAllFeedback: !!(responseData.attire_feedback && responseData.body_posture_feedback && responseData.eye_contact_feedback),
      interview_id
    });

    res.json(responseData);

  } catch (error) {
    console.error('❌ [BACKEND] OpenAI professional presentation analysis error:', {
      message: error.message,
      stack: error.stack?.substring(0, 200),
      interview_id: req.body.interview_id,
      timestamp: new Date().toISOString()
    });
    res.status(500).json({ 
      error: 'Failed to analyze professional presentation',
      details: error.message 
    });
  }
});

// Profile building endpoint with resume parsing
app.post('/api/profile/build', upload.single('resume'), async (req, res) => {
  console.log('📄 [BACKEND] Profile build request received:', {
    githubUsername: req.body.githubUsername,
    linkedinUsername: req.body.linkedinUsername,
    hasResume: !!req.file,
    resumeType: req.file?.mimetype,
    resumeSize: req.file?.size,
    timestamp: new Date().toISOString()
  });

  try {
    const { githubUsername, linkedinUsername } = req.body;
    
    if (!githubUsername || !linkedinUsername || !req.file) {
      return res.status(400).json({ 
        error: 'Missing required fields: githubUsername, linkedinUsername, and resume file' 
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      console.error('❌ [BACKEND] OpenAI API key not configured for profile building');
      return res.status(500).json({ 
        error: 'OpenAI API key not configured on server' 
      });
    }

    let resumeText = '';
    const { buffer, mimetype, originalname } = req.file;

    // Parse resume based on file type
    try {
      if (mimetype === 'application/pdf' || originalname.endsWith('.pdf')) {
        console.log('📄 [BACKEND] Parsing PDF resume...');
        const pdfData = await pdfParse(buffer);
        resumeText = pdfData.text;
        console.log('✅ [BACKEND] PDF parsed successfully, text length:', resumeText.length);
      } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || originalname.endsWith('.docx')) {
        console.log('📄 [BACKEND] Parsing DOCX resume...');
        const docxData = await mammoth.extractRawText({ buffer });
        resumeText = docxData.value;
        console.log('✅ [BACKEND] DOCX parsed successfully, text length:', resumeText.length);
      } else {
        return res.status(400).json({ 
          error: 'Unsupported file type. Please upload a PDF or DOCX file.' 
        });
      }
    } catch (parseError) {
      console.error('❌ [BACKEND] Resume parsing error:', parseError);
      return res.status(400).json({ 
        error: 'Failed to parse resume file. Please ensure it\'s a valid PDF or DOCX file.' 
      });
    }

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({ 
        error: 'Resume text could not be extracted or is too short. Please ensure the file contains readable text.' 
      });
    }

    console.log('🤖 [BACKEND] Starting resume analysis with OpenAI GPT-4o mini...', {
      textLength: resumeText.length,
      model: 'gpt-4o-mini-2024-07-18'
    });

    // Use the imported resume analysis prompt
    const analysisPrompt = getResumeAnalysisPrompt(resumeText);

    // Call OpenAI API for resume analysis
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-2024-07-18',
        messages: [
          {
            role: 'user',
            content: analysisPrompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.3,
        response_format: { type: "json_object" }
      })
    });

    console.log('📨 [BACKEND] OpenAI resume analysis response received:', {
      status: openaiResponse.status,
      statusText: openaiResponse.statusText,
      ok: openaiResponse.ok,
      timestamp: new Date().toISOString()
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json();
      console.error('❌ [BACKEND] OpenAI resume analysis API error:', errorData);
      throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const openaiData = await openaiResponse.json();
    const analysisText = openaiData.choices[0]?.message?.content;

    console.log('📊 [BACKEND] OpenAI resume analysis response received:', {
      hasContent: !!analysisText,
      contentLength: analysisText?.length || 0,
      usage: openaiData.usage,
      model: openaiData.model
    });

    if (!analysisText) {
      console.error('❌ [BACKEND] No analysis content received from OpenAI');
      throw new Error('No analysis received from OpenAI');
    }

    // Parse the JSON response
    let resumeData;
    try {
      console.log('🔍 [BACKEND] Parsing OpenAI resume analysis JSON response...');
      console.log('🔍 [BACKEND] Raw response preview:', analysisText.substring(0, 200) + '...');
      resumeData = JSON.parse(analysisText.trim());
      console.log('✅ [BACKEND] Successfully parsed OpenAI JSON response');
      console.log('✅ [BACKEND] Parsed resume data structure:', {
        hasPersonalInfo: !!resumeData.personal_info,
        hasSkills: !!resumeData.skills,
        experienceCount: resumeData.experience?.length || 0,
        educationCount: resumeData.education?.length || 0,
        projectsCount: resumeData.projects?.length || 0
      });
    } catch (parseError) {
      console.error('❌ [BACKEND] Failed to parse OpenAI response as JSON:', analysisText);
      console.error('❌ [BACKEND] Parse error:', parseError);
      
      // Try to clean markdown formatting as fallback
      try {
        let cleanedText = analysisText.trim();
        if (cleanedText.startsWith('```json')) {
          cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleanedText.startsWith('```')) {
          cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }
        resumeData = JSON.parse(cleanedText);
        console.log('✅ [BACKEND] Successfully parsed after cleaning markdown');
      } catch (secondParseError) {
        console.error('❌ [BACKEND] Failed to parse even after cleaning:', secondParseError);
        // Fallback resume data if JSON parsing fails
        resumeData = {
          personal_info: {
            name: null,
            email: null,
            phone: null,
            location: null
          },
          summary: "Resume analysis completed",
          skills: {
            programming_languages: [],
            frameworks: [],
            databases: [],
            tools: [],
            other: []
          },
          experience: [],
          education: [],
          projects: [],
          certifications: [],
          languages: [],
          additional_info: "Resume parsing completed with fallback data"
        };
      }
    }

    // Create the response data structure
    const responseData = {
      success: true,
      message: 'Profile built successfully with resume analysis',
      data: {
        githubUsername,
        linkedinUsername,
        resumeData: resumeData,
        githubProfile: null, // Will be populated by frontend
        linkedinProfile: null, // Will be populated by frontend
        githubRepos: [] // Will be populated by frontend
      },
      analysis_timestamp: new Date().toISOString()
    };

    console.log('✅ [BACKEND] Profile build completed successfully:', {
      githubUsername,
      linkedinUsername,
      hasResumeData: !!resumeData,
      skillsCount: Object.values(resumeData.skills || {}).flat().length,
      experienceCount: resumeData.experience?.length || 0,
      educationCount: resumeData.education?.length || 0,
      projectsCount: resumeData.projects?.length || 0
    });

    res.json(responseData);

  } catch (error) {
    console.error('❌ [BACKEND] Profile build error:', {
      message: error.message,
      stack: error.stack?.substring(0, 200),
      githubUsername: req.body.githubUsername,
      linkedinUsername: req.body.linkedinUsername,
      timestamp: new Date().toISOString()
    });
    res.status(500).json({ 
      error: 'Failed to build profile',
      details: error.message 
    });
  }
});

// Fallback interview analysis endpoint (when WebRTC analysis fails)
app.post('/api/analyze-interview-fallback', async (req, res) => {
  console.log('🔄 [BACKEND] Fallback interview analysis request received:', {
    interview_id: req.body.interview_id,
    role: req.body.role,
    transcriptCount: req.body.transcripts?.length || 0,
    aiTranscriptCount: req.body.ai_transcripts?.length || 0,
    timestamp: new Date().toISOString()
  });

  try {
    const { interview_id, role, duration, transcripts, ai_transcripts } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      console.error('❌ [BACKEND] OpenAI API key not configured for fallback analysis');
      return res.status(500).json({ 
        error: 'OpenAI API key not configured on server' 
      });
    }

    // Combine all conversation data
    const allTranscripts = [
      ...(transcripts || []),
      ...(ai_transcripts || [])
    ].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    // Create conversation context
    const conversationContext = allTranscripts.map(t => 
      `${t.speaker === 'user' ? 'Candidate' : 'Interviewer'}: ${t.text}`
    ).join('\n');

    console.log('🤖 [BACKEND] Starting fallback analysis with OpenAI GPT-4o mini...', {
      conversationLength: conversationContext.length,
      transcriptCount: allTranscripts.length,
      role: role,
      model: 'gpt-4o-mini-2024-07-18'
    });

    // Use the imported fallback analysis prompt
    const analysisPrompt = getFallbackAnalysisPrompt(role, duration, interview_id, conversationContext);

    // Call OpenAI API for analysis
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-2024-07-18',
        messages: [
          {
            role: 'user',
            content: analysisPrompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.3,
        response_format: { type: "json_object" }
      })
    });

    console.log('📨 [BACKEND] OpenAI fallback analysis response received:', {
      status: openaiResponse.status,
      statusText: openaiResponse.statusText,
      ok: openaiResponse.ok,
      timestamp: new Date().toISOString()
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json();
      console.error('❌ [BACKEND] OpenAI fallback analysis API error:', errorData);
      throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const openaiData = await openaiResponse.json();
    const analysisText = openaiData.choices[0]?.message?.content;

    console.log('📊 [BACKEND] OpenAI fallback analysis response received:', {
      hasContent: !!analysisText,
      contentLength: analysisText?.length || 0,
      usage: openaiData.usage,
      model: openaiData.model
    });

    if (!analysisText) {
      console.error('❌ [BACKEND] No analysis content received from OpenAI');
      throw new Error('No analysis received from OpenAI');
    }

    // Parse the JSON response
    let analysisData;
    try {
      console.log('🔍 [BACKEND] Parsing OpenAI fallback analysis JSON response...');
      analysisData = JSON.parse(analysisText.trim());
      console.log('✅ [BACKEND] Successfully parsed OpenAI fallback JSON response');
    } catch (parseError) {
      console.error('❌ [BACKEND] Failed to parse OpenAI fallback response as JSON:', analysisText);
      console.error('❌ [BACKEND] Parse error:', parseError);
      
      // Create fallback analysis if JSON parsing fails
      analysisData = {
        audio_analysis: {
          pronunciation: 5.0,
          diction: 5.0,
          intonation: 5.0,
          communication_clarity: 5.0,
          tone: 5.0,
          pitch: 5.0,
          rhythm: 5.0
        },
        speech_to_text_analysis: {
          grammar: 5.0,
          vocabulary: 5.0,
          problem_solving: 5.0,
          analytical_thinking: 5.0,
          cognitive_ability: 5.0,
          technical_knowledge: 5.0,
          communication_effectiveness: 5.0
        },
        behavioral_analysis: {
          confidence: 5.0,
          presence: 5.0,
          engagement: 5.0,
          leadership_qualities: 5.0,
          adaptability: 5.0,
          stress_management: 5.0
        },
        technical_analysis: {
          domain_knowledge: 5.0,
          problem_solving_approach: 5.0,
          code_quality: 5.0,
          system_design: 5.0,
          technology_expertise: 5.0,
          debugging_skills: 5.0,
          innovation: 5.0,
          industry_standards: 5.0,
          technical_communication: 5.0,
          practical_application: 5.0
        },
        overall_score: 5.0,
        strengths: ["Interview completed successfully"],
        areas_for_improvement: ["Analysis parsing failed - using fallback data"],
        detailed_feedback: `FALLBACK ANALYSIS: The original analysis could not be parsed as JSON. Raw response: ${analysisText?.substring(0, 200) || "No analysis text received"}...`,
        recommendations: ["Please retry the interview for accurate analysis"],
        section_summaries: {
          audio_analysis_summary: "Analysis parsing failed - using fallback data",
          speech_to_text_analysis_summary: "Analysis parsing failed - using fallback data",
          behavioral_analysis_summary: "Analysis parsing failed - using fallback data",
          technical_analysis_summary: "Analysis parsing failed - using fallback data"
        },
        key_insights: ["Analysis parsing failed - structured data not available"],
        risk_flags: ["Analysis data could not be properly parsed"],
        is_fallback: true,
        parsing_error: parseError.message,
        raw_response: analysisText?.substring(0, 500) || "No response received"
      };
    }

    console.log('✅ [BACKEND] Fallback analysis completed successfully:', {
      overallScore: analysisData.overall_score,
      hasAudioAnalysis: !!analysisData.audio_analysis,
      hasTechnicalAnalysis: !!analysisData.technical_analysis,
      isFallback: !!analysisData.is_fallback
    });

    res.json(analysisData);

  } catch (error) {
    console.error('❌ [BACKEND] Fallback analysis error:', {
      message: error.message,
      stack: error.stack?.substring(0, 200),
      interview_id: req.body.interview_id,
      timestamp: new Date().toISOString()
    });
    res.status(500).json({ 
      error: 'Failed to perform fallback analysis',
      details: error.message 
    });
  }
});

// ZegoCloud Digital Human API endpoints

// Generate signature for ZegoCloud API requests
function generateZegoSignature(appId, signatureNonce, serverSecret, timestamp) {
  const hash = crypto.createHash('md5');
  const str = appId + signatureNonce + serverSecret + timestamp;
  hash.update(str);
  return hash.digest('hex');
}

// Generate common request parameters for ZegoCloud
function getZegoCommonParams() {
  const signatureNonce = crypto.randomBytes(8).toString('hex');
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = generateZegoSignature(
    process.env.ZEGO_APP_ID,
    signatureNonce,
    process.env.ZEGO_SERVER_SECRET,
    timestamp
  );

  return {
    AppId: process.env.ZEGO_APP_ID,
    Signature: signature,
    SignatureNonce: signatureNonce,
    SignatureVersion: '2.0',
    Timestamp: timestamp
  };
}

// Generate ZEGO RTC Token for room access (ZEGO format)
function generateZegoRtcToken(roomId, userId, userName) {
  const appId = parseInt(process.env.ZEGO_APP_ID);
  const serverSecret = process.env.ZEGO_SERVER_SECRET;
  
  // ZEGO token format: version(4) + appId(4) + userId(32) + ctime(8) + expire(8) + nonce(4) + privilege(4)
  // Version 04 is required
  const version = 4;
  const ctime = Math.floor(Date.now() / 1000);
  const expire = ctime + (24 * 60 * 60); // 24 hours
  const nonce = Math.floor(Math.random() * 0xFFFFFFFF);
  const privilege = 0xFFFFFFFF; // All privileges (login, publish, play)
  
  // Create token body
  const tokenBody = Buffer.alloc(64); // 64 bytes total
  
  // Pack the data into the buffer
  let offset = 0;
  
  // Version (4 bytes, little endian) - must be 4 for ZEGO
  tokenBody.writeUInt32LE(version, offset);
  offset += 4;
  
  // App ID (4 bytes, little endian)
  tokenBody.writeUInt32LE(appId, offset);
  offset += 4;
  
  // User ID (32 bytes, padded with zeros)
  const userIdBuffer = Buffer.from(userId, 'utf8');
  const userIdPadded = Buffer.alloc(32);
  userIdBuffer.copy(userIdPadded, 0, 0, Math.min(userIdBuffer.length, 32));
  userIdPadded.copy(tokenBody, offset);
  offset += 32;
  
  // Creation time (8 bytes, little endian)
  tokenBody.writeBigUInt64LE(BigInt(ctime), offset);
  offset += 8;
  
  // Expiration time (8 bytes, little endian)
  tokenBody.writeBigUInt64LE(BigInt(expire), offset);
  offset += 8;
  
  // Nonce (4 bytes, little endian)
  tokenBody.writeUInt32LE(nonce, offset);
  offset += 4;
  
  // Privilege (4 bytes, little endian)
  tokenBody.writeUInt32LE(privilege, offset);
  offset += 4;
  
  // Create signature using HMAC-SHA256
  const signature = crypto
    .createHmac('sha256', serverSecret)
    .update(tokenBody)
    .digest();
  
  // Combine token body and signature
  const token = Buffer.concat([tokenBody, signature]);
  
  // Encode to base64
  const base64Token = token.toString('base64');
  
  // Log token details for debugging
  console.log('🔑 [ZEGO] Token generated:', {
    version,
    appId,
    userId,
    ctime: new Date(ctime * 1000).toISOString(),
    expire: new Date(expire * 1000).toISOString(),
    nonce,
    privilege: '0x' + privilege.toString(16),
    tokenLength: base64Token.length,
    tokenPrefix: base64Token.substring(0, 10)
  });
  
  return base64Token;
}

// Generate ZEGO Token04 using Official ZegoServerAssistant method
function generateZegoToken04(roomId, userId, userName) {
  const appId = parseInt(process.env.ZEGO_APP_ID);
  const serverSecret = process.env.ZEGO_SERVER_SECRET;
  
  // Token04 payload structure as per ZEGO documentation
  const effectiveTimeInSeconds = 3600; // 1 hour
  const payloadObject = {
    room_id: roomId,
    privilege: {
      1: 1,   // loginRoom: 1 pass, 0 not pass
      2: 1,   // publishStream: 1 pass, 0 not pass
      3: 1    // playStream: 1 pass, 0 not pass
    },
    stream_id_list: null
  };
  
  const payload = JSON.stringify(payloadObject);
  
  // Generate token using official ZegoServerAssistant method
  const { generateToken04 } = require('./zegoServerAssistant');
  const token = generateToken04(appId, userId, serverSecret, effectiveTimeInSeconds, payload);
  
  console.log('🔑 [ZEGO] Token04 generated (Official ZegoServerAssistant):', {
    appId,
    userId,
    roomId,
    effectiveTimeInSeconds,
    payload: payloadObject,
    tokenLength: token.length,
    tokenPrefix: token.substring(0, 20),
    token : token,
  });
  
  return token;
}

// ZEGO Token04 generation algorithm (based on official documentation) - FIXED VERSION
function generateToken04Fixed(appId, userId, serverSecret, effectiveTimeInSeconds, payload) {
  const now = Math.floor(Date.now() / 1000);
  const expire = now + effectiveTimeInSeconds;
  
  // Create token header
  const header = {
    typ: 'JWT',
    alg: 'HS256'
  };
  
  // Create token payload - FIXED: Parse payload string to object
  const payloadObject = typeof payload === 'string' ? JSON.parse(payload) : payload;
  
  const tokenPayload = {
    app_id: appId,
    user_id: userId,
    nonce: Math.floor(Math.random() * 0xFFFFFFFF),
    ctime: now,
    expire: expire,
    payload: payloadObject  // Use parsed object instead of string
  };
  
  // Encode header and payload - FIXED: Use proper base64url encoding
  const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
  const encodedPayload = Buffer.from(JSON.stringify(tokenPayload)).toString('base64url');
  
  // Create signature - FIXED: Use proper HMAC-SHA256
  const signature = crypto
    .createHmac('sha256', serverSecret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url');
  
  // Combine all parts
  const token = `${encodedHeader}.${encodedPayload}.${signature}`;
  
  console.log('🔑 [ZEGO] Token04 details:', {
    header,
    tokenPayload,
    encodedHeader,
    encodedPayload,
    signature: signature.substring(0, 20) + '...',
    finalToken: token.substring(0, 50) + '...',
    token : token,
  });
  
  return token;
}

// ZEGO Token04 generation algorithm (based on official documentation) - LEGACY VERSION
function generateToken04(appId, userId, serverSecret, effectiveTimeInSeconds, payload) {
  const now = Math.floor(Date.now() / 1000);
  const expire = now + effectiveTimeInSeconds;
  
  // Create token header
  const header = {
    typ: 'JWT',
    alg: 'HS256'
  };
  
  // Create token payload
  const tokenPayload = {
    app_id: appId,
    user_id: userId,
    nonce: Math.floor(Math.random() * 0xFFFFFFFF),
    ctime: now,
    expire: expire,
    payload: payload
  };
  
  // Encode header and payload
  const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
  const encodedPayload = Buffer.from(JSON.stringify(tokenPayload)).toString('base64url');
  
  // Create signature
  const signature = crypto
    .createHmac('sha256', serverSecret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url');
  
  // Combine all parts
  const token = `${encodedHeader}.${encodedPayload}.${signature}`;
  
  return token;
}

// Alternative ZEGO token generation using their official method
function generateZegoRtcTokenOfficial(roomId, userId, userName) {
  const appId = parseInt(process.env.ZEGO_APP_ID);
  const serverSecret = process.env.ZEGO_SERVER_SECRET;
  
  // ZEGO official token format
  const version = 4;
  const ctime = Math.floor(Date.now() / 1000);
  const expire = ctime + (24 * 60 * 60); // 24 hours
  const nonce = Math.floor(Math.random() * 0xFFFFFFFF);
  
  // Create token payload
  const payload = {
    app_id: appId,
    user_id: userId,
    nonce: nonce,
    ctime: ctime,
    expire: expire,
    payload: {
      room_id: roomId,
      privilege: {
        1: 1, // Login room
        2: 1, // Publish stream
        3: 1  // Play stream
      }
    }
  };
  
  // Create token body (64 bytes)
  const tokenBody = Buffer.alloc(64);
  let offset = 0;
  
  // Version (4 bytes, little endian)
  tokenBody.writeUInt32LE(version, offset);
  offset += 4;
  
  // App ID (4 bytes, little endian)
  tokenBody.writeUInt32LE(appId, offset);
  offset += 4;
  
  // User ID (32 bytes, padded with zeros)
  const userIdBuffer = Buffer.from(userId, 'utf8');
  const userIdPadded = Buffer.alloc(32);
  userIdBuffer.copy(userIdPadded, 0, 0, Math.min(userIdBuffer.length, 32));
  userIdPadded.copy(tokenBody, offset);
  offset += 32;
  
  // Creation time (8 bytes, little endian)
  tokenBody.writeBigUInt64LE(BigInt(ctime), offset);
  offset += 8;
  
  // Expiration time (8 bytes, little endian)
  tokenBody.writeBigUInt64LE(BigInt(expire), offset);
  offset += 8;
  
  // Nonce (4 bytes, little endian)
  tokenBody.writeUInt32LE(nonce, offset);
  offset += 4;
  
  // Privilege (4 bytes, little endian) - all privileges
  tokenBody.writeUInt32LE(0xFFFFFFFF, offset);
  offset += 4;
  
  // Create signature using HMAC-SHA256
  const signature = crypto
    .createHmac('sha256', serverSecret)
    .update(tokenBody)
    .digest();
  
  // Combine token body and signature
  const token = Buffer.concat([tokenBody, signature]);
  
  // Encode to base64
  const base64Token = token.toString('base64');
  
  console.log('🔑 [ZEGO] Official token generated:', {
    version,
    appId,
    userId,
    roomId,
    ctime: new Date(ctime * 1000).toISOString(),
    expire: new Date(expire * 1000).toISOString(),
    nonce,
    tokenLength: base64Token.length,
    tokenPrefix: base64Token.substring(0, 10)
  });

  console.log('🎫 [ZEGO] Token Generation Details:');
  console.log('  - Version:', version);
  console.log('  - App ID:', appId);
  console.log('  - User ID:', userId);
  console.log('  - Room ID:', roomId);
  console.log('  - Created At:', new Date(ctime * 1000).toISOString());
  console.log('  - Expires At:', new Date(expire * 1000).toISOString());
  console.log('  - Nonce:', nonce);
  console.log('  - Token Length:', base64Token.length, 'characters');
  console.log('  - Token Prefix:', base64Token.substring(0, 10));
  console.log('  - Total Bytes:', token.length, '(64 body + 32 signature)');
  console.log('  - Base64 Valid:', /^[A-Za-z0-9+/]*={0,2}$/.test(base64Token) ? 'Yes' : 'No');
  
  return base64Token;
}

// Make request to ZegoCloud API
async function makeZegoRequest(action, bodyParams = {}) {
  const commonParams = getZegoCommonParams();
  
  // Add Action parameter to common params
  const allParams = {
    ...commonParams,
    Action: action
  };
  
  // Build query string with all parameters including Action
  const queryString = new URLSearchParams(
    Object.entries(allParams).reduce((acc, [key, value]) => {
      acc[key] = String(value);
      return acc;
    }, {})
  ).toString();

  // Validate that all required parameters are present
  const requiredParams = ['Action', 'AppId', 'Signature', 'SignatureNonce', 'SignatureVersion', 'Timestamp'];
  const missingParams = requiredParams.filter(param => !allParams[param]);
  
  if (missingParams.length > 0) {
    throw new Error(`Missing required ZegoCloud parameters: ${missingParams.join(', ')}`);
  }

  const url = `https://aigc-digitalhuman-api.zegotech.cn?${queryString}`;

  console.log('🌐 [ZEGO] Making API request:', {
    action,
    url: url,
    queryString: queryString,
    bodyParams,
    timestamp: new Date().toISOString()
  });

  console.log('📋 [ZEGO] Request Details:');
  console.log('  - Action:', action);
  console.log('  - AppId:', allParams.AppId);
  console.log('  - Signature:', allParams.Signature);
  console.log('  - SignatureNonce:', allParams.SignatureNonce);
  console.log('  - SignatureVersion:', allParams.SignatureVersion);
  console.log('  - Timestamp:', allParams.Timestamp);
  console.log('  - Time (ISO):', new Date(allParams.Timestamp * 1000).toISOString());
  console.log('  - URL Length:', url.length);
  console.log('  - Query String Length:', queryString.length);
  if (Object.keys(bodyParams).length > 0) {
    console.log('  - Body Parameters:', JSON.stringify(bodyParams, null, 4));
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyParams)
    });

    // Read the response body first, even if status is not OK
    const data = await response.json();
    
    // Check if the response is not OK, but log the actual error from ZEGO
    if (!response.ok) {
      console.error('❌ [ZEGO] HTTP error response:', {
        status: response.status,
        statusText: response.statusText,
        code: data.Code,
        message: data.Message,
        requestId: data.RequestId
      });
      // Still return the data so we can see ZEGO's error message
      return data;
    }
    
    console.log('✅ [ZEGO] API response received:', {
      action,
      code: data.Code,
      message: data.Message,
      requestId: data.RequestId,
      hasData: !!data.Data
    });

    console.log('📊 [ZEGO] Response Details:');
    console.log('  - Action:', action);
    console.log('  - Code:', data.Code);
    console.log('  - Message:', data.Message);
    console.log('  - RequestId:', data.RequestId);
    console.log('  - Has Data:', !!data.Data);
    if (data.Data) {
      console.log('  - Data Keys:', Object.keys(data.Data));
      if (data.Data.TaskId) console.log('  - TaskId:', data.Data.TaskId);
      if (data.Data.DriveId) console.log('  - DriveId:', data.Data.DriveId);
      if (data.Data.DigitalHumans) console.log('  - DigitalHumans Count:', data.Data.DigitalHumans.length);
      if (data.Data.Timbres) console.log('  - Timbres Count:', data.Data.Timbres.length);
      if (data.Data.Status) console.log('  - Status:', data.Data.Status);
      if (data.Data.RoomId) console.log('  - RoomId:', data.Data.RoomId);
      if (data.Data.StreamId) console.log('  - StreamId:', data.Data.StreamId);
    }

    return data;
  } catch (error) {
    console.error('❌ [ZEGO] API request failed:', {
      action,
      error: error.message,
      timestamp: new Date().toISOString()
    });
    throw error;
  }
}

// Get Digital Human List
app.get('/api/zego/digital-humans', async (req, res) => {
  try {
    console.log('🤖 [ZEGO] Fetching digital human list...');
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    // Extract query parameters with defaults
    const {
      inferenceMode = 1,    // Default: Normal inference
      fetchMode = 1,        // Default: Full fetch
      offset = 0,           // Default: Start from 0
      limit = 20            // Default: Fetch 20 records
    } = req.query;

    // Validate and build request body parameters
    const bodyParams = {};
    
    if (inferenceMode && (inferenceMode === 1 || inferenceMode === 2)) {
      bodyParams.InferenceMode = parseInt(inferenceMode);
    }
    
    if (fetchMode && (fetchMode >= 1 && fetchMode <= 3)) {
      bodyParams.FetchMode = parseInt(fetchMode);
    }
    
    if (offset && offset >= 0 && offset <= 1000000) {
      bodyParams.Offset = parseInt(offset);
    }
    
    if (limit && limit >= 1 && limit <= 20) {
      bodyParams.Limit = parseInt(limit);
    }

    console.log('📋 [ZEGO] Request body parameters:', bodyParams);

    const response = await makeZegoRequest('GetDigitalHumanList', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get digital human list: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human list retrieved:', {
      total: response.Data.Total || 0,
      count: response.Data.DigitalHumans?.length || 0,
      requestId: response.RequestId,
      inferenceMode: bodyParams.InferenceMode || 1,
      fetchMode: bodyParams.FetchMode || 1,
      offset: bodyParams.Offset || 0,
      limit: bodyParams.Limit || 20
    });

    res.json({
      success: true,
      digital_humans: response.Data.DigitalHumans || [],
      total: response.Data.Total || 0,
      requestId: response.RequestId,
      pagination: {
        offset: bodyParams.Offset || 0,
        limit: bodyParams.Limit || 20,
        total: response.Data.Total || 0
      }
    });

  } catch (error) {
    console.error('❌ [ZEGO] Get digital human list error:', error);
    res.status(500).json({ 
      error: 'Failed to get digital human list',
      details: error.message 
    });
  }
});

// Get Digital Human Details
app.get('/api/zego/digital-human/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log('🤖 [ZEGO] Fetching digital human info:', { digitalHumanId: id });
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    const bodyParams = {
      DigitalHumanId: id
    };

    const response = await makeZegoRequest('GetDigitalHumanInfo', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get digital human info: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human info retrieved:', {
      digitalHumanId: id,
      name: response.Data.Name,
      isPublic: response.Data.IsPublic,
      actionsCount: response.Data.Actions?.length || 0,
      requestId: response.RequestId
    });

    res.json({
      success: true,
      digital_human: {
        digital_human_id: response.Data.DigitalHumanId,
        name: response.Data.Name,
        avatar_url: response.Data.AvatarUrl,
        actions: response.Data.Actions || [],
        is_public: response.Data.IsPublic
      },
      requestId: response.RequestId
    });

  } catch (error) {
    console.error('❌ [ZEGO] Get digital human info error:', error);
    res.status(500).json({ 
      error: 'Failed to get digital human info',
      details: error.message 
    });
  }
});

// Get Timbre List
app.get('/api/zego/timbres', async (req, res) => {
  try {
    console.log('🎵 [ZEGO] Fetching timbre list...');
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    // Extract query parameters with defaults
    const {
      digitalHumanId,      // Optional: Query private timbres for specific digital human
      offset = 0,          // Default: Start from 0
      limit = 20           // Default: Fetch 20 records
    } = req.query;

    // Validate and build request body parameters
    const bodyParams = {};
    
    if (digitalHumanId && digitalHumanId.trim() !== '') {
      bodyParams.DigitalHumanId = digitalHumanId;
    }
    
    if (offset && offset >= 0 && offset <= 1000000) {
      bodyParams.Offset = parseInt(offset);
    }
    
    if (limit && limit >= 1 && limit <= 20) {
      bodyParams.Limit = parseInt(limit);
    }

    console.log('📋 [ZEGO] Timbre request body parameters:', bodyParams);

    const response = await makeZegoRequest('GetTimbreList', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get timbre list: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Timbre list retrieved:', {
      total: response.Data.Total || 0,
      count: response.Data.Timbres?.length || 0,
      requestId: response.RequestId,
      digitalHumanId: bodyParams.DigitalHumanId || 'all_public',
      offset: bodyParams.Offset || 0,
      limit: bodyParams.Limit || 20
    });

    res.json({
      success: true,
      timbres: response.Data.Timbres || [],
      total: response.Data.Total || 0,
      requestId: response.RequestId,
      pagination: {
        offset: bodyParams.Offset || 0,
        limit: bodyParams.Limit || 20,
        total: response.Data.Total || 0
      },
      query: {
        digitalHumanId: bodyParams.DigitalHumanId || null,
        type: bodyParams.DigitalHumanId ? 'private' : 'public'
      }
    });

  } catch (error) {
    console.error('❌ [ZEGO] Get timbre list error:', error);
    res.status(500).json({ 
      error: 'Failed to get timbre list',
      details: error.message 
    });
  }
});

// Create Digital Human Stream Task
app.post('/api/zego/create-stream-task', async (req, res) => {
  try {
    const { 
      digitalHumanId, 
      roomId, 
      streamId, 
      videoWidth = 1080, 
      videoHeight = 1920,
      backgroundColor = '#00000000',
      ttl = 86400,
      assets = [],
      interview_session_id // New parameter for interview session ID
    } = req.body;
    
    console.log('🎬 [ZEGO] Creating digital human stream task:', { 
      digitalHumanId, 
      roomId, 
      streamId, 
      videoWidth, 
      videoHeight,
      backgroundColor,
      ttl,
      assetsCount: assets.length,
      interview_session_id
    });
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    if (!digitalHumanId || !roomId || !streamId) {
      return res.status(400).json({ 
        error: 'digitalHumanId, roomId, and streamId are required' 
      });
    }

    // interview_session_id is optional but recommended
    if (!interview_session_id) {
      console.warn('⚠️ [ZEGO] interview_session_id not provided. Session will not be tracked in database.');
    }

    // Validate video dimensions
    if (videoWidth > 1920 || videoHeight > 2560 || (videoWidth * videoHeight) > (1920 * 1080)) {
      return res.status(400).json({ 
        error: 'Invalid video dimensions. Width max: 1920, Height max: 2560, Total pixels max: 1920×1080' 
      });
    }

    // Validate TTL
    if (ttl < 10 || ttl > 86400) {
      return res.status(400).json({ 
        error: 'TTL must be between 10 and 86400 seconds' 
      });
    }

    // Build request body according to official API format
    const bodyParams = {
      DigitalHumanConfig: {
        DigitalHumanId: digitalHumanId,
        BackgroundColor: backgroundColor,
        Layout: {
          Top: 0,
          Left: 0,
          Width: videoWidth,
          Height: videoHeight,
          Layer: 2
        }
      },
      RTCConfig: {
        RoomId: roomId,
        StreamId: streamId
      },
      VideoConfig: {
        Width: videoWidth,
        Height: videoHeight
      },
      Assets: assets.map(asset => ({
        AssetType: asset.assetType || 1, // 1: Image
        AssetUrl: asset.assetUrl,
        Layout: {
          Top: asset.layout?.top || 0,
          Left: asset.layout?.left || 0,
          Width: asset.layout?.width || videoWidth,
          Height: asset.layout?.height || videoHeight,
          Layer: asset.layout?.layer || 1
        }
      })),
      TTL: ttl
    };

    console.log('📋 [ZEGO] Request body parameters:', JSON.stringify(bodyParams, null, 2));

    const response = await makeZegoRequest('CreateDigitalHumanStreamTask', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to create stream task: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human stream task created:', {
      taskId: response.Data.TaskId,
      requestId: response.RequestId,
      digitalHumanId,
      roomId,
      streamId,
      interview_session_id
    });

    // Store interview session ID and zego_digital_human_task_id in database with activity status
    if (interview_session_id) {
      try {
        // Check if session already exists for this interview_session_id
        const existingSession = await getZegoInterviewSessionByInterviewId(interview_session_id);
        
        if (existingSession) {
          // Update existing session with new task ID and mark as active
          await updateZegoInterviewSession(existingSession.zego_digital_human_task_id, {
            zego_digital_human_task_id: response.Data.TaskId,
            digital_human_id: digitalHumanId,
            room_id: roomId,
            stream_id: streamId,
            activity_status: 'active'
          });
          console.log('✅ [ZEGO] Updated existing interview session in database:', {
            interview_session_id,
            task_id: response.Data.TaskId
          });
        } else {
          // Create new session entry
          await createZegoInterviewSession({
            interview_session_id: interview_session_id,
            zego_digital_human_task_id: response.Data.TaskId,
            digital_human_id: digitalHumanId,
            room_id: roomId,
            stream_id: streamId,
            activity_status: 'active'
          });
          console.log('✅ [ZEGO] Stored interview session in database:', {
            interview_session_id,
            task_id: response.Data.TaskId,
            activity_status: 'active'
          });
        }
      } catch (storageError) {
        console.error('❌ [ZEGO] Failed to store interview session in database:', storageError);
        // Don't fail the request if storage fails, just log the error
      }
    }

    res.json({
      success: true,
      stream_task: {
        task_id: response.Data.TaskId
      },
      requestId: response.RequestId,
      config: {
        digitalHumanId,
        roomId,
        streamId,
        videoWidth,
        videoHeight,
        backgroundColor,
        ttl,
        assetsCount: assets.length
      },
      interview_session_id: interview_session_id || null,
      stored_in_db: !!interview_session_id
    });

  } catch (error) {
    console.error('❌ [ZEGO] Create stream task error:', error);
    res.status(500).json({ 
      error: 'Failed to create stream task',
      details: error.message 
    });
  }
});

// Get Digital Human Stream Task Status
app.get('/api/zego/stream-task/:taskId/status', async (req, res) => {
  try {
    const { taskId } = req.params;
    console.log('📊 [ZEGO] Getting stream task status:', { taskId });
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    const bodyParams = {
      TaskId: taskId
    };

    const response = await makeZegoRequest('GetDigitalHumanStreamTaskStatus', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get stream task status: ${response.Message}`);
    }

    // Map status numbers to descriptive text
    const statusMap = {
      1: 'initializing',
      2: 'initialization_failed',
      3: 'publishing',
      4: 'stopping',
      5: 'stopped'
    };

    const statusText = statusMap[response.Data.Status] || 'unknown';

    console.log('✅ [ZEGO] Stream task status retrieved:', {
      taskId,
      status: response.Data.Status,
      statusText,
      roomId: response.Data.RoomId,
      streamId: response.Data.StreamId,
      createTime: response.Data.CreateTime,
      failReason: response.Data.FailReason,
      requestId: response.RequestId
    });

    res.json({
      success: true,
      stream_task: {
        task_id: taskId,
        status: response.Data.Status,
        status_text: statusText,
        room_id: response.Data.RoomId,
        stream_id: response.Data.StreamId,
        create_time: response.Data.CreateTime,
        fail_reason: response.Data.FailReason
      },
      requestId: response.RequestId
    });

  } catch (error) {
    console.error('❌ [ZEGO] Get stream task status error:', error);
    res.status(500).json({ 
      error: 'Failed to get stream task status',
      details: error.message 
    });
  }
});

// Drive Digital Human By RTC Audio Stream
app.post('/api/zego/drive-by-rtc-stream', async (req, res) => {
  try {
    const { taskId, roomId, streamId } = req.body;
    console.log('🎤 [ZEGO] Driving digital human by RTC stream:', { taskId, roomId, streamId });
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    if (!taskId || !roomId || !streamId) {
      return res.status(400).json({ 
        error: 'taskId, roomId, and streamId are required' 
      });
    }

    const bodyParams = {
      TaskId: taskId,
      RTCConfig: {
        RoomId: roomId,
        StreamId: streamId
      }
    };

    console.log('📋 [ZEGO] Request body parameters:', JSON.stringify(bodyParams, null, 2));

    const response = await makeZegoRequest('DriveByRTCStream', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to drive digital human: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human driven by RTC stream:', {
      taskId,
      roomId,
      streamId,
      driveId: response.Data.DriveId,
      requestId: response.RequestId
    });

    res.json({
      success: true,
      drive_task: {
        drive_id: response.Data.DriveId
      },
      requestId: response.RequestId,
      config: {
        taskId,
        roomId,
        streamId
      }
    });

  } catch (error) {
    console.error('❌ [ZEGO] Drive digital human error:', error);
    res.status(500).json({ 
      error: 'Failed to drive digital human',
      details: error.message 
    });
  }
});

// Drive Digital Human By Audio
app.post('/api/zego/drive-by-audio', async (req, res) => {
  try {
    const { taskId, audioUrl, interruptMode = 0 } = req.body;
    console.log('🎵 [ZEGO] Driving digital human by audio:', { taskId, audioUrl, interruptMode });
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    if (!taskId) {
      return res.status(400).json({ 
        error: 'taskId is required' 
      });
    }

    if (!audioUrl) {
      return res.status(400).json({ 
        error: 'audioUrl is required' 
      });
    }

    // Validate audio URL format
    if (!audioUrl.match(/\.(mp3|wav)$/i)) {
      return res.status(400).json({ 
        error: 'audioUrl must be a valid MP3 or WAV file URL' 
      });
    }

    // Validate interrupt mode
    if (![0, 1].includes(interruptMode)) {
      return res.status(400).json({ 
        error: 'interruptMode must be 0 (queue) or 1 (interrupt)' 
      });
    }

    const bodyParams = {
      TaskId: taskId,
      AudioUrl: audioUrl,
      InterruptMode: interruptMode
    };

    console.log('📋 [ZEGO] Request body parameters:', JSON.stringify(bodyParams, null, 2));

    const response = await makeZegoRequest('DriveByAudio', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to drive digital human by audio: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human driven by audio:', {
      taskId,
      audioUrl,
      interruptMode,
      driveId: response.Data.DriveId,
      requestId: response.RequestId
    });

    res.json({
      success: true,
      drive_task: {
        drive_id: response.Data.DriveId,
        task_id: taskId,
        audio_url: audioUrl,
        interrupt_mode: interruptMode
      },
      requestId: response.RequestId
    });

  } catch (error) {
    console.error('❌ [ZEGO] Drive by audio error:', error);
    res.status(500).json({ 
      error: 'Failed to drive digital human by audio',
      details: error.message 
    });
  }
});

// Stop Digital Human Stream Task
app.post('/api/zego/stop-stream-task', async (req, res) => {
  try {
    const { taskId } = req.body;
    console.log('🛑 [ZEGO] Stopping digital human stream task:', { taskId });
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    if (!taskId) {
      return res.status(400).json({ 
        error: 'taskId is required' 
      });
    }

    const bodyParams = {
      TaskId: taskId
    };

    console.log('📋 [ZEGO] Request body parameters:', JSON.stringify(bodyParams, null, 2));

    const response = await makeZegoRequest('StopDigitalHumanStreamTask', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to stop stream task: ${response.Message}`);
    }

    console.log('✅ [ZEGO] Digital human stream task stopped:', {
      taskId,
      requestId: response.RequestId
    });

    // Update activity status to inactive in database
    try {
      const session = await getZegoInterviewSessionByTaskId(taskId);
      if (session) {
        await updateZegoInterviewSession(taskId, {
          activity_status: 'inactive'
        });
        console.log('✅ [ZEGO] Updated interview session activity status to inactive:', {
          task_id: taskId,
          interview_session_id: session.interview_session_id
        });
      } else {
        console.log('⚠️ [ZEGO] No database record found for taskId:', taskId);
      }
    } catch (storageError) {
      console.error('❌ [ZEGO] Failed to update interview session activity status:', storageError);
      // Don't fail the request if storage update fails, just log the error
    }

    res.json({
      success: true,
      message: 'Stream task stopped successfully',
      requestId: response.RequestId,
      taskId: taskId,
      activity_status_updated: true
    });

  } catch (error) {
    console.error('❌ [ZEGO] Stop stream task error:', error);
    res.status(500).json({ 
      error: 'Failed to stop stream task',
      details: error.message 
    });
  }
});

// Stop Digital Human Stream Task via Beacon (for page unload cleanup)
// This endpoint accepts taskId as query parameter for sendBeacon API
// Supports both GET (query param) and POST (body) for flexibility
app.get('/api/zego/stop-stream-task-beacon', async (req, res) => {
  try {
    // Accept taskId from query parameter (for sendBeacon GET requests)
    const taskId = req.query.taskId;
    
    console.log('🛑 [ZEGO-BEACON] Stopping digital human stream task (beacon):', { taskId });
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    if (!taskId) {
      return res.status(400).json({ 
        error: 'taskId is required' 
      });
    }

    const bodyParams = {
      TaskId: taskId
    };

    console.log('📋 [ZEGO-BEACON] Request body parameters:', JSON.stringify(bodyParams, null, 2));

    const response = await makeZegoRequest('StopDigitalHumanStreamTask', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to stop stream task: ${response.Message}`);
    }

    console.log('✅ [ZEGO-BEACON] Digital human stream task stopped:', {
      taskId,
      requestId: response.RequestId
    });

    // Update activity status to inactive in database
    try {
      const session = await getZegoInterviewSessionByTaskId(taskId);
      if (session) {
        await updateZegoInterviewSession(taskId, {
          activity_status: 'inactive'
        });
        console.log('✅ [ZEGO-BEACON] Updated interview session activity status to inactive:', {
          task_id: taskId,
          interview_session_id: session.interview_session_id
        });
      } else {
        console.log('⚠️ [ZEGO-BEACON] No database record found for taskId:', taskId);
      }
    } catch (storageError) {
      console.error('❌ [ZEGO-BEACON] Failed to update interview session activity status:', storageError);
      // Don't fail the request if storage update fails, just log the error
    }

    // Return simple success response for beacon requests
    res.status(200).send('OK');

  } catch (error) {
    console.error('❌ [ZEGO-BEACON] Stop stream task error:', error);
    // Still return 200 for beacon requests to avoid retries
    res.status(200).send('OK');
  }
});

// Stop Digital Human Stream Task by Interview Session ID via Beacon
// Supports GET request for sendBeacon API
app.get('/api/zego/stop-stream-task-by-interview-id-beacon', async (req, res) => {
  try {
    // Accept interviewSessionId from query parameter (for sendBeacon)
    const interviewSessionId = req.query.interviewSessionId;
    
    console.log('🛑 [ZEGO-BEACON] Stopping digital human stream task by interview ID (beacon):', { interviewSessionId });
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    if (!interviewSessionId) {
      return res.status(400).json({ 
        error: 'interviewSessionId is required' 
      });
    }

    // Get session by interview session ID
    const session = await getZegoInterviewSessionByInterviewId(interviewSessionId);
    
    if (!session) {
      console.log('⚠️ [ZEGO-BEACON] No session found for interview ID:', interviewSessionId);
      return res.status(200).send('OK'); // Return OK even if not found
    }

    const taskId = session.zego_digital_human_task_id;
    
    const bodyParams = {
      TaskId: taskId
    };

    console.log('📋 [ZEGO-BEACON] Request body parameters:', JSON.stringify(bodyParams, null, 2));

    const response = await makeZegoRequest('StopDigitalHumanStreamTask', bodyParams);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to stop stream task: ${response.Message}`);
    }

    console.log('✅ [ZEGO-BEACON] Digital human stream task stopped (by interview ID):', {
      interviewSessionId,
      taskId,
      requestId: response.RequestId
    });

    // Update activity status to inactive in database
    try {
      await updateZegoInterviewSession(taskId, {
        activity_status: 'inactive'
      });
      console.log('✅ [ZEGO-BEACON] Updated interview session activity status to inactive:', {
        interview_session_id: interviewSessionId,
        task_id: taskId
      });
    } catch (storageError) {
      console.error('❌ [ZEGO-BEACON] Failed to update interview session activity status:', storageError);
      // Don't fail the request if storage update fails, just log the error
    }

    // Return simple success response for beacon requests
    res.status(200).send('OK');

  } catch (error) {
    console.error('❌ [ZEGO-BEACON] Stop stream task by interview ID error:', error);
    // Still return 200 for beacon requests to avoid retries
    res.status(200).send('OK');
  }
});

// Get Zego Interview Sessions with Activity Status Filter
app.get('/api/zego/interview-sessions', async (req, res) => {
  try {
    const { activity_status } = req.query;
    console.log('📊 [ZEGO] Getting interview sessions:', { activity_status });
    
    let sessions;
    if (activity_status) {
      // Filter by activity status (active/inactive)
      sessions = await getZegoInterviewSessionsByActivityStatus(activity_status);
    } else {
      // Get all sessions
      sessions = await getZegoInterviewSessions();
    }

    console.log('✅ [ZEGO] Retrieved interview sessions:', {
      count: sessions.length,
      activity_status: activity_status || 'all'
    });

    res.json({
      success: true,
      sessions: sessions,
      count: sessions.length,
      activity_status_filter: activity_status || 'all'
    });

  } catch (error) {
    console.error('❌ [ZEGO] Get interview sessions error:', error);
    res.status(500).json({ 
      error: 'Failed to get interview sessions',
      details: error.message 
    });
  }
});

// Get Zego Interview Session by Task ID
app.get('/api/zego/interview-sessions/task/:taskId', async (req, res) => {
  try {
    const { taskId } = req.params;
    console.log('📊 [ZEGO] Getting interview session by task ID:', { taskId });
    
    const session = await getZegoInterviewSessionByTaskId(taskId);
    
    if (!session) {
      return res.status(404).json({ 
        error: 'Interview session not found',
        taskId: taskId
      });
    }

    console.log('✅ [ZEGO] Retrieved interview session:', {
      task_id: taskId,
      interview_session_id: session.interview_session_id,
      activity_status: session.activity_status
    });

    res.json({
      success: true,
      session: session
    });

  } catch (error) {
    console.error('❌ [ZEGO] Get interview session by task ID error:', error);
    res.status(500).json({ 
      error: 'Failed to get interview session',
      details: error.message 
    });
  }
});

// Get Zego Interview Session by Interview Session ID
app.get('/api/zego/interview-sessions/interview/:interviewSessionId', async (req, res) => {
  try {
    const { interviewSessionId } = req.params;
    console.log('📊 [ZEGO] Getting interview session by interview session ID:', { interviewSessionId });
    
    const session = await getZegoInterviewSessionByInterviewId(interviewSessionId);
    
    if (!session) {
      return res.status(404).json({ 
        error: 'Interview session not found',
        interview_session_id: interviewSessionId
      });
    }

    console.log('✅ [ZEGO] Retrieved interview session:', {
      interview_session_id: interviewSessionId,
      task_id: session.zego_digital_human_task_id,
      activity_status: session.activity_status
    });

    res.json({
      success: true,
      session: session
    });

  } catch (error) {
    console.error('❌ [ZEGO] Get interview session by interview session ID error:', error);
    res.status(500).json({ 
      error: 'Failed to get interview session',
      details: error.message 
    });
  }
});

// Check if Task ID is Active
app.get('/api/zego/interview-sessions/task/:taskId/status', async (req, res) => {
  try {
    const { taskId } = req.params;
    console.log('📊 [ZEGO] Checking task ID activity status:', { taskId });
    
    const session = await getZegoInterviewSessionByTaskId(taskId);
    
    if (!session) {
      return res.status(404).json({ 
        error: 'Interview session not found',
        taskId: taskId,
        is_active: false
      });
    }

    const isActive = session.activity_status === 'active';

    console.log('✅ [ZEGO] Task ID activity status:', {
      task_id: taskId,
      interview_session_id: session.interview_session_id,
      activity_status: session.activity_status,
      is_active: isActive
    });

    res.json({
      success: true,
      task_id: taskId,
      interview_session_id: session.interview_session_id,
      activity_status: session.activity_status,
      is_active: isActive
    });

  } catch (error) {
    console.error('❌ [ZEGO] Check task ID activity status error:', error);
    res.status(500).json({ 
      error: 'Failed to check task ID activity status',
      details: error.message 
    });
  }
});

// Generate ZEGO RTC Token
app.post('/api/zego/token', async (req, res) => {
  try {
    const { roomId, userId, userName } = req.body;
    
    console.log('🔑 [ZEGO] Generating RTC token:', { roomId, userId, userName });
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    if (!roomId || !userId) {
      return res.status(400).json({ 
        error: 'Missing required parameters',
        details: 'roomId and userId are required'
      });
    }

    // Generate token using ZEGO's official Token04 format
    const token = generateZegoToken04(roomId, userId, userName || 'User');
    
    console.log('✅ [ZEGO] Token04 RTC token generated successfully:', {
      roomId,
      userId,
      userName: userName || 'User',
      tokenLength: token.length,
      tokenPrefix: token.substring(0, 20)
    });

    res.json({
      success: true,
      token: token,
      appId: process.env.ZEGO_APP_ID,
      roomId: roomId,
      userId: userId,
      userName: userName || 'User',
      expires: Date.now() + (3600 * 1000) // 1 hour (3600 seconds)
    });

  } catch (error) {
    console.error('❌ [ZEGO] Token generation failed:', error);
    res.status(500).json({ 
      error: 'Token generation failed',
      details: error.message
    });
  }
});

// Test ZEGO token generation methods
app.get('/api/zego/test-token', async (req, res) => {
  try {
    const { roomId = 'test_room', userId = 'test_user', userName = 'Test User' } = req.query;
    
    console.log('🧪 [ZEGO] Testing token generation methods...');
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    // Test both token generation methods
    const token1 = generateZegoRtcToken(roomId, userId, userName);
    const token2 = generateZegoRtcTokenOfficial(roomId, userId, userName);

    res.json({
      success: true,
      message: 'Token generation test completed',
      testResults: {
        roomId,
        userId,
        userName,
        method1: {
          name: 'generateZegoRtcToken',
          token: token1,
          length: token1.length,
          prefix: token1.substring(0, 10)
        },
        method2: {
          name: 'generateZegoRtcTokenOfficial',
          token: token2,
          length: token2.length,
          prefix: token2.substring(0, 10)
        }
      }
    });

  } catch (error) {
    console.error('❌ [ZEGO] Token test failed:', error);
    res.status(500).json({ 
      error: 'Token test failed',
      details: error.message
    });
  }
});

// ZegoCloud Signature Test endpoint
app.get('/api/zego/test-signature', async (req, res) => {
  try {
    console.log('🧪 [ZEGO] Testing signature generation...');
    
    if (!process.env.ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
      return res.status(500).json({ 
        error: 'ZegoCloud configuration missing',
        details: 'Please set ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables'
      });
    }

    // Test signature generation
    const commonParams = getZegoCommonParams();
    const testSignature = generateZegoSignature(
      process.env.ZEGO_APP_ID,
      commonParams.SignatureNonce,
      process.env.ZEGO_SERVER_SECRET,
      commonParams.Timestamp
    );

    // Test a simple API call
    const testResponse = await makeZegoRequest('GetDigitalHumanList', {
      InferenceMode: 1,
      FetchMode: 1,
      Offset: 0,
      Limit: 1
    });

    const isSuccess = testResponse && testResponse.Code === 0;
    
    if (isSuccess) {
      console.log('✅ [ZEGO] Signature test successful:', {
        appId: process.env.ZEGO_APP_ID,
        timestamp: commonParams.Timestamp,
        signatureNonce: commonParams.SignatureNonce,
        signatureLength: testSignature.length,
        testApiSuccess: true
      });
    } else {
      console.warn('⚠️ [ZEGO] Signature test got response but API returned error:', {
        appId: process.env.ZEGO_APP_ID,
        code: testResponse?.Code,
        message: testResponse?.Message,
        requestId: testResponse?.RequestId
      });
    }

    res.json({
      success: isSuccess,
      message: isSuccess ? 'Signature generation and validation successful' : 'Signature generated but API returned error',
      signature: {
        appId: process.env.ZEGO_APP_ID,
        timestamp: commonParams.Timestamp,
        signatureNonce: commonParams.SignatureNonce,
        signature: testSignature,
        signatureLength: testSignature.length
      },
      testApi: {
        success: isSuccess,
        code: testResponse?.Code,
        message: testResponse?.Message,
        requestId: testResponse?.RequestId,
        fullResponse: testResponse
      },
      environment: {
        hasAppId: !!process.env.ZEGO_APP_ID,
        hasServerSecret: !!process.env.ZEGO_SERVER_SECRET,
        appIdLength: process.env.ZEGO_APP_ID?.length || 0,
        serverSecretLength: process.env.ZEGO_SERVER_SECRET?.length || 0
      }
    });

  } catch (error) {
    console.error('❌ [ZEGO] Signature test failed:', error);
    res.status(500).json({ 
      error: 'Signature test failed',
      details: error.message,
      environment: {
        hasAppId: !!process.env.ZEGO_APP_ID,
        hasServerSecret: !!process.env.ZEGO_SERVER_SECRET
      }
    });
  }
});

// Upload AI audio response to Cloudinary
app.post('/api/upload-ai-audio', upload.single('audio'), async (req, res) => {
  console.log('🎵 [BACKEND] AI audio upload request received:', {
    interview_id: req.body.interview_id,
    response_id: req.body.response_id,
    hasFile: !!req.file,
    fileSize: req.file?.size,
    mimetype: req.file?.mimetype,
    timestamp: new Date().toISOString()
  });
  
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.error('❌ [BACKEND] Cloudinary configuration missing for AI audio upload');
      return res.status(500).json({ 
        error: 'Cloudinary configuration missing on server',
        details: 'Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET environment variables'
      });
    }

    if (!req.file) {
      console.error('❌ [BACKEND] No audio file provided in AI audio upload');
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const { buffer, mimetype, originalname } = req.file;
    const interviewId = req.body.interview_id || 'unknown';
    const responseId = req.body.response_id || 'unknown';
    const timestamp = Date.now();

    console.log('📤 [BACKEND] Starting Cloudinary upload for AI audio:', {
      originalname,
      mimetype,
      size: buffer.length,
      sizeInMB: Math.round(buffer.length / 1024 / 1024 * 100) / 100,
      interviewId,
      responseId,
      cloudinaryFolder: 'ai-audio-responses'
    });

    // Upload to Cloudinary as audio resource
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'auto', // Auto-detect audio type
          folder: 'ai-audio-responses',
          public_id: `ai-audio-responses/${interviewId}/${responseId}_${timestamp}`,
          overwrite: true,
          format: 'mp3', // Convert to MP3 for consistency
        },
        (error, result) => {
          if (error) {
            console.error('❌ [BACKEND] Cloudinary AI audio upload error:', error);
            reject(error);
          } else {
            console.log('✅ [BACKEND] Cloudinary AI audio upload successful:', {
              public_id: result.public_id,
              secure_url: result.secure_url,
              bytes: result.bytes,
              duration: result.duration,
              responseId: responseId,
              interviewId: interviewId
            });
            resolve(result);
          }
        }
      );

      uploadStream.end(buffer);
    });

    // Log AI audio upload completion
    const responseData = {
      success: true,
      message: 'AI audio response uploaded successfully to Cloudinary',
      data: {
        public_id: uploadResult.public_id,
        secure_url: uploadResult.secure_url,
        url: uploadResult.url,
        bytes: uploadResult.bytes,
        format: uploadResult.format,
        duration: uploadResult.duration || null,
        resource_type: uploadResult.resource_type,
        interview_id: interviewId,
        response_id: responseId,
        upload_timestamp: new Date().toISOString()
      }
    };

    console.log('📤 [BACKEND] Sending AI audio upload response to frontend:', {
      success: true,
      responseId: responseId,
      interviewId: interviewId,
      cloudinaryUrl: uploadResult.secure_url,
      fileSize: uploadResult.bytes,
      duration: uploadResult.duration
    });

    res.json(responseData);

  } catch (error) {
    console.error('❌ [BACKEND] AI audio upload error:', {
      message: error.message,
      stack: error.stack?.substring(0, 200),
      interview_id: req.body.interview_id,
      response_id: req.body.response_id,
      timestamp: new Date().toISOString()
    });
    res.status(500).json({ 
      error: 'Failed to upload AI audio response',
      details: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve static files from Next.js build (for production)
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../out')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../out/index.html'));
  });
}

app.listen(PORT, () => {
  console.log('\n🚀 [BACKEND] Server Started Successfully!');
  console.log('=====================================');
  console.log(`🏠 [BACKEND] Server running on port: ${PORT}`);
  console.log(`🌐 [BACKEND] Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📡 [BACKEND] CORS enabled for: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  console.log(`🔑 [BACKEND] OpenAI API key configured: ${process.env.OPENAI_API_KEY ? '✅ Yes' : '❌ No'}`);
  console.log(`☁️  [BACKEND] Cloudinary configured: ${
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET 
      ? '✅ Yes' 
      : '❌ No'
  }`);
  console.log(`🤖 [BACKEND] ZegoCloud configured: ${
    process.env.ZEGO_APP_ID && process.env.ZEGO_SERVER_SECRET 
      ? '✅ Yes' 
      : '❌ No'
  }`);
  console.log(`⏰ [BACKEND] Server started at: ${new Date().toISOString()}`);
  console.log('=====================================');
  console.log('📋 [BACKEND] Available endpoints:');
  console.log('   🔑 GET  /api/token - WebRTC ephemeral token generation');
  console.log('   📄 POST /api/profile/build - Profile building with resume parsing');
  console.log('   📸 POST /api/upload-photo - Photo upload to Cloudinary');
  console.log('   🎵 POST /api/upload-ai-audio - Upload AI audio responses to Cloudinary');
  console.log('   🤖 POST /api/analyze-attire-openai - Professional presentation analysis');
  console.log('   📊 POST /api/structure-analysis - Analysis structuring and merging');
  console.log('   🔄 POST /api/analyze-interview-fallback - Fallback interview analysis (when WebRTC fails)');
  console.log('   🤖 GET  /api/zego/digital-humans - Get ZegoCloud digital human list');
  console.log('   🤖 GET  /api/zego/digital-human/:id - Get ZegoCloud digital human details');
  console.log('   🎵 GET  /api/zego/timbres - Get ZegoCloud timbre list');
  console.log('   🎬 POST /api/zego/create-stream-task - Create digital human stream task');
  console.log('   📊 GET  /api/zego/stream-task/:taskId/status - Get stream task status');
  console.log('   🎤 POST /api/zego/drive-by-rtc-stream - Drive digital human by RTC stream');
  console.log('   🎵 POST /api/zego/drive-by-audio - Drive digital human by audio');
  console.log('   🛑 POST /api/zego/stop-stream-task - Stop digital human stream task');
  console.log('   🔑 POST /api/zego/token - Generate ZEGO RTC token for room access');
  console.log('   🧪 GET  /api/zego/test-token - Test ZEGO token generation methods');
  console.log('   🧪 GET  /api/zego/test-signature - Test ZegoCloud signature generation');
  console.log('   🏥 GET  /api/health - Health check');
  console.log('=====================================\n');
  console.log('🔊 [BACKEND] Ready to handle interview requests!');
});

module.exports = app;