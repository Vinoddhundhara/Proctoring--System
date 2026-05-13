// API Configuration
const API_BASE = 'http://localhost:8080/api';

// Session variables
let sessionId = null;
let userId = null;
let userName = null;
let mediaRecorder = null;
let recordedChunks = [];
let warningCount = 0;
let currentQuestionIndex = 0;
let examStartTime = Date.now();
let timerInterval = null;
let examDuration = 45 * 60; // 45 minutes in seconds

// Sample questions
const questions = [
  {
    id: 1,
    text: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
    answer: null, visited: false, marked: false
  },
  {
    id: 2,
    text: "Which data structure uses LIFO (Last In First Out)?",
    options: ["Queue", "Stack", "Array", "Linked List"],
    answer: null, visited: false, marked: false
  },
  {
    id: 3,
    text: "What is the worst-case time complexity of QuickSort?",
    options: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"],
    answer: null, visited: false, marked: false
  },
  {
    id: 4,
    text: "Which traversal visits the root node first?",
    options: ["Inorder", "Preorder", "Postorder", "Level-order"],
    answer: null, visited: false, marked: false
  },
  {
    id: 5,
    text: "What is a complete binary tree?",
    options: [
      "All levels are fully filled",
      "All levels are fully filled except possibly the last",
      "Only has left children",
      "Has no children"
    ],
    answer: null, visited: false, marked: false
  },
  {
    id: 6,
    text: "Which algorithm is used for finding shortest path in a graph?",
    options: ["DFS", "BFS", "Dijkstra's", "Binary Search"],
    answer: null, visited: false, marked: false
  },
  {
    id: 7,
    text: "What is the space complexity of merge sort?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
    answer: null, visited: false, marked: false
  },
  {
    id: 8,
    text: "Which data structure is best for implementing LRU cache?",
    options: ["Array", "Stack", "HashMap + Doubly Linked List", "Binary Tree"],
    answer: null, visited: false, marked: false
  },
  {
    id: 9,
    text: "What is a hash collision?",
    options: [
      "Two keys map to the same index",
      "Hash function returns null",
      "Key is not found",
      "Hash table is full"
    ],
    answer: null, visited: false, marked: false
  },
  {
    id: 10,
    text: "Which sorting algorithm is stable?",
    options: ["QuickSort", "HeapSort", "Merge Sort", "Selection Sort"],
    answer: null, visited: false, marked: false
  }
];

// Initialize on page load
window.addEventListener('DOMContentLoaded', async () => {
  // Check authentication
  userId = sessionStorage.getItem('userId');
  userName = sessionStorage.getItem('userName');
  
  if (!userId) {
    // Remove any locks before redirecting
    window.onbeforeunload = null;
    window.location.replace('index.html');
    return;
  }
  
  document.getElementById('studentName').textContent = userName;
  
  // Generate session ID
  sessionId = `SESSION_${userId}_${Date.now()}`;
  
  // Request fullscreen
  requestFullscreen();
  
  // Initialize camera
  await initializeCamera();
  
  // Start recording
  startRecording();
  
  // Setup monitoring
  setupMonitoring();
  
  // Load first question
  loadQuestion(0);
  
  // Start timer
  startTimer();
  
  // Setup event listeners
  setupEventListeners();
  
  // Log session start
  logEvent('info', 'Exam session started');
  await sendEventToBackend('SESSION_START', 'Exam session started');
});

// Face detection variables
let faceDetectionInterval = null;
let noFaceDetectedCount = 0;
let faceDetectionSupported = false;
let lastFaceDetectionTime = Date.now();

// Initialize camera
async function initializeCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { 
        width: 640, 
        height: 480,
        facingMode: 'user' // Use front camera
      },
      audio: true
    });
    
    const video = document.getElementById('webcam-preview');
    video.srcObject = stream;
    
    // Wait for video to be ready
    await new Promise((resolve) => {
      video.onloadedmetadata = () => {
        video.play();
        resolve();
      };
    });
    
    document.getElementById('cameraStatus').classList.add('active');
    document.getElementById('cameraStatusText').textContent = 'Recording';
    
    logEvent('info', 'Camera initialized');
    
    // Start face detection after camera is ready
    setTimeout(() => {
      startFaceDetection();
    }, 2000);
    
    return stream;
  } catch (error) {
    console.error('Camera error:', error);
    document.getElementById('cameraStatusText').textContent = 'Camera unavailable';
    logEvent('danger', 'Camera access denied');
    await sendEventToBackend('CAMERA_ERROR', 'Camera access denied');
    // Show warning overlay instead of alert
    handleViolation('Camera Required', 'Camera access is required for this exam. Please enable camera permissions and refresh.');
  }
}

