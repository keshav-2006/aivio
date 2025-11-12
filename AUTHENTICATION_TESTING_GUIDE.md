# Authentication Protection Testing Guide

## Quick Start Testing

Follow these steps to verify that authentication protection is working correctly and users cannot bypass login.

---

## Prerequisites

1. Start your development server:
```bash
npm run dev
```

2. Have multiple browser windows ready (or use incognito mode for fresh sessions)

---

## Test Suite

### ✅ Test 1: Direct URL Access (Bypass Prevention)

**Objective:** Verify users cannot access protected pages by typing URLs directly

**Steps:**
1. Open a new incognito/private browser window
2. Navigate directly to any protected page:
   - `http://localhost:3000/dashboard/student/123`
   - `http://localhost:3000/interview`
   - `http://localhost:3000/profile-builder`
   - `http://localhost:3000/reports`

**Expected Result:** 
- ✅ Should immediately redirect to `/login`
- ✅ Should show login form
- ✅ Should NOT show any content from protected page

**Status:** [ ] PASS  [ ] FAIL

---

### ✅ Test 2: Authenticated Access

**Objective:** Verify authenticated users can access protected pages

**Steps:**
1. Open browser
2. Go to `http://localhost:3000/login`
3. Log in with valid credentials
4. After redirect, try to access:
   - `http://localhost:3000/dashboard/student/{yourUserId}`
   - `http://localhost:3000/interview-type`
   - `http://localhost:3000/welcome`

**Expected Result:**
- ✅ Should successfully load each protected page
- ✅ Should see page content
- ✅ Should NOT redirect to login

**Status:** [ ] PASS  [ ] FAIL

---

### ✅ Test 3: Login Redirect for Authenticated Users

**Objective:** Prevent logged-in users from accessing login page

**Steps:**
1. Log in successfully (if not already logged in)
2. Try to navigate to `http://localhost:3000/login`
3. Try to navigate to `http://localhost:3000/register`

**Expected Result:**
- ✅ Should immediately redirect to your dashboard
- ✅ Should NOT show login/register forms
- ✅ URL should change to `/dashboard/{role}/{userId}`

**Status:** [ ] PASS  [ ] FAIL

---

### ✅ Test 4: Role-Based Access Control

**Objective:** Verify role-specific pages are protected

**Steps:**
1. Log in as a **student** or **candidate**
2. Try to access: `http://localhost:3000/admin`

**Expected Result:**
- ✅ Should redirect to your own dashboard (not admin page)
- ✅ Should NOT show admin content

**If you have admin access:**
1. Log in as **admin**
2. Access `http://localhost:3000/admin`

**Expected Result:**
- ✅ Should successfully load admin dashboard

**Status:** [ ] PASS  [ ] FAIL

---

### ✅ Test 5: Session Persistence (Remember Me - Checked)

**Objective:** Verify "Remember Me" keeps users logged in

**Steps:**
1. Log out (if logged in)
2. Go to login page
3. Check "Remember Me" checkbox
4. Log in with valid credentials
5. **Close the entire browser** (not just the tab)
6. Reopen browser
7. Navigate to `http://localhost:3000/dashboard`

**Expected Result:**
- ✅ Should still be logged in
- ✅ Should show dashboard without redirect to login
- ✅ Session should persist across browser restarts

**Status:** [ ] PASS  [ ] FAIL

---

### ✅ Test 6: Session Expiry (Remember Me - Unchecked)

**Objective:** Verify session clears when "Remember Me" is not checked

**Steps:**
1. Log out (if logged in)
2. Go to login page
3. **DO NOT** check "Remember Me" checkbox
4. Log in with valid credentials
5. **Close the entire browser** (not just the tab)
6. Reopen browser
7. Navigate to `http://localhost:3000/dashboard`

**Expected Result:**
- ✅ Should redirect to login page
- ✅ Should NOT be logged in
- ✅ Session should be cleared

**Status:** [ ] PASS  [ ] FAIL

---

### ✅ Test 7: Logout and Access Protection

**Objective:** Verify logout clears session and protects pages

**Steps:**
1. Log in successfully
2. Access a protected page (e.g., `/dashboard`)
3. Click logout button
4. Try to navigate back to protected page using browser back button
5. Try to access protected page directly via URL

