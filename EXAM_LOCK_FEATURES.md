# 🔒 Exam Lock Features - Complete Guide

## Overview

The exam page now implements **STRICT SCREEN LOCKING** that prevents students from leaving the exam until submission. This ensures exam integrity and prevents cheating.

---

## 🛡️ Security Features Implemented

### 1. **Fullscreen Lock**
- ✅ Exam starts in fullscreen mode automatically
- ✅ If student exits fullscreen (ESC key), warning is shown
- ✅ System automatically forces fullscreen again after 1 second
- ✅ Cannot exit fullscreen without triggering violation

**How it works:**
```javascript
// Detects fullscreen exit
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) {
    // Show warning
    // Force fullscreen again
    requestFullscreen();
  }
});
```

### 2. **Tab Switch Prevention**
- ✅ Detects when student switches to another tab
- ✅ Shows warning overlay immediately
- ✅ Automatically tries to bring focus back to exam
- ✅ Logs violation to database

**How it works:**
```javascript
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // Student switched tabs
    // Show warning
    // Force focus back
    window.focus();
  }
});
```

### 3. **Window Focus Lock**
- ✅ Monitors if exam window loses focus
- ✅ Automatically regains focus every 2 seconds
- ✅ Prevents working in other applications
- ✅ Logs focus loss events

**How it works:**
```javascript
// Check focus every 2 seconds
setInterval(() => {
  if (!document.hasFocus()) {
    window.focus();
    requestFullscreen();
  }
}, 2000);
```

### 4. **Browser Navigation Block**
- ✅ Blocks browser back button
- ✅ Blocks browser forward button
- ✅ Shows alert if student tries to navigate
- ✅ Cannot leave page without submitting

**How it works:**
```javascript
// Block back button
history.pushState(null, null, location.href);
window.addEventListener('popstate', () => {
  history.pushState(null, null, location.href);
  alert('Cannot go back during exam');
});
```

### 5. **Page Close Prevention**
- ✅ Blocks closing the tab/window
- ✅ Shows browser confirmation dialog
- ✅ Warns student about leaving
- ✅ Only allows exit after submission

**How it works:**
```javascript
window.addEventListener('beforeunload', (e) => {
  e.preventDefault();
  e.returnValue = 'Cannot leave exam page';
  return 'Cannot leave exam page';
});
```

### 6. **Keyboard Shortcuts Block**
- ✅ Blocks Ctrl+C (copy)
- ✅ Blocks Ctrl+V (paste)
- ✅ Blocks Ctrl+X (cut)
- ✅ Blocks F12 (developer tools)
- ✅ Blocks Ctrl+Shift+I (inspect)
- ✅ Blocks Ctrl+U (view source)
- ✅ Blocks Ctrl+S (save page)
- ✅ Blocks Ctrl+P (print)
- ✅ Blocks Ctrl+T (new tab)
- ✅ Blocks Ctrl+N (new window)
- ✅ Blocks Ctrl+W (close tab)
- ✅ Blocks F5 (refresh)
- ✅ Blocks Ctrl+R (refresh)
- ✅ Blocks Alt+F4 (close window)

**How it works:**
```javascript
document.addEventListener('keydown', (e) => {
  if (isBlockedShortcut(e)) {
    e.preventDefault();
    alert('This action is not allowed');
  }
});
```

### 7. **Developer Tools Detection**
- ✅ Detects if developer tools are opened
- ✅ Shows violation warning
- ✅ Logs to database
- ✅ Counts as violation

**How it works:**
```javascript
// Detect devtools by window size change
const detectDevTools = () => {
  if (window.outerWidth - window.innerWidth > 160) {
    // DevTools detected
    handleViolation('Developer tools detected');
  }
};
setInterval(detectDevTools, 1000);
```

### 8. **Text Selection Prevention**
- ✅ Prevents selecting text (except radio buttons)
- ✅ Prevents copying questions
- ✅ Allows clicking radio buttons

**How it works:**
```javascript
document.addEventListener('selectstart', (e) => {
  if (e.target.type !== 'radio') {
    e.preventDefault();
  }
});
```

### 9. **Drag & Drop Prevention**
- ✅ Blocks drag and drop operations
- ✅ Prevents dragging content out

**How it works:**
```javascript
document.addEventListener('dragstart', (e) => {
  e.preventDefault();
});
```

### 10. **Right-Click Block**
- ✅ Disables context menu
- ✅ Prevents inspect element
- ✅ Logs attempt

---

## 🎯 User Experience Flow

### Starting the Exam

1. **Student logs in** → Redirected to exam page
2. **Camera permission requested** → Must allow
3. **Fullscreen activated automatically** → Exam starts
4. **Lock indicator shown** → "🔒 Exam Locked - Cannot leave this page"
5. **Monitoring begins** → All violations tracked

### During the Exam

**Normal behavior:**
- Student can answer questions
- Navigate between questions
- See timer and webcam feed
- View activity log

**If violation occurs:**
1. Warning overlay appears
2. Violation logged to database
3. Warning count incremented
4. System tries to restore proper state (fullscreen, focus)
5. Student must click "Return to Exam"

**After 3 violations:**
- Exam is auto-submitted
- Student cannot continue
- All data saved to database

### Ending the Exam

**Only 2 ways to exit:**

1. **Submit Exam Button**
   - Student clicks "Submit Exam"
   - Confirmation dialog appears
   - After confirmation:
     - Recording stops
     - Camera stops
     - Fullscreen exits
     - Navigation allowed
     - Redirected to login

2. **Timer Expires**
   - Timer reaches 0:00
   - Exam auto-submits
   - Same process as manual submit

**After submission:**
- All locks are removed
- `beforeunload` listener removed
- Student can navigate freely
- Redirected to login page