// Start recording
async function startRecording() {
  try {
    const stream = document.getElementById('webcam-preview').srcObject;
    
    if (!stream) {
      console.error('No stream available');
      return;
    }
    
    mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp8,opus'
    });
    
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data);
        
        // Upload chunk every 30 seconds
        if (recordedChunks.length >= 30) {
          uploadRecordingChunk();
        }
      }
    };
    
    mediaRecorder.onstop = () => {
      uploadRecordingChunk(); // Upload remaining chunks
    };
    
    // Record in 1-second chunks
    mediaRecorder.start(1000);
    
    logEvent('info', 'Recording started');
  } catch (error) {
    console.error('Recording error:', error);
    logEvent('danger', 'Recording failed to start');
  }
}

// Upload recording chunk
async function uploadRecordingChunk() {
  if (recordedChunks.length === 0) return;
  
  const blob = new Blob(recordedChunks, { type: 'video/webm' });
  recordedChunks = [];
  
  const formData = new FormData();
  formData.append('sessionId', sessionId);
  formData.append('userId', userId);
  formData.append('chunk', blob, `${sessionId}_${Date.now()}.webm`);
  
  try {
    // Uncomment when backend is ready
    /*
    const response = await fetch(`${API_BASE}/recording/upload`, {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error('Upload failed');
    }
    */
    
    console.log('Chunk uploaded:', blob.size, 'bytes');
  } catch (error) {
    console.error('Upload error:', error);
  }
}

