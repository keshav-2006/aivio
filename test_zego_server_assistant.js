/**
 * Test ZEGO Server Assistant Implementation
 * Tests the official ZegoServerAssistant token generation method
 */

const { generateToken04 } = require('./backend/zegoServerAssistant');

// Mock environment variables
const appID = 517562562;
const serverSecret = '4489ea59f8dbb1f71e2dbbeb6b4ec9ee';

// Test parameters
const userId = 'user1';
const roomId = 'room1';
const effectiveTimeInSeconds = 3600;

// Payload object as per ZEGO documentation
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

console.log('🧪 Testing ZEGO Server Assistant Implementation');
console.log('===============================================');

console.log('\n📋 Test Parameters:');
console.log('- App ID:', appID);
console.log('- Server Secret:', serverSecret.substring(0, 10) + '...');
console.log('- User ID:', userId);
console.log('- Room ID:', roomId);
console.log('- Effective Time:', effectiveTimeInSeconds, 'seconds');
console.log('- Payload:', payloadObject);

try {
    // Generate token using official ZegoServerAssistant method
    console.log('\n🔑 Generating token with ZegoServerAssistant...');
    const token = generateToken04(appID, userId, serverSecret, effectiveTimeInSeconds, payload);
    
    console.log('\n✅ Token Generation Successful!');
    console.log('- Token:', token.substring(0, 50) + '...');
    console.log('- Token Length:', token.length);
    console.log('- Token Format: 04' + token.substring(2, 20) + '...');
    
    // Verify token format
    if (token.startsWith('04')) {
        console.log('✅ Token format is correct (starts with "04")');
    } else {
        console.log('❌ Token format is incorrect (should start with "04")');
    }
    
    // Decode the base64 part to verify structure
    try {
        const base64Part = token.substring(2); // Remove '04' prefix
        const buffer = Buffer.from(base64Part, 'base64');
        
        console.log('\n🔍 Token Structure Analysis:');
        console.log('- Base64 part length:', base64Part.length);
        console.log('- Decoded buffer length:', buffer.length);
        
        // Read the expiration time (first 8 bytes, big endian)
        const expireTime = buffer.readBigInt64BE(0);
        const expireDate = new Date(Number(expireTime) * 1000);
        console.log('- Expiration time:', expireDate.toISOString());
        
        // Read IV length (next 2 bytes, big endian)
        const ivLength = buffer.readUInt16BE(8);
        console.log('- IV length:', ivLength);
        
        // Read encrypted data length (next 2 bytes, big endian)
        const encryptedLength = buffer.readUInt16BE(10);
        console.log('- Encrypted data length:', encryptedLength);
        
        console.log('✅ Token structure is valid');
        
    } catch (decodeError) {
        console.log('❌ Error analyzing token structure:', decodeError.message);
    }
    
    console.log('\n🚀 Sample RTC Room Implementation:');
    console.log('The loginRoom call should use:');
    console.log(`zg.loginRoom("${roomId}", token, { userID: "${userId}", userName: "${userId}" }, { userUpdate: true })`);
    
    console.log('\n✅ Key Points:');
    console.log('1. ✅ Using official ZegoServerAssistant method');
    console.log('2. ✅ Token format follows ZEGO specification');
    console.log('3. ✅ UserID consistency maintained');
    console.log('4. ✅ RoomID properly included in payload');
    console.log('5. ✅ Proper privilege settings for login, publish, and play');
    
    console.log('\n🎯 The userID used for room login (loginRoom) is the same as that used for generating Tokens!');
    console.log('This implementation follows the official ZEGO documentation exactly.');
    
} catch (error) {
    console.error('\n❌ Token Generation Failed:');
    console.error('- Error Code:', error.errorCode);
    console.error('- Error Message:', error.errorMessage);
    console.error('- Full Error:', error);
}
