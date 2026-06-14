const API = '';
let token = localStorage.getItem('token');
let user = JSON.parse(localStorage.getItem('user') || 'null');
let selectedSkillIds = new Set();
let currentQuestion = '';
let currentMockSkillId = null;
let currentChallenge = null;
let currentMcq = null;
let mcqSelected = null;

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(API + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || data.message || 'Request failed');
  return data;
}

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  const page = document.getElementById('page-' + name);
  if (page) page.classList.remove('hidden');
  renderNav();
  if (name === 'dashboard') loadDashboard();
  if (name === 'skills') loadSkills();
  if (name === 'mcq') loadMcqPage();
  if (name === 'mock') loadMockPage();
  if (name === 'coding') resetCodingPage();
  if (name === 'profile') loadProfile();
}

function renderNav() {
  const nav = document.getElementById('nav-links');
  if (!token) {
    nav.innerHTML = `<a href="#" data-page="login">Login</a><a href="#" data-page="register">Register</a>`;
    return;
  }
  nav.innerHTML = `
    <a href="#" data-page="dashboard">Dashboard</a>
    <a href="#" data-page="skills">Skills</a>
    <a href="#" data-page="mcq">MCQ Quiz</a>
    <a href="#" data-page="mock">Mock Interview</a>
    <a href="#" data-page="coding">Coding</a>
    <a href="#" data-page="profile">Profile</a>
    ${user?.role === 'admin' ? '<a href="/docs" target="_blank">Admin API</a>' : ''}
    <button id="logout-btn">Logout</button>`;
  document.getElementById('logout-btn')?.addEventListener('click', logout);
}

function logout() {
  token = null;
  user = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  showPage('home');
}

document.addEventListener('click', e => {
  const page = e.target.closest('[data-page]')?.dataset.page;
  if (page) { e.preventDefault(); showPage(page); }
});

document.getElementById('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const err = document.getElementById('login-error');
  err.textContent = '';
  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-password').value,
      }),
    });
    token = data.access_token;
    user = data.user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    showPage('dashboard');
  } catch (ex) { err.textContent = ex.message; }
});

document.getElementById('register-form').addEventListener('submit', async e => {
  e.preventDefault();
  const err = document.getElementById('register-error');
  err.textContent = '';
  try {
    const data = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('register-name').value,
        email: document.getElementById('register-email').value,
        password: document.getElementById('register-password').value,
      }),
    });
    token = data.access_token;
    user = data.user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    showPage('skills');
  } catch (ex) { err.textContent = ex.message; }
});

async function loadDashboard() {
  try {
    const d = await api('/progress/dashboard');
    document.getElementById('stats').innerHTML = `
      <div class="card stat"><div class="val">${d.questions_attempted}</div><div class="lbl">Attempts</div></div>
      <div class="card stat"><div class="val">${d.coding_challenges_solved}</div><div class="lbl">Coding Solved</div></div>
      <div class="card stat"><div class="val">${d.accuracy}%</div><div class="lbl">Accuracy</div></div>
      <div class="card stat"><div class="val">${d.interview_readiness}%</div><div class="lbl">Readiness</div></div>`;
    document.getElementById('recommendations').innerHTML = (d.recommendations || []).map(r => `<li>→ ${r}</li>`).join('') || '<li>Keep practicing!</li>';
    document.getElementById('activity').innerHTML = (d.recent_activity || []).map(a =>
      `<li>${a.question_attempted} <strong>${a.score}/10</strong> <span class="muted">(${a.activity_type})</span></li>`).join('') || '<li>No activity yet</li>';
  } catch (ex) { console.error(ex); }
}

async function loadSkills() {
  const allSkills = await api('/skills');
  const my = await api('/skills/my');
  selectedSkillIds = new Set(my.map(s => s.id));
  document.getElementById('skills-list').innerHTML = allSkills.map(s =>
    `<button class="skill-btn ${selectedSkillIds.has(s.id) ? 'active' : ''}" data-id="${s.id}">${s.skill_name}</button>`).join('');
  document.querySelectorAll('.skill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = +btn.dataset.id;
      selectedSkillIds.has(id) ? selectedSkillIds.delete(id) : selectedSkillIds.add(id);
      btn.classList.toggle('active');
    });
  });
}

document.getElementById('save-skills').addEventListener('click', async () => {
  await api('/skills/select', { method: 'POST', body: JSON.stringify({ skill_ids: [...selectedSkillIds] }) });
  document.getElementById('skills-msg').textContent = 'Skills saved!';
});

async function loadMcqPage() {
  const my = await api('/skills/my');
  document.getElementById('mcq-skill').innerHTML = my.map(s => `<option value="${s.id}">${s.skill_name}</option>`).join('');
  document.getElementById('mcq-area').classList.add('hidden');
}

document.getElementById('start-mcq').addEventListener('click', async () => {
  const skillId = document.getElementById('mcq-skill').value;
  if (!skillId) { alert('Select skills first!'); showPage('skills'); return; }
  mcqSelected = null;
  document.getElementById('mcq-result').classList.add('hidden');
  const data = await api('/mcq/start', {
    method: 'POST',
    body: JSON.stringify({
      skill_id: +skillId,
      category: document.getElementById('mcq-category').value,
      difficulty: document.getElementById('mcq-difficulty').value,
    }),
  });
  currentMcq = data;
  document.getElementById('mcq-area').classList.remove('hidden');
  document.getElementById('mcq-question').textContent = data.question;
  document.getElementById('mcq-options').innerHTML = data.options.map((opt, i) =>
    `<button class="mcq-opt" data-idx="${i}">${String.fromCharCode(65 + i)}. ${opt}</button>`).join('');
  document.querySelectorAll('.mcq-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mcq-opt').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      mcqSelected = +btn.dataset.idx;
    });
  });
});

