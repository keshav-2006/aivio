const fs = require('fs/promises');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');

const files = {
  users: path.join(dataDir, 'users.json'),
  passwordResets: path.join(dataDir, 'passwordResets.json'),
  zegoInterviewSessions: path.join(dataDir, 'zegoInterviewSessions.json'),
};

async function ensureFile(filePath, fallbackData) {
  try {
    await fs.access(filePath);
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(fallbackData, null, 2), 'utf8');
  }
}

async function readJson(filePath, fallbackData = []) {
  await ensureFile(filePath, fallbackData);
  const contents = await fs.readFile(filePath, 'utf8');
  try {
    return JSON.parse(contents || '[]');
  } catch (error) {
    console.error(`❌ [STORAGE] Failed to parse JSON file ${filePath}:`, error);
    throw new Error(`Invalid JSON data in ${filePath}`);
  }
}

async function writeJson(filePath, data) {
  await ensureFile(filePath, Array.isArray(data) ? [] : {});
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

async function getUsers() {
  return readJson(files.users, []);
}

async function saveUsers(users) {
  await writeJson(files.users, users);
}

async function getPasswordResets() {
  return readJson(files.passwordResets, []);
}

async function savePasswordResets(entries) {
  await writeJson(files.passwordResets, entries);
}

async function getZegoInterviewSessions() {
  return readJson(files.zegoInterviewSessions, []);
}

async function saveZegoInterviewSessions(sessions) {
  await writeJson(files.zegoInterviewSessions, sessions);
}

async function getZegoInterviewSessionByTaskId(taskId) {
  const sessions = await getZegoInterviewSessions();
  return sessions.find(session => session.zego_digital_human_task_id === taskId) || null;
}

async function getZegoInterviewSessionByInterviewId(interviewSessionId) {
  const sessions = await getZegoInterviewSessions();
  return sessions.find(session => session.interview_session_id === interviewSessionId) || null;
}

async function createZegoInterviewSession(sessionData) {
  const sessions = await getZegoInterviewSessions();
  const newSession = {
    id: Date.now().toString(), // Generate unique ID
    interview_session_id: sessionData.interview_session_id,
    zego_digital_human_task_id: sessionData.zego_digital_human_task_id,
    digital_human_id: sessionData.digital_human_id || null,
    room_id: sessionData.room_id || null,
    stream_id: sessionData.stream_id || null,
    activity_status: 'active', // Default to active when created
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...sessionData
  };
  sessions.push(newSession);
  await saveZegoInterviewSessions(sessions);
  return newSession;
}

async function updateZegoInterviewSession(taskId, updates) {
  const sessions = await getZegoInterviewSessions();
  const index = sessions.findIndex(session => session.zego_digital_human_task_id === taskId);
  if (index === -1) {
    return null;
  }
  sessions[index] = {
    ...sessions[index],
    ...updates,
    updated_at: new Date().toISOString()
  };
  await saveZegoInterviewSessions(sessions);
  return sessions[index];
}

async function getZegoInterviewSessionsByActivityStatus(activityStatus) {
  const sessions = await getZegoInterviewSessions();
  return sessions.filter(session => session.activity_status === activityStatus);
}

module.exports = {
  getUsers,
  saveUsers,
  getPasswordResets,
  savePasswordResets,
  getZegoInterviewSessions,
  saveZegoInterviewSessions,
  getZegoInterviewSessionByTaskId,
  getZegoInterviewSessionByInterviewId,
  createZegoInterviewSession,
  updateZegoInterviewSession,
  getZegoInterviewSessionsByActivityStatus,
};

