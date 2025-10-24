# Free Trial Mode & Paid Mode Toggle Implementation

## Overview
This document describes the implementation of a Free Trial Mode / Paid Mode toggle feature that allows users to switch between two interview duration modes.

## Feature Description

### Free Trial Mode
- **Duration**: Fixed at 5 minutes for all interviews
- **Applies to**: Both Domain-based interviews and Profile-based interviews
- **Visibility**: Duration selector is replaced with a fixed duration display
- **Visual Indicator**: Shows "Free Trial Mode" badge

### Paid Mode
- **Duration**: User can select from available options (5, 15, 20, 30, 45, 60 minutes)
- **Applies to**: Both Domain-based interviews and Profile-based interviews
- **Visibility**: Full duration selector dropdown available
- **Visual Indicator**: No special badge, standard UI

## Implementation Details

### 1. Main Page Navbar Toggle (`src/components/Navbardemo.tsx`)

#### Desktop View
- Toggle is positioned between the navigation links and the action buttons (Login/Register)
- Shows both "Free Trial" and "Paid Mode" labels
- Animated toggle switch with gradient styling
- Active mode is highlighted in yellow/amber color

#### Mobile View
- Toggle appears in the mobile menu dropdown
- Positioned between navigation items and action buttons
- Slightly larger for better touch interaction

#### State Management
```typescript
const [interviewMode, setInterviewMode] = useState<'free' | 'paid'>('free');

// Load from localStorage on mount
useEffect(() => {
  const savedMode = localStorage.getItem('interviewMode') as 'free' | 'paid' | null;
  if (savedMode) {
    setInterviewMode(savedMode);
  } else {
    localStorage.setItem('interviewMode', 'free'); // Default to free
  }
}, []);

// Toggle function
const toggleInterviewMode = () => {
  const newMode = interviewMode === 'free' ? 'paid' : 'free';
  setInterviewMode(newMode);
  localStorage.setItem('interviewMode', newMode);
};
```

### 2. Domain Interview Setup (`src/components/DomainInterviewSetup1.tsx`)

#### Changes Made:
1. Added `interviewMode` state
2. Added `useEffect` to load mode from localStorage
3. Auto-sets duration to "5" minutes in free trial mode
4. Added 5 minutes option to `timeOptions` array
5. Conditional rendering of duration selector:
   - **Free Mode**: Shows fixed duration display with badge
   - **Paid Mode**: Shows full duration selector dropdown

#### UI Changes:
```typescript
{interviewMode === 'free' ? (
  // Fixed duration display for free trial
  <div className="h-12 px-4 flex items-center justify-between rounded-md border-2 border-orange-300 bg-orange-50">
    <span className="text-base font-medium text-gray-700">5 minutes (Free Trial)</span>
    <span className="text-xs bg-orange-500 text-white px-2 py-1 rounded-full">Free Trial Mode</span>
  </div>
  <p className="text-sm text-orange-600 font-medium">
    🎁 Free Trial Mode: Interview duration is limited to 5 minutes. 
    Switch to Paid Mode in the navbar for custom durations.
  </p>
) : (
  // Full duration selector for paid mode
  <Select value={duration} onValueChange={setDuration}>
    {/* ... time options ... */}
  </Select>
)}
```

### 3. Profile Interview Setup (`src/components/ProfileInterviewSetup.tsx`)

#### Changes Made:
Identical implementation to Domain Interview Setup:
1. Added `interviewMode` state
2. Added `useEffect` to load mode from localStorage
3. Auto-sets duration to "5" minutes in free trial mode
4. Added 5 minutes option to `timeOptions` array
5. Conditional rendering of duration selector (same as domain setup)

## User Flow

### Scenario 1: Free Trial Mode (Default)
1. User lands on main page - toggle is set to "Free Trial" by default
2. User navigates to interview setup (domain or profile)
3. Duration is automatically set to 5 minutes
4. Duration field shows fixed value with "Free Trial Mode" badge
5. Informative message explains how to access other durations
6. User proceeds with 5-minute interview

### Scenario 2: Switching to Paid Mode
1. User clicks the toggle switch in the navbar
2. Toggle switches to "Paid Mode" (right side, highlighted)
3. Mode is saved to localStorage
4. User navigates to interview setup
5. Full duration selector dropdown is available
6. User can select any available duration
7. User proceeds with selected duration

### Scenario 3: Returning User with Saved Preference
1. User returns to the application
2. Previous mode preference is loaded from localStorage
3. All interview setups respect the saved mode
4. User can switch modes at any time from the navbar

## Storage Mechanism

