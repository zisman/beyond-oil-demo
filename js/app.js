/* =====================================================
   SkyWings - Main Application Logic
   ===================================================== */

const App = (() => {
  let currentPage = 'dashboard';

  // ── Router ──────────────────────────────────────────
  function navigate(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const pg = document.getElementById('page-' + page);
    if (pg) pg.classList.add('active');
    const nav = document.querySelector(`[data-page="${page}"]`);
    if (nav) nav.classList.add('active');
    currentPage = page;
    const titles = {
      dashboard: 'לוח בקרה', marketing: 'שיווק ופרסום', members: 'ניהול חברים',
      students: 'ניהול תלמידים', flights: 'טיסות חוויה ואירועים',
      equipment: 'ניהול ציוד', suppliers: 'ניהול ספקים',
      weather: 'תחזית מזג אוויר', community: 'קהילה',
      routes: 'מסלולי טיסה', learning: 'אזור למידה'
    };
    document.getElementById('topbar-title').textContent = titles[page] || page;
    const renderers = {
      dashboard: Dashboard.render, marketing: Marketing.render,
      members: Members.render, students: Students.render,
      flights: Flights.render, equipment: Equipment.render,
      suppliers: Suppliers.render, weather: Weather.render,
      community: Community.render, routes: Routes.render,
      learning: Learning.render
    };
    if (renderers[page]) renderers[page]();
    window.scrollTo(0, 0);
  }

  function init() {
    document.querySelectorAll('.nav-item[data-page]').forEach(el => {
      el.addEventListener('click', () => navigate(el.dataset.page));
    });
    updateNotifBadge();
    navigate('dashboard');
  }

  function updateNotifBadge() {
    const notifs = DB.getAll('notifications').filter(n => !n.read);
    const badge = document.getElementById('notif-count');
    if (badge) badge.textContent = notifs.length || '';
  }

  // ── Modal helpers ────────────────────────────────────
  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }
  function closeAllModals() {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }

  // ── Utilities ────────────────────────────────────────
  function formatDate(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('he-IL');
  }

  function daysUntil(d) {
    if (!d) return null;
    return Math.ceil((new Date(d) - new Date()) / 86400000);
  }

  function statusBadge(status) {
    const map = {
      active: ['badge-green','פעיל'], inactive: ['badge-gray','לא פעיל'],
      booked: ['badge-blue','מוזמן'], completed: ['badge-green','הושלם'],
      cancelled: ['badge-red','בוטל'], repair: ['badge-orange','בתיקון'],
      warning: ['badge-yellow','אזהרה'], ok: ['badge-green','תקין'],
      new: ['badge-blue','חדש'], contacted: ['badge-yellow','נוצר קשר'],
      qualified: ['badge-purple','מוכשר'], proposal: ['badge-orange','הצעה'],
      won: ['badge-green','נסגר'], lost: ['badge-red','אבד'],
      seasonal: ['badge-yellow','עונתי']
    };
    const [cls, label] = map[status] || ['badge-gray', status];
    return `<span class="badge ${cls}">${label}</span>`;
  }

  function conditionBadge(c) {
    const map = { excellent:['badge-green','מצוין'], good:['badge-blue','טוב'], ok:['badge-yellow','סביר'], fair:['badge-yellow','בינוני'], poor:['badge-red','גרוע'] };
    const [cls,label] = map[c]||['badge-gray',c];
    return `<span class="badge ${cls}">${label}</span>`;
  }

  function certBadge(level) {
    const colors = { P1:'badge-gray',P2:'badge-blue',P3:'badge-green',P4:'badge-purple',P5:'badge-orange' };
    return `<span class="badge ${colors[level]||'badge-gray'}">${level||'—'}</span>`;
  }

  function confirm(msg, cb) {
    if (window.confirm(msg)) cb();
  }

  return { navigate, init, openModal, closeModal, closeAllModals, formatDate, daysUntil, statusBadge, conditionBadge, certBadge, confirm, updateNotifBadge };
})();

