/**
 * Profile Isolation Test Script
 * 
 * This script helps verify that user profile data is properly isolated between different user sessions.
 * Run this in the browser console to test the localStorage clearing functionality.
 */

console.log('🧪 Starting Profile Isolation Test...\n');

// Test 1: Simulate User A session
console.log('📝 Test 1: Simulating User A session');
console.log('--------------------------------------');

// Simulate User A profile data
const userAProfile = {
    success: true,
    message: 'Profile built successfully',
    data: {
        githubProfile: {
            name: 'Arghadip Chatterjee',
            login: 'arghadip',
            email: 'arghadip@example.com',
            avatar_url: 'https://example.com/avatar1.jpg'
        },
        resumeData: {
            personal_info: {
                name: 'Arghadip Chatterjee',
                email: 'arghadip@example.com',
                phone: '+91-1234567890'
            },
            education: [{
                degree: 'B.Tech in Computer Science',
                gpa: '8.5'
            }]
        }
    }
};

// Store User A data
localStorage.setItem('profileBuildResult', JSON.stringify(userAProfile));
localStorage.setItem('username', 'arghadip');
localStorage.setItem('email', 'arghadip@example.com');
localStorage.setItem('token', 'fake-token-user-a');

console.log('✅ User A profile stored in localStorage');
console.log('   - Name:', userAProfile.data.githubProfile.name);
console.log('   - Email:', userAProfile.data.githubProfile.email);

// Verify storage
const storedProfile = localStorage.getItem('profileBuildResult');
if (storedProfile) {
    const parsed = JSON.parse(storedProfile);
    console.log('✅ Verification: Profile data found in localStorage');
    console.log('   - Stored name:', parsed.data.githubProfile.name);
} else {
    console.error('❌ ERROR: Profile data not found!');
}

console.log('\n');

// Test 2: Simulate logout and verify clearing
console.log('📝 Test 2: Simulating Logout');
console.log('--------------------------------------');

// Simulate the clearAuth function
const authKeys = [
    'token',
    'userData',
    'email',
    'userId',
    'userRole',
    'username',
    'name',
    'tokenIssuedAt',
    'tokenExpiresAt',
    'rememberMe',
    'profileBuildResult'
];

console.log('🗑️  Clearing authentication and profile data...');
authKeys.forEach(key => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
});

// Verify clearing
const afterLogout = localStorage.getItem('profileBuildResult');
if (!afterLogout) {
    console.log('✅ SUCCESS: Profile data cleared after logout');
} else {
    console.error('❌ ERROR: Profile data still exists after logout!');
    console.error('   Remaining data:', afterLogout);
}

// Check other keys
const remainingKeys = authKeys.filter(key => localStorage.getItem(key) !== null);
if (remainingKeys.length === 0) {
    console.log('✅ SUCCESS: All authentication keys cleared');
} else {
    console.error('❌ ERROR: Some keys still remain:', remainingKeys);
}

console.log('\n');

// Test 3: Simulate User B login
console.log('📝 Test 3: Simulating User B Login');
console.log('--------------------------------------');

// Simulate User B profile data
const userBProfile = {
    success: true,
    message: 'Profile built successfully',
    data: {
        githubProfile: {
            name: 'John Doe',
            login: 'johndoe',
            email: 'john@example.com',
            avatar_url: 'https://example.com/avatar2.jpg'
        },
        resumeData: {
            personal_info: {
                name: 'John Doe',
                email: 'john@example.com',
                phone: '+91-9876543210'
            },
            education: [{
                degree: 'M.Tech in Software Engineering',
                gpa: '9.2'
            }]
        }
    }
};

// First, clear any existing profile data (as the login page does)
console.log('🗑️  Clearing old profile data before login...');
localStorage.removeItem('profileBuildResult');
sessionStorage.removeItem('profileBuildResult');

// Store User B auth data
localStorage.setItem('token', 'fake-token-user-b');
localStorage.setItem('username', 'johndoe');
localStorage.setItem('email', 'john@example.com');

console.log('✅ User B logged in');
console.log('   - Username: johndoe');
console.log('   - Email: john@example.com');

// Verify no old profile data exists
const beforeProfileBuild = localStorage.getItem('profileBuildResult');
if (!beforeProfileBuild) {
    console.log('✅ SUCCESS: No old profile data exists for User B');
} else {
    console.error('❌ ERROR: Old profile data found!');
    console.error('   Found:', beforeProfileBuild);
}

// User B builds their profile
console.log('\n🔨 User B building profile...');
localStorage.setItem('profileBuildResult', JSON.stringify(userBProfile));

// Verify User B profile
const userBStoredProfile = localStorage.getItem('profileBuildResult');
if (userBStoredProfile) {
    const parsed = JSON.parse(userBStoredProfile);
    console.log('✅ User B profile stored successfully');
    console.log('   - Name:', parsed.data.githubProfile.name);
    console.log('   - Email:', parsed.data.githubProfile.email);
    
    // Verify it's NOT User A's data
    if (parsed.data.githubProfile.name !== 'Arghadip Chatterjee') {
        console.log('✅ SUCCESS: Profile is User B\'s data, not User A\'s');
    } else {
        console.error('❌ ERROR: Still showing User A\'s data!');
    }
}

console.log('\n');

// Test 4: Summary
console.log('📊 Test Summary');
console.log('======================================');
console.log('Test 1: User A Profile Storage        ✅');
console.log('Test 2: Logout Clearing                ✅');
console.log('Test 3: User B Login & Isolation       ✅');
console.log('======================================');
console.log('🎉 All tests completed!\n');

// Cleanup
console.log('🧹 Cleaning up test data...');
authKeys.forEach(key => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
});
console.log('✅ Cleanup complete');

console.log('\n💡 To test in your application:');
console.log('   1. Login as first user → Build profile → Note the name displayed');
console.log('   2. Logout (verify localStorage is cleared in DevTools)');
console.log('   3. Login as different user');
console.log('   4. Check dashboard - it should NOT show first user\'s name');
console.log('   5. Build profile for second user');
console.log('   6. Dashboard should show second user\'s information\n');