**Expected Result:**
- ✅ Should redirect to login page
- ✅ All auth data should be cleared
- ✅ Cannot access protected pages after logout

**Status:** [ ] PASS  [ ] FAIL

---

### ✅ Test 8: Token Expiration Simulation

**Objective:** Verify expired tokens are rejected

**Steps:**
1. Log in successfully
2. Open browser DevTools (F12)
3. Go to Application/Storage → Local Storage
4. Find `tokenExpiresAt`
5. Change its value to a past timestamp (e.g., `1000000000`)
6. Try to access any protected page

**Expected Result:**
- ✅ Should redirect to login page
- ✅ Should not allow access with expired token

**Status:** [ ] PASS  [ ] FAIL

---

### ✅ Test 9: Multiple Tab Session Sync

**Objective:** Verify logout syncs across tabs

**Steps:**
1. Log in successfully
2. Open protected page in Tab 1
3. Open another protected page in Tab 2
4. In Tab 1, click logout
5. In Tab 2, try to navigate to another page

**Expected Result:**
- ✅ Tab 2 should also lose access after logout
- ✅ Next navigation in Tab 2 should redirect to login

**Note:** This may vary based on browser behavior

**Status:** [ ] PASS  [ ] FAIL

---

### ✅ Test 10: Deep Link Protection

**Objective:** Verify protection works with query parameters

**Steps:**
1. Open incognito window (not logged in)
2. Try to access: `http://localhost:3000/interview?domain=JavaScript&role=Senior`
3. Try to access: `http://localhost:3000/dual-interview?domain=React&interview_id=123`

**Expected Result:**
- ✅ Should redirect to login
- ✅ Should NOT process query parameters
- ✅ Should store attempted URL for redirect after login

**Status:** [ ] PASS  [ ] FAIL

---

## Edge Cases to Test

### Edge Case 1: Network Failure During Auth Check
- Disconnect internet
- Try to access protected page
- Should show appropriate error or redirect

### Edge Case 2: Corrupted Token
- Manually edit token in localStorage to invalid value
- Try to access protected page
- Should redirect to login

### Edge Case 3: Missing Role Data
- Remove `userRole` from localStorage
- Try to access protected page
- Should redirect to login

---

## Automated Testing Checklist

If you want to create automated tests, here are the scenarios:

```typescript
// Example test structure (using your preferred testing framework)

describe('Authentication Protection', () => {
  test('should redirect unauthenticated users to login', async () => {
    // Clear all auth data
    // Navigate to protected page
    // Assert redirect to /login
  })

  test('should allow authenticated users to access protected pages', async () => {
    // Login with valid credentials
    // Navigate to protected page
    // Assert page content is visible
  })

  test('should redirect authenticated users away from login', async () => {
    // Login with valid credentials
    // Navigate to /login
    // Assert redirect to dashboard
  })

  test('should enforce role-based access', async () => {
    // Login as student
    // Try to access /admin
    // Assert redirect to student dashboard
  })
})
```

---

## Troubleshooting

### If tests fail:

1. **Check Browser Console:**
   - Look for JavaScript errors
   - Check network requests
   - Verify localStorage/sessionStorage contents

2. **Clear Cache:**
   ```
   Ctrl + Shift + Delete (Windows/Linux)
   Cmd + Shift + Delete (Mac)
   ```

3. **Verify Environment:**
   - Is the backend server running?
   - Is `NEXT_PUBLIC_BACKEND_NODE_URL` set correctly?
   - Are tokens being generated correctly by backend?

4. **Check File Changes:**
   - Ensure all files were saved
   - Restart the development server
   - Check for TypeScript compilation errors

---

## Success Criteria

All tests should **PASS** for authentication protection to be considered complete:

- ✅ No protected page can be accessed without authentication
- ✅ Login redirects authenticated users to dashboard
- ✅ Role-based access control works correctly
- ✅ Session persistence respects "Remember Me" setting
- ✅ Logout clears all session data
- ✅ Expired tokens are rejected

---

## Reporting Issues

If any test fails, please report with:

1. Test number that failed
2. Expected result
3. Actual result
4. Browser and version
5. Console errors (if any)
6. Steps to reproduce

---

## Conclusion

After running all tests, your authentication system should be fully secure and prevent any bypass attempts. Users will always be required to log in before accessing protected content.

**Happy Testing! 🚀**