document.getElementById('submit-mcq').addEventListener('click', async () => {
  if (!currentMcq || mcqSelected === null) { alert('Select an option'); return; }
  const res = await api('/mcq/submit', {
    method: 'POST',
    body: JSON.stringify({
      question_id: currentMcq.question_id,
      question: currentMcq.question,
      selected_index: mcqSelected,
      category: currentMcq.category,
      skill: currentMcq.skill,
    }),
  });
  const el = document.getElementById('mcq-result');
  el.classList.remove('hidden');
  el.innerHTML = `
    <p style="color:${res.correct ? 'var(--success)' : 'var(--danger)'};font-weight:600">
      ${res.correct ? '✓ Correct!' : '✗ Incorrect'} — Score: ${res.score}/10
    </p>
    <p class="muted">${res.explanation}</p>
    <button class="btn btn-secondary" onclick="document.getElementById('start-mcq').click()">Next Question</button>`;
});

async function loadMockPage() {
  const my = await api('/skills/my');
  document.getElementById('mock-skill').innerHTML = '<option value="">General</option>' +
    my.map(s => `<option value="${s.id}">${s.skill_name}</option>`).join('');
  document.getElementById('mock-area').classList.add('hidden');
}

document.getElementById('start-mock').addEventListener('click', async () => {
  const skillId = document.getElementById('mock-skill').value;
  currentMockSkillId = skillId ? +skillId : null;
  const data = await api('/mock-interview/start', {
    method: 'POST',
    body: JSON.stringify({
      skill_id: currentMockSkillId,
      difficulty: document.getElementById('mock-difficulty').value,
    }),
  });
  currentQuestion = data.question;
  document.getElementById('mock-area').classList.remove('hidden');
  document.getElementById('mock-question').textContent = data.question;
  document.getElementById('mock-answer').value = '';
  document.getElementById('mock-feedback').classList.add('hidden');
});

document.getElementById('submit-mock').addEventListener('click', async () => {
  const answer = document.getElementById('mock-answer').value.trim();
  if (!answer) return;
  const fb = await api('/mock-interview/submit-answer', {
    method: 'POST',
    body: JSON.stringify({ question: currentQuestion, answer, skill_id: currentMockSkillId }),
  });
  const el = document.getElementById('mock-feedback');
  el.classList.remove('hidden');
  el.innerHTML = `
    <p><strong>Score:</strong> ${fb.score}/10 | Technical: ${fb.technical_score} | Communication: ${fb.communication_score}</p>
    <p>${fb.feedback}</p>
    <button class="btn btn-secondary" id="next-mock">Next Question (AI)</button>`;
  document.getElementById('next-mock').addEventListener('click', () => document.getElementById('start-mock').click());
  currentQuestion = '';
  document.getElementById('mock-question').textContent = 'Question completed — start next for a new AI question.';
});

function resetCodingPage() {
  document.getElementById('coding-area').classList.add('hidden');
  currentChallenge = null;
}

document.getElementById('start-coding').addEventListener('click', async () => {
  const data = await api('/coding/start-challenge', {
    method: 'POST',
    body: JSON.stringify({
      language: document.getElementById('code-language').value,
      difficulty: document.getElementById('code-difficulty').value,
      use_ai: true,
    }),
  });
  currentChallenge = data;
  document.getElementById('coding-area').classList.remove('hidden');
  document.getElementById('problem-detail').innerHTML = `
    <h3>${data.title} <span class="muted">(${data.language})</span></h3>
    <p>${data.description}</p>
    ${data.ai_generated ? '<p class="muted">AI-generated challenge</p>' : ''}`;
  document.getElementById('code-editor').value = data.starter_code || '';
  document.getElementById('code-result').textContent = '';
});

document.getElementById('submit-code').addEventListener('click', async () => {
  if (!currentChallenge) return;
  const res = await api('/coding/submit', {
    method: 'POST',
    body: JSON.stringify({
      challenge_id: currentChallenge.id || null,
      title: currentChallenge.title,
      code: document.getElementById('code-editor').value,
      language_id: currentChallenge.language_id,
      language: currentChallenge.language,
    }),
  });
  document.getElementById('code-result').textContent = res.passed ? '✓ ' + res.message : '✗ ' + res.message;
  document.getElementById('code-result').style.color = res.passed ? 'var(--success)' : 'var(--danger)';
});

async function loadProfile() {
  document.getElementById('profile-info').innerHTML = `
    <h3>Account</h3>
    <p><strong>Name:</strong> ${user?.name}</p>
    <p><strong>Email:</strong> ${user?.email}</p>`;
  const my = await api('/skills/my');
  document.getElementById('profile-skills').innerHTML = my.map(s =>
    `<span class="skill-btn active">${s.skill_name}</span>`).join('') || '<p>No skills selected</p>';

  const history = await api('/mock-interview/history');
  document.getElementById('mock-history').innerHTML = history.length === 0
    ? '<p class="muted">No mock interviews yet.</p>'
    : history.map(h => `
      <div class="history-row">
        <span>Session — Score ${h.score}/10</span>
        <span class="muted">${h.feedback ? h.feedback.slice(0, 80) + '...' : ''}</span>
      </div>`).join('');
}

showPage(token ? 'dashboard' : 'home');
