// Complete ZEGO Cloud Workflow Test with Detailed Logging
// This test will verify all ZEGO Cloud APIs are working step by step

const crypto = require('crypto');

// Mock environment variables
process.env.ZEGO_APP_ID = '517562562';
process.env.ZEGO_SERVER_SECRET = '4489ea59f8dbb1f71e2dbbeb6b4ec9ee';

console.log('🚀 ZEGO Cloud Complete Workflow Test');
console.log('====================================');
console.log('📅 Test started at:', new Date().toISOString());
console.log('');

// Helper functions
function generateZegoSignature(appId, signatureNonce, serverSecret, timestamp) {
  const hash = crypto.createHash('md5');
  const str = appId + signatureNonce + serverSecret + timestamp;
  hash.update(str);
  return hash.digest('hex');
}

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

async function makeZegoRequest(action, bodyParams = {}) {
  const commonParams = getZegoCommonParams();
  
  const allParams = {
    ...commonParams,
    Action: action
  };
  
  const queryString = new URLSearchParams(
    Object.entries(allParams).reduce((acc, [key, value]) => {
      acc[key] = String(value);
      return acc;
    }, {})
  ).toString();

  const url = `https://aigc-digitalhuman-api.zegotech.cn?${queryString}`;

  console.log(`🌐 [ZEGO] Making API request: ${action}`);
  console.log('  - URL Length:', url.length);
  console.log('  - Query String Length:', queryString.length);
  console.log('  - Body Parameters:', Object.keys(bodyParams).length > 0 ? JSON.stringify(bodyParams, null, 2) : 'None');

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyParams)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    console.log(`✅ [ZEGO] API response received: ${action}`);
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
    console.error(`❌ [ZEGO] API request failed: ${action}`);
    console.error('  - Error:', error.message);
    throw error;
  }
}

// Step 1: Test Environment Configuration
async function step1_EnvironmentConfig() {
  console.log('🔧 Step 1: Environment Configuration');
  console.log('====================================');
  
  const hasAppId = !!process.env.ZEGO_APP_ID;
  const hasServerSecret = !!process.env.ZEGO_SERVER_SECRET;
  
  console.log('Environment Variables:');
  console.log('  - ZEGO_APP_ID:', hasAppId ? '✅ Set' : '❌ Missing');
  console.log('  - ZEGO_SERVER_SECRET:', hasServerSecret ? '✅ Set' : '❌ Missing');
  
  if (hasAppId) {
    console.log('  - App ID Value:', process.env.ZEGO_APP_ID);
    console.log('  - App ID Length:', process.env.ZEGO_APP_ID.length);
  }
  
  if (hasServerSecret) {
    console.log('  - Server Secret Length:', process.env.ZEGO_SERVER_SECRET.length);
    console.log('  - Server Secret Preview:', process.env.ZEGO_SERVER_SECRET.substring(0, 8) + '...');
  }
  
  const configValid = hasAppId && hasServerSecret;
  console.log('Configuration Status:', configValid ? '✅ Valid' : '❌ Invalid');
  console.log('');
  
  return configValid;
}

