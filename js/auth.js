// API Base URL
const API_BASE = 'http://localhost:8080/api';

// Show inline error message
function showError(message) {
  let errEl = document.getElementById('loginError');
  if (!errEl) {
    errEl = document.createElement('div');
    errEl.id = 'loginError';
    errEl.style.cssText = `
      background: rgba(239,68,68,0.15);
      border: 1px solid #ef4444;
      color: #f87171;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 0.85rem;
      margin-top: 12px;
      text-align: center;
    `;
    document.getElementById('loginForm').appendChild(errEl);
  }
  errEl.textContent = message;
  errEl.style.display = 'block';
}

function clearError() {
  const errEl = document.getElementById('loginError');
  if (errEl) errEl.style.display = 'none';
}

// Handle login form submission
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();

  const userId   = document.getElementById('userId').value.trim();
  const password = document.getElementById('password').value;
  const role     = document.getElementById('role').value;

  if (role === 'student') {
    if (userId === 'student123' && password === 'pass123') {
      sessionStorage.setItem('userId',   userId);
      sessionStorage.setItem('role',     role);
      sessionStorage.setItem('userName', 'John Doe');
      window.location.href = 'exam.html';
    } else {
      showError('❌ Invalid student credentials. Try: student123 / pass123');
    }
  } else if (role === 'admin') {
    if (userId === 'admin' && password === 'admin123') {
      sessionStorage.setItem('userId',   userId);
      sessionStorage.setItem('role',     role);
      sessionStorage.setItem('userName', 'Admin User');
      window.location.href = 'admin.html';
    } else {
      showError('❌ Invalid admin credentials. Try: admin / admin123');
    }
  }
});