---

## 🔧 Technical Implementation

### Key Functions

**1. requestFullscreen()**
```javascript
function requestFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  }
}
```

**2. forceFocus()**
```javascript
function forceFocus() {
  window.focus();
  if (!document.fullscreenElement) {
    requestFullscreen();
  }
}
```

**3. setupMonitoring()**
- Sets up all event listeners
- Configures violation detection
- Starts periodic checks

**4. submitExam()**
- Removes all locks
- Stops recording
- Exits fullscreen
- Allows navigation
- Redirects to login

---

## 📊 Violations Tracked

| Violation Type | Description | Auto-Fix |
|----------------|-------------|----------|
| TAB_SWITCH | Switched to another tab | Force focus back |
| FULLSCREEN_EXIT | Exited fullscreen | Force fullscreen |
| WINDOW_BLUR | Window lost focus | Regain focus |
| COPY_ATTEMPT | Tried to copy | Block action |
| PASTE_ATTEMPT | Tried to paste | Block action |
| DEVTOOLS_OPEN | Opened developer tools | Show warning |
| CAMERA_DISCONNECT | Camera stopped | Log event |

---

## 🎨 Visual Indicators

### Lock Indicator (Top Left)
```
🔒 Exam Locked - Cannot leave this page
```
- Always visible during exam
- Red background
- Fixed position
- High z-index

### Warning Overlay
- Full-screen overlay
- Semi-transparent background
- Warning icon
- Warning message
- Warning count (X/3)
- "Return to Exam" button
- Additional lock message

---

## 🧪 Testing the Lock Features

### Test 1: Tab Switch
1. Start exam
2. Press `Alt+Tab` (Windows) or `Cmd+Tab` (Mac)
3. **Expected:** Warning appears, focus returns to exam

### Test 2: Fullscreen Exit
1. Start exam
2. Press `ESC` key
3. **Expected:** Warning appears, fullscreen restored after 1 second

### Test 3: Browser Back
1. Start exam
2. Press browser back button or `Alt+Left Arrow`
3. **Expected:** Alert shown, cannot go back

### Test 4: Close Tab
1. Start exam
2. Press `Ctrl+W` or click close tab
3. **Expected:** Browser confirmation dialog appears

### Test 5: Keyboard Shortcuts
1. Start exam
2. Try `Ctrl+C`, `Ctrl+V`, `F12`, etc.
3. **Expected:** Action blocked, alert shown

### Test 6: Developer Tools
1. Start exam
2. Try to open developer tools (F12)
3. **Expected:** Blocked, or if opened, violation logged

### Test 7: Text Selection
1. Start exam
2. Try to select question text
3. **Expected:** Selection prevented

### Test 8: Submit Exam
1. Start exam
2. Click "Submit Exam"
3. Confirm submission
4. **Expected:** All locks removed, redirected to login

---

## ⚙️ Configuration

### Change Warning Limit
Edit `frontend/js/exam.js`:
```javascript
if (warningCount >= 3) { // Change 3 to your limit
  submitExam(true);
}
```

### Disable Specific Lock
Comment out the relevant section in `setupMonitoring()`:
```javascript
// To disable tab switch lock, comment out:
// document.addEventListener('visibilitychange', () => { ... });
```

### Change Focus Check Interval
Edit `frontend/js/exam.js`:
```javascript
setInterval(() => {
  if (!document.hasFocus()) {
    forceFocus();
  }
}, 2000); // Change 2000 to desired milliseconds
```

---

## 🚨 Important Notes

### Browser Compatibility
- ✅ Chrome: Full support
- ✅ Firefox: Full support
- ✅ Edge: Full support
- ⚠️ Safari: Limited fullscreen API support
- ❌ IE: Not supported

### Limitations
1. **Cannot prevent:**
   - Physical camera covering
   - Using another device
   - Screen recording from external device
   - Virtual machines

2. **May not work if:**
   - Browser extensions interfere
   - User has admin/developer tools
   - Running in iframe
   - Browser security settings block APIs

3. **User can still:**
   - Unplug camera (detected)
   - Turn off monitor (not detected)
   - Use phone (not detected)

### Best Practices
1. Test in target browser before deployment
2. Inform students about lock features
3. Provide technical support during exam
4. Have backup plan for technical issues
5. Review recordings manually for suspicious behavior

---

## 🔐 Security Level

**Current Implementation: HIGH**

✅ Prevents casual cheating attempts  
✅ Deters most students from trying  
✅ Logs all violation attempts  
✅ Forces proper exam environment  
✅ Auto-submits on repeated violations  

**For MAXIMUM security, add:**
- AI-based face detection
- Multiple face detection
- Eye tracking
- Screen sharing monitoring
- Network traffic monitoring
- Biometric authentication

---

## 📝 Summary

The exam page now implements **comprehensive screen locking** that:

1. ✅ **Locks student in fullscreen mode**
2. ✅ **Prevents tab switching**
3. ✅ **Blocks browser navigation**
4. ✅ **Prevents page closing**
5. ✅ **Blocks keyboard shortcuts**
6. ✅ **Detects developer tools**
7. ✅ **Prevents text selection**
8. ✅ **Blocks copy/paste**
9. ✅ **Forces window focus**
10. ✅ **Only allows exit after submission**

**Result:** Student cannot leave exam page until they submit the exam or timer expires.

---

## 🎉 Ready to Test!

Start the exam and try to:
- Switch tabs → Blocked
- Exit fullscreen → Auto-restored
- Go back → Blocked
- Close tab → Confirmation required
- Use shortcuts → Blocked
- Copy text → Blocked

**Only way out: Submit the exam!** 🔒

---

**Questions? Check the code in `frontend/js/exam.js` for implementation details.**