// Setup monitoring
function setupMonitoring() {
  
  // Flag to prevent multiple simultaneous warnings
  let violationInProgress = false;

  function triggerViolation(title, message, eventType, eventMsg) {
    if (violationInProgress) return;
    violationInProgress = true;
    handleViolation(title, message);
    logEvent('warning', message);
    sendEventToBackend(eventType, eventMsg);
    setTimeout(() => { violationInProgress = false; }, 3000);
  }

  // STRICT MODE: Prevent tab switching and force return to exam
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      triggerViolation('Tab switched', 'You switched to another tab or window', 'TAB_SWITCH', 'Student switched tabs');
      window.focus();
      requestFullscreen();
    } else {
      if (!document.fullscreenElement) {
        requestFullscreen();
      }
    }
  });
  
  // STRICT MODE: Prevent fullscreen exit and force re-entry
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      triggerViolation('Fullscreen exited', 'You exited fullscreen mode', 'FULLSCREEN_EXIT', 'Student exited fullscreen');
      setTimeout(() => { requestFullscreen(); }, 1000);
    }
  });
  
  // STRICT MODE: Prevent window blur (losing focus)
  window.addEventListener('blur', () => {
    logEvent('warning', 'Window lost focus');
    sendEventToBackend('WINDOW_BLUR', 'Window lost focus');
    setTimeout(() => {
      window.focus();
      requestFullscreen();
    }, 500);
  });
  
  // STRICT MODE: Prevent beforeunload (closing/leaving page)
  window.addEventListener('beforeunload', (e) => {
    if (!userId) return;
    e.preventDefault();
    e.returnValue = 'You cannot leave the exam page. Please submit your exam first.';
    return 'You cannot leave the exam page. Please submit your exam first.';
  });
  
  // STRICT MODE: Block browser back button
  history.pushState(null, null, location.href);
  window.addEventListener('popstate', () => {
    if (!userId) return;
    history.pushState(null, null, location.href);
    handleViolation('Navigation blocked', 'You cannot go back during the exam. Please submit your exam first.');
  });
  
  // Copy/paste detection
  document.addEventListener('copy', (e) => {
    e.preventDefault();
    handleViolation('Copy attempt', 'Copying is not allowed during the exam');
    logEvent('warning', 'Copy attempt detected');
    sendEventToBackend('COPY_ATTEMPT', 'Student attempted to copy');
  });
  
  document.addEventListener('paste', (e) => {
    e.preventDefault();
    handleViolation('Paste attempt', 'Pasting is not allowed during the exam');
    logEvent('warning', 'Paste attempt detected');
    sendEventToBackend('PASTE_ATTEMPT', 'Student attempted to paste');
  });
  
  // Right-click prevention
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    logEvent('info', 'Right-click blocked');
  });
  
  // Keyboard shortcuts prevention
  document.addEventListener('keydown', (e) => {
    // Block common shortcuts and navigation keys
    if (
      (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'x' || e.key === 'a')) ||
      e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && e.key === 'I') ||
      (e.ctrlKey && e.key === 'u') || // View source
      (e.ctrlKey && e.shiftKey && e.key === 'J') || // Console
      (e.ctrlKey && e.key === 's') || // Save page
      (e.ctrlKey && e.key === 'p') || // Print
      (e.ctrlKey && e.key === 'h') || // History
      (e.ctrlKey && e.key === 't') || // New tab
      (e.ctrlKey && e.key === 'n') || // New window
      (e.ctrlKey && e.key === 'w') || // Close tab
      (e.altKey && e.key === 'F4') || // Close window
      e.key === 'F5' || // Refresh
      (e.ctrlKey && e.key === 'r') // Refresh
    ) {
      e.preventDefault();
      logEvent('info', 'Keyboard shortcut blocked');
      // silently block — no popup
    }
    
    // Block ESC key (but allow it for warning overlay)
    if (e.key === 'Escape' && !document.getElementById('warningOverlay').classList.contains('show')) {
      e.preventDefault();
      logEvent('info', 'ESC key blocked');
    }
  });
  
  // Camera disconnect detection
  const video = document.getElementById('webcam-preview');
  video.addEventListener('pause', () => {
    logEvent('danger', 'Camera feed interrupted');
    sendEventToBackend('CAMERA_DISCONNECT', 'Camera feed interrupted');
  });
  
  // Camera stream ended detection
  video.addEventListener('ended', () => {
    logEvent('danger', 'Camera stream ended');
    sendEventToBackend('CAMERA_DISCONNECT', 'Camera stream ended');
    handleViolation('Camera disconnected', 'Your camera has been disconnected. Please reconnect it.');
  });
  
  // STRICT MODE: Detect if user opens developer tools
  let devtoolsOpen = false;
  const detectDevTools = () => {
    const threshold = 160;
    if (window.outerWidth - window.innerWidth > threshold || 
        window.outerHeight - window.innerHeight > threshold) {
      if (!devtoolsOpen) {
        devtoolsOpen = true;
        handleViolation('Developer tools detected', 'Developer tools are not allowed during the exam');
        logEvent('danger', 'Developer tools opened');
        sendEventToBackend('DEVTOOLS_OPEN', 'Developer tools detected');
      }
    } else {
      devtoolsOpen = false;
    }
  };
  
  // Check for devtools every 1 second
  setInterval(detectDevTools, 1000);
  
  // STRICT MODE: Prevent text selection
  document.addEventListener('selectstart', (e) => {
    // Allow selection only for radio buttons
    if (e.target.type !== 'radio') {
      e.preventDefault();
    }
  });
  
  // STRICT MODE: Prevent drag and drop
  document.addEventListener('dragstart', (e) => {
    e.preventDefault();
  });
}

// Handle violation
function handleViolation(title, message) {
  warningCount++;
  document.getElementById('warningMessage').textContent = message;
  document.getElementById('warningCount').textContent = `Warnings: ${warningCount}/3`;
  document.getElementById('warningOverlay').classList.add('show');

  if (warningCount >= 3) {
    document.getElementById('warningOverlay').classList.remove('show');
    submitExam(true);
  }
}

// Show submit confirmation overlay
function showSubmitConfirm() {
  const answered = questions.filter(q => q.answer !== null).length;
  const total = questions.length;
  document.getElementById('confirmAnswered').textContent = answered;
  document.getElementById('confirmTotal').textContent = total;
  document.getElementById('confirmSkipped').textContent = total - answered;
  document.getElementById('submitConfirmOverlay').classList.add('show');
}

// Return to exam
document.getElementById('returnToExam')?.addEventListener('click', () => {
  document.getElementById('warningOverlay').classList.remove('show');
  requestFullscreen();
});

// Request fullscreen
function requestFullscreen() {
  if (!document.fullscreenElement) {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(err => {
        console.log('Fullscreen request failed:', err);
      });
    }
  }
}

// Force focus on exam window
function forceFocus() {
  window.focus();
  if (!document.fullscreenElement) {
    requestFullscreen();
  }
}

// Check focus every 2 seconds
setInterval(() => {
  if (document.hasFocus() === false) {
    forceFocus();
  }
}, 2000);