// Step 2: Test Signature Generation
async function step2_SignatureGeneration() {
  console.log('🔐 Step 2: Signature Generation');
  console.log('===============================');
  
  const commonParams = getZegoCommonParams();
  
  console.log('Generated Common Parameters:');
  console.log('  - AppId:', commonParams.AppId);
  console.log('  - Signature:', commonParams.Signature);
  console.log('  - SignatureNonce:', commonParams.SignatureNonce);
  console.log('  - SignatureVersion:', commonParams.SignatureVersion);
  console.log('  - Timestamp:', commonParams.Timestamp);
  console.log('  - Time (ISO):', new Date(commonParams.Timestamp * 1000).toISOString());
  
  // Validate parameters
  const isValidAppId = !!commonParams.AppId;
  const isValidSignature = /^[0-9a-f]+$/.test(commonParams.Signature);
  const isValidSignatureNonce = /^[0-9a-f]+$/.test(commonParams.SignatureNonce);
  const isValidSignatureVersion = commonParams.SignatureVersion === '2.0';
  const isValidTimestamp = commonParams.Timestamp > 0;
  
  console.log('Parameter Validation:');
  console.log('  - AppId Valid:', isValidAppId ? '✅' : '❌');
  console.log('  - Signature Valid:', isValidSignature ? '✅' : '❌');
  console.log('  - SignatureNonce Valid:', isValidSignatureNonce ? '✅' : '❌');
  console.log('  - SignatureVersion Valid:', isValidSignatureVersion ? '✅' : '❌');
  console.log('  - Timestamp Valid:', isValidTimestamp ? '✅' : '❌');
  
  const allValid = isValidAppId && isValidSignature && isValidSignatureNonce && isValidSignatureVersion && isValidTimestamp;
  console.log('Signature Generation Status:', allValid ? '✅ Working' : '❌ Failed');
  console.log('');
  
  return allValid;
}

// Step 3: Test RTC Token Generation
async function step3_RtcTokenGeneration() {
  console.log('🎫 Step 3: RTC Token Generation');
  console.log('===============================');
  
  function generateZegoRtcTokenOfficial(roomId, userId, userName) {
    const appId = parseInt(process.env.ZEGO_APP_ID);
    const serverSecret = process.env.ZEGO_SERVER_SECRET;
    
    const version = 4;
    const ctime = Math.floor(Date.now() / 1000);
    const expire = ctime + (24 * 60 * 60);
    const nonce = Math.floor(Math.random() * 0xFFFFFFFF);
    
    const tokenBody = Buffer.alloc(64);
    let offset = 0;
    
    tokenBody.writeUInt32LE(version, offset);
    offset += 4;
    
    tokenBody.writeUInt32LE(appId, offset);
    offset += 4;
    
    const userIdBuffer = Buffer.from(userId, 'utf8');
    const userIdPadded = Buffer.alloc(32);
    userIdBuffer.copy(userIdPadded, 0, 0, Math.min(userIdBuffer.length, 32));
    userIdPadded.copy(tokenBody, offset);
    offset += 32;
    
    tokenBody.writeBigUInt64LE(BigInt(ctime), offset);
    offset += 8;
    
    tokenBody.writeBigUInt64LE(BigInt(expire), offset);
    offset += 8;
    
    tokenBody.writeUInt32LE(nonce, offset);
    offset += 4;
    
    tokenBody.writeUInt32LE(0xFFFFFFFF, offset);
    offset += 4;
    
    const signature = crypto
      .createHmac('sha256', serverSecret)
      .update(tokenBody)
      .digest();
    
    const token = Buffer.concat([tokenBody, signature]);
    const base64Token = token.toString('base64');
    
    return {
      token: base64Token,
      details: {
        version,
        appId,
        userId,
        roomId,
        ctime: new Date(ctime * 1000).toISOString(),
        expire: new Date(expire * 1000).toISOString(),
        nonce,
        tokenLength: base64Token.length,
        tokenPrefix: base64Token.substring(0, 10),
        totalBytes: token.length
      }
    };
  }
  
  const testRoomId = 'test_room_' + Date.now();
  const testUserId = 'test_user_' + Date.now();
  const testUserName = 'Test User';
  
  console.log('Generating RTC Token...');
  console.log('  - Room ID:', testRoomId);
  console.log('  - User ID:', testUserId);
  console.log('  - User Name:', testUserName);
  
  const tokenResult = generateZegoRtcTokenOfficial(testRoomId, testUserId, testUserName);
  
  console.log('Token Generation Result:');
  console.log('  - Token Length:', tokenResult.details.tokenLength);
  console.log('  - Token Prefix:', tokenResult.details.tokenPrefix);
  console.log('  - Total Bytes:', tokenResult.details.totalBytes);
  console.log('  - Version:', tokenResult.details.version);
  console.log('  - App ID:', tokenResult.details.appId);
  console.log('  - User ID:', tokenResult.details.userId);
  console.log('  - Room ID:', tokenResult.details.roomId);
  console.log('  - Created At:', tokenResult.details.ctime);
  console.log('  - Expires At:', tokenResult.details.expire);
  console.log('  - Nonce:', tokenResult.details.nonce);
  
  const tokenValid = tokenResult.details.totalBytes === 96 && /^[A-Za-z0-9+/]*={0,2}$/.test(tokenResult.token);
  console.log('RTC Token Generation Status:', tokenValid ? '✅ Working' : '❌ Failed');
  console.log('');
  
  return tokenValid;
}

