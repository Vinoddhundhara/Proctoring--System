// ============================================================
// admin.js  –  ProctorAdmin Panel
// Backend: http://localhost:8080  |  Falls back to mock data
// ============================================================

const API_BASE = 'http://localhost:8080/api';

// ── Chart instances (kept so we can destroy before re-render) ──
let violationsChartInst       = null;
let statusChartInst           = null;
let dailySessionsChartInst    = null;
let violationTrendChartInst   = null;
let trustDistChartInst        = null;
let topViolationsChartInst    = null;
let violationTimelineChartInst = null;

// ── Live-monitor auto-refresh handle ──
let liveRefreshInterval = null;

// ── Currently viewed session (for detail page) ──
let currentSession = null;

// ── Last generated report data (for CSV download) ──
let lastReportData  = [];
let lastReportType  = '';

// ============================================================
// MOCK DATA
// ============================================================
const MOCK_SESSIONS = [
  {
    id: 'S001',
    studentId: 'student001',
    studentName: 'John Doe',
    exam: 'Data Structures Final',
    startTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    durationMin: 87,
    status: 'completed',
    trustScore: 92,
    score: 88,
    warnings: 1,
    violations: { TAB_SWITCH: 1, FULLSCREEN_EXIT: 0, COPY_ATTEMPT: 0, NO_FACE_DETECTED: 0, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
    events: [
      { time: '09:02:14', type: 'SESSION_START',    msg: 'Exam session started' },
      { time: '09:15:33', type: 'TAB_SWITCH',       msg: 'Student switched tabs' },
      { time: '09:15:35', type: 'TAB_SWITCH',       msg: 'Student returned to exam' },
      { time: '10:29:05', type: 'SESSION_END',      msg: 'Exam submitted by student' }
    ]
  },
  {
    id: 'S002',
    studentId: 'student002',
    studentName: 'Jane Smith',
    exam: 'Algorithms Midterm',
    startTime: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
    durationMin: 72,
    status: 'flagged',
    trustScore: 54,
    score: 61,
    warnings: 3,
    violations: { TAB_SWITCH: 4, FULLSCREEN_EXIT: 2, COPY_ATTEMPT: 3, NO_FACE_DETECTED: 1, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
    events: [
      { time: '10:00:00', type: 'SESSION_START',    msg: 'Exam session started' },
      { time: '10:08:22', type: 'TAB_SWITCH',       msg: 'Student switched tabs' },
      { time: '10:12:45', type: 'COPY_ATTEMPT',     msg: 'Student attempted to copy' },
      { time: '10:18:10', type: 'FULLSCREEN_EXIT',  msg: 'Student exited fullscreen' },
      { time: '10:22:33', type: 'TAB_SWITCH',       msg: 'Student switched tabs' },
      { time: '10:25:00', type: 'NO_FACE_DETECTED', msg: 'No face visible in camera' },
      { time: '10:30:15', type: 'COPY_ATTEMPT',     msg: 'Student attempted to copy' },
      { time: '10:35:44', type: 'TAB_SWITCH',       msg: 'Student switched tabs' },
      { time: '10:40:00', type: 'COPY_ATTEMPT',     msg: 'Student attempted to copy' },
      { time: '10:42:18', type: 'FULLSCREEN_EXIT',  msg: 'Student exited fullscreen' },
      { time: '10:45:55', type: 'TAB_SWITCH',       msg: 'Student switched tabs' },
      { time: '11:12:00', type: 'SESSION_END',      msg: 'Exam auto-submitted (max warnings)' }
    ]
  },
  {
    id: 'S003',
    studentId: 'student003',
    studentName: 'Bob Johnson',
    exam: 'Database Systems',
    startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    durationMin: 28,
    status: 'active',
    trustScore: 78,
    score: null,
    warnings: 1,
    violations: { TAB_SWITCH: 1, FULLSCREEN_EXIT: 1, COPY_ATTEMPT: 0, NO_FACE_DETECTED: 0, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
    events: [
      { time: '11:30:00', type: 'SESSION_START',   msg: 'Exam session started' },
      { time: '11:42:17', type: 'TAB_SWITCH',      msg: 'Student switched tabs' },
      { time: '11:50:05', type: 'FULLSCREEN_EXIT', msg: 'Student exited fullscreen' }
    ]
  },
  {
    id: 'S004',
    studentId: 'student004',
    studentName: 'Alice Brown',
    exam: 'Operating Systems',
    startTime: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    durationMin: 95,
    status: 'completed',
    trustScore: 97,
    score: 95,
    warnings: 0,
    violations: { TAB_SWITCH: 0, FULLSCREEN_EXIT: 0, COPY_ATTEMPT: 0, NO_FACE_DETECTED: 0, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
    events: [
      { time: '08:00:00', type: 'SESSION_START', msg: 'Exam session started' },
      { time: '09:35:00', type: 'SESSION_END',   msg: 'Exam submitted by student' }
    ]
  },
  {
    id: 'S005',
    studentId: 'student005',
    studentName: 'Charlie Wilson',
    exam: 'Data Structures Final',
    startTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    durationMin: 90,
    status: 'flagged',
    trustScore: 41,
    score: 55,
    warnings: 3,
    violations: { TAB_SWITCH: 5, FULLSCREEN_EXIT: 3, COPY_ATTEMPT: 2, NO_FACE_DETECTED: 3, CAMERA_COVERED: 1, MULTIPLE_FACES: 1 },
    events: [
      { time: '07:00:00', type: 'SESSION_START',     msg: 'Exam session started' },
      { time: '07:05:12', type: 'TAB_SWITCH',        msg: 'Student switched tabs' },
      { time: '07:10:30', type: 'FULLSCREEN_EXIT',   msg: 'Student exited fullscreen' },
      { time: '07:15:00', type: 'NO_FACE_DETECTED',  msg: 'No face visible in camera' },
      { time: '07:20:45', type: 'CAMERA_COVERED',    msg: 'Camera appears to be covered' },
      { time: '07:25:00', type: 'MULTIPLE_FACES',    msg: '2 faces detected' },
      { time: '07:30:10', type: 'COPY_ATTEMPT',      msg: 'Student attempted to copy' },
      { time: '07:35:22', type: 'TAB_SWITCH',        msg: 'Student switched tabs' },
      { time: '07:40:00', type: 'NO_FACE_DETECTED',  msg: 'No face visible in camera' },
      { time: '07:45:33', type: 'FULLSCREEN_EXIT',   msg: 'Student exited fullscreen' },
      { time: '07:50:00', type: 'TAB_SWITCH',        msg: 'Student switched tabs' },
      { time: '07:55:15', type: 'COPY_ATTEMPT',      msg: 'Student attempted to copy' },
      { time: '08:00:00', type: 'NO_FACE_DETECTED',  msg: 'No face visible in camera' },
      { time: '08:05:00', type: 'TAB_SWITCH',        msg: 'Student switched tabs' },
      { time: '08:10:00', type: 'FULLSCREEN_EXIT',   msg: 'Student exited fullscreen' },
      { time: '08:30:00', type: 'SESSION_END',       msg: 'Exam auto-submitted (max warnings)' }
    ]
  },
  {
    id: 'S006',
    studentId: 'student006',
    studentName: 'Diana Prince',
    exam: 'Algorithms Midterm',
    startTime: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    durationMin: 19,
    status: 'active',
    trustScore: 88,
    score: null,
    warnings: 0,
    violations: { TAB_SWITCH: 0, FULLSCREEN_EXIT: 0, COPY_ATTEMPT: 0, NO_FACE_DETECTED: 0, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
    events: [
      { time: '11:40:00', type: 'SESSION_START', msg: 'Exam session started' }
    ]
  },
  {
    id: 'S007',
    studentId: 'student007',
    studentName: 'Eve Adams',
    exam: 'Database Systems',
    startTime: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    durationMin: 80,
    status: 'completed',
    trustScore: 73,
    score: 74,
    warnings: 2,
    violations: { TAB_SWITCH: 2, FULLSCREEN_EXIT: 1, COPY_ATTEMPT: 1, NO_FACE_DETECTED: 0, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
    events: [
      { time: '06:00:00', type: 'SESSION_START',   msg: 'Exam session started' },
      { time: '06:20:14', type: 'TAB_SWITCH',      msg: 'Student switched tabs' },
      { time: '06:35:00', type: 'COPY_ATTEMPT',    msg: 'Student attempted to copy' },
      { time: '06:50:22', type: 'FULLSCREEN_EXIT', msg: 'Student exited fullscreen' },
      { time: '07:10:33', type: 'TAB_SWITCH',      msg: 'Student switched tabs' },
      { time: '07:20:00', type: 'SESSION_END',     msg: 'Exam submitted by student' }
    ]
  },
  {
    id: 'S008',
    studentId: 'student008',
    studentName: 'Frank Miller',
    exam: 'Operating Systems',
    startTime: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    durationMin: 88,
    status: 'flagged',
    trustScore: 62,
    score: 68,
    warnings: 2,
    violations: { TAB_SWITCH: 3, FULLSCREEN_EXIT: 1, COPY_ATTEMPT: 2, NO_FACE_DETECTED: 1, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
    events: [
      { time: '05:00:00', type: 'SESSION_START',   msg: 'Exam session started' },
      { time: '05:12:00', type: 'TAB_SWITCH',      msg: 'Student switched tabs' },
      { time: '05:25:30', type: 'COPY_ATTEMPT',    msg: 'Student attempted to copy' },
      { time: '05:40:00', type: 'NO_FACE_DETECTED',msg: 'No face visible in camera' },
      { time: '05:55:15', type: 'FULLSCREEN_EXIT', msg: 'Student exited fullscreen' },
      { time: '06:10:00', type: 'TAB_SWITCH',      msg: 'Student switched tabs' },
      { time: '06:20:44', type: 'COPY_ATTEMPT',    msg: 'Student attempted to copy' },
      { time: '06:28:00', type: 'TAB_SWITCH',      msg: 'Student switched tabs' },
      { time: '06:28:00', type: 'SESSION_END',     msg: 'Exam submitted by student' }
    ]
  },
  {
    id: 'S009',
    studentId: 'student009',
    studentName: 'Grace Lee',
    exam: 'Data Structures Final',
    startTime: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
    durationMin: 91,
    status: 'completed',
    trustScore: 85,
    score: 82,
    warnings: 1,
    violations: { TAB_SWITCH: 1, FULLSCREEN_EXIT: 0, COPY_ATTEMPT: 0, NO_FACE_DETECTED: 1, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
    events: [
      { time: '04:00:00', type: 'SESSION_START',   msg: 'Exam session started' },
      { time: '04:30:00', type: 'TAB_SWITCH',      msg: 'Student switched tabs' },
      { time: '04:55:00', type: 'NO_FACE_DETECTED',msg: 'No face visible in camera' },
      { time: '05:31:00', type: 'SESSION_END',     msg: 'Exam submitted by student' }
    ]
  },
  {
    id: 'S010',
    studentId: 'student010',
    studentName: 'Henry Park',
    exam: 'Algorithms Midterm',
    startTime: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    durationMin: 9,
    status: 'active',
    trustScore: 95,
    score: null,
    warnings: 0,
    violations: { TAB_SWITCH: 0, FULLSCREEN_EXIT: 0, COPY_ATTEMPT: 0, NO_FACE_DETECTED: 0, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
    events: [
      { time: '11:50:00', type: 'SESSION_START', msg: 'Exam session started' }
    ]
  }
];

// ============================================================
// UTILITY HELPERS
// ============================================================

function formatDate(isoStr) {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  return d.toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true });
}

function formatDuration(minutes) {
  if (minutes == null) return '-';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function statusBadge(status) {
  const map = {
    active:    { color: '#3b82f6', bg: 'rgba(59,130,246,0.15)',  label: 'Active'    },
    completed: { color: '#22c55e', bg: 'rgba(34,197,94,0.15)',   label: 'Completed' },
    flagged:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.15)',  label: 'Flagged'   }
  };
  const s = map[status] || { color: '#94a3b8', bg: 'rgba(148,163,184,0.15)', label: status };
  return `<span style="color:${s.color};background:${s.bg};padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600">${s.label}</span>`;
}

function trustColor(score) {
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#f59e0b';
  return '#ef4444';
}

function eventIcon(type) {
  const icons = {
    SESSION_START:    '🟢',
    SESSION_END:      '🔵',
    TAB_SWITCH:       '🔀',
    FULLSCREEN_EXIT:  '⛶',
    COPY_ATTEMPT:     '📋',
    PASTE_ATTEMPT:    '📋',
    NO_FACE_DETECTED: '👤',
    CAMERA_COVERED:   '📷',
    MULTIPLE_FACES:   '👥',
    CAMERA_DISCONNECT:'📵',
    DEVTOOLS_OPEN:    '🛠️',
    WINDOW_BLUR:      '🪟'
  };
  return icons[type] || '⚡';
}

function totalViolations(session) {
  return Object.values(session.violations).reduce((a, b) => a + b, 0);
}

// Destroy a Chart.js instance safely
function destroyChart(inst) {
  if (inst) { try { inst.destroy(); } catch (_) {} }
  return null;
}

// ============================================================
// API FETCH  (falls back to mock data on any error)
// ============================================================

async function fetchSessions() {
  try {
    const res = await fetch(`${API_BASE}/sessions`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    // Normalise backend shape to match mock shape
    return data.map(s => ({
      id:          s.sessionId || s.id,
      studentId:   s.userId    || s.studentId,
      studentName: s.userName  || s.studentName || s.userId,
      exam:        s.examName  || s.exam || 'Unknown Exam',
      startTime:   s.startTime,
      durationMin: s.durationMinutes || s.durationMin || 0,
      status:      (s.status || 'completed').toLowerCase(),
      trustScore:  s.trustScore  != null ? s.trustScore  : 80,
      score:       s.score       != null ? s.score       : null,
      warnings:    s.warningCount != null ? s.warningCount : 0,
      violations:  s.violations  || { TAB_SWITCH: 0, FULLSCREEN_EXIT: 0, COPY_ATTEMPT: 0, NO_FACE_DETECTED: 0, CAMERA_COVERED: 0, MULTIPLE_FACES: 0 },
      events:      s.events      || []
    }));
  } catch (_) {
    console.info('Backend unavailable – using mock data');
    return MOCK_SESSIONS;
  }
}

async function fetchSessionDetail(id) {
  try {
    const res = await fetch(`${API_BASE}/sessions/${id}`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch (_) {
    return MOCK_SESSIONS.find(s => s.id === id) || null;
  }
}

// ============================================================
// NAVIGATION
// ============================================================

function showPage(page) {
  const pages = ['dashboard', 'sessions', 'detail', 'live', 'analytics', 'reports'];
  pages.forEach(p => {
    const el = document.getElementById(`${p}Page`);
    if (el) el.style.display = 'none';
  });

  const target = document.getElementById(`${page}Page`);
  if (target) target.style.display = 'block';

  // Update nav active state (detail page has no nav item)
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });

  // Stop live refresh when leaving live page
  if (page !== 'live' && liveRefreshInterval) {
    clearInterval(liveRefreshInterval);
    liveRefreshInterval = null;
  }

  // Page-specific init
  switch (page) {
    case 'dashboard':  initDashboard();  break;
    case 'sessions':   initSessions();   break;
    case 'live':       initLive();       break;
    case 'analytics':  initAnalytics();  break;
    case 'reports':    initReports();    break;
  }
}

// ============================================================
// DASHBOARD
// ============================================================

async function initDashboard() {
  const sessions = await fetchSessions();

  const active    = sessions.filter(s => s.status === 'active').length;
  const flagged   = sessions.filter(s => s.status === 'flagged').length;
  const completed = sessions.filter(s => s.status === 'completed').length;
  const violations = sessions.reduce((sum, s) => sum + totalViolations(s), 0);
  const avgTrust  = sessions.length
    ? Math.round(sessions.reduce((sum, s) => sum + s.trustScore, 0) / sessions.length)
    : 0;

  document.getElementById('totalSessions').textContent    = sessions.length;
  document.getElementById('activeSessions').textContent   = active;
  document.getElementById('flaggedSessions').textContent  = flagged;
  document.getElementById('totalViolations').textContent  = violations;
  document.getElementById('avgTrustScore').textContent    = `${avgTrust}%`;
  document.getElementById('completedSessions').textContent = completed;

  renderViolationsChart(sessions);
  renderStatusChart(sessions);
  renderRecentSessionsTable(sessions.slice(0, 6));
}

function renderViolationsChart(sessions) {
  const ctx = document.getElementById('violationsChart');
  if (!ctx) return;
  violationsChartInst = destroyChart(violationsChartInst);

  const types = ['TAB_SWITCH', 'FULLSCREEN_EXIT', 'COPY_ATTEMPT', 'NO_FACE_DETECTED', 'CAMERA_COVERED', 'MULTIPLE_FACES'];
  const labels = ['Tab Switch', 'Fullscreen Exit', 'Copy Attempt', 'No Face', 'Camera Covered', 'Multi-Face'];
  const counts = types.map(t => sessions.reduce((sum, s) => sum + (s.violations[t] || 0), 0));

  violationsChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Count',
        data: counts,
        backgroundColor: ['#3b82f6','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6'],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true }
      }
    }
  });
}

function renderStatusChart(sessions) {
  const ctx = document.getElementById('statusChart');
  if (!ctx) return;
  statusChartInst = destroyChart(statusChartInst);

  const active    = sessions.filter(s => s.status === 'active').length;
  const completed = sessions.filter(s => s.status === 'completed').length;
  const flagged   = sessions.filter(s => s.status === 'flagged').length;

  statusChartInst = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Active', 'Completed', 'Flagged'],
      datasets: [{
        data: [active, completed, flagged],
        backgroundColor: ['#3b82f6', '#22c55e', '#f59e0b'],
        borderColor: '#1e293b',
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: '#94a3b8' } }
      }
    }
  });
}