// Render question navigator bubbles
function renderQuestionNavigator() {
  const grid = document.getElementById('questionGrid');
  if (!grid) return;
  grid.innerHTML = '';

  questions.forEach((q, i) => {
    const bubble = document.createElement('div');
    bubble.className = 'q-bubble';
    bubble.textContent = i + 1;

    if (i === currentQuestionIndex) bubble.classList.add('current');

    if (q.marked) {
      bubble.classList.add('marked');
    } else if (q.answer !== null) {
      bubble.classList.add('answered');
    } else if (q.visited) {
      bubble.classList.add('not-answered');
    } else {
      bubble.classList.add('not-visited');
    }

    bubble.addEventListener('click', () => loadQuestion(i));
    grid.appendChild(bubble);
  });

  // Update legend counts
  const answered    = questions.filter(q => q.answer !== null && !q.marked).length;
  const notAnswered = questions.filter(q => q.answer === null && q.visited && !q.marked).length;
  const notVisited  = questions.filter(q => !q.visited).length;
  const marked      = questions.filter(q => q.marked).length;

  const lgA = document.getElementById('lgAnswered');
  const lgN = document.getElementById('lgNotAnswered');
  const lgV = document.getElementById('lgNotVisited');
  const lgM = document.getElementById('lgMarked');
  if (lgA) lgA.textContent = answered;
  if (lgN) lgN.textContent = notAnswered;
  if (lgV) lgV.textContent = notVisited;
  if (lgM) lgM.textContent = marked;

  // Update summary
  const answeredEl  = document.getElementById('answeredCount');
  const remainingEl = document.getElementById('remainingCount');
  if (answeredEl)  answeredEl.textContent  = answered;
  if (remainingEl) remainingEl.textContent = questions.length - answered;
}

// Load question
function loadQuestion(index) {
  if (index < 0 || index >= questions.length) return;
  
  currentQuestionIndex = index;
  const question = questions[index];

  // Mark as visited
  question.visited = true;
  
  document.getElementById('currentQuestionNum').textContent = index + 1;
  document.getElementById('totalQuestions').textContent = questions.length;
  document.getElementById('questionText').textContent = question.text;
  
  const optionsList = document.getElementById('optionsList');
  optionsList.innerHTML = '';
  
  question.options.forEach((option, i) => {
    const li = document.createElement('li');
    li.className = 'option-item';
    if (question.answer === i) li.classList.add('selected');
    
    li.innerHTML = `
      <input type="radio" name="answer" id="option${i}" value="${i}" ${question.answer === i ? 'checked' : ''}>
      <label class="option-label" for="option${i}">${option}</label>
    `;
    
    li.addEventListener('click', () => {
      question.answer = i;
      loadQuestion(index);
    });
    
    optionsList.appendChild(li);
  });

  // Update Mark for Review button state
  const markBtn = document.getElementById('markReviewBtn');
  if (markBtn) {
    if (question.marked) {
      markBtn.innerHTML = '&#128204;';
      markBtn.title = 'Unmark Review';
      markBtn.classList.add('marked-active');
    } else {
      markBtn.innerHTML = '&#128204;';
      markBtn.title = 'Mark for Review';
      markBtn.classList.remove('marked-active');
    }
  }
  
  // Update navigation buttons
  document.getElementById('prevBtn').disabled = index === 0;
  document.getElementById('nextBtn').disabled = index === questions.length - 1;

  // Refresh question navigator
  renderQuestionNavigator();
}

// Setup event listeners
function setupEventListeners() {
  document.getElementById('prevBtn').addEventListener('click', () => {
    if (currentQuestionIndex > 0) loadQuestion(currentQuestionIndex - 1);
  });

  document.getElementById('nextBtn').addEventListener('click', () => {
    if (currentQuestionIndex < questions.length - 1) loadQuestion(currentQuestionIndex + 1);
  });

  document.getElementById('markReviewBtn').addEventListener('click', () => {
    const q = questions[currentQuestionIndex];
    q.marked = !q.marked;
    loadQuestion(currentQuestionIndex);
  });

  // Submit button → show confirm overlay
  document.getElementById('submitExam').addEventListener('click', () => {
    showSubmitConfirm();
  });

  // Cancel submit → go back
  document.getElementById('cancelSubmit').addEventListener('click', () => {
    document.getElementById('submitConfirmOverlay').classList.remove('show');
  });

  // Confirm submit → actually submit
  document.getElementById('confirmSubmit').addEventListener('click', () => {
    document.getElementById('submitConfirmOverlay').classList.remove('show');
    submitExam(false);
  });

  // Result page → back to login
  document.getElementById('goToLogin').addEventListener('click', () => {
    window.location.href = 'index.html';
  });
}