// ── DASHBOARD ─────────────────────────────────────────
const Dashboard = (() => {
  function render() {
    const members  = DB.getAll('members');
    const students = DB.getAll('students');
    const flights  = DB.getAll('experienceFlights');
    const equip    = DB.getAll('equipment');
    const leads    = DB.getAll('leads');

    const activeMembers   = members.filter(m => m.status === 'active').length;
    const activeStudents  = students.filter(s => s.status === 'active').length;
    const bookedFlights   = flights.filter(f => f.status === 'booked').length;
    const pendingMaint    = equip.filter(e => e.status === 'warning' || e.status === 'repair').length;
    const newLeads        = leads.filter(l => l.status === 'new' || l.status === 'contacted').length;
    const monthRevenue    = flights.filter(f => f.status !== 'cancelled' && f.paid)
                                   .reduce((s,f) => s + (f.price||0), 0);

    document.getElementById('page-dashboard').innerHTML = `
      <div class="page-header">
        <div><h2>לוח בקרה</h2><p>ברוך הבא, ברק! הנה סיכום יומי</p></div>
        <div class="header-actions">
          <span class="badge badge-green">● מזג אוויר: מצוין לטיסה</span>
          <button class="btn btn-primary" onclick="App.navigate('flights')">+ הזמנה חדשה</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card" style="cursor:pointer" onclick="App.navigate('members')">
          <div class="stat-icon blue">👥</div>
          <div>
            <div class="stat-value">${activeMembers}</div>
            <div class="stat-label">חברי מועדון פעילים</div>
            <div class="stat-change up">↑ +2 החודש</div>
          </div>
        </div>
        <div class="stat-card" style="cursor:pointer" onclick="App.navigate('students')">
          <div class="stat-icon orange">🎓</div>
          <div>
            <div class="stat-value">${activeStudents}</div>
            <div class="stat-label">תלמידים בקורסים</div>
            <div class="stat-change up">↑ קורס חדש השבוע</div>
          </div>
        </div>
        <div class="stat-card" style="cursor:pointer" onclick="App.navigate('flights')">
          <div class="stat-icon green">🪂</div>
          <div>
            <div class="stat-value">${bookedFlights}</div>
            <div class="stat-label">טיסות מוזמנות</div>
            <div class="stat-change up">↑ 3 ב-7 ימים הקרובים</div>
          </div>
        </div>
        <div class="stat-card" style="cursor:pointer" onclick="App.navigate('marketing')">
          <div class="stat-icon purple">📣</div>
          <div>
            <div class="stat-value">${newLeads}</div>
            <div class="stat-label">לידים פעילים</div>
            <div class="stat-change up">↑ +3 השבוע</div>
          </div>
        </div>
        <div class="stat-card" style="cursor:pointer" onclick="App.navigate('equipment')">
          <div class="stat-icon ${pendingMaint>0?'yellow':'green'}">🔧</div>
          <div>
            <div class="stat-value">${pendingMaint}</div>
            <div class="stat-label">ציוד דורש תשומת לב</div>
            <div class="stat-change ${pendingMaint>0?'down':'up'}">${pendingMaint>0?'⚠ נדרש טיפול':'✓ הכל תקין'}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">💰</div>
          <div>
            <div class="stat-value">₪${monthRevenue.toLocaleString()}</div>
            <div class="stat-label">הכנסה מטיסות (חודש)</div>
            <div class="stat-change up">↑ +12% לעומת חודש קודם</div>
          </div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:20px">
        <div class="card">
          <div class="card-title">📊 הכנסות חודשיות (2026)</div>
          <div class="chart-container"><canvas id="revenueChart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-title">📈 גידול חברים</div>
          <div class="chart-container"><canvas id="membersChart"></canvas></div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:20px">
        <div class="card">
          <div class="card-title">📋 טיסות קרובות</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>תאריך</th><th>לקוח</th><th>סוג</th><th>מדריך</th><th>סטטוס</th></tr></thead>
              <tbody>
                ${flights.filter(f=>f.status==='booked').slice(0,5).map(f=>`
                  <tr>
                    <td>${App.formatDate(f.date)} ${f.time}</td>
                    <td><strong>${f.customerName}</strong></td>
                    <td>${f.type==='tandem'?'טנדם':f.type==='group'?'קבוצה':'אירוע'}</td>
                    <td>${f.instructor}</td>
                    <td>${App.statusBadge(f.status)}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="card">
          <div class="card-title">⚠️ התראות ותזכורות</div>
          ${DB.getAll('notifications').slice(0,5).map(n=>`
            <div style="padding:10px;border-bottom:1px solid var(--border);display:flex;gap:10px;align-items:flex-start;">
              <span style="font-size:20px">${n.type==='maintenance'?'🔧':n.type==='payment'?'💳':n.type==='student'?'🎓':n.type==='lead'?'👤':'☁️'}</span>
              <div>
                <div style="font-weight:600;font-size:13px">${n.title}</div>
                <div style="font-size:12px;color:var(--text-muted)">${n.message}</div>
              </div>
              ${!n.read?'<span class="badge badge-blue" style="margin-right:auto;font-size:10px">חדש</span>':''}
            </div>`).join('')}
        </div>
      </div>

      <div class="grid-3">
        <div class="card">
          <div class="card-title">🌡️ מזג אוויר - מצפה הושעיה</div>
          <div style="text-align:center;padding:10px 0">
            <div style="font-size:48px">⛅</div>
            <div style="font-size:28px;font-weight:800;color:var(--sky-blue)">22°C</div>
            <div style="color:var(--text-muted);margin:6px 0">רוח: 18 קמ"ש מערב</div>
            <span class="fly-score excellent" style="margin:auto">✈️ תנאים מצוינים לטיסה</span>
          </div>
          <button class="btn btn-secondary" style="width:100%;margin-top:10px" onclick="App.navigate('weather')">תחזית מלאה</button>
        </div>
        <div class="card">
          <div class="card-title">🎓 התקדמות תלמידים</div>
          ${students.filter(s=>s.status==='active').slice(0,4).map(s=>`
            <div style="margin-bottom:14px">
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
                <span>${s.name}</span>
                <span style="color:var(--text-muted)">${s.lessonsCompleted}/${s.totalLessons}</span>
              </div>
              <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(s.lessonsCompleted/s.totalLessons*100)}%"></div></div>
            </div>`).join('')}
          <button class="btn btn-secondary" style="width:100%;margin-top:6px" onclick="App.navigate('students')">כל התלמידים</button>
        </div>
        <div class="card">
          <div class="card-title">📊 מקורות לידים</div>
          <div class="chart-container"><canvas id="leadsChart"></canvas></div>
        </div>
      </div>
    `;

    // Charts
    setTimeout(() => {
      if (window.Chart) {
        new Chart(document.getElementById('revenueChart'), {
          type: 'bar',
          data: {
            labels: ['ינו','פבר','מרץ','אפר','מאי','יוני'],
            datasets: [{ label: 'הכנסות (₪)', data: [8200,9400,11000,13500,15800,0],
              backgroundColor: 'rgba(14,165,233,.7)', borderRadius: 6 }]
          },
          options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
        });
        new Chart(document.getElementById('membersChart'), {
          type: 'line',
          data: {
            labels: ['ינו','פבר','מרץ','אפר','מאי'],
            datasets: [{ label: 'חברים', data: [28,30,31,33,activeMembers],
              borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,.1)', fill: true, tension: .4 }]
          },
          options: { responsive: true, plugins: { legend: { display: false } } }
        });
        const srcCount = {};
        DB.getAll('leads').forEach(l => { srcCount[l.source] = (srcCount[l.source]||0)+1; });
        new Chart(document.getElementById('leadsChart'), {
          type: 'doughnut',
          data: {
            labels: Object.keys(srcCount).map(s=>({instagram:'אינסטגרם',facebook:'פייסבוק',google:'גוגל',referral:'המלצה',website:'אתר',event:'אירוע',tiktok:'TikTok'}[s]||s)),
            datasets: [{ data: Object.values(srcCount), backgroundColor: ['#0ea5e9','#3b82f6','#f97316','#22c55e','#8b5cf6','#eab308','#ef4444'] }]
          },
          options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { font: { size: 11 } } } } }
        });
      }
    }, 50);
  }

  return { render };
})();

// ── MARKETING ─────────────────────────────────────────
const Marketing = (() => {
  let activeTab = 'pipeline';

  function render() {
    document.getElementById('page-marketing').innerHTML = `
      <div class="page-header">
        <div><h2>שיווק ופרסום</h2><p>ניהול לידים, קמפיינים ורכישת לקוחות חדשים</p></div>
        <div class="header-actions">
          <button class="btn btn-secondary" onclick="Marketing.openCampaignModal()">+ קמפיין חדש</button>
          <button class="btn btn-primary" onclick="Marketing.openLeadModal()">+ ליד חדש</button>
        </div>
      </div>

      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
        ${statsRow()}
      </div>

      <div class="tabs">
        <button class="tab-btn ${activeTab==='pipeline'?'active':''}" onclick="Marketing.switchTab('pipeline')">🔄 Pipeline לידים</button>
        <button class="tab-btn ${activeTab==='campaigns'?'active':''}" onclick="Marketing.switchTab('campaigns')">📣 קמפיינים</button>
        <button class="tab-btn ${activeTab==='list'?'active':''}" onclick="Marketing.switchTab('list')">📋 רשימת לידים</button>
      </div>

      <div id="marketing-content">${renderTab()}</div>

      <!-- Lead Modal -->
      <div class="modal-overlay" id="leadModal">
        <div class="modal">
          <div class="modal-header"><h3>ליד חדש</h3><button class="modal-close" onclick="App.closeModal('leadModal')">✕</button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group"><label>שם מלא</label><input id="l-name" placeholder="ישראל ישראלי"></div>
              <div class="form-group"><label>טלפון</label><input id="l-phone" placeholder="05X-XXXXXXX"></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>אימייל</label><input id="l-email" type="email"></div>
              <div class="form-group"><label>מקור</label>
                <select id="l-source">
                  <option value="instagram">אינסטגרם</option><option value="facebook">פייסבוק</option>
                  <option value="google">גוגל</option><option value="tiktok">TikTok</option>
                  <option value="referral">המלצה</option><option value="website">אתר</option><option value="event">אירוע</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>עניין</label>
                <select id="l-interest">
                  <option value="tandem">טיסת חוויה</option><option value="course_basic">קורס בסיסי</option>
                  <option value="course_advanced">קורס מתקדם</option><option value="membership">חברות</option>
                </select>
              </div>
              <div class="form-group"><label>מעקב עד</label><input id="l-followup" type="date"></div>
            </div>
            <div class="form-group"><label>הערות</label><textarea id="l-notes" rows="3"></textarea></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-primary" onclick="Marketing.saveLead()">שמור</button>
            <button class="btn btn-secondary" onclick="App.closeModal('leadModal')">ביטול</button>
          </div>
        </div>
      </div>
    `;
  }

  function statsRow() {
    const leads = DB.getAll('leads');
    const campaigns = DB.getAll('campaigns');
    const totalBudget = campaigns.reduce((s,c)=>s+c.budget,0);
    const totalSpent  = campaigns.reduce((s,c)=>s+c.spent,0);
    const conversions = leads.filter(l=>l.status==='won').length;
    const convRate = leads.length ? Math.round(conversions/leads.length*100) : 0;
    return `
      <div class="stat-card"><div class="stat-icon blue">👤</div><div><div class="stat-value">${leads.length}</div><div class="stat-label">סה"כ לידים</div></div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div><div class="stat-value">${conversions}</div><div class="stat-label">המרות</div><div class="stat-change up">${convRate}% המרה</div></div></div>
      <div class="stat-card"><div class="stat-icon orange">💰</div><div><div class="stat-value">₪${totalSpent.toLocaleString()}</div><div class="stat-label">תקציב מנוצל</div><div class="stat-change">מתוך ₪${totalBudget.toLocaleString()}</div></div></div>
      <div class="stat-card"><div class="stat-icon purple">📣</div><div><div class="stat-value">${campaigns.filter(c=>c.status==='active').length}</div><div class="stat-label">קמפיינים פעילים</div></div></div>
    `;
  }

  function renderTab() {
    if (activeTab === 'pipeline') return renderPipeline();
    if (activeTab === 'campaigns') return renderCampaigns();
    return renderLeadList();
  }

  function renderPipeline() {
    const leads = DB.getAll('leads');
    const stages = [
      { key:'new', label:'חדש', color:'#0ea5e9' },
      { key:'contacted', label:'נוצר קשר', color:'#f97316' },
      { key:'qualified', label:'מוכשר', color:'#8b5cf6' },
      { key:'proposal', label:'הצעה', color:'#eab308' },
      { key:'won', label:'נסגר ✓', color:'#22c55e' }
    ];
    return `<div class="pipeline">
      ${stages.map(st=>{
        const items = leads.filter(l=>l.status===st.key);
        return `<div class="pipeline-col">
          <div class="pipeline-col-title" style="color:${st.color}">${st.label} <span style="background:${st.color}22;color:${st.color};padding:1px 7px;border-radius:10px;font-size:11px">${items.length}</span></div>
          ${items.map(l=>`
            <div class="pipeline-card" onclick="Marketing.showLead(${l.id})">
              <div style="font-weight:700;font-size:13px;margin-bottom:4px">${l.name}</div>
              <div style="font-size:11px;color:var(--text-muted)">${l.phone}</div>
              <div style="margin-top:6px;font-size:11px">
                <span class="badge badge-blue">${{tandem:'טנדם',course_basic:'קורס בסיסי',course_advanced:'קורס מתקדם',membership:'חברות'}[l.interest]||l.interest}</span>
              </div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:4px">📱 ${({instagram:'אינסטגרם',facebook:'פייסבוק',google:'גוגל',tiktok:'TikTok',referral:'המלצה',website:'אתר',event:'אירוע'})[l.source]||l.source}</div>
            </div>`).join('')}
        </div>`;
      }).join('')}
    </div>`;
  }

  function renderCampaigns() {
    const cps = DB.getAll('campaigns');
    return `<div class="card">
      <div class="table-wrap"><table>
        <thead><tr><th>שם קמפיין</th><th>ערוץ</th><th>תקציב</th><th>הוצאה</th><th>לידים</th><th>המרות</th><th>ROI</th><th>סטטוס</th></tr></thead>
        <tbody>${cps.map(c=>{
          const roi = c.spent > 0 ? Math.round((c.conversions * 450 - c.spent) / c.spent * 100) : 0;
          const chMap = {instagram:'📸 אינסטגרם',facebook:'👍 פייסבוק',google:'🔍 גוגל',tiktok:'🎵 TikTok'};
          return `<tr>
            <td><strong>${c.name}</strong></td>
            <td>${chMap[c.channel]||c.channel}</td>
            <td>₪${c.budget.toLocaleString()}</td>
            <td>
              ₪${c.spent.toLocaleString()}
              <div class="progress-bar" style="margin-top:4px;width:80px"><div class="progress-fill ${c.spent/c.budget>0.9?'red':c.spent/c.budget>0.7?'orange':''}" style="width:${Math.round(c.spent/c.budget*100)}%"></div></div>
            </td>
            <td>${c.leads}</td>
            <td>${c.conversions}</td>
            <td style="color:${roi>0?'var(--green)':'var(--red)';font-weight:600}">${roi > 0 ? '+' : ''}${roi}%</td>
            <td>${App.statusBadge(c.status)}</td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>`;
  }

  function renderLeadList() {
    const leads = DB.getAll('leads');
    return `<div class="card">
      <div class="search-bar">
        <div class="search-input-wrap"><span class="search-icon">🔍</span><input id="lead-search" placeholder="חיפוש לידים..." oninput="Marketing.filterLeads()"></div>
      </div>
      <div class="table-wrap" id="lead-table-wrap">
        ${leadsTable(leads)}
      </div>
    </div>`;
  }

  function leadsTable(leads) {
    const srcMap = {instagram:'אינסטגרם',facebook:'פייסבוק',google:'גוגל',tiktok:'TikTok',referral:'המלצה',website:'אתר',event:'אירוע'};
    const intMap = {tandem:'טיסת חוויה',course_basic:'קורס בסיסי',course_advanced:'קורס מתקדם',membership:'חברות'};
    return `<table>
      <thead><tr><th>שם</th><th>טלפון</th><th>מקור</th><th>עניין</th><th>מעקב</th><th>סטטוס</th><th>פעולות</th></tr></thead>
      <tbody>${leads.map(l=>`<tr>
        <td><strong>${l.name}</strong><div style="font-size:11px;color:var(--text-muted)">${l.email}</div></td>
        <td>${l.phone}</td>
        <td>${srcMap[l.source]||l.source}</td>
        <td>${intMap[l.interest]||l.interest}</td>
        <td>${App.formatDate(l.followUp)}</td>
        <td>${App.statusBadge(l.status)}</td>
        <td>
          <button class="btn btn-sm btn-secondary" onclick="Marketing.advanceLead(${l.id})">קדם</button>
          <button class="btn btn-sm btn-danger" onclick="Marketing.deleteLead(${l.id})">מחק</button>
        </td>
      </tr>`).join('')}</tbody>
    </table>`;
  }

  function switchTab(tab) {
    activeTab = tab;
    render();
  }

  function filterLeads() {
    const q = document.getElementById('lead-search').value.toLowerCase();
    const filtered = DB.getAll('leads').filter(l =>
      l.name.toLowerCase().includes(q) || l.phone.includes(q) || l.email.toLowerCase().includes(q)
    );
    document.getElementById('lead-table-wrap').innerHTML = leadsTable(filtered);
  }

  function openLeadModal(id) {
    if (id) {
      const l = DB.find('leads', id);
      if (!l) return;
      document.getElementById('l-name').value    = l.name;
      document.getElementById('l-phone').value   = l.phone;
      document.getElementById('l-email').value   = l.email;
      document.getElementById('l-source').value  = l.source;
      document.getElementById('l-interest').value= l.interest;
      document.getElementById('l-followup').value= l.followUp;
      document.getElementById('l-notes').value   = l.notes;
    }
    App.openModal('leadModal');
  }

  function openCampaignModal() { alert('ממשק יצירת קמפיין - יפותח בגרסה הבאה'); }

  function saveLead() {
    const item = {
      name: document.getElementById('l-name').value,
      phone: document.getElementById('l-phone').value,
      email: document.getElementById('l-email').value,
      source: document.getElementById('l-source').value,
      interest: document.getElementById('l-interest').value,
      followUp: document.getElementById('l-followup').value,
      notes: document.getElementById('l-notes').value,
      status: 'new', createdAt: new Date().toISOString().slice(0,10)
    };
    if (!item.name || !item.phone) { alert('יש להזין שם וטלפון'); return; }
    DB.insert('leads', item);
    App.closeModal('leadModal');
    render();
  }

  function advanceLead(id) {
    const order = ['new','contacted','qualified','proposal','won'];
    const l = DB.find('leads', id);
    if (!l) return;
    const idx = order.indexOf(l.status);
    if (idx < order.length - 1) { DB.update('leads', id, { status: order[idx+1] }); render(); }
  }

  function deleteLead(id) {
    App.confirm('למחוק ליד זה?', () => { DB.remove('leads', id); render(); });
  }

  function showLead(id) {
    const l = DB.find('leads', id);
    if (!l) return;
    alert(`${l.name}\n${l.phone}\n${l.email}\nמקור: ${l.source}\nסטטוס: ${l.status}\nהערות: ${l.notes}`);
  }

  return { render, switchTab, filterLeads, openLeadModal, openCampaignModal, saveLead, advanceLead, deleteLead, showLead };
})();

// ── MEMBERS ───────────────────────────────────────────
const Members = (() => {
  function render() {
    const members = DB.getAll('members');
    const active = members.filter(m=>m.status==='active').length;
    document.getElementById('page-members').innerHTML = `
      <div class="page-header">
        <div><h2>ניהול חברים</h2><p>${members.length} חברים רשומים, ${active} פעילים</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Members.openModal()">+ חבר חדש</button>
        </div>
      </div>
      <div class="stats-grid" style="grid-template-columns:repeat(5,1fr);margin-bottom:20px">
        <div class="stat-card"><div class="stat-icon green">✅</div><div><div class="stat-value">${active}</div><div class="stat-label">פעילים</div></div></div>
        <div class="stat-card"><div class="stat-icon gray">⏸️</div><div><div class="stat-value">${members.filter(m=>m.status==='inactive').length}</div><div class="stat-label">לא פעילים</div></div></div>
        <div class="stat-card"><div class="stat-icon red">💳</div><div><div class="stat-value">${members.filter(m=>m.payments==='late'||m.payments==='debt').length}</div><div class="stat-label">חוב/איחור תשלום</div></div></div>
        <div class="stat-card"><div class="stat-icon purple">⭐</div><div><div class="stat-value">${members.filter(m=>m.type==='vip').length}</div><div class="stat-label">VIP</div></div></div>
        <div class="stat-card"><div class="stat-icon blue">🪂</div><div><div class="stat-value">${members.reduce((s,m)=>s+m.totalFlights,0)}</div><div class="stat-label">סה"כ טיסות</div></div></div>
      </div>
      <div class="card">
        <div class="search-bar">
          <div class="search-input-wrap"><span class="search-icon">🔍</span><input id="member-search" placeholder="חיפוש לפי שם, טלפון..." oninput="Members.filter()"></div>
          <select id="member-status-filter" onchange="Members.filter()" style="width:auto">
            <option value="">כל הסטטוסים</option><option value="active">פעילים</option><option value="inactive">לא פעילים</option>
          </select>
          <select id="member-cert-filter" onchange="Members.filter()" style="width:auto">
            <option value="">כל הרמות</option><option value="P1">P1</option><option value="P2">P2</option><option value="P3">P3</option><option value="P4">P4</option><option value="P5">P5</option>
          </select>
        </div>
        <div class="table-wrap" id="members-table">${membersTable(members)}</div>
      </div>
      <div class="modal-overlay" id="memberModal">
        <div class="modal">
          <div class="modal-header"><h3 id="memberModalTitle">חבר חדש</h3><button class="modal-close" onclick="App.closeModal('memberModal')">✕</button></div>
          <div class="modal-body">
            <div class="form-row"><div class="form-group"><label>שם מלא</label><input id="m-name"></div><div class="form-group"><label>טלפון</label><input id="m-phone"></div></div>
            <div class="form-row"><div class="form-group"><label>אימייל</label><input id="m-email" type="email"></div><div class="form-group"><label>רמת רישיון</label><select id="m-cert"><option value="P1">P1</option><option value="P2">P2</option><option value="P3">P3</option><option value="P4">P4</option><option value="P5">P5</option></select></div></div>
            <div class="form-row"><div class="form-group"><label>סוג חברות</label><select id="m-type"><option value="basic">בסיסי</option><option value="full">מלא</option><option value="vip">VIP</option></select></div><div class="form-group"><label>תאריך הצטרפות</label><input id="m-join" type="date"></div></div>
            <div class="form-group"><label>הערות</label><textarea id="m-notes" rows="2"></textarea></div>
          </div>
          <div class="modal-footer"><button class="btn btn-primary" onclick="Members.save()">שמור</button><button class="btn btn-secondary" onclick="App.closeModal('memberModal')">ביטול</button></div>
        </div>
      </div>
    `;
  }

  function membersTable(list) {
    const typeMap = { basic:'בסיסי', full:'מלא', vip:'VIP' };
    const payMap = { ok:'badge-green', late:'badge-yellow', debt:'badge-red' };
    const payLabel = { ok:'תקין', late:'איחור', debt:'חוב' };
    return `<table><thead><tr><th>שם</th><th>טלפון</th><th>אימייל</th><th>רמה</th><th>חברות</th><th>טיסות</th><th>תשלום</th><th>סטטוס</th><th>פעולות</th></tr></thead>
    <tbody>${list.map(m=>`<tr>
      <td><strong>${m.name}</strong><div style="font-size:11px;color:var(--text-muted)">הצטרף: ${App.formatDate(m.joinDate)}</div></td>
      <td>${m.phone}</td><td>${m.email}</td>
      <td>${App.certBadge(m.certLevel)}</td>
      <td>${typeMap[m.type]||m.type}</td>
      <td>🪂 ${m.totalFlights}</td>
      <td><span class="badge ${payMap[m.payments]||'badge-gray'}">${payLabel[m.payments]||m.payments}</span></td>
      <td>${App.statusBadge(m.status)}</td>
      <td><button class="btn btn-sm btn-secondary" onclick="Members.edit(${m.id})">✏️</button> <button class="btn btn-sm btn-danger" onclick="Members.del(${m.id})">🗑</button></td>
    </tr>`).join('')}</tbody></table>`;
  }

  function filter() {
    const q  = (document.getElementById('member-search').value||'').toLowerCase();
    const st = document.getElementById('member-status-filter').value;
    const ct = document.getElementById('member-cert-filter').value;
    let list = DB.getAll('members');
    if (q)  list = list.filter(m => m.name.toLowerCase().includes(q) || m.phone.includes(q) || m.email.toLowerCase().includes(q));
    if (st) list = list.filter(m => m.status === st);
    if (ct) list = list.filter(m => m.certLevel === ct);
    document.getElementById('members-table').innerHTML = membersTable(list);
  }

  let editId = null;
  function openModal(id) {
    editId = id || null;
    document.getElementById('memberModalTitle').textContent = id ? 'עריכת חבר' : 'חבר חדש';
    if (id) {
      const m = DB.find('members', id);
      document.getElementById('m-name').value  = m.name;
      document.getElementById('m-phone').value = m.phone;
      document.getElementById('m-email').value = m.email;
      document.getElementById('m-cert').value  = m.certLevel;
      document.getElementById('m-type').value  = m.type;
      document.getElementById('m-join').value  = m.joinDate;
      document.getElementById('m-notes').value = m.notes;
    } else {
      ['m-name','m-phone','m-email','m-notes'].forEach(f => document.getElementById(f).value='');
      document.getElementById('m-join').value = new Date().toISOString().slice(0,10);
    }
    App.openModal('memberModal');
  }

  function edit(id) { openModal(id); }

  function save() {
    const data = {
      name: document.getElementById('m-name').value,
      phone: document.getElementById('m-phone').value,
      email: document.getElementById('m-email').value,
      certLevel: document.getElementById('m-cert').value,
      type: document.getElementById('m-type').value,
      joinDate: document.getElementById('m-join').value,
      notes: document.getElementById('m-notes').value,
      status: 'active', payments: 'ok', totalFlights: 0
    };
    if (!data.name) { alert('יש להזין שם'); return; }
    if (editId) DB.update('members', editId, data); else DB.insert('members', data);
    App.closeModal('memberModal');
    render();
  }

  function del(id) {
    App.confirm('למחוק חבר זה?', () => { DB.remove('members', id); render(); });
  }

  return { render, filter, openModal, edit, save, del };
})();

// ── STUDENTS ──────────────────────────────────────────
const Students = (() => {
  function render() {
    const students = DB.getAll('students');
    const active = students.filter(s=>s.status==='active').length;
    document.getElementById('page-students').innerHTML = `
      <div class="page-header">
        <div><h2>ניהול תלמידים</h2><p>${active} תלמידים פעילים</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Students.openModal()">+ תלמיד חדש</button>
        </div>
      </div>
      <div class="grid-auto" id="students-grid">${studentsGrid(students)}</div>
      <div class="modal-overlay" id="studentModal">
        <div class="modal">
          <div class="modal-header"><h3>תלמיד חדש</h3><button class="modal-close" onclick="App.closeModal('studentModal')">✕</button></div>
          <div class="modal-body">
            <div class="form-row"><div class="form-group"><label>שם מלא</label><input id="st-name"></div><div class="form-group"><label>טלפון</label><input id="st-phone"></div></div>
            <div class="form-row"><div class="form-group"><label>אימייל</label><input id="st-email" type="email"></div><div class="form-group"><label>סוג קורס</label><select id="st-course"><option value="basic">בסיסי P1-P2</option><option value="advanced">מתקדם P3-P4</option><option value="tandem">טנדם</option></select></div></div>
            <div class="form-row"><div class="form-group"><label>מדריך</label><select id="st-inst">${DB.getAll('members').filter(m=>m.certLevel==='P4'||m.certLevel==='P5').map(m=>`<option>${m.name}</option>`).join('')}</select></div><div class="form-group"><label>תאריך התחלה</label><input id="st-start" type="date" value="${new Date().toISOString().slice(0,10)}"></div></div>
          </div>
          <div class="modal-footer"><button class="btn btn-primary" onclick="Students.save()">שמור</button><button class="btn btn-secondary" onclick="App.closeModal('studentModal')">ביטול</button></div>
        </div>
      </div>
    `;
  }

  function studentsGrid(list) {
    const courseNames = { basic:'קורס בסיסי', advanced:'קורס מתקדם', tandem:'קורס טנדם' };
    return list.map(s => {
      const pct = Math.round(s.lessonsCompleted/s.totalLessons*100);
      return `<div class="card" style="padding:18px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
          <div>
            <div style="font-weight:700;font-size:15px">${s.name}</div>
            <div style="font-size:12px;color:var(--text-muted)">${s.phone}</div>
          </div>
          ${App.statusBadge(s.status)}
        </div>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px">
          📚 ${courseNames[s.courseType]||s.courseType} &nbsp;|&nbsp; 👨‍🏫 ${s.instructor}
        </div>
        <div style="margin-bottom:6px">
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
            <span>התקדמות</span><span>${pct}% (${s.lessonsCompleted}/${s.totalLessons} שיעורים)</span>
          </div>
          <div class="progress-bar"><div class="progress-fill ${pct>=80?'green':pct>=40?'':'orange'}" style="width:${pct}%"></div></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
          <div style="background:var(--bg);border-radius:8px;padding:6px 10px;font-size:11px;flex:1;text-align:center"><div style="font-weight:700;font-size:16px;color:var(--sky-blue)">${s.theory}%</div><div style="color:var(--text-muted)">תיאוריה</div></div>
          <div style="background:var(--bg);border-radius:8px;padding:6px 10px;font-size:11px;flex:1;text-align:center"><div style="font-weight:700;font-size:16px;color:var(--sunset)">${s.practical}%</div><div style="color:var(--text-muted)">מעשי</div></div>
        </div>
        ${s.certifications.length ? `<div style="margin-bottom:8px">${s.certifications.map(c=>`<span class="badge badge-green">${c}</span>`).join(' ')}</div>` : ''}
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm btn-secondary" style="flex:1" onclick="Students.updateProgress(${s.id})">עדכן התקדמות</button>
          <button class="btn btn-sm btn-danger" onclick="Students.del(${s.id})">🗑</button>
        </div>
      </div>`;
    }).join('');
  }

  function openModal() { App.openModal('studentModal'); }

  function save() {
    const data = {
      name: document.getElementById('st-name').value,
      phone: document.getElementById('st-phone').value,
      email: document.getElementById('st-email').value,
      courseType: document.getElementById('st-course').value,
      instructor: document.getElementById('st-inst').value,
      startDate: document.getElementById('st-start').value,
      status: 'active', theory: 0, practical: 0,
      lessonsCompleted: 0, totalLessons: 20, certifications: [], notes: ''
    };
    if (!data.name) { alert('יש להזין שם'); return; }
    DB.insert('students', data);
    App.closeModal('studentModal');
    render();
  }

  function updateProgress(id) {
    const s = DB.find('students', id);
    if (!s) return;
    const lessons = parseInt(prompt(`שיעורים שהושלמו (מתוך ${s.totalLessons}):`, s.lessonsCompleted));
    const theory  = parseInt(prompt('ציון תיאוריה (0-100):', s.theory));
    const practical = parseInt(prompt('ציון מעשי (0-100):', s.practical));
    if (isNaN(lessons)||isNaN(theory)||isNaN(practical)) return;
    DB.update('students', id, { lessonsCompleted: lessons, theory, practical });
    render();
  }

  function del(id) {
    App.confirm('למחוק תלמיד זה?', () => { DB.remove('students', id); render(); });
  }

  return { render, openModal, save, updateProgress, del };
})();

// ── FLIGHTS ───────────────────────────────────────────
const Flights = (() => {
  function render() {
    const flights = DB.getAll('experienceFlights');
    const booked = flights.filter(f=>f.status==='booked');
    const revenue = flights.filter(f=>f.paid && f.status!=='cancelled').reduce((s,f)=>s+f.price,0);
    document.getElementById('page-flights').innerHTML = `
      <div class="page-header">
        <div><h2>טיסות חוויה ואירועים</h2><p>${booked.length} הזמנות ממתינות</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Flights.openModal()">+ הזמנה חדשה</button>
        </div>
      </div>
      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
        <div class="stat-card"><div class="stat-icon blue">📅</div><div><div class="stat-value">${booked.length}</div><div class="stat-label">הזמנות פתוחות</div></div></div>
        <div class="stat-card"><div class="stat-icon green">✅</div><div><div class="stat-value">${flights.filter(f=>f.status==='completed').length}</div><div class="stat-label">הושלמו</div></div></div>
        <div class="stat-card"><div class="stat-icon orange">💰</div><div><div class="stat-value">₪${revenue.toLocaleString()}</div><div class="stat-label">הכנסה מאושרת</div></div></div>
        <div class="stat-card"><div class="stat-icon purple">🎉</div><div><div class="stat-value">${flights.filter(f=>f.type==='event'||f.type==='group').length}</div><div class="stat-label">אירועים וקבוצות</div></div></div>
      </div>
      <div class="card">
        <div class="table-wrap">${flightsTable(flights)}</div>
      </div>
      <div class="modal-overlay" id="flightModal">
        <div class="modal modal-lg">
          <div class="modal-header"><h3>הזמנה חדשה</h3><button class="modal-close" onclick="App.closeModal('flightModal')">✕</button></div>
          <div class="modal-body">
            <div class="form-row"><div class="form-group"><label>שם לקוח</label><input id="f-name"></div><div class="form-group"><label>טלפון</label><input id="f-phone"></div></div>
            <div class="form-row"><div class="form-group"><label>אימייל</label><input id="f-email" type="email"></div><div class="form-group"><label>סוג</label><select id="f-type"><option value="tandem">טנדם</option><option value="group">קבוצה</option><option value="event">אירוע</option></select></div></div>
            <div class="form-row"><div class="form-group"><label>תאריך</label><input id="f-date" type="date"></div><div class="form-group"><label>שעה</label><input id="f-time" type="time" value="09:00"></div></div>
            <div class="form-row"><div class="form-group"><label>מדריך</label><select id="f-inst">${DB.getAll('members').filter(m=>m.certLevel==='P4'||m.certLevel==='P5').map(m=>`<option>${m.name}</option>`).join('')}</select></div><div class="form-group"><label>מיקום</label><select id="f-loc"><option>מצפה הושעיה</option><option>מגידו</option><option>רמת הנדיב</option><option>גבעת ניל"י</option></select></div></div>
            <div class="form-row"><div class="form-group"><label>מחיר (₪)</label><input id="f-price" type="number" value="450"></div><div class="form-group"><label>שולם</label><select id="f-paid"><option value="false">לא</option><option value="true">כן</option></select></div></div>
            <div class="form-group"><label>הערות</label><textarea id="f-notes" rows="2"></textarea></div>
          </div>
          <div class="modal-footer"><button class="btn btn-primary" onclick="Flights.save()">שמור</button><button class="btn btn-secondary" onclick="App.closeModal('flightModal')">ביטול</button></div>
        </div>
      </div>
    `;
  }

  function flightsTable(list) {
    const typeMap = { tandem:'🪂 טנדם', group:'👥 קבוצה', event:'🎉 אירוע' };
    return `<table><thead><tr><th>תאריך ושעה</th><th>לקוח</th><th>סוג</th><th>מדריך</th><th>מיקום</th><th>מחיר</th><th>תשלום</th><th>סטטוס</th><th>פעולות</th></tr></thead>
    <tbody>${list.sort((a,b)=>new Date(a.date)-new Date(b.date)).map(f=>`<tr>
      <td>${App.formatDate(f.date)}<div style="font-size:11px;color:var(--text-muted)">${f.time}</div></td>
      <td><strong>${f.customerName}</strong><div style="font-size:11px">${f.phone}</div></td>
      <td>${typeMap[f.type]||f.type}</td>
      <td>${f.instructor}</td>
      <td>📍 ${f.location}</td>
      <td>₪${(f.price||0).toLocaleString()}</td>
      <td>${f.paid ? '<span class="badge badge-green">שולם</span>' : '<span class="badge badge-yellow">ממתין</span>'}</td>
      <td>${App.statusBadge(f.status)}</td>
      <td>
        ${f.status==='booked' ? `<button class="btn btn-sm btn-success" onclick="Flights.complete(${f.id})">✓ בוצע</button> <button class="btn btn-sm btn-danger" onclick="Flights.cancel(${f.id})">✕</button>` : ''}
        <button class="btn btn-sm btn-secondary" onclick="Flights.del(${f.id})">🗑</button>
      </td>
    </tr>`).join('')}</tbody></table>`;
  }

  function openModal() { App.openModal('flightModal'); }

  function save() {
    const data = {
      customerName: document.getElementById('f-name').value,
      phone: document.getElementById('f-phone').value,
      email: document.getElementById('f-email').value,
      type: document.getElementById('f-type').value,
      date: document.getElementById('f-date').value,
      time: document.getElementById('f-time').value,
      instructor: document.getElementById('f-inst').value,
      location: document.getElementById('f-loc').value,
      price: parseInt(document.getElementById('f-price').value)||450,
      paid: document.getElementById('f-paid').value === 'true',
      notes: document.getElementById('f-notes').value,
      status: 'booked', createdAt: new Date().toISOString().slice(0,10)
    };
    if (!data.customerName || !data.date) { alert('יש למלא שם ותאריך'); return; }
    DB.insert('experienceFlights', data);
    App.closeModal('flightModal');
    render();
  }

  function complete(id) { DB.update('experienceFlights', id, { status:'completed' }); render(); }
  function cancel(id)   { DB.update('experienceFlights', id, { status:'cancelled' }); render(); }
  function del(id) { App.confirm('למחוק הזמנה זו?', () => { DB.remove('experienceFlights', id); render(); }); }

  return { render, openModal, save, complete, cancel, del };
})();

// ── EQUIPMENT ─────────────────────────────────────────
const Equipment = (() => {
  function render() {
    const equip = DB.getAll('equipment');
    const warn  = equip.filter(e=>e.status==='warning'||e.status==='repair');
    document.getElementById('page-equipment').innerHTML = `
      <div class="page-header">
        <div><h2>ניהול ציוד</h2><p>${equip.length} פריטי ציוד, ${warn.length} דורשים תשומת לב</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Equipment.openModal()">+ ציוד חדש</button>
        </div>
      </div>
      ${warn.length ? `<div style="background:#fef9c3;border:1.5px solid #eab308;border-radius:10px;padding:14px 18px;margin-bottom:18px;display:flex;gap:12px;align-items:flex-start">
        <span style="font-size:22px">⚠️</span>
        <div>
          <strong>ציוד הדורש תשומת לב:</strong>
          ${warn.map(e=>`<div style="font-size:13px;margin-top:4px">• <strong>${e.name}</strong> — ${e.notes||e.status}</div>`).join('')}
        </div>
      </div>` : ''}
      <div class="stats-grid" style="grid-template-columns:repeat(5,1fr)">
        ${['glider','harness','reserve','helmet','instrument'].map(t=>{
          const icons={glider:'🪂',harness:'🦺',reserve:'🛡️',helmet:'⛑️',instrument:'📡'};
          const names={glider:'כנפיים',harness:'רתמות',reserve:'מצנחי בטיחות',helmet:'קסדות',instrument:'מכשירים'};
          const cnt = equip.filter(e=>e.type===t).length;
          return `<div class="stat-card"><div class="stat-icon blue">${icons[t]}</div><div><div class="stat-value">${cnt}</div><div class="stat-label">${names[t]}</div></div></div>`;
        }).join('')}
      </div>
      <div class="grid-auto">${equipCards(equip)}</div>
      <div class="modal-overlay" id="equipModal">
        <div class="modal modal-lg">
          <div class="modal-header"><h3>ציוד חדש</h3><button class="modal-close" onclick="App.closeModal('equipModal')">✕</button></div>
          <div class="modal-body">
            <div class="form-row"><div class="form-group"><label>שם</label><input id="eq-name"></div><div class="form-group"><label>סוג</label><select id="eq-type"><option value="glider">כנף</option><option value="harness">רתמה</option><option value="reserve">מצנח בטיחות</option><option value="helmet">קסדה</option><option value="instrument">מכשיר</option><option value="radio">רדיו</option></select></div></div>
            <div class="form-row"><div class="form-group"><label>יצרן</label><input id="eq-brand"></div><div class="form-group"><label>מודל</label><input id="eq-model"></div></div>
            <div class="form-row"><div class="form-group"><label>מספר סידורי</label><input id="eq-serial"></div><div class="form-group"><label>תאריך רכישה</label><input id="eq-purchase" type="date"></div></div>
            <div class="form-row"><div class="form-group"><label>תחזוקה אחרונה</label><input id="eq-lastmaint" type="date"></div><div class="form-group"><label>תחזוקה הבאה</label><input id="eq-nextmaint" type="date"></div></div>
            <div class="form-group"><label>הערות</label><textarea id="eq-notes" rows="2"></textarea></div>
          </div>
          <div class="modal-footer"><button class="btn btn-primary" onclick="Equipment.save()">שמור</button><button class="btn btn-secondary" onclick="App.closeModal('equipModal')">ביטול</button></div>
        </div>
      </div>
    `;
  }

  function equipCards(list) {
    const typeIcons={glider:'🪂',harness:'🦺',reserve:'🛡️',helmet:'⛑️',instrument:'📡',radio:'📻'};
    const typeNames={glider:'כנף',harness:'רתמה',reserve:'מצנח בטיחות',helmet:'קסדה',instrument:'מכשיר',radio:'רדיו'};
    return list.map(e => {
      const days = App.daysUntil(e.nextMaintenance);
      const maintClass = days !== null && days <= 30 ? 'badge-red' : days !== null && days <= 90 ? 'badge-yellow' : 'badge-green';
      return `<div class="equip-card">
        <div class="equip-status ${e.status==='active'?'ok':e.status==='warning'?'warn':e.status==='repair'?'repair':'danger'}"></div>
        <div style="font-size:28px;margin-bottom:8px">${typeIcons[e.type]||'📦'}</div>
        <div style="font-weight:700;font-size:13px;margin-bottom:2px">${e.name}</div>
        <div style="font-size:11px;color:var(--text-muted);margin-bottom:8px">${typeNames[e.type]||e.type} | ${e.brand} ${e.model}</div>
        <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">S/N: ${e.serial}</div>
        <dl style="font-size:12px">
          <div class="info-row"><dt>שעות טיסה</dt><dd>${e.flightHours} שע'</dd></div>
          <div class="info-row"><dt>המראות</dt><dd>${e.launches}</dd></div>
          <div class="info-row"><dt>מצב</dt><dd>${App.conditionBadge(e.condition)}</dd></div>
          <div class="info-row"><dt>תחזוקה הבאה</dt><dd><span class="badge ${maintClass}">${App.formatDate(e.nextMaintenance)}</span></dd></div>
        </dl>
        ${e.notes ? `<div style="margin-top:8px;font-size:12px;background:#fef9c3;padding:6px 8px;border-radius:6px">⚠️ ${e.notes}</div>` : ''}
        <div style="display:flex;gap:6px;margin-top:10px">
          <button class="btn btn-sm btn-secondary" style="flex:1" onclick="Equipment.logMaint(${e.id})">🔧 תחזוקה</button>
          <button class="btn btn-sm btn-danger" onclick="Equipment.del(${e.id})">🗑</button>
        </div>
      </div>`;
    }).join('');
  }

  function openModal() { App.openModal('equipModal'); }

  function save() {
    const data = {
      name: document.getElementById('eq-name').value,
      type: document.getElementById('eq-type').value,
      brand: document.getElementById('eq-brand').value,
      model: document.getElementById('eq-model').value,
      serial: document.getElementById('eq-serial').value,
      purchaseDate: document.getElementById('eq-purchase').value,
      lastMaintenance: document.getElementById('eq-lastmaint').value,
      nextMaintenance: document.getElementById('eq-nextmaint').value,
      notes: document.getElementById('eq-notes').value,
      owner: 'club', status: 'active', condition: 'good', flightHours: 0, launches: 0
    };
    if (!data.name) { alert('יש להזין שם'); return; }
    DB.insert('equipment', data);
    App.closeModal('equipModal');
    render();
  }

  function logMaint(id) {
    const today = new Date().toISOString().slice(0,10);
    const nextYear = new Date(Date.now()+365*86400000).toISOString().slice(0,10);
    DB.update('equipment', id, { lastMaintenance: today, nextMaintenance: nextYear, status: 'active', condition: 'good', notes: '' });
    alert('תחזוקה נרשמה בהצלחה!');
    render();
  }

  function del(id) {
    App.confirm('למחוק פריט ציוד?', () => { DB.remove('equipment', id); render(); });
  }

  return { render, openModal, save, logMaint, del };
})();

// ── SUPPLIERS ─────────────────────────────────────────
const Suppliers = (() => {
  function render() {
    const suppliers = DB.getAll('suppliers');
    document.getElementById('page-suppliers').innerHTML = `
      <div class="page-header">
        <div><h2>ניהול ספקים</h2><p>${suppliers.length} ספקים רשומים</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Suppliers.openModal()">+ ספק חדש</button>
        </div>
      </div>
      <div class="grid-auto">${supplierCards(suppliers)}</div>
      <div class="modal-overlay" id="supplierModal">
        <div class="modal">
          <div class="modal-header"><h3>ספק חדש</h3><button class="modal-close" onclick="App.closeModal('supplierModal')">✕</button></div>
          <div class="modal-body">
            <div class="form-row"><div class="form-group"><label>שם ספק</label><input id="sup-name"></div><div class="form-group"><label>קטגוריה</label><input id="sup-cat"></div></div>
            <div class="form-row"><div class="form-group"><label>איש קשר</label><input id="sup-contact"></div><div class="form-group"><label>טלפון</label><input id="sup-phone"></div></div>
            <div class="form-row"><div class="form-group"><label>אימייל</label><input id="sup-email" type="email"></div><div class="form-group"><label>אתר אינטרנט</label><input id="sup-web"></div></div>
            <div class="form-group"><label>הערות</label><textarea id="sup-notes" rows="2"></textarea></div>
          </div>
          <div class="modal-footer"><button class="btn btn-primary" onclick="Suppliers.save()">שמור</button><button class="btn btn-secondary" onclick="App.closeModal('supplierModal')">ביטול</button></div>
        </div>
      </div>
    `;
  }

  function supplierCards(list) {
    return list.map(s => `<div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px">
        <div>
          <div style="font-weight:700;font-size:15px">${s.name}</div>
          <div style="font-size:12px;color:var(--text-muted)">${s.category}</div>
        </div>
        ${App.statusBadge(s.status)}
      </div>
      <dl>
        <div class="info-row"><dt>איש קשר</dt><dd>${s.contact}</dd></div>
        <div class="info-row"><dt>טלפון</dt><dd>${s.phone}</dd></div>
        <div class="info-row"><dt>אימייל</dt><dd>${s.email}</dd></div>
        <div class="info-row"><dt>הזמנה אחרונה</dt><dd>${App.formatDate(s.lastOrder)}</dd></div>
      </dl>
      ${s.notes ? `<div style="margin-top:8px;font-size:12px;color:var(--text-muted)">${s.notes}</div>` : ''}
      <div style="display:flex;gap:6px;margin-top:12px">
        <button class="btn btn-sm btn-secondary" style="flex:1" onclick="window.open('mailto:${s.email}')">✉️ שלח מייל</button>
        <button class="btn btn-sm btn-danger" onclick="Suppliers.del(${s.id})">🗑</button>
      </div>
    </div>`).join('');
  }

  function openModal() { App.openModal('supplierModal'); }

  function save() {
    const data = {
      name: document.getElementById('sup-name').value,
      category: document.getElementById('sup-cat').value,
      contact: document.getElementById('sup-contact').value,
      phone: document.getElementById('sup-phone').value,
      email: document.getElementById('sup-email').value,
      website: document.getElementById('sup-web').value,
      notes: document.getElementById('sup-notes').value,
      status: 'active', lastOrder: ''
    };
    if (!data.name) { alert('יש להזין שם'); return; }
    DB.insert('suppliers', data);
    App.closeModal('supplierModal');
    render();
  }

  function del(id) {
    App.confirm('למחוק ספק זה?', () => { DB.remove('suppliers', id); render(); });
  }

  return { render, openModal, save, del };
})();

// ── WEATHER ───────────────────────────────────────────
const Weather = (() => {
  const sites = ['מצפה הושעיה','מגידו','רמת הנדיב','גבעת ניל"י'];
  const forecasts = [
    { day:'היום', icon:'⛅', temp:22, wind:18, windDir:'מערב', humidity:55, cloud:30, score:'excellent' },
    { day:'מחר', icon:'☀️', temp:24, wind:15, windDir:'מערב-צפון', humidity:48, cloud:10, score:'excellent' },
    { day:'יום ג\'', icon:'☀️', temp:26, wind:22, windDir:'מערב', humidity:50, cloud:5, score:'good' },
    { day:'יום ד\'', icon:'🌤️', temp:21, wind:28, windDir:'צפון-מערב', humidity:62, cloud:40, score:'good' },
    { day:'יום ה\'', icon:'⛅', temp:19, wind:35, windDir:'צפון', humidity:70, cloud:60, score:'poor' },
    { day:'יום ו\'', icon:'🌧️', temp:17, wind:40, windDir:'דרום-מערב', humidity:85, cloud:90, score:'poor' },
    { day:'שבת', icon:'⛅', temp:20, wind:20, windDir:'מערב', humidity:60, cloud:35, score:'good' }
  ];

  function render() {
    const today = forecasts[0];
    document.getElementById('page-weather').innerHTML = `
      <div class="page-header">
        <div><h2>תחזית מזג אוויר</h2><p>מידע מטאורולוגי לאתרי הטיסה</p></div>
        <div class="header-actions">
          <select id="weather-site" onchange="Weather.render()" style="padding:8px 12px;border-radius:8px;border:1.5px solid var(--border)">
            ${sites.map(s=>`<option>${s}</option>`).join('')}
          </select>
          <button class="btn btn-secondary" onclick="Weather.render()">🔄 רענן</button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:20px">
        <div class="weather-big">
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <div>
              <div style="font-size:14px;opacity:.8;margin-bottom:6px">📍 ${document.getElementById('weather-site')?.value||sites[0]}</div>
              <div style="font-size:64px">${today.icon}</div>
              <div class="weather-temp">${today.temp}°C</div>
              <div class="weather-desc">בהיר חלקית</div>
            </div>
            <div style="text-align:left">
              <div class="fly-score ${today.score}">
                ${today.score==='excellent'?'✈️ מצוין לטיסה':today.score==='good'?'✈️ טוב לטיסה':'⚠️ לא מומלץ'}
              </div>
            </div>
          </div>
          <div class="weather-meta">
            <div class="weather-meta-item">💨 רוח: <span>${today.wind} קמ"ש ${today.windDir}</span></div>
            <div class="weather-meta-item">💧 לחות: <span>${today.humidity}%</span></div>
            <div class="weather-meta-item">☁️ עננות: <span>${today.cloud}%</span></div>
          </div>
          <div class="wind-meter">
            <span style="font-size:20px">🧭</span>
            <div>
              <div style="font-weight:700">כיוון רוח: ${today.windDir}</div>
              <div style="font-size:13px;opacity:.8">מהירות: ${today.wind} קמ"ש | אידיאלי: 10-25 קמ"ש</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">📊 תחזית 7 ימים</div>
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center">
            ${forecasts.map(f=>`<div style="padding:8px 4px;border-radius:8px;background:var(--bg);border:1.5px solid ${f.score==='excellent'?'var(--green)':f.score==='good'?'var(--yellow)':'var(--red)'}">
              <div style="font-size:10px;font-weight:600;color:var(--text-muted)">${f.day}</div>
              <div style="font-size:20px;margin:4px 0">${f.icon}</div>
              <div style="font-size:12px;font-weight:700">${f.temp}°</div>
              <div style="font-size:10px;color:var(--text-muted)">${f.wind}קמ"ש</div>
            </div>`).join('')}
          </div>
          <div style="margin-top:16px">
            <div class="card-title">מפתח:</div>
            <div style="display:flex;gap:12px;font-size:12px">
              <span style="color:var(--green)">🟢 מצוין לטיסה</span>
              <span style="color:var(--yellow)">🟡 טוב לטיסה</span>
              <span style="color:var(--red)">🔴 לא מומלץ</span>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-3">
        <div class="card">
          <div class="card-title">🌡️ פרמטרי תרמיקה</div>
          <dl>
            <div class="info-row"><dt>בסיס עננים</dt><dd>1,200-1,800 מ'</dd></div>
            <div class="info-row"><dt>כוח תרמיקה</dt><dd>2-4 מ'/שנייה</dd></div>
            <div class="info-row"><dt>חלון תרמי</dt><dd>11:00-16:00</dd></div>
            <div class="info-row"><dt>CAPE</dt><dd>450 J/kg (נמוך)</dd></div>
            <div class="info-row"><dt>Showalter Index</dt><dd>+3 (יציב)</dd></div>
          </dl>
        </div>
        <div class="card">
          <div class="card-title">💨 פרמטרי רוח לאתרים</div>
          ${sites.slice(0,3).map((site,i)=>{
            const winds=[{v:18,d:'מערב'},{v:20,d:'מערב'},{v:16,d:'ד-מ'}];
            const w=winds[i]||{v:18,d:'מערב'};
            return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)">
              <span style="font-size:13px">${site}</span>
              <span class="badge badge-blue">💨 ${w.v} קמ"ש ${w.d}</span>
            </div>`;
          }).join('')}
        </div>
        <div class="card">
          <div class="card-title">📋 הנחיות בטיחות</div>
          <div style="font-size:13px;line-height:2">
            ✅ רוח מהמערב - אידיאלי<br>
            ✅ ייצוב תרמי טוב<br>
            ✅ ראות מצוינת (+20 ק"מ)<br>
            ⚠️ יום ה'-ו': רוח חזקה מ-35 קמ"ש<br>
            ❌ יום ו': גשם - הטיסות מבוטלות
          </div>
        </div>
      </div>
    `;
  }

  return { render };
})();

// ── COMMUNITY ─────────────────────────────────────────
const Community = (() => {
  function render() {
    const posts = DB.getAll('posts');
    document.getElementById('page-community').innerHTML = `
      <div class="page-header">
        <div><h2>קהילת המועדון</h2><p>שיחות, עדכונים ושיתוף</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Community.openPostModal()">+ פוסט חדש</button>
        </div>
      </div>
      <div class="grid-2">
        <div>
          <div id="posts-feed">${postsFeed(posts)}</div>
        </div>
        <div>
          <div class="card" style="margin-bottom:16px">
            <div class="card-title">📌 הודעות מנהל</div>
            <div style="padding:12px;background:var(--sky-light);border-radius:8px;font-size:13px;line-height:1.8">
              <strong>📅 אירוע קיץ:</strong> 20.6.2026 - ערב טיסות שקיעה + ברביקיו. הרשמה עד 20/5.<br>
              <strong>🔧 תחזוקה:</strong> כנף Ozone Mojo 6 יוצאת לבדיקה שבועית.<br>
              <strong>⛅ מזג אוויר:</strong> סוף שבוע הקרוב - תנאים מצוינים!
            </div>
          </div>
          <div class="card" style="margin-bottom:16px">
            <div class="card-title">🏆 חברים מובילים החודש</div>
            ${DB.getAll('members').sort((a,b)=>b.totalFlights-a.totalFlights).slice(0,5).map((m,i)=>`
              <div style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--border)">
                <span style="font-size:18px">${['🥇','🥈','🥉','4️⃣','5️⃣'][i]}</span>
                <span style="font-weight:600;flex:1">${m.name}</span>
                <span style="font-size:12px;color:var(--text-muted)">🪂 ${m.totalFlights} טיסות</span>
              </div>`).join('')}
          </div>
          <div class="card">
            <div class="card-title">📸 גלריה אחרונה</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
              ${['🌄','🪂','⛰️','🌅','🏔️','🌤️'].map(e=>`<div style="background:linear-gradient(135deg,var(--sky-light),#dbeafe);border-radius:8px;height:70px;display:flex;align-items:center;justify-content:center;font-size:30px;cursor:pointer">${e}</div>`).join('')}
            </div>
          </div>
        </div>
      </div>
      <div class="modal-overlay" id="postModal">
        <div class="modal">
          <div class="modal-header"><h3>פוסט חדש</h3><button class="modal-close" onclick="App.closeModal('postModal')">✕</button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group"><label>כותרת</label><input id="p-title"></div>
              <div class="form-group"><label>קטגוריה</label><select id="p-cat"><option value="הודעה">הודעה</option><option value="טיסה">טיסה</option><option value="ציוד">ציוד</option><option value="שאלה">שאלה</option><option value="אירוע">אירוע</option></select></div>
            </div>
            <div class="form-group"><label>תוכן</label><textarea id="p-content" rows="5"></textarea></div>
          </div>
          <div class="modal-footer"><button class="btn btn-primary" onclick="Community.savePost()">פרסם</button><button class="btn btn-secondary" onclick="App.closeModal('postModal')">ביטול</button></div>
        </div>
      </div>
    `;
  }

  function postsFeed(posts) {
    return posts.map(p=>`<div class="post-card">
      <div class="post-header">
        <div class="avatar-sm" style="width:38px;height:38px;font-size:14px">${p.avatar}</div>
        <div>
          <div style="font-weight:700;font-size:13px">${p.author}</div>
          <div class="post-meta">${p.role} | ${App.formatDate(p.createdAt)}</div>
        </div>
        <span class="post-category">${p.category}</span>
      </div>
      <div style="font-weight:700;font-size:14px;margin-bottom:6px">${p.title}</div>
      <div class="post-content">${p.content}</div>
      <div class="post-actions">
        <button class="post-action-btn" onclick="Community.like(${p.id}, this)">❤️ ${p.likes}</button>
        <button class="post-action-btn">💬 ${p.comments} תגובות</button>
        <button class="post-action-btn">🔗 שתף</button>
      </div>
    </div>`).join('');
  }

  function openPostModal() { App.openModal('postModal'); }

  function savePost() {
    const settings = DB.get('settings');
    const data = {
      author: settings.currentUser.name,
      role: settings.currentUser.role,
      avatar: settings.currentUser.initials,
      category: document.getElementById('p-cat').value,
      title: document.getElementById('p-title').value,
      content: document.getElementById('p-content').value,
      createdAt: new Date().toISOString().slice(0,10),
      likes: 0, comments: 0
    };
    if (!data.title || !data.content) { alert('יש למלא כותרת ותוכן'); return; }
    DB.insert('posts', data);
    App.closeModal('postModal');
    render();
  }

  function like(id, btn) {
    const p = DB.find('posts', id);
    if (!p) return;
    DB.update('posts', id, { likes: p.likes+1 });
    btn.textContent = `❤️ ${p.likes+1}`;
  }

  return { render, openPostModal, savePost, like };
})();

// ── ROUTES ────────────────────────────────────────────
const Routes = (() => {
  let map = null;
  let selectedRoute = null;

  function render() {
    const routes = DB.getAll('routes');
    document.getElementById('page-routes').innerHTML = `
      <div class="page-header">
        <div><h2>מסלולי טיסה ואתרים</h2><p>${routes.length} אתרי טיסה ידועים</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Routes.openModal()">+ אתר חדש</button>
        </div>
      </div>
      <div class="grid-2">
        <div>
          <div id="routeMap"></div>
        </div>
        <div>
          <div id="routes-list">${routesList(routes, null)}</div>
        </div>
      </div>
      <div class="modal-overlay" id="routeModal">
        <div class="modal">
          <div class="modal-header"><h3>אתר טיסה חדש</h3><button class="modal-close" onclick="App.closeModal('routeModal')">✕</button></div>
          <div class="modal-body">
            <div class="form-row"><div class="form-group"><label>שם האתר</label><input id="rt-name"></div><div class="form-group"><label>אזור</label><input id="rt-region"></div></div>
            <div class="form-row"><div class="form-group"><label>קו רוחב</label><input id="rt-lat" type="number" step="0.0001"></div><div class="form-group"><label>קו אורך</label><input id="rt-lng" type="number" step="0.0001"></div></div>
            <div class="form-row"><div class="form-group"><label>גובה (מ')</label><input id="rt-alt" type="number"></div><div class="form-group"><label>רמת קושי</label><select id="rt-diff"><option value="beginner">מתחילים</option><option value="intermediate">ביניים</option><option value="advanced">מתקדמים</option><option value="expert">מומחים</option></select></div></div>
            <div class="form-row"><div class="form-group"><label>כיוון רוח</label><input id="rt-wind"></div><div class="form-group"><label>עונה</label><input id="rt-season"></div></div>
            <div class="form-group"><label>תיאור</label><textarea id="rt-desc" rows="3"></textarea></div>
          </div>
          <div class="modal-footer"><button class="btn btn-primary" onclick="Routes.save()">שמור</button><button class="btn btn-secondary" onclick="App.closeModal('routeModal')">ביטול</button></div>
        </div>
      </div>
    `;
    initMap(routes);
  }

  function routesList(routes, selId) {
    const diffMap={beginner:'מתחילים',intermediate:'ביניים',advanced:'מתקדמים',expert:'מומחים'};
    const diffBadge={beginner:'badge-green',intermediate:'badge-blue',advanced:'badge-orange',expert:'badge-red'};
    return routes.map(r=>`
      <div class="route-list-item ${selId===r.id?'selected':''}" onclick="Routes.select(${r.id})">
        <div class="route-icon">${r.photo}</div>
        <div style="flex:1">
          <div style="font-weight:700;font-size:14px">${r.name}</div>
          <div style="font-size:12px;color:var(--text-muted)">${r.region} | גובה: ${r.altitude} מ'</div>
          <div style="margin-top:4px">
            <span class="badge ${diffBadge[r.difficulty]||'badge-gray'}">${diffMap[r.difficulty]||r.difficulty}</span>
            <span class="badge badge-blue" style="margin-right:4px">💨 ${r.windDir}</span>
            ${App.statusBadge(r.status)}
          </div>
        </div>
      </div>`).join('');
  }

  function initMap(routes) {
    if (typeof L === 'undefined') {
      document.getElementById('routeMap').innerHTML = '<div style="height:420px;display:flex;align-items:center;justify-content:center;background:var(--sky-light);border-radius:12px;font-size:14px;color:var(--text-muted)">🗺️ מפה תיטען עם חיבור לאינטרנט</div>';
      return;
    }
    if (map) { map.remove(); map = null; }
    map = L.map('routeMap').setView([32.65, 35.2], 9);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
    const icons={beginner:'🟢',intermediate:'🔵',advanced:'🟠',expert:'🔴'};
    routes.forEach(r => {
      const marker = L.marker([r.lat, r.lng]).addTo(map);
      marker.bindPopup(`<b>${r.name}</b><br>${r.region}<br>גובה: ${r.altitude} מ'<br>${r.description}`);
      marker.on('click', () => Routes.select(r.id));
    });
  }

  function select(id) {
    selectedRoute = id;
    const routes = DB.getAll('routes');
    document.getElementById('routes-list').innerHTML = routesList(routes, id);
    const r = DB.find('routes', id);
    if (r && map) map.setView([r.lat, r.lng], 12);
  }

  function openModal() { App.openModal('routeModal'); }

  function save() {
    const data = {
      name: document.getElementById('rt-name').value,
      region: document.getElementById('rt-region').value,
      lat: parseFloat(document.getElementById('rt-lat').value)||32.7,
      lng: parseFloat(document.getElementById('rt-lng').value)||35.2,
      altitude: parseInt(document.getElementById('rt-alt').value)||300,
      difficulty: document.getElementById('rt-diff').value,
      windDir: document.getElementById('rt-wind').value,
      season: document.getElementById('rt-season').value,
      description: document.getElementById('rt-desc').value,
      status: 'active', photo: '🏔️'
    };
    if (!data.name) { alert('יש להזין שם'); return; }
    DB.insert('routes', data);
    App.closeModal('routeModal');
    render();
  }

  return { render, select, openModal, save };
})();