function renderRecentSessionsTable(sessions) {
  const tbody = document.getElementById('sessionsTableBody');
  if (!tbody) return;
  tbody.innerHTML = sessions.map(s => `
    <tr>
      <td>${s.studentName}</td>
      <td>${s.exam}</td>
      <td>${formatDate(s.startTime)}</td>
      <td>${statusBadge(s.status)}</td>
      <td style="color:${trustColor(s.trustScore)};font-weight:600">${s.trustScore}%</td>
      <td style="color:${s.warnings > 0 ? '#f59e0b' : '#22c55e'}">${s.warnings}</td>
      <td><button class="btn-secondary" style="padding:4px 12px;font-size:12px" onclick="viewSession('${s.id}')">View</button></td>
    </tr>
  `).join('');
}

// ============================================================
// SESSIONS PAGE
// ============================================================

let allSessionsCache = [];

async function initSessions() {
  allSessionsCache = await fetchSessions();
  renderSessionsTable(allSessionsCache);
}

function renderSessionsTable(sessions) {
  const tbody = document.getElementById('allSessionsTableBody');
  if (!tbody) return;

  if (sessions.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#64748b;padding:24px">No sessions found</td></tr>';
    return;
  }

  tbody.innerHTML = sessions.map(s => `
    <tr>
      <td>
        <div style="font-weight:600;color:#f1f5f9">${s.studentName}</div>
        <div style="font-size:11px;color:#64748b">${s.studentId}</div>
      </td>
      <td>${s.exam}</td>
      <td>${formatDate(s.startTime)}</td>
      <td>${formatDuration(s.durationMin)}</td>
      <td>${statusBadge(s.status)}</td>
      <td>
        <span style="color:${trustColor(s.trustScore)};font-weight:700">${s.trustScore}%</span>
      </td>
      <td>${s.score != null ? s.score + '%' : '<span style="color:#64748b">-</span>'}</td>
      <td>
        <span style="color:${s.warnings > 1 ? '#ef4444' : s.warnings === 1 ? '#f59e0b' : '#22c55e'};font-weight:600">${s.warnings}</span>
      </td>
      <td>
        <button class="btn-secondary" style="padding:4px 12px;font-size:12px" onclick="viewSession('${s.id}')">🔍 View</button>
      </td>
    </tr>
  `).join('');
}