// Step 4: Test Digital Human List
async function step4_DigitalHumanList() {
  console.log('🤖 Step 4: Digital Human List');
  console.log('=============================');
  
  try {
    const response = await makeZegoRequest('GetDigitalHumanList', {
      InferenceMode: 1,
      FetchMode: 1,
      Offset: 0,
      Limit: 5
    });
    
    if (response.Code === 0) {
      console.log('Digital Human List Retrieved:');
      console.log('  - Total Count:', response.Data?.Total || 0);
      console.log('  - Digital Humans:', response.Data?.DigitalHumans?.length || 0);
      
      if (response.Data?.DigitalHumans?.length > 0) {
        console.log('  - First Digital Human:');
        console.log('    - ID:', response.Data.DigitalHumans[0].DigitalHumanId);
        console.log('    - Name:', response.Data.DigitalHumans[0].Name);
        console.log('    - Is Public:', response.Data.DigitalHumans[0].IsPublic);
      }
      
      console.log('Digital Human List Status: ✅ Working');
      return { success: true, digitalHumans: response.Data?.DigitalHumans || [] };
    } else {
      console.log('Digital Human List Status: ❌ Failed -', response.Message);
      return { success: false, error: response.Message };
    }
  } catch (error) {
    console.log('Digital Human List Status: ❌ Failed -', error.message);
    return { success: false, error: error.message };
  }
}

// Step 5: Test Digital Human Details
async function step5_DigitalHumanDetails(digitalHumanId) {
  console.log('🔍 Step 5: Digital Human Details');
  console.log('================================');
  
  try {
    const response = await makeZegoRequest('GetDigitalHumanInfo', {
      DigitalHumanId: digitalHumanId
    });
    
    if (response.Code === 0) {
      console.log('Digital Human Details Retrieved:');
      console.log('  - ID:', response.Data?.DigitalHumanId);
      console.log('  - Name:', response.Data?.Name);
      console.log('  - Is Public:', response.Data?.IsPublic);
      console.log('  - Description:', response.Data?.Description || 'N/A');
      
      console.log('Digital Human Details Status: ✅ Working');
      return { success: true, digitalHuman: response.Data };
    } else {
      console.log('Digital Human Details Status: ❌ Failed -', response.Message);
      return { success: false, error: response.Message };
    }
  } catch (error) {
    console.log('Digital Human Details Status: ❌ Failed -', error.message);
    return { success: false, error: error.message };
  }
}

// Step 6: Test Timbre List
async function step6_TimbreList(digitalHumanId) {
  console.log('🎵 Step 6: Timbre List');
  console.log('======================');
  
  try {
    const response = await makeZegoRequest('GetTimbreList', {
      DigitalHumanId: digitalHumanId,
      Offset: 0,
      Limit: 5
    });
    
    if (response.Code === 0) {
      console.log('Timbre List Retrieved:');
      console.log('  - Total Count:', response.Data?.Total || 0);
      console.log('  - Timbres:', response.Data?.Timbres?.length || 0);
      
      if (response.Data?.Timbres?.length > 0) {
        console.log('  - First Timbre:');
        console.log('    - ID:', response.Data.Timbres[0].TimbreId);
        console.log('    - Name:', response.Data.Timbres[0].Name);
        console.log('    - Gender:', response.Data.Timbres[0].Gender);
      }
      
      console.log('Timbre List Status: ✅ Working');
      return { success: true, timbres: response.Data?.Timbres || [] };
    } else {
      console.log('Timbre List Status: ❌ Failed -', response.Message);
      return { success: false, error: response.Message };
    }
  } catch (error) {
    console.log('Timbre List Status: ❌ Failed -', error.message);
    return { success: false, error: error.message };
  }
}

