# Quick Test Guide - User Profile Isolation Fix

## 🎯 Quick Testing Steps

### Option 1: Browser Console Test (Fastest)
1. Open your application in the browser
2. Press `F12` to open DevTools
3. Go to the **Console** tab
4. Copy and paste the contents of `test-profile-isolation.js`
5. Press Enter to run the test
6. Check the console output for test results

### Option 2: Manual Application Test

#### Step 1: Test with First User
```
1. Open application → http://localhost:3000/login
2. Login with any user credentials (e.g., "Arghadip Chatterjee")
3. Navigate to Profile Builder → Build profile
4. Go to Candidate Dashboard
5. ✅ Verify: Dashboard shows correct user name
```

#### Step 2: Check localStorage (Before Logout)
```
1. Press F12 → Application tab → Local Storage
2. Find key: "profileBuildResult"
3. ✅ Verify: Contains profile data with user's name
```

#### Step 3: Logout and Verify Clearing
```
1. Click "Logout" button
2. Press F12 → Application tab → Local Storage
3. ✅ Verify: "profileBuildResult" key is GONE
4. ✅ Verify: "token", "email", "username" keys are also GONE
```

#### Step 4: Login as Different User
```
1. Login with different user credentials
2. Go to Candidate Dashboard
3. ✅ Verify: Dashboard shows "NO profile data" or uses username from token
4. ✅ Verify: Dashboard does NOT show previous user's name
```

#### Step 5: Build Profile for New User
```
1. Navigate to Profile Builder
2. Build profile for new user
3. Go to Candidate Dashboard
4. ✅ Verify: Dashboard shows NEW user's information
5. ✅ Verify: Dashboard does NOT show first user's information
```

## 🔍 What to Look For

### ✅ PASS Conditions:
- After logout, localStorage has NO "profileBuildResult" key
- After logout, localStorage has NO "token", "email", "username" keys
- New user login shows NO old profile data
- Dashboard displays correct user's name after profile build
- Each user sees ONLY their own profile data

### ❌ FAIL Conditions:
- After logout, "profileBuildResult" still exists in localStorage
- New user sees old user's name on dashboard
- Profile data persists between different user logins
- Dashboard shows "Arghadip Chatterjee" for all users

## 🛠️ Debugging

### If Test Fails:

#### Check 1: Verify authStorage.ts Changes
```typescript
// Open: src/lib/authStorage.ts
// Look for this line in clearAuth():
'profileBuildResult'  // Should be in the authKeys array
```

#### Check 2: Verify Login Page Changes
```typescript
// Open: src/app/login/page.tsx
// Look for these lines after successful login:
localStorage.removeItem("profileBuildResult");
sessionStorage.removeItem("profileBuildResult");
```

#### Check 3: Clear Browser Cache
```
1. Press Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)
2. Select "Cached images and files"
3. Select "Cookies and other site data"
4. Click "Clear data"
5. Restart browser
6. Test again
```

#### Check 4: Verify No Other Code Storing Profile Data
```bash
# Search for other places storing profileBuildResult
grep -r "setItem.*profileBuildResult" src/
```

## 📊 Expected Behavior Flow

```
┌─────────────────────────────────────────────────────┐
│ User A Login                                        │
│ ↓                                                   │
│ Build Profile (Arghadip's data stored)             │
│ ↓                                                   │
│ Dashboard shows: "Arghadip Chatterjee"             │
│ ↓                                                   │
│ LOGOUT → localStorage.clear() including profile    │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ User B Login                                        │
│ ↓                                                   │
│ Clear old profileBuildResult (safety check)        │
│ ↓                                                   │
│ Dashboard shows: NO profile or just username       │
│ ↓                                                   │
│ Build Profile (John's data stored)                 │
│ ↓                                                   │
│ Dashboard shows: "John Doe" ✅                     │
└─────────────────────────────────────────────────────┘
```

## 🎬 Screen Recording Test Checklist

If recording a test video:
- [ ] Show login as User A
- [ ] Show profile building for User A
- [ ] Show dashboard displaying User A's name
- [ ] Show localStorage before logout (with profileBuildResult)
- [ ] Click logout
- [ ] Show localStorage after logout (no profileBuildResult)
- [ ] Login as User B
- [ ] Show dashboard NOT showing User A's name
- [ ] Build profile for User B
- [ ] Show dashboard displaying User B's name correctly

## 📞 Support

If you still see issues after following these steps:
1. Check browser console for errors
2. Verify network requests are succeeding
3. Check that backend is returning correct user data in JWT token
4. Ensure no browser extensions are interfering with localStorage

## ✨ Success Criteria

The fix is working correctly when:
```
✅ Multiple users can login without seeing each other's profile data
✅ Logout completely clears the previous user's session data
✅ Dashboard shows correct username from JWT token
✅ Profile data is user-specific and isolated per session
```