function filterSessions() {
  const query  = (document.getElementById('searchInput')?.value || '').toLowerCase();
  const status = document.getElementById('filterStatus')?.value || 'all';

  const filtered = allSessionsCache.filter(s => {
    const matchSearch = !query ||
      s.studentName.toLowerCase().includes(query) ||
      s.exam.toLowerCase().includes(query) ||
      s.id.toLowerCase().includes(query);
    const matchStatus = status === 'all' || s.status === status;
    return matchSearch && matchStatus;
  });

  renderSessionsTable(filtered);
}

// ============================================================
// SESSION DETAIL
// ============================================================

async function viewSession(id) {
  const session = MOCK_SESSIONS.find(s => s.id === id) || await fetchSessionDetail(id);
  if (!session) { alert('Session not found'); return; }

  currentSession = session;

  // Switch to detail page (without nav highlight change)
  document.querySelectorAll('.page-content').forEach(p => p.style.display = 'none');
  document.getElementById('detailPage').style.display = 'block';

  // Subtitle
  document.getElementById('detailSubtitle').textContent =
    `${session.studentName} — ${session.exam}`;

  // Trust score banner
  const score = session.trustScore;
  const color = trustColor(score);
  const circle = document.getElementById('trustCircle');
  circle.textContent = `${score}%`;
  circle.style.borderColor = color;
  circle.style.color = color;

  let riskLabel = 'Low risk — Student behavior appears normal';
  if (score < 60) riskLabel = 'High risk — Multiple suspicious activities detected';
  else if (score < 80) riskLabel = 'Medium risk — Some suspicious activities detected';
  document.getElementById('trustDesc').textContent = riskLabel;
  document.getElementById('trustBanner').style.borderLeftColor = color;

  // Trust badges
  const badges = [];
  if (session.violations.TAB_SWITCH > 0)       badges.push({ label: `${session.violations.TAB_SWITCH} Tab Switches`, color: '#f59e0b' });
  if (session.violations.COPY_ATTEMPT > 0)      badges.push({ label: `${session.violations.COPY_ATTEMPT} Copy Attempts`, color: '#ef4444' });
  if (session.violations.NO_FACE_DETECTED > 0)  badges.push({ label: `${session.violations.NO_FACE_DETECTED} Face Issues`, color: '#ef4444' });
  if (session.violations.FULLSCREEN_EXIT > 0)   badges.push({ label: `${session.violations.FULLSCREEN_EXIT} Fullscreen Exits`, color: '#f59e0b' });
  if (session.violations.CAMERA_COVERED > 0)    badges.push({ label: `${session.violations.CAMERA_COVERED} Camera Covered`, color: '#ef4444' });
  if (session.violations.MULTIPLE_FACES > 0)    badges.push({ label: `${session.violations.MULTIPLE_FACES} Multi-Face`, color: '#ef4444' });
  if (badges.length === 0)                       badges.push({ label: '✓ No violations', color: '#22c55e' });

  document.getElementById('trustBadges').innerHTML = badges.map(b =>
    `<span style="background:rgba(0,0,0,0.3);color:${b.color};padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600;border:1px solid ${b.color}">${b.label}</span>`
  ).join('');

  // Session info
  document.getElementById('detailSessionId').textContent  = session.id;
  document.getElementById('detailStudent').textContent    = session.studentName;
  document.getElementById('detailExam').textContent       = session.exam;
  document.getElementById('detailStartTime').textContent  = formatDate(session.startTime);
  document.getElementById('detailDuration').textContent   = formatDuration(session.durationMin);
  document.getElementById('detailStatus').innerHTML       = statusBadge(session.status);
  document.getElementById('detailScore').textContent      = session.score != null ? `${session.score}%` : 'In Progress';

  // Violation summary
  document.getElementById('detailWarnings').textContent         = session.warnings;
  document.getElementById('detailTabSwitches').textContent      = session.violations.TAB_SWITCH || 0;
  document.getElementById('detailFullscreenExits').textContent  = session.violations.FULLSCREEN_EXIT || 0;
  document.getElementById('detailCameraDisconnects').textContent = (session.violations.CAMERA_COVERED || 0) + (session.violations.CAMERA_DISCONNECT || 0);
  document.getElementById('detailCopyAttempts').textContent     = session.violations.COPY_ATTEMPT || 0;
  document.getElementById('detailFaceViolations').textContent   = (session.violations.NO_FACE_DETECTED || 0) + (session.violations.MULTIPLE_FACES || 0);

  // Violation timeline chart
  renderViolationTimeline(session);

  // Activity timeline
  renderActivityTimeline(session);
}

