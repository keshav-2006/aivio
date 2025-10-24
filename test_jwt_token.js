const crypto = require('crypto');

// Mock environment variables
process.env.ZEGO_APP_ID = '517562562';
process.env.ZEGO_SERVER_SECRET = '4489ea59f8dbb1f71e2dbbeb6b4ec9ee';

// Generate ZEGO JWT Token (alternative format)
function generateZegoJwtToken(roomId, userId, userName) {
  const appId = parseInt(process.env.ZEGO_APP_ID);
  const serverSecret = process.env.ZEGO_SERVER_SECRET;
  
  // JWT Header
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };
  
  // JWT Payload
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    app_id: appId,
    user_id: userId,
    room_id: roomId,
    iat: now,
    exp: now + (24 * 60 * 60), // 24 hours
    nonce: Math.floor(Math.random() * 0xFFFFFFFF),
    privilege: {
      1: 1, // Login room
      2: 1, // Publish stream
      3: 1  // Play stream
    }
  };
  
  // Encode header and payload
  const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  
  // Create signature
  const signature = crypto
    .createHmac('sha256', serverSecret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url');
  
  // Combine all parts
  const jwtToken = `${encodedHeader}.${encodedPayload}.${signature}`;
  
  console.log('🔑 [ZEGO] JWT Token generated:', {
    appId,
    userId,
    roomId,
    iat: new Date(payload.iat * 1000).toISOString(),
    exp: new Date(payload.exp * 1000).toISOString(),
    nonce: payload.nonce,
    tokenLength: jwtToken.length,
    tokenPrefix: jwtToken.substring(0, 20)
  });
  
  return jwtToken;
}

// Test the JWT token generation
console.log('🧪 Testing ZEGO JWT Token Generation');
console.log('=====================================');

const testRoomId = 'test_room_123';
const testUserId = 'test_user_456';
const testUserName = 'Test User';

const jwtToken = generateZegoJwtToken(testRoomId, testUserId, testUserName);

console.log('\n📋 Token Details:');
console.log('- Room ID:', testRoomId);
console.log('- User ID:', testUserId);
console.log('- User Name:', testUserName);
console.log('- Token Length:', jwtToken.length);
console.log('- Token Prefix:', jwtToken.substring(0, 30) + '...');
console.log('- Token Format: JWT (eyJ...)');

console.log('\n✅ JWT Token generation test completed successfully!');
console.log('This token should work with ZEGO RTC loginRoom method.');
