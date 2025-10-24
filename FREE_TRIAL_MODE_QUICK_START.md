# Free Trial Mode / Paid Mode - Quick Start Guide

## 🚀 Quick Overview

This feature adds a toggle switch to the main page navbar that allows switching between:
- **Free Trial Mode**: 5-minute interviews only
- **Paid Mode**: Full duration options (5, 15, 20, 30, 45, 60 minutes)

## 📍 Where to Find It

### Desktop
Look at the **top navbar** on the main page between the navigation links and Login/Register buttons.

### Mobile
Open the **hamburger menu** (☰) and scroll down to see the toggle above the Login/Register buttons.

## 🎯 How to Use

### Switch Modes
1. Click the toggle switch in the navbar
2. **Left side (Free Trial)**: Limits duration to 5 minutes
3. **Right side (Paid Mode)**: Unlocks all duration options
4. Your choice is automatically saved!

### Start an Interview

#### In Free Trial Mode
1. Toggle should be on **"Free Trial"** (left side, highlighted in yellow)
2. Go to Domain or Profile Interview Setup
3. You'll see: `5 minutes (Free Trial)` with an orange badge
4. Duration cannot be changed (it's fixed at 5 minutes)
5. Message explains how to access other durations
6. Click "Start Interview Session" to proceed

#### In Paid Mode
1. Toggle should be on **"Paid Mode"** (right side, highlighted in yellow)
2. Go to Domain or Profile Interview Setup
3. You'll see a dropdown with all duration options
4. Select your preferred duration (5, 15, 20, 30, 45, or 60 minutes)
5. Click "Start Interview Session" to proceed

## ✅ Quick Test Steps

1. **Test Free Trial Mode**
   ```
   1. Open main page → Toggle is on "Free Trial" (default)
   2. Go to "Domain Interview Setup"
   3. See: "5 minutes (Free Trial)" badge
   4. Go back to "Profile Interview Setup"
   5. See: "5 minutes (Free Trial)" badge
   ✓ Free Trial mode working!
   ```

2. **Test Paid Mode**
   ```
   1. Open main page → Click toggle to switch to "Paid Mode"
   2. Toggle should turn yellow/amber and move to right
   3. Go to "Domain Interview Setup"
   4. See: Dropdown with all duration options
   5. Select any duration (e.g., 30 minutes)
   6. Go back to "Profile Interview Setup"
   7. See: Same dropdown with all options
   ✓ Paid mode working!
   ```

3. **Test Persistence**
   ```
   1. Set to "Paid Mode"
   2. Refresh page (F5 or Cmd+R)
   3. Toggle should still show "Paid Mode"
   4. Navigate to interview setup
   5. Duration dropdown should be available
   ✓ Mode persistence working!
   ```

4. **Test Mobile**
   ```
   1. Open mobile view (or resize browser to mobile)
   2. Click hamburger menu (☰)
   3. Scroll down to see toggle
   4. Toggle between modes
   5. Navigate to interview setup
   6. Verify selected mode is respected
   ✓ Mobile mode working!
   ```

## 🎨 Visual Indicators

### Free Trial Mode
- Toggle: **Left side**, gray background
- Text: "Free Trial" in **yellow**, "Paid Mode" in gray
- Interview Setup: Orange badge, fixed duration display

### Paid Mode
- Toggle: **Right side**, yellow/amber gradient background
- Text: "Free Trial" in gray, "Paid Mode" in **yellow**
- Interview Setup: Normal dropdown, all durations available

## 🐛 Troubleshooting

### Toggle doesn't appear
- Make sure you're on the main page (`/` route)
- Check if navbar is loaded (look for navigation links)
- Try refreshing the page

### Mode doesn't persist
- Check browser's localStorage is enabled
- Try clearing cache and setting mode again
- Check browser console for any errors

### Duration not changing in interview setup
- Verify mode is set correctly in navbar
- Try toggling mode off and on again
- Refresh the interview setup page

## 📝 Technical Details

### localStorage Key
- **Key**: `interviewMode`
- **Values**: `'free'` or `'paid'`
- **Default**: `'free'`

### Files Modified
- `src/components/Navbardemo.tsx` - Toggle UI
- `src/components/DomainInterviewSetup1.tsx` - Duration logic
- `src/components/ProfileInterviewSetup.tsx` - Duration logic

## 💡 Tips

1. **Clear localStorage** to reset to default:
   ```javascript
   // In browser console
   localStorage.removeItem('interviewMode');
   ```

2. **Check current mode**:
   ```javascript
   // In browser console
   localStorage.getItem('interviewMode'); // Returns 'free' or 'paid'
   ```

3. **Force a specific mode**:
   ```javascript
   // In browser console
   localStorage.setItem('interviewMode', 'paid'); // or 'free'
   // Then refresh page
   ```

## ✨ Feature Highlights

- ✅ Toggle in main page navbar (desktop & mobile)
- ✅ Free Trial: 5 minutes only
- ✅ Paid Mode: All duration options
- ✅ Persistent across sessions
- ✅ Works for both Domain & Profile interviews
- ✅ Clear visual feedback
- ✅ Informative messages
- ✅ No existing features affected

## 🎉 That's It!

The Free Trial / Paid Mode toggle is now ready to use. Switch modes anytime from the navbar and enjoy flexible interview durations!

For detailed technical documentation, see `FREE_TRIAL_MODE_IMPLEMENTATION.md`.