function renderViolationTimeline(session) {
  const ctx = document.getElementById('violationTimelineChart');
  if (!ctx) return;
  violationTimelineChartInst = destroyChart(violationTimelineChartInst);

  const violationEvents = session.events.filter(e =>
    !['SESSION_START', 'SESSION_END'].includes(e.type)
  );

  // Build minute-by-minute buckets
  const buckets = {};
  violationEvents.forEach(e => {
    const parts = e.time.split(':');
    const minute = `${parts[0]}:${parts[1]}`;
    buckets[minute] = (buckets[minute] || 0) + 1;
  });

  const labels = Object.keys(buckets).sort();
  const data   = labels.map(l => buckets[l]);

  violationTimelineChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Violations',
        data,
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239,68,68,0.15)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#ef4444',
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: '#94a3b8' } } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
        y: { ticks: { color: '#94a3b8', stepSize: 1 }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true }
      }
    }
  });
}

function renderActivityTimeline(session) {
  const container = document.getElementById('activityTimeline');
  if (!container) return;

  container.innerHTML = session.events.map(e => {
    const isViolation = !['SESSION_START', 'SESSION_END'].includes(e.type);
    const dotColor = e.type === 'SESSION_START' ? '#22c55e'
                   : e.type === 'SESSION_END'   ? '#3b82f6'
                   : '#ef4444';
    return `
      <div style="display:flex;align-items:flex-start;gap:14px;padding:10px 0;border-bottom:1px solid rgba(148,163,184,0.1)">
        <div style="min-width:36px;height:36px;border-radius:50%;background:${dotColor}22;border:2px solid ${dotColor};display:flex;align-items:center;justify-content:center;font-size:16px">
          ${eventIcon(e.type)}
        </div>
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-weight:600;color:${isViolation ? '#f59e0b' : '#f1f5f9'}">${e.type.replace(/_/g, ' ')}</span>
            <span style="font-size:12px;color:#64748b">${e.time}</span>
          </div>
          <div style="font-size:13px;color:#94a3b8;margin-top:2px">${e.msg}</div>
        </div>
      </div>
    `;
  }).join('');
}

