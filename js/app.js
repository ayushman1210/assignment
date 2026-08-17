/**
 * Composio AI Product Ops Case Study - Client Dashboard App (JS)
 */

let appsData = [];
let patternsData = {};
let sampleAuditData = [];
let activeCategory = 'ALL';

// Fetch local JSON datasets
async function loadData() {
  try {
    const [appsRes, patternsRes, sampleRes] = await Promise.all([
      fetch('data/apps_research_100.json'),
      fetch('data/patterns_summary.json'),
      fetch('data/verification_sample.json')
    ]);

    appsData = await appsRes.json();
    patternsData = await patternsRes.json();
    const sampleJson = await sampleRes.json();
    sampleAuditData = sampleJson.sampled_apps || [];

    renderCategoryPills();
    renderTable(appsData);
    renderAuditTable(sampleAuditData);
    populateSimulatorDropdown();
    initCharts();
  } catch (e) {
    console.error("Error loading JSON data:", e);
  }
}

// Render Category Pills
function renderCategoryPills() {
  const categories = [...new Set(appsData.map(a => a.category))];
  const container = document.getElementById('categoryPills');
  let html = `<button class="pill ${activeCategory === 'ALL' ? 'active' : ''}" onclick="filterCategory('ALL')">All Categories (100)</button>`;
  
  categories.forEach(cat => {
    const count = appsData.filter(a => a.category === cat).length;
    html += `<button class="pill ${activeCategory === cat ? 'active' : ''}" onclick="filterCategory('${cat}')">${cat} (${count})</button>`;
  });

  container.innerHTML = html;
}

function filterCategory(cat) {
  activeCategory = cat;
  renderCategoryPills();
  applyFilters();
}

// Filter logic
function applyFilters() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const authFilter = document.getElementById('authSelect').value;
  const verdictFilter = document.getElementById('verdictSelect').value;

  const filtered = appsData.filter(app => {
    const matchesCat = activeCategory === 'ALL' || app.category === activeCategory;
    const matchesSearch = app.name.toLowerCase().includes(search) || 
                          app.description.toLowerCase().includes(search) || 
                          app.primary_blocker.toLowerCase().includes(search);
    const matchesAuth = authFilter === 'ALL' || app.auth_methods.some(m => m.includes(authFilter));
    const matchesVerdict = verdictFilter === 'ALL' || app.verdict === verdictFilter;

    return matchesCat && matchesSearch && matchesAuth && matchesVerdict;
  });

  renderTable(filtered);
}

// Render Table Rows
function renderTable(data) {
  const tbody = document.getElementById('appTableBody');
  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-dim); padding: 32px;">No applications matched the filter criteria.</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(app => {
    const authBadges = app.auth_methods.map(m => {
      let cls = 'badge-apikey';
      if (m.includes('OAuth')) cls = 'badge-oauth';
      if (m.includes('Basic')) cls = 'badge-basic';
      return `<span class="badge ${cls}">${m}</span>`;
    }).join(' ');

    let verdictClass = 'badge-verdict-win';
    if (app.verdict.includes('Paid')) verdictClass = 'badge-verdict-paid';
    if (app.verdict.includes('Gated') || app.verdict.includes('Blocked')) verdictClass = 'badge-verdict-gated';
    if (app.verdict.includes('Approval')) verdictClass = 'badge-verdict-approval';

    return `
      <tr>
        <td style="font-weight: 700; color: var(--text-dim);">${app.id}</td>
        <td style="font-weight: 600; color: #fff;">${app.name}</td>
        <td style="font-size: 0.8125rem; color: var(--text-muted);">${app.category}</td>
        <td>${authBadges}</td>
        <td style="font-size: 0.8125rem;">${app.access_model}</td>
        <td><span class="badge ${verdictClass}">${app.verdict}</span></td>
        <td>
          <a href="${app.evidence_url}" target="_blank" class="link-evidence">
            Docs <i class="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        </td>
        <td>
          <button class="btn btn-outline" style="padding: 4px 10px; font-size: 0.75rem;" onclick="openModal(${app.id})">
            Details
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

// Render Audit Sample Table
function renderAuditTable(sample) {
  const tbody = document.getElementById('auditTableBody');
  tbody.innerHTML = sample.slice(0, 10).map(item => `
    <tr>
      <td style="font-weight: 600; color: #fff;">${item.name}</td>
      <td style="color: var(--text-dim);">${item.category}</td>
      <td style="color: #f87171;">${JSON.stringify(item.pass1_auth || item.pass1_access || item.pass1_verdict || item.pass1_surface)}</td>
      <td style="color: #34d399; font-weight: 600;">${JSON.stringify(item.pass3_verified_auth || item.pass3_verified_access || item.pass3_verified_verdict || item.pass3_verified_surface)}</td>
      <td style="color: var(--text-muted); font-size: 0.75rem;">${item.correction_made}</td>
    </tr>
  `).join('');
}

// Populate Simulator Dropdown
function populateSimulatorDropdown() {
  const select = document.getElementById('simAppSelect');
  select.innerHTML = appsData.map(a => `<option value="${a.id}">App #${a.id}: ${a.name} (${a.category})</option>`).join('');
}

