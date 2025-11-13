/**
 * Script to view and query ZegoCloud interview sessions from the database
 * 
 * Usage:
 *   node scripts/view-zego-sessions.js                    # View all sessions
 *   node scripts/view-zego-sessions.js active             # View active sessions only
 *   node scripts/view-zego-sessions.js inactive           # View inactive sessions only
 *   node scripts/view-zego-sessions.js task <taskId>      # View session by task ID
 *   node scripts/view-zego-sessions.js interview <id>     # View session by interview ID
 */

const path = require('path');
const fs = require('fs').promises;

const dataFile = path.join(__dirname, '..', 'data', 'zegoInterviewSessions.json');

async function loadSessions() {
  try {
    const data = await fs.readFile(dataFile, 'utf8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error('❌ Error reading sessions file:', error.message);
    return [];
  }
}

function formatSession(session) {
  return {
    ID: session.id,
    Interview_Session_ID: session.interview_session_id,
    Zego_Task_ID: session.zego_digital_human_task_id,
    Digital_Human_ID: session.digital_human_id,
    Room_ID: session.room_id,
    Stream_ID: session.stream_id,
    Activity_Status: session.activity_status,
    Created_At: session.created_at,
    Updated_At: session.updated_at
  };
}

async function viewAllSessions() {
  const sessions = await loadSessions();
  console.log('\n📊 All ZegoCloud Interview Sessions:');
  console.log('=' .repeat(80));
  console.log(`Total Sessions: ${sessions.length}\n`);
  
  if (sessions.length === 0) {
    console.log('No sessions found.');
    return;
  }
  
  sessions.forEach((session, index) => {
    console.log(`\n[${index + 1}] Session:`);
    console.log(JSON.stringify(formatSession(session), null, 2));
  });
}

async function viewActiveSessions() {
  const sessions = await loadSessions();
  const activeSessions = sessions.filter(s => s.activity_status === 'active');
  
  console.log('\n✅ Active ZegoCloud Interview Sessions:');
  console.log('=' .repeat(80));
  console.log(`Active Sessions: ${activeSessions.length}\n`);
  
  if (activeSessions.length === 0) {
    console.log('No active sessions found.');
    return;
  }
  
  activeSessions.forEach((session, index) => {
    console.log(`\n[${index + 1}] Active Session:`);
    console.log(JSON.stringify(formatSession(session), null, 2));
  });
}

async function viewInactiveSessions() {
  const sessions = await loadSessions();
  const inactiveSessions = sessions.filter(s => s.activity_status === 'inactive');
  
  console.log('\n❌ Inactive ZegoCloud Interview Sessions:');
  console.log('=' .repeat(80));
  console.log(`Inactive Sessions: ${inactiveSessions.length}\n`);
  
  if (inactiveSessions.length === 0) {
    console.log('No inactive sessions found.');
    return;
  }
  
  inactiveSessions.forEach((session, index) => {
    console.log(`\n[${index + 1}] Inactive Session:`);
    console.log(JSON.stringify(formatSession(session), null, 2));
  });
}

async function viewSessionByTaskId(taskId) {
  const sessions = await loadSessions();
  const session = sessions.find(s => s.zego_digital_human_task_id === taskId);
  
  console.log('\n🔍 Session by Task ID:');
  console.log('=' .repeat(80));
  console.log(`Task ID: ${taskId}\n`);
  
  if (!session) {
    console.log('❌ Session not found.');
    return;
  }
  
  console.log(JSON.stringify(formatSession(session), null, 2));
  console.log(`\n📊 Status: ${session.activity_status === 'active' ? '✅ ACTIVE' : '❌ INACTIVE'}`);
}

async function viewSessionByInterviewId(interviewId) {
  const sessions = await loadSessions();
  const session = sessions.find(s => s.interview_session_id === interviewId);
  
  console.log('\n🔍 Session by Interview ID:');
  console.log('=' .repeat(80));
  console.log(`Interview Session ID: ${interviewId}\n`);
  
  if (!session) {
    console.log('❌ Session not found.');
    return;
  }
  
  console.log(JSON.stringify(formatSession(session), null, 2));
  console.log(`\n📊 Status: ${session.activity_status === 'active' ? '✅ ACTIVE' : '❌ INACTIVE'}`);
}

async function viewSummary() {
  const sessions = await loadSessions();
  const activeCount = sessions.filter(s => s.activity_status === 'active').length;
  const inactiveCount = sessions.filter(s => s.activity_status === 'inactive').length;
  
  console.log('\n📈 ZegoCloud Interview Sessions Summary:');
  console.log('=' .repeat(80));
  console.log(`Total Sessions: ${sessions.length}`);
  console.log(`✅ Active Sessions: ${activeCount}`);
  console.log(`❌ Inactive Sessions: ${inactiveCount}`);
  console.log(`📁 Database File: ${dataFile}`);
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const param = args[1];
  
  switch (command) {
    case 'active':
      await viewActiveSessions();
      break;
    case 'inactive':
      await viewInactiveSessions();
      break;
    case 'task':
      if (!param) {
        console.error('❌ Error: Task ID is required. Usage: node view-zego-sessions.js task <taskId>');
        process.exit(1);
      }
      await viewSessionByTaskId(param);
      break;
    case 'interview':
      if (!param) {
        console.error('❌ Error: Interview ID is required. Usage: node view-zego-sessions.js interview <interviewId>');
        process.exit(1);
      }
      await viewSessionByInterviewId(param);
      break;
    case 'summary':
      await viewSummary();
      break;
    case undefined:
    case 'all':
      await viewAllSessions();
      await viewSummary();
      break;
    default:
      console.log('Usage:');
      console.log('  node scripts/view-zego-sessions.js                    # View all sessions');
      console.log('  node scripts/view-zego-sessions.js summary            # View summary');
      console.log('  node scripts/view-zego-sessions.js active             # View active sessions');
      console.log('  node scripts/view-zego-sessions.js inactive           # View inactive sessions');
      console.log('  node scripts/view-zego-sessions.js task <taskId>      # View session by task ID');
      console.log('  node scripts/view-zego-sessions.js interview <id>     # View session by interview ID');
      break;
  }
}

main().catch(console.error);