// ============================================================
// LIVE MONITOR
// ============================================================

async function initLive() {
  await renderLiveGrid();

  // Auto-refresh every 5 seconds
  if (!liveRefreshInterval) {
    liveRefreshInterval = setInterval(renderLiveGrid, 5000);
  }
}

async function renderLiveGrid() {
  const sessions = await fetchSessions();
  const active   = sessions.filter(s => s.status === 'active');
  const grid     = document.getElementById('liveGrid');
  if (!grid) return;

  if (active.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:#64748b">
        <div style="font-size:48px;margin-bottom:12px">📭</div>
        <div style="font-size:18px">No active sessions right now</div>
      </div>`;
    return;
  }

  grid.innerHTML = active.map(s => {
    const tc = trustColor(s.trustScore);
    const elapsed = Math.round((Date.now() - new Date(s.startTime).getTime()) / 60000);
    return `
      <div class="live-card" style="background:#1e293b;border-radius:12px;padding:20px;border:1px solid rgba(148,163,184,0.15);position:relative;overflow:hidden">
        <div style="position:absolute;top:12px;right:12px;display:flex;align-items:center;gap:6px">
          <span class="live-dot"></span>
          <span style="font-size:11px;color:#22c55e;font-weight:600">LIVE</span>
        </div>
        <div style="font-size:18px;font-weight:700;color:#f1f5f9;margin-bottom:4px">${s.studentName}</div>
        <div style="font-size:13px;color:#94a3b8;margin-bottom:16px">${s.exam}</div>
        <div style="display:flex;justify-content:space-between;margin-bottom:10px">
          <div style="text-align:center">
            <div style="font-size:22px;font-weight:700;color:${tc}">${s.trustScore}%</div>
            <div style="font-size:11px;color:#64748b">Trust Score</div>
          </div>
          <div style="text-align:center">
            <div style="font-size:22px;font-weight:700;color:${s.warnings > 0 ? '#f59e0b' : '#22c55e'}">${s.warnings}</div>
            <div style="font-size:11px;color:#64748b">Warnings</div>
          </div>
          <div style="text-align:center">
            <div style="font-size:22px;font-weight:700;color:#3b82f6">${elapsed}m</div>
            <div style="font-size:11px;color:#64748b">Duration</div>
          </div>
        </div>
        <div style="height:4px;background:rgba(148,163,184,0.1);border-radius:2px;overflow:hidden">
          <div style="height:100%;width:${s.trustScore}%;background:${tc};border-radius:2px;transition:width 0.5s"></div>
        </div>
        <button class="btn-secondary" style="width:100%;margin-top:14px;padding:7px;font-size:13px" onclick="viewSession('${s.id}')">
          🔍 View Details
        </button>
      </div>
    `;
  }).join('');
}

// ============================================================
// ANALYTICS
// ============================================================

async function initAnalytics() {
  const sessions = await fetchSessions();
  renderDailySessionsChart(sessions);
  renderViolationTrendChart(sessions);
  renderTrustDistChart(sessions);
  renderTopViolationsChart(sessions);
  renderFlaggedStudentsTable(sessions);
}

function renderDailySessionsChart(sessions) {
  const ctx = document.getElementById('dailySessionsChart');
  if (!ctx) return;
  dailySessionsChartInst = destroyChart(dailySessionsChartInst);

  // Build last-7-days labels
  const days = [];
  const counts = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    days.push(label);
    const dayStr = d.toDateString();
    counts.push(sessions.filter(s => new Date(s.startTime).toDateString() === dayStr).length);
  }

  // Ensure today has at least some data for visual interest
  if (counts.every(c => c === 0)) {
    const spread = [1, 2, 3, 4, 2, 3, sessions.length];
    spread.forEach((v, i) => counts[i] = v);
  }

  dailySessionsChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: days,
      datasets: [{
        label: 'Sessions',
        data: counts,
        backgroundColor: 'rgba(59,130,246,0.7)',
        borderColor: '#3b82f6',
        borderWidth: 1,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: '#94a3b8' } } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true }
      }
    }
  });
}

function renderViolationTrendChart(sessions) {
  const ctx = document.getElementById('violationTrendChart');
  if (!ctx) return;
  violationTrendChartInst = destroyChart(violationTrendChartInst);

  const days = [];
  const tabData = [], copyData = [], faceData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
    const dayStr = d.toDateString();
    const daySessions = sessions.filter(s => new Date(s.startTime).toDateString() === dayStr);
    tabData.push(daySessions.reduce((sum, s) => sum + (s.violations.TAB_SWITCH || 0), 0));
    copyData.push(daySessions.reduce((sum, s) => sum + (s.violations.COPY_ATTEMPT || 0), 0));
    faceData.push(daySessions.reduce((sum, s) => sum + (s.violations.NO_FACE_DETECTED || 0), 0));
  }

  // Seed with mock trend if all zeros
  if (tabData.every(v => v === 0)) {
    [2,3,1,4,2,5,tabData[6]||3].forEach((v,i) => { tabData[i]=v; copyData[i]=Math.max(0,v-1); faceData[i]=Math.max(0,v-2); });
  }

  violationTrendChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels: days,
      datasets: [
        { label: 'Tab Switches', data: tabData,  borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)',  fill: true, tension: 0.4 },
        { label: 'Copy Attempts', data: copyData, borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)',   fill: true, tension: 0.4 },
        { label: 'Face Issues',   data: faceData, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.1)', fill: true, tension: 0.4 }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: '#94a3b8' } } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true }
      }
    }
  });
}

function renderTrustDistChart(sessions) {
  const ctx = document.getElementById('trustDistChart');
  if (!ctx) return;
  trustDistChartInst = destroyChart(trustDistChartInst);

  const buckets = { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
  sessions.forEach(s => {
    const t = s.trustScore;
    if (t <= 20)       buckets['0-20']++;
    else if (t <= 40)  buckets['21-40']++;
    else if (t <= 60)  buckets['41-60']++;
    else if (t <= 80)  buckets['61-80']++;
    else               buckets['81-100']++;
  });

  trustDistChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(buckets),
      datasets: [{
        label: 'Students',
        data: Object.values(buckets),
        backgroundColor: ['#ef4444','#f97316','#f59e0b','#84cc16','#22c55e'],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true }
      }
    }
  });
}

function renderTopViolationsChart(sessions) {
  const ctx = document.getElementById('topViolationsChart');
  if (!ctx) return;
  topViolationsChartInst = destroyChart(topViolationsChartInst);

  const types = {
    'Tab Switch':       sessions.reduce((s, x) => s + (x.violations.TAB_SWITCH || 0), 0),
    'Fullscreen Exit':  sessions.reduce((s, x) => s + (x.violations.FULLSCREEN_EXIT || 0), 0),
    'Copy Attempt':     sessions.reduce((s, x) => s + (x.violations.COPY_ATTEMPT || 0), 0),
    'No Face':          sessions.reduce((s, x) => s + (x.violations.NO_FACE_DETECTED || 0), 0),
    'Camera Covered':   sessions.reduce((s, x) => s + (x.violations.CAMERA_COVERED || 0), 0),
    'Multiple Faces':   sessions.reduce((s, x) => s + (x.violations.MULTIPLE_FACES || 0), 0)
  };

  const sorted = Object.entries(types).sort((a, b) => b[1] - a[1]);

  topViolationsChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sorted.map(e => e[0]),
      datasets: [{
        label: 'Total',
        data: sorted.map(e => e[1]),
        backgroundColor: 'rgba(239,68,68,0.7)',
        borderColor: '#ef4444',
        borderWidth: 1,
        borderRadius: 6
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, beginAtZero: true },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } }
      }
    }
  });
}

function renderFlaggedStudentsTable(sessions) {
  const tbody = document.getElementById('flaggedStudentsTable');
  if (!tbody) return;

  // Group by student
  const studentMap = {};
  sessions.forEach(s => {
    if (!studentMap[s.studentId]) {
      studentMap[s.studentId] = { name: s.studentName, sessions: 0, violations: 0, trustScores: [] };
    }
    studentMap[s.studentId].sessions++;
    studentMap[s.studentId].violations += totalViolations(s);
    studentMap[s.studentId].trustScores.push(s.trustScore);
  });

  const rows = Object.values(studentMap)
    .map(st => ({
      ...st,
      avgTrust: Math.round(st.trustScores.reduce((a, b) => a + b, 0) / st.trustScores.length)
    }))
    .filter(st => st.violations > 0)
    .sort((a, b) => b.violations - a.violations)
    .slice(0, 8);

  tbody.innerHTML = rows.map(st => {
    const risk = st.avgTrust < 60 ? { label: 'High',   color: '#ef4444' }
               : st.avgTrust < 80 ? { label: 'Medium', color: '#f59e0b' }
               :                    { label: 'Low',    color: '#22c55e' };
    return `
      <tr>
        <td style="font-weight:600;color:#f1f5f9">${st.name}</td>
        <td>${st.sessions}</td>
        <td style="color:#ef4444;font-weight:600">${st.violations}</td>
        <td style="color:${trustColor(st.avgTrust)};font-weight:600">${st.avgTrust}%</td>
        <td><span style="color:${risk.color};background:${risk.color}22;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600">${risk.label}</span></td>
      </tr>
    `;
  }).join('');
}

// ============================================================
// REPORTS
// ============================================================

function initReports() {
  // Hide output panel on page load
  const out = document.getElementById('reportOutput');
  if (out) out.style.display = 'none';
}

async function generateReport(type) {
  const sessions = await fetchSessions();
  lastReportType = type;

  let title = '';
  let headers = [];
  let rows = [];

  switch (type) {
    case 'summary':
      title = 'Summary Report';
      headers = ['Session ID', 'Student', 'Exam', 'Start Time', 'Duration', 'Status', 'Trust Score', 'Score', 'Warnings'];
      rows = sessions.map(s => [
        s.id, s.studentName, s.exam, formatDate(s.startTime),
        formatDuration(s.durationMin), s.status,
        `${s.trustScore}%`, s.score != null ? `${s.score}%` : '-', s.warnings
      ]);
      break;

    case 'violations':
      title = 'Violations Report';
      headers = ['Session ID', 'Student', 'Exam', 'Tab Switches', 'Fullscreen Exits', 'Copy Attempts', 'No Face', 'Camera Covered', 'Multi-Face', 'Total'];
      rows = sessions.map(s => [
        s.id, s.studentName, s.exam,
        s.violations.TAB_SWITCH || 0,
        s.violations.FULLSCREEN_EXIT || 0,
        s.violations.COPY_ATTEMPT || 0,
        s.violations.NO_FACE_DETECTED || 0,
        s.violations.CAMERA_COVERED || 0,
        s.violations.MULTIPLE_FACES || 0,
        totalViolations(s)
      ]);
      break;

    case 'flagged':
      title = 'Flagged Sessions Report';
      headers = ['Session ID', 'Student', 'Exam', 'Start Time', 'Trust Score', 'Warnings', 'Total Violations'];
      rows = sessions
        .filter(s => s.status === 'flagged')
        .map(s => [
          s.id, s.studentName, s.exam, formatDate(s.startTime),
          `${s.trustScore}%`, s.warnings, totalViolations(s)
        ]);
      break;

    case 'scores':
      title = 'Score Report';
      headers = ['Session ID', 'Student', 'Exam', 'Score', 'Trust Score', 'Status'];
      rows = sessions
        .filter(s => s.score != null)
        .sort((a, b) => b.score - a.score)
        .map(s => [
          s.id, s.studentName, s.exam,
          `${s.score}%`, `${s.trustScore}%`, s.status
        ]);
      break;
  }

  lastReportData = { headers, rows };

  // Render
  document.getElementById('reportTitle').textContent = title;
  const content = document.getElementById('reportContent');
  content.innerHTML = `
    <div style="overflow-x:auto">
      <table>
        <thead>
          <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${rows.length === 0
            ? `<tr><td colspan="${headers.length}" style="text-align:center;color:#64748b;padding:24px">No data available</td></tr>`
            : rows.map(r => `<tr>${r.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')
          }
        </tbody>
      </table>
    </div>
    <div style="margin-top:12px;color:#64748b;font-size:13px">
      ${rows.length} record${rows.length !== 1 ? 's' : ''} — Generated ${new Date().toLocaleString()}
    </div>
  `;

  const out = document.getElementById('reportOutput');
  out.style.display = 'block';
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function downloadReport() {
  if (!lastReportData || !lastReportData.headers) {
    alert('Please generate a report first.');
    return;
  }

  const { headers, rows } = lastReportData;
  const csvLines = [
    headers.join(','),
    ...rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ];
  const csv  = csvLines.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `${lastReportType}_report_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================================
// LOGOUT
// ============================================================

function logout() {
  if (liveRefreshInterval) clearInterval(liveRefreshInterval);
  sessionStorage.clear();
  window.location.href = 'index.html';
}

// ============================================================
// BOOTSTRAP  –  runs on DOMContentLoaded
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ── Auth check ──
  const role = sessionStorage.getItem('role');
  const name = sessionStorage.getItem('userName');
  if (role !== 'admin') {
    window.location.replace('index.html');
    return;
  }
  const adminNameEl = document.getElementById('adminName');
  if (adminNameEl) adminNameEl.textContent = name || 'Admin';

  // ── Nav clicks ──
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => showPage(item.dataset.page));
  });

  // ── Logout button ──
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  // ── Dashboard refresh ──
  const refreshBtn = document.getElementById('refreshBtn');
  if (refreshBtn) refreshBtn.addEventListener('click', initDashboard);

  // ── Sessions refresh ──
  const refreshSessions = document.getElementById('refreshSessions');
  if (refreshSessions) refreshSessions.addEventListener('click', initSessions);

  // ── Sessions search & filter ──
  const searchInput  = document.getElementById('searchInput');
  const filterStatus = document.getElementById('filterStatus');
  if (searchInput)  searchInput.addEventListener('input',  filterSessions);
  if (filterStatus) filterStatus.addEventListener('change', filterSessions);

  // ── Back button on detail page ──
  const backBtn = document.getElementById('backToSessions');
  if (backBtn) backBtn.addEventListener('click', () => showPage('sessions'));

  // ── Export PDF (print) ──
  const exportBtn = document.getElementById('exportReportBtn');
  if (exportBtn) exportBtn.addEventListener('click', () => window.print());

  // ── Load dashboard on start ──
  showPage('dashboard');
});