// Start timer
function startTimer() {
  let remainingSeconds = examDuration;
  
  timerInterval = setInterval(() => {
    remainingSeconds--;
    
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    
    const timerElement = document.getElementById('timer');
    timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (remainingSeconds <= 300) { // 5 minutes
      timerElement.classList.add('warning');
    }
    
    if (remainingSeconds <= 60) { // 1 minute
      timerElement.classList.remove('warning');
      timerElement.classList.add('danger');
    }
    
    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      submitExam(true);
    }
  }, 1000);
}

// Submit exam
// Submit exam
async function submitExam(autoSubmit) {
  clearInterval(timerInterval);
  stopFaceDetection();

  // Remove all locks
  window.onbeforeunload = null;
  userId = null;

  // Stop recording
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }

  // Stop camera
  const video = document.getElementById('webcam-preview');
  if (video && video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
  }

  await sendEventToBackend('SESSION_END', autoSubmit ? 'Exam auto-submitted' : 'Exam submitted');

  // Exit fullscreen
  if (document.fullscreenElement) {
    await document.exitFullscreen().catch(() => {});
  }

  // Calculate stats
  const answeredCount = questions.filter(q => q.answer !== null).length;
  const totalQ = questions.length;
  const timeTaken = Math.floor((Date.now() - examStartTime) / 1000);
  const mins = Math.floor(timeTaken / 60);
  const secs = timeTaken % 60;

  // Show result overlay
  document.getElementById('resultAnswered').textContent = answeredCount;
  document.getElementById('resultTotal').textContent = totalQ;
  document.getElementById('resultSkipped').textContent = totalQ - answeredCount;
  document.getElementById('resultWarnings').textContent = warningCount;
  document.getElementById('resultTime').textContent = `${mins}m ${secs}s`;
  document.getElementById('resultOverlay').classList.add('show');

  sessionStorage.clear();
}

// Log event to UI (console only now)
function logEvent(type, message) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
  console.log(`[${timeStr}] [${type.toUpperCase()}] ${message}`);
}

// Send event to backend
async function sendEventToBackend(eventType, eventMessage) {
  const eventData = {
    sessionId: sessionId,
    userId: userId,
    eventType: eventType,
    eventMessage: eventMessage,
    timestamp: new Date().toISOString()
  };
  
  try {
    // Uncomment when backend is ready
    /*
    const response = await fetch(`${API_BASE}/events/log`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(eventData)
    });
    
    if (!response.ok) {
      throw new Error('Failed to log event');
    }
    */
    
    console.log('Event logged:', eventData);
  } catch (error) {
    console.error('Event logging error:', error);
  }
}

// Start face detection using TensorFlow BlazeFace
async function startFaceDetection() {
  const video = document.getElementById('webcam-preview');
  
  logEvent('info', 'Loading face detection model...');
  document.getElementById('cameraStatusText').textContent = 'Loading AI model...';

  try {
    // Load BlazeFace model
    const model = await blazeface.load();
    logEvent('info', 'Face detection active');
    document.getElementById('cameraStatusText').textContent = 'Face detection active';

    faceDetectionInterval = setInterval(async () => {
      try {
        // --- Darkness check (camera covered) ---
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 160;
        canvas.height = 120;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let brightnessSum = 0;
        for (let i = 0; i < frame.data.length; i += 4) {
          brightnessSum += (frame.data[i] + frame.data[i+1] + frame.data[i+2]) / 3;
        }
        const avgBrightness = brightnessSum / (canvas.width * canvas.height);

        if (avgBrightness < 15) {
          // Camera is covered / too dark
          document.getElementById('cameraStatusText').textContent = '⚠️ Camera covered!';
          document.getElementById('cameraStatus').style.background = '#ef4444';
          handleViolation('Camera covered', 'Your camera is covered. Please uncover it immediately.');
          logEvent('danger', 'Camera covered detected');
          sendEventToBackend('CAMERA_COVERED', 'Camera appears to be covered');
          return;
        }

        // --- Face detection ---
        const predictions = await model.estimateFaces(video, false);

        if (predictions.length === 0) {
          // No face in camera — immediate warning every 2 seconds
          document.getElementById('cameraStatusText').textContent = '⚠️ No face detected!';
          document.getElementById('cameraStatus').classList.remove('active');
          document.getElementById('cameraStatus').style.background = '#ef4444';
          handleViolation('Face not detected', 'No face detected in camera. Please stay visible in front of the camera.');
          logEvent('danger', 'No face detected in camera');
          sendEventToBackend('NO_FACE_DETECTED', 'No face visible in camera');

        } else if (predictions.length === 1) {
          // Normal — one face
          document.getElementById('cameraStatusText').textContent = '✅ Face detected';
          document.getElementById('cameraStatus').classList.add('active');
          document.getElementById('cameraStatus').style.background = '#22c55e';

        } else {
          // Multiple faces — immediate warning
          document.getElementById('cameraStatusText').textContent = `⚠️ ${predictions.length} faces detected!`;
          document.getElementById('cameraStatus').style.background = '#f59e0b';
          handleViolation('Multiple faces detected', `${predictions.length} people detected in camera. Only you should be visible.`);
          logEvent('danger', `Multiple faces: ${predictions.length}`);
          sendEventToBackend('MULTIPLE_FACES', `${predictions.length} faces detected`);
        }

      } catch (err) {
        console.error('Face detection error:', err);
      }
    }, 2000); // Check every 2 seconds

  } catch (err) {
    console.error('Failed to load face model, using motion detection:', err);
    logEvent('info', 'Face detection fallback: motion mode');
    startMotionDetection();
  }
}