### localStorage Key: `interviewMode`
- **Values**: `'free'` or `'paid'`
- **Default**: `'free'`
- **Scope**: Global across all interview types
- **Persistence**: Survives page refresh and browser sessions

## Testing Guide

### Test Case 1: Default Free Trial Mode
1. Clear localStorage or open in incognito mode
2. Navigate to main page
3. **Expected**: Toggle shows "Free Trial" active
4. Navigate to Domain Interview Setup
5. **Expected**: Duration shows "5 minutes (Free Trial)" with badge
6. Navigate back to Profile Interview Setup
7. **Expected**: Duration shows "5 minutes (Free Trial)" with badge

### Test Case 2: Toggle to Paid Mode
1. On main page, click the toggle switch
2. **Expected**: Toggle moves to "Paid Mode" side, turns yellow/amber
3. Navigate to Domain Interview Setup
4. **Expected**: Duration dropdown is available with all options
5. **Expected**: Can select any duration (5, 15, 20, 30, 45, 60 minutes)
6. Navigate to Profile Interview Setup
7. **Expected**: Same behavior - full dropdown available

### Test Case 3: Mode Persistence
1. Set mode to "Paid Mode"
2. Navigate to an interview setup page
3. **Expected**: Paid mode features active
4. Refresh the page
5. **Expected**: Mode remains "Paid Mode"
6. Navigate back to main page
7. **Expected**: Toggle still shows "Paid Mode" active

### Test Case 4: Mobile Responsiveness
1. Open site on mobile device or use responsive mode
2. Open mobile menu (hamburger icon)
3. **Expected**: Toggle is visible in mobile menu
4. Toggle the switch
5. **Expected**: Mode changes, menu can be closed
6. Navigate to interview setup
7. **Expected**: Selected mode is respected

### Test Case 5: Mode Switch During Setup
1. Start with Free Trial mode
2. Navigate to interview setup page
3. **Expected**: 5-minute fixed duration
4. Open new tab to main page
5. Switch to Paid Mode in navbar
6. Return to interview setup tab
7. Refresh the page
8. **Expected**: Full duration selector is now available

## Files Modified

1. **`src/components/Navbardemo.tsx`**
   - Added state management for interview mode
   - Added toggle UI (desktop and mobile)
   - Added localStorage persistence

2. **`src/components/DomainInterviewSetup1.tsx`**
   - Added mode detection from localStorage
   - Added conditional duration display
   - Added 5-minute option to time options
   - Auto-sets duration in free trial mode

3. **`src/components/ProfileInterviewSetup.tsx`**
   - Added mode detection from localStorage
   - Added conditional duration display
   - Added 5-minute option to time options
   - Auto-sets duration in free trial mode

## Design Considerations

### Why This Approach?
1. **Non-intrusive**: Toggle is in navbar, doesn't clutter setup pages
2. **Clear visual feedback**: Active mode is clearly highlighted
3. **User-friendly**: Informative messages explain limitations and how to upgrade
4. **Persistent**: Mode preference is saved and respected across sessions
5. **Maintainable**: Changes are localized to specific components

### Why localStorage?
- Simple and effective for client-side preference storage
- No backend changes required
- Persists across sessions
- Easy to implement and debug

### Future Enhancements
1. **Backend Integration**: Connect to user authentication system
2. **Payment Gateway**: Integrate with payment system for mode verification
3. **Time Limits**: Track free trial usage and enforce limits
4. **Analytics**: Track mode usage patterns
5. **Premium Features**: Add more features exclusive to paid mode

## Styling

### Color Scheme
- **Active State**: Yellow/Amber gradient (`from-yellow-400 to-amber-400`)
- **Inactive State**: Gray (`bg-slate-600`, `text-slate-400`)
- **Free Trial Badge**: Orange (`bg-orange-500`)
- **Info Messages**: Orange (`text-orange-600`)

### Responsive Design
- Desktop: Horizontal toggle with both labels visible
- Mobile: Slightly larger toggle for better touch interaction
- Maintains consistent styling across breakpoints

## Conclusion

This implementation successfully adds a Free Trial / Paid Mode toggle that:
- ✅ Is easily accessible from the main page navbar
- ✅ Works on both desktop and mobile views
- ✅ Persists user preference across sessions
- ✅ Enforces 5-minute duration in free trial mode
- ✅ Allows full duration selection in paid mode
- ✅ Provides clear visual feedback and information
- ✅ Does not break any existing functionality
- ✅ Follows the existing design language

The feature is ready for testing and can be further enhanced with backend integration and payment processing as needed.