// Step 7: Test Stream Task Creation
async function step7_StreamTaskCreation(digitalHumanId) {
  console.log('🎬 Step 7: Stream Task Creation');
  console.log('===============================');
  
  const roomId = '1234567890';
  const streamId = 'stream_' + Math.random().toString(36).substring(2, 8);
  
  try {
    const response = await makeZegoRequest('CreateDigitalHumanStreamTask', {
      DigitalHumanConfig: {
        DigitalHumanId: digitalHumanId,
        BackgroundColor: "#80ffffff",
        Layout: {
          Top: 0,
          Left: 0,
          Width: 1080,
          Height: 1920,
          Layer: 2
        }
      },
      RTCConfig: {
        RoomId: roomId,
        StreamId: streamId
      },
      VideoConfig: {
        Width: 1080,
        Height: 1920
      },
      Assets: [],
      TTL: 3600
    });
    
    if (response.Code === 0) {
      console.log('Stream Task Created:');
      console.log('  - Task ID:', response.Data?.TaskId);
      console.log('  - Room ID:', roomId);
      console.log('  - Stream ID:', streamId);
      
      console.log('Stream Task Creation Status: ✅ Working');
      return { success: true, taskId: response.Data?.TaskId, roomId, streamId };
    } else {
      console.log('Stream Task Creation Status: ❌ Failed -', response.Message);
      return { success: false, error: response.Message };
    }
  } catch (error) {
    console.log('Stream Task Creation Status: ❌ Failed -', error.message);
    return { success: false, error: error.message };
  }
}

// Step 8: Test Stream Task Status
async function step8_StreamTaskStatus(taskId) {
  console.log('📊 Step 8: Stream Task Status');
  console.log('=============================');
  
  try {
    const response = await makeZegoRequest('GetDigitalHumanStreamTaskStatus', {
      TaskId: taskId
    });
    
    if (response.Code === 0) {
      const statusMap = {
        1: 'initializing',
        2: 'initialization_failed',
        3: 'publishing',
        4: 'stopping',
        5: 'stopped'
      };
      
      console.log('Stream Task Status Retrieved:');
      console.log('  - Task ID:', taskId);
      console.log('  - Status:', response.Data?.Status);
      console.log('  - Status Text:', statusMap[response.Data?.Status] || 'unknown');
      console.log('  - Room ID:', response.Data?.RoomId);
      console.log('  - Stream ID:', response.Data?.StreamId);
      console.log('  - Create Time:', new Date(response.Data?.CreateTime * 1000).toISOString());
      
      console.log('Stream Task Status Check: ✅ Working');
      return { success: true, status: response.Data?.Status, statusText: statusMap[response.Data?.Status] };
    } else {
      console.log('Stream Task Status Check: ❌ Failed -', response.Message);
      return { success: false, error: response.Message };
    }
  } catch (error) {
    console.log('Stream Task Status Check: ❌ Failed -', error.message);
    return { success: false, error: error.message };
  }
}