// Fallback: Motion detection (when FaceDetector API not available)
async function startMotionDetection() {
  const video = document.getElementById('webcam-preview');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  canvas.width = 160;
  canvas.height = 120;
  
  let previousFrame = null;
  let noMotionCount = 0;
  let darkFrameCount = 0;
  
  faceDetectionInterval = setInterval(async () => {
    try {
      // Draw current frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const currentFrame = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // --- Darkness detection (camera covered) ---
      let brightnessSum = 0;
      for (let i = 0; i < currentFrame.data.length; i += 4) {
        brightnessSum += (currentFrame.data[i] + currentFrame.data[i+1] + currentFrame.data[i+2]) / 3;
      }
      const avgBrightness = brightnessSum / (canvas.width * canvas.height);

      if (avgBrightness < 15) {
        // Very dark — camera likely covered
        darkFrameCount++;
        document.getElementById('cameraStatusText').textContent = 'Camera covered!';
        document.getElementById('cameraStatus').style.background = '#ef4444';

        if (darkFrameCount >= 2) { // 4 seconds of darkness
          handleViolation('Camera covered', 'Your camera appears to be covered. Please uncover it.');
          logEvent('danger', 'Camera covered detected');
          await sendEventToBackend('CAMERA_COVERED', 'Camera appears to be covered');
          darkFrameCount = 0;
        }
        previousFrame = currentFrame;
        return;
      } else {
        darkFrameCount = 0;
      }

      if (previousFrame) {
        // Calculate difference between frames (motion detection)
        let diffSum = 0;
        for (let i = 0; i < currentFrame.data.length; i += 4) {
          const diff = Math.abs(currentFrame.data[i] - previousFrame.data[i]);
          diffSum += diff;
        }
        
        const avgDiff = diffSum / (canvas.width * canvas.height);
        
        if (avgDiff < 5) {
          // Very little motion - possibly no one in front of camera
          noMotionCount++;
          
          if (noMotionCount >= 4) { // 8 seconds of no motion
            handleViolation(
              'No movement detected', 
              'Please ensure you are visible and present in front of the camera'
            );
            logEvent('warning', 'No movement detected in camera');
            await sendEventToBackend('NO_MOVEMENT', 'No movement detected in camera');
            noMotionCount = 0;
          }
          
          document.getElementById('cameraStatusText').textContent = 'No movement detected';
          document.getElementById('cameraStatus').style.background = '#f59e0b';
          
        } else {
          // Motion detected - someone is there
          noMotionCount = 0;
          document.getElementById('cameraStatusText').textContent = 'Recording';
          document.getElementById('cameraStatus').classList.add('active');
          document.getElementById('cameraStatus').style.background = '#22c55e';
        }
      }
      
      previousFrame = currentFrame;
      
    } catch (error) {
      console.error('Motion detection error:', error);
    }
  }, 2000); // Check every 2 seconds
}

// Stop face detection
function stopFaceDetection() {
  if (faceDetectionInterval) {
    clearInterval(faceDetectionInterval);
    faceDetectionInterval = null;
    logEvent('info', 'Face detection stopped');
  }
}