// Trigger Simulated Agent Execution
function runSimulatedAgent() {
  const appId = parseInt(document.getElementById('simAppSelect').value);
  const app = appsData.find(a => a.id === appId);
  const term = document.getElementById('terminalOutput');

  term.innerHTML = '';
  const appendLine = (msg, cls = '') => {
    const div = document.createElement('div');
    div.className = `terminal-line ${cls}`;
    div.textContent = msg;
    term.appendChild(div);
    term.scrollTop = term.scrollHeight;
  };

  appendLine(`[INIT AGENT] Target: App #${app.id} (${app.name})...`, 'terminal-success');
  setTimeout(() => appendLine(`[STEP 1/4] Querying official docs URL: ${app.evidence_url}...`, 'terminal-dim'), 300);
  setTimeout(() => appendLine(`[STEP 2/4] Parsing Auth Mechanisms: Found [${app.auth_methods.join(', ')}]`, 'terminal-warn'), 700);
  setTimeout(() => appendLine(`[STEP 3/4] Evaluating Access Model: ${app.access_model}...`), 1100);
  setTimeout(() => appendLine(`[STEP 4/4] Verification Check: Verdict = "${app.verdict}". Blocker: ${app.primary_blocker}`, 'terminal-success'), 1500);
  setTimeout(() => appendLine(`[COMPOSIO TOOLKIT READY] Generated Agent Callable Schema for ${app.name} ✨`, 'terminal-success'), 1900);
}

// Open App Specs Modal
function openModal(appId) {
  const app = appsData.find(a => a.id === appId);
  const modal = document.getElementById('appModal');
  const content = document.getElementById('modalContent');

  content.innerHTML = `
    <h2 style="font-size: 1.5rem; font-weight: 800; margin-bottom: 8px;">${app.name}</h2>
    <p style="color: var(--accent-orange); font-weight: 600; font-size: 0.875rem; margin-bottom: 16px;">Category: ${app.category}</p>
    
    <div style="background: var(--bg-dark); padding: 16px; border-radius: 12px; margin-bottom: 20px; border: 1px solid var(--bg-card-border);">
      <p style="font-size: 0.9375rem; color: var(--text-main);">${app.description}</p>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; font-size: 0.875rem;">
      <div>
        <strong style="color: var(--text-muted);">Authentication:</strong>
        <p style="color: #fff; margin-top: 4px;">${app.auth_methods.join(', ')}</p>
      </div>
      <div>
        <strong style="color: var(--text-muted);">Access Tier:</strong>
        <p style="color: #fff; margin-top: 4px;">${app.access_model}</p>
      </div>
      <div>
        <strong style="color: var(--text-muted);">MCP Server Status:</strong>
        <p style="color: #fff; margin-top: 4px;">${app.has_mcp}</p>
      </div>
      <div>
        <strong style="color: var(--text-muted);">Buildability Verdict:</strong>
        <p style="color: #fff; margin-top: 4px;">${app.verdict}</p>
      </div>
    </div>

    <div style="margin-bottom: 20px;">
      <strong style="color: var(--text-muted); font-size: 0.875rem;">API Surface Breadth:</strong>
      <p style="color: var(--text-main); font-size: 0.875rem; margin-top: 4px;">${app.api_surface}</p>
    </div>

    <div style="margin-bottom: 24px;">
      <strong style="color: var(--text-muted); font-size: 0.875rem;">Primary Integration Blocker:</strong>
      <p style="color: #fbbf24; font-size: 0.875rem; margin-top: 4px;">${app.primary_blocker}</p>
    </div>

    <a href="${app.evidence_url}" target="_blank" class="btn btn-primary" style="width: 100%; justify-content: center;">
      Open Official Documentation Evidence <i class="fa-solid fa-arrow-up-right-from-square"></i>
    </a>
  `;

  modal.classList.add('active');
}

function closeModal() {
  document.getElementById('appModal').classList.remove('active');
}

// Chart.js initialization
function initCharts() {
  // 1. Auth Method Chart
  new Chart(document.getElementById('authChart'), {
    type: 'doughnut',
    data: {
      labels: ['OAuth2', 'API Key / Token', 'Basic Auth', 'Open Source / CLI'],
      datasets: [{
        data: [54, 52, 12, 4],
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } }
    }
  });

  // 2. Verdict Chart
  new Chart(document.getElementById('verdictChart'), {
    type: 'pie',
    data: {
      labels: ['Immediate Win (75%)', 'Partnership Gated (10%)', 'Paid Account Req (9%)', 'Approval Gate (5%)', 'No API (1%)'],
      datasets: [{
        data: [75, 10, 9, 5, 1],
        backgroundColor: ['#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#64748b'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } }
    }
  });

  // 3. Access Chart
  new Chart(document.getElementById('accessChart'), {
    type: 'bar',
    data: {
      labels: ['Free Plan', 'Free Trial', 'Enterprise Gated', 'Paid Plan', 'Approval'],
      datasets: [{
        label: 'Number of Apps',
        data: [41, 34, 10, 9, 5],
        backgroundColor: '#ff6b00',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: '#233154' } }
      }
    }
  });

  // 4. Accuracy Curve
  new Chart(document.getElementById('accuracyChart'), {
    type: 'line',
    data: {
      labels: ['Pass 1: Raw Scrape', 'Pass 2: Auto Loop', 'Pass 3: Ground Truth'],
      datasets: [{
        label: 'Accuracy Percentage (%)',
        data: [78.0, 91.5, 98.5],
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.15)',
        fill: true,
        tension: 0.3,
        pointRadius: 6,
        pointBackgroundColor: '#06b6d4'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
        y: { min: 70, max: 100, ticks: { color: '#94a3b8' }, grid: { color: '#233154' } }
      }
    }
  });
}

// Global scope attachments for HTML inline onclick event handlers
window.filterCategory = filterCategory;
window.applyFilters = applyFilters;
window.runSimulatedAgent = runSimulatedAgent;
window.openModal = openModal;
window.closeModal = closeModal;

// Initialize on load
document.addEventListener('DOMContentLoaded', loadData);