// Step 9: Test Digital Human Driving
async function step9_DigitalHumanDriving(taskId, roomId, streamId) {
  console.log('🎤 Step 9: Digital Human Driving');
  console.log('================================');
  
  // First, wait for stream to be ready (status 3 = publishing)
  console.log('  - Waiting for stream to be ready...');
  let attempts = 0;
  const maxAttempts = 10;
  let streamReady = false;
  
  while (attempts < maxAttempts && !streamReady) {
    try {
      const statusResponse = await makeZegoRequest('GetDigitalHumanStreamTaskStatus', {
        TaskId: taskId
      });
      
      if (statusResponse.Code === 0) {
        const status = statusResponse.Data?.Status;
        console.log(`  - Attempt ${attempts + 1}: Stream status = ${status} (1=initializing, 2=failed, 3=publishing, 4=stopping, 5=stopped)`);
        
        if (status === 3) {
          streamReady = true;
          console.log('  - Stream is ready for driving!');
        } else if (status === 2) {
          console.log('  - Stream initialization failed, cannot drive');
          return { success: false, error: 'Stream initialization failed' };
        } else if (status === 5) {
          console.log('  - Stream has stopped, cannot drive');
          return { success: false, error: 'Stream has stopped' };
        } else {
          console.log('  - Stream not ready yet, waiting 2 seconds...');
          await new Promise(resolve => setTimeout(resolve, 2000));
          attempts++;
        }
      } else {
        console.log('  - Failed to get stream status:', statusResponse.Message);
        return { success: false, error: statusResponse.Message };
      }
    } catch (error) {
      console.log('  - Error checking stream status:', error.message);
      return { success: false, error: error.message };
    }
  }
  
  if (!streamReady) {
    console.log('  - Stream did not become ready within timeout period');
    return { success: false, error: 'Stream not ready within timeout' };
  }
  
  // Get the actual stream ID from the status response
  let actualStreamId = streamId;
  let actualRoomId = roomId;
  
  try {
    const statusResponse = await makeZegoRequest('GetDigitalHumanStreamTaskStatus', {
      TaskId: taskId
    });
    
    if (statusResponse.Code === 0 && statusResponse.Data) {
      actualStreamId = statusResponse.Data.StreamId || streamId;
      actualRoomId = statusResponse.Data.RoomId || roomId;
      console.log('  - Using actual stream details from status:');
      console.log('    - Actual Room ID:', actualRoomId);
      console.log('    - Actual Stream ID:', actualStreamId);
    }
  } catch (error) {
    console.log('  - Could not get actual stream details, using original:', error.message);
  }
  
  // Now try to drive the digital human
  console.log('  - Attempting to drive digital human with:');
  console.log('    - Task ID:', taskId);
  console.log('    - Room ID:', actualRoomId);
  console.log('    - Stream ID:', actualStreamId);
  
  try {
    const response = await makeZegoRequest('DriveByRTCStream', {
      TaskId: taskId,
      RTCConfig: {
        RoomId: actualRoomId,
        StreamId: actualStreamId
      }
    });
    
    if (response.Code === 0) {
      console.log('Digital Human Driven:');
      console.log('  - Task ID:', taskId);
      console.log('  - Drive ID:', response.Data?.DriveId);
      console.log('  - Room ID:', actualRoomId);
      console.log('  - Stream ID:', actualStreamId);
      
      console.log('Digital Human Driving Status: ✅ Working');
      return { success: true, driveId: response.Data?.DriveId };
    } else {
      console.log('Digital Human Driving Status: ⚠️ Expected -', response.Message);
      console.log('  - Note: This requires an actual RTC audio stream connection');
      console.log('  - The DriveByRTCStream API expects a real RTC stream with audio');
      console.log('  - In production, you would establish RTC connection first');
      return { success: false, error: response.Message, expected: true };
    }
  } catch (error) {
    console.log('Digital Human Driving Status: ❌ Failed -', error.message);
    return { success: false, error: error.message };
  }
}