// ── LEARNING ──────────────────────────────────────────
const Learning = (() => {
  let activeTab = 'courses';

  const lessons = [
    { id:1, courseId:1, title:'מבוא לטיסת מצנח רחיפה', duration:'45 דק\'', type:'video', done:true },
    { id:2, courseId:1, title:'ציוד בסיסי - כנף, רתמה, קסדה', duration:'60 דק\'', type:'video', done:true },
    { id:3, courseId:1, title:'מזג אוויר ובטיחות', duration:'90 דק\'', type:'theory', done:false },
    { id:4, courseId:1, title:'תרגול הרמת כנף ביבשה', duration:'120 דק\'', type:'practical', done:false },
    { id:5, courseId:2, title:'תרמיקה ותחנות לחץ', duration:'90 דק\'', type:'theory', done:false },
    { id:6, courseId:2, title:'ניתוח מטאורולוגיה לטיסת XC', duration:'75 דק\'', type:'video', done:false },
  ];

  function render() {
    const courses = DB.getAll('courses');
    document.getElementById('page-learning').innerHTML = `
      <div class="page-header">
        <div><h2>אזור למידה</h2><p>קורסים אונליין, שיעורים ומשאבים</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Learning.openCourseModal()">+ קורס חדש</button>
        </div>
      </div>
      <div class="tabs">
        <button class="tab-btn ${activeTab==='courses'?'active':''}" onclick="Learning.switchTab('courses')">📚 קורסים</button>
        <button class="tab-btn ${activeTab==='lessons'?'active':''}" onclick="Learning.switchTab('lessons')">🎬 שיעורים</button>
        <button class="tab-btn ${activeTab==='resources'?'active':''}" onclick="Learning.switchTab('resources')">📋 חומרי לימוד</button>
      </div>
      <div id="learning-content">${renderTab(courses)}</div>
      <div class="modal-overlay" id="courseModal">
        <div class="modal">
          <div class="modal-header"><h3>קורס חדש</h3><button class="modal-close" onclick="App.closeModal('courseModal')">✕</button></div>
          <div class="modal-body">
            <div class="form-group"><label>שם הקורס</label><input id="c-title"></div>
            <div class="form-row"><div class="form-group"><label>רמה</label><select id="c-level"><option value="beginner">מתחילים</option><option value="intermediate">ביניים</option><option value="advanced">מתקדמים</option></select></div><div class="form-group"><label>מדריך</label><input id="c-inst"></div></div>
            <div class="form-row"><div class="form-group"><label>משך</label><input id="c-dur"></div><div class="form-group"><label>מספר מודולים</label><input id="c-mods" type="number" value="5"></div></div>
            <div class="form-group"><label>תיאור</label><textarea id="c-desc" rows="3"></textarea></div>
          </div>
          <div class="modal-footer"><button class="btn btn-primary" onclick="Learning.saveCourse()">שמור</button><button class="btn btn-secondary" onclick="App.closeModal('courseModal')">ביטול</button></div>
        </div>
      </div>
    `;
  }

  function renderTab(courses) {
    if (activeTab === 'courses') return coursesGrid(courses);
    if (activeTab === 'lessons') return lessonsView();
    return resourcesView();
  }

  function coursesGrid(courses) {
    const lvlMap={beginner:'מתחילים',intermediate:'ביניים',advanced:'מתקדמים'};
    const lvlBadge={beginner:'badge-green',intermediate:'badge-blue',advanced:'badge-purple'};
    return `<div class="grid-auto">${courses.map(c=>`
      <div class="course-card">
        <div class="course-thumb" style="background:linear-gradient(135deg,var(--sky-light),#dbeafe)">${c.thumb}</div>
        <div class="course-body">
          <div class="course-title">${c.title}</div>
          <div class="course-meta">
            <span class="badge ${lvlBadge[c.level]||'badge-gray'}">${lvlMap[c.level]||c.level}</span>
            ${App.statusBadge(c.status)}
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px">
            👨‍🏫 ${c.instructor} | ⏱️ ${c.duration} | 📦 ${c.modules} מודולים
          </div>
          <div style="font-size:12px;margin-bottom:10px">${c.description}</div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:12px;color:var(--text-muted)">👥 ${c.enrolled} נרשמו</span>
            <button class="btn btn-primary btn-sm">פתח קורס</button>
          </div>
        </div>
      </div>`).join('')}</div>`;
  }

  function lessonsView() {
    const typeIcons={video:'🎬',theory:'📖',practical:'🏃',quiz:'❓'};
    return `<div class="card">
      <div class="card-title">שיעורים זמינים</div>
      ${lessons.map(l=>`<div style="display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid var(--border)">
        <span style="font-size:24px">${typeIcons[l.type]||'📄'}</span>
        <div style="flex:1">
          <div style="font-weight:600;font-size:13px">${l.title}</div>
          <div style="font-size:12px;color:var(--text-muted)">⏱️ ${l.duration} | ${l.type==='video'?'וידאו':l.type==='theory'?'תיאוריה':l.type==='practical'?'מעשי':'חידון'}</div>
        </div>
        ${l.done ? '<span class="badge badge-green">✓ הושלם</span>' : `<button class="btn btn-primary btn-sm" onclick="Learning.openLesson(${l.id})">התחל</button>`}
      </div>`).join('')}
    </div>`;
  }

  function resourcesView() {
    const resources = [
      { icon:'📄', title:'מדריך בטיחות מועדון', type:'PDF', size:'2.3 MB' },
      { icon:'📊', title:'טבלת תחזוקה ציוד', type:'PDF', size:'0.8 MB' },
      { icon:'🗺️', title:'מפות אתרי טיסה - ישראל', type:'PDF', size:'5.1 MB' },
      { icon:'📹', title:'סרטוני בטיחות - SIV', type:'Video', size:'220 MB' },
      { icon:'📋', title:'טפסי הצהרת בריאות', type:'DOCX', size:'0.3 MB' },
      { icon:'📏', title:'חוקי CAA לטיסת מצנח', type:'PDF', size:'1.2 MB' },
    ];
    return `<div class="card">
      <div class="card-title">📋 חומרי לימוד ומשאבים</div>
      <div class="grid-2">${resources.map(r=>`
        <div style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--bg);border-radius:8px;cursor:pointer;border:1px solid var(--border)" onmouseover="this.style.borderColor='var(--sky-blue)'" onmouseout="this.style.borderColor='var(--border)'">
          <span style="font-size:28px">${r.icon}</span>
          <div style="flex:1">
            <div style="font-weight:600;font-size:13px">${r.title}</div>
            <div style="font-size:11px;color:var(--text-muted)">${r.type} | ${r.size}</div>
          </div>
          <button class="btn btn-secondary btn-sm">⬇️ הורד</button>
        </div>`).join('')}
      </div>
    </div>`;
  }

  function switchTab(tab) { activeTab = tab; render(); }
  function openCourseModal() { App.openModal('courseModal'); }
  function openLesson(id) { alert(`פותח שיעור ${id}... (בגרסה הבאה יוצג ממשק וידאו מלא)`); }

  function saveCourse() {
    const data = {
      title: document.getElementById('c-title').value,
      level: document.getElementById('c-level').value,
      instructor: document.getElementById('c-inst').value,
      duration: document.getElementById('c-dur').value,
      modules: parseInt(document.getElementById('c-mods').value)||5,
      description: document.getElementById('c-desc').value,
      enrolled: 0, status: 'upcoming', thumb: '📚'
    };
    if (!data.title) { alert('יש להזין שם קורס'); return; }
    DB.insert('courses', data);
    App.closeModal('courseModal');
    render();
  }

  return { render, switchTab, openCourseModal, openLesson, saveCourse };
})();

// ── BOOT ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => { if (e.target === overlay) App.closeAllModals(); });
  });
  const notifBtn = document.getElementById('notif-btn');
  if (notifBtn) {
    notifBtn.addEventListener('click', () => {
      document.getElementById('notif-panel').classList.toggle('open');
    });
  }
  App.init();
});