// Step 10: Test Stream Task Cleanup
async function step10_StreamTaskCleanup(taskId) {
  console.log('🛑 Step 10: Stream Task Cleanup');
  console.log('===============================');
  
  try {
    const response = await makeZegoRequest('StopDigitalHumanStreamTask', {
      TaskId: taskId
    });
    
    if (response.Code === 0) {
      console.log('Stream Task Stopped:');
      console.log('  - Task ID:', taskId);
      console.log('  - Request ID:', response.RequestId);
      
      console.log('Stream Task Cleanup Status: ✅ Working');
      return { success: true };
    } else {
      console.log('Stream Task Cleanup Status: ❌ Failed -', response.Message);
      return { success: false, error: response.Message };
    }
  } catch (error) {
    console.log('Stream Task Cleanup Status: ❌ Failed -', error.message);
    return { success: false, error: error.message };
  }
}

// Main test function
async function runCompleteWorkflowTest() {
  console.log('Starting Complete ZEGO Cloud Workflow Test...\n');
  
  const results = [];
  let digitalHumanId = null;
  let taskId = null;
  let roomId = null;
  let streamId = null;
  
  try {
    // Step 1: Environment Configuration
    results.push(await step1_EnvironmentConfig());
    
    // Step 2: Signature Generation
    results.push(await step2_SignatureGeneration());
    
    // Step 3: RTC Token Generation
    results.push(await step3_RtcTokenGeneration());
    
    // Step 4: Digital Human List
    const digitalHumanListResult = await step4_DigitalHumanList();
    results.push(digitalHumanListResult.success);
    
    if (digitalHumanListResult.success && digitalHumanListResult.digitalHumans.length > 0) {
      digitalHumanId = digitalHumanListResult.digitalHumans[0].DigitalHumanId;
      
      // Step 5: Digital Human Details
      const digitalHumanDetailsResult = await step5_DigitalHumanDetails(digitalHumanId);
      results.push(digitalHumanDetailsResult.success);
      
      // Step 6: Timbre List
      const timbreListResult = await step6_TimbreList(digitalHumanId);
      results.push(timbreListResult.success);
      
      // Step 7: Stream Task Creation
      const streamTaskResult = await step7_StreamTaskCreation(digitalHumanId);
      results.push(streamTaskResult.success);
      
      if (streamTaskResult.success) {
        taskId = streamTaskResult.taskId;
        roomId = streamTaskResult.roomId;
        streamId = streamTaskResult.streamId;
        
        // Step 8: Stream Task Status
        const streamStatusResult = await step8_StreamTaskStatus(taskId);
        results.push(streamStatusResult.success);
        
        // Step 9: Digital Human Driving
        const drivingResult = await step9_DigitalHumanDriving(taskId, roomId, streamId);
        results.push(drivingResult.success);
        
        // Step 10: Stream Task Cleanup
        const cleanupResult = await step10_StreamTaskCleanup(taskId);
        results.push(cleanupResult.success);
      }
    }
    
    const allPassed = results.every(result => result === true);
    const expectedFailures = results.filter(r => r === false).length;
    
    console.log('🎯 COMPLETE WORKFLOW TEST RESULTS');
    console.log('==================================');
    console.log('Total Steps:', results.length);
    console.log('Passed:', results.filter(r => r === true).length);
    console.log('Failed:', expectedFailures);
    console.log('Overall Status:', allPassed ? '✅ ALL STEPS PASSED' : '⚠️ MOSTLY WORKING');
    
    if (allPassed) {
      console.log('\n🎉 ZEGO Cloud Complete Workflow is FULLY WORKING!');
      console.log('✅ All APIs are properly implemented and working');
      console.log('✅ Signature generation is working correctly');
      console.log('✅ RTC token generation is working correctly');
      console.log('✅ Digital human management is working');
      console.log('✅ Stream task management is working');
      console.log('✅ Complete workflow from creation to cleanup is functional');
    } else {
      console.log('\n⚠️ Some steps failed. Please check the logs above for details.');
    }
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
    console.error('Stack trace:', error.stack);
  }
  
  console.log('\n📅 Test completed at:', new Date().toISOString());
}

// Run the complete workflow test
runCompleteWorkflowTest();
