// ========================================
// NEON ANALYTICS DASHBOARD - SCRIPT
// Futuristic SaaS • Fully Client-Side
// ========================================

// Tailwind script configuration
function initTailwind() {
  document.documentElement.style.setProperty('--accent', '#00f3ff');
  
  // Optional: extend Tailwind config if needed
  if (typeof tailwind !== 'undefined') {
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            'display': ['Space Grotesk', 'system-ui', 'sans-serif']
          }
        }
      }
    };
  }
}

// Global state
let charts = {};
let liveUpdateInterval = null;
let activityUpdateInterval = null;
let currentMetrics = {
  revenue: 184920,
  users: 48291,
  conversion: 7.84,
  aiScore: 94.7,
  growth: 31.6
};

let activityItems = [];
const MAX_ACTIVITY_ITEMS = 9;

// Fake data for charts
let revenueData = [142000, 151300, 138900, 167400, 159200, 172800, 184920];
let revenueLabels = ['May 20', 'May 21', 'May 22', 'May 23', 'May 24', 'May 25', 'May 26'];

let livePerformanceData = [8200, 9100, 7850, 11200, 9800, 12400, 13100, 11800, 14200];
let liveLabels = ['14:00', '14:05', '14:10', '14:15', '14:20', '14:25', '14:30', '14:35', '14:40'];

const acquisitionData = {
  labels: ['Organic', 'Paid Ads', 'Referral', 'Social', 'AI Discovery'],
  values: [18400, 9200, 6800, 5100, 12400]
};

const trafficData = {
  labels: ['Direct', 'Organic Search', 'Social', 'Referral', 'AI Agents'],
  values: [32, 28, 18, 12, 10]
};

// Initialize Lucide icons
function initLucide() {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

// Format numbers with commas and decimals
function formatNumber(num, decimals = 0) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 10000) return Math.round(num).toLocaleString();
  return num.toLocaleString(undefined, { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  });
}

// Animate counter from current to target
function animateCounter(element, start, end, duration = 800, decimals = 0) {
  const startTime = performance.now();
  const isRevenue = element.id.includes('revenue');
  const prefix = isRevenue ? '$' : '';
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = start + (end - start) * eased;
    
    if (isRevenue) {
      element.textContent = prefix + formatNumber(Math.floor(current));
    } else if (element.id.includes('conversion') || element.id.includes('growth')) {
      element.textContent = current.toFixed(decimals) + (element.id.includes('conversion') ? '%' : '%');
    } else if (element.id.includes('ai')) {
      element.textContent = current.toFixed(1);
    } else {
      element.textContent = formatNumber(Math.floor(current));
    }
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      // Ensure final value
      if (isRevenue) element.textContent = prefix + formatNumber(end);
      else if (element.id.includes('conversion')) element.textContent = end.toFixed(2) + '%';
      else if (element.id.includes('growth')) element.textContent = '+' + end.toFixed(1) + '%';
      else if (element.id.includes('ai')) element.textContent = end.toFixed(1);
      else element.textContent = formatNumber(end);
    }
  }
  
  requestAnimationFrame(update);
}

// Update metric cards with animation
function updateMetrics(newMetrics = null) {
  if (newMetrics) currentMetrics = { ...currentMetrics, ...newMetrics };
  
  const updates = [
    { id: 'metric-revenue', value: currentMetrics.revenue, decimals: 0 },
    { id: 'metric-users', value: currentMetrics.users, decimals: 0 },
    { id: 'metric-conversion', value: currentMetrics.conversion, decimals: 2 },
    { id: 'metric-ai-score', value: currentMetrics.aiScore, decimals: 1 },
    { id: 'metric-growth', value: currentMetrics.growth, decimals: 1 }
  ];
  
  updates.forEach(({ id, value, decimals }) => {
    const el = document.getElementById(id);
    if (!el) return;
    
    const currentText = el.textContent.replace(/[$,+%]/g, '');
    let currentVal = parseFloat(currentText) || 0;
    
    if (id.includes('revenue')) currentVal = parseInt(currentText.replace(/,/g, '')) || 0;
    
    animateCounter(el, currentVal, value, 650, decimals);
  });
  
  // Occasionally update sparklines too
  if (Math.random() > 0.6) {
    updateAllSparklines();
  }
}

// Create or update a sparkline chart
function createSparkline(canvasId, data, color = '#00f3ff') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  
  if (charts[canvasId]) {
    charts[canvasId].destroy();
  }
  
  const ctx = canvas.getContext('2d');
  
  charts[canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map((_, i) => i),
      datasets: [{
        data: data,
        borderColor: color,
        borderWidth: 2.5,
        tension: 0.45,
        fill: true,
        backgroundColor: color === '#00f3ff' 
          ? 'rgba(0, 243, 255, 0.12)' 
          : 'rgba(168, 85, 247, 0.12)',
        pointRadius: 0,
        pointHoverRadius: 0,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { displayColors: false } },
      scales: {
        x: { display: false, grid: { display: false } },
        y: { display: false, grid: { display: false }, min: Math.min(...data) * 0.92, max: Math.max(...data) * 1.08 }
      },
      elements: { line: { borderJoinStyle: 'round' } },
      animation: { duration: 800, easing: 'easeOutQuart' }
    }
  });
}

function updateAllSparklines() {
  // Revenue spark
  const revData = revenueData.slice(-7).map(v => v / 1000);
  createSparkline('spark-revenue', revData, '#00f3ff');
  
  // Users spark
  createSparkline('spark-users', [38, 41, 39, 44, 42, 47, 48], '#00f3ff');
  
  // Conversion
  createSparkline('spark-conversion', [6.2, 6.5, 6.9, 7.1, 7.3, 7.6, 7.84], '#a855f7');
  
  // AI Score
  createSparkline('spark-ai', [82, 85, 88, 87, 91, 93, 94.7], '#a855f7');
  
  // Growth
  createSparkline('spark-growth', [19, 22, 24, 26, 28, 30, 31.6], '#00f3ff');
}

// Initialize main charts
function initMainCharts() {
  // Revenue Line Chart
  const revenueCtx = document.getElementById('revenue-line-chart');
  if (revenueCtx && !charts.revenueLine) {
    charts.revenueLine = new Chart(revenueCtx.getContext('2d'), {
      type: 'line',
      data: {
        labels: revenueLabels,
        datasets: [{
          label: 'Revenue',
          data: revenueData,
          borderColor: '#00f3ff',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          backgroundColor: 'rgba(0, 243, 255, 0.08)',
          pointBackgroundColor: '#00f3ff',
          pointBorderColor: '#050507',
          pointBorderWidth: 2,
          pointRadius: 3.5,
          pointHoverRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#111114',
            borderColor: '#00f3ff',
            borderWidth: 1,
            displayColors: false,
            callbacks: {
              label: (ctx) => '$' + ctx.raw.toLocaleString()
            }
          }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.06)', lineWidth: 0.5 }, ticks: { color: '#64748b', font: { size: 11 } } },
          y: { 
            grid: { color: 'rgba(255,255,255,0.06)', lineWidth: 0.5 }, 
            ticks: { 
              color: '#64748b', 
              font: { size: 11 },
              callback: v => '$' + (v / 1000) + 'k'
            } 
          }
        },
        animation: { duration: 1200, easing: 'easeOutQuart' }
      }
    });
  }

  // Acquisition Bar Chart
  const barCtx = document.getElementById('acquisition-bar-chart');
  if (barCtx && !charts.acquisitionBar) {
    charts.acquisitionBar = new Chart(barCtx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: acquisitionData.labels,
        datasets: [{
          label: 'Users',
          data: acquisitionData.values,
          backgroundColor: ['#00f3ff', '#a855f7', '#3b82f6', '#ec4899', '#22c55e'],
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.06)' }, ticks: { color: '#64748b', font: { size: 11 } } },
          y: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 12 } } }
        },
        animation: { duration: 900 }
      }
    });
  }

  // Traffic Doughnut
  const doughnutCtx = document.getElementById('traffic-doughnut-chart');
  if (doughnutCtx && !charts.trafficDoughnut) {
    charts.trafficDoughnut = new Chart(doughnutCtx.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: trafficData.labels,
        datasets: [{
          data: trafficData.values,
          backgroundColor: ['#00f3ff', '#a855f7', '#3b82f6', '#ec4899', '#64748b'],
          borderColor: '#050507',
          borderWidth: 4,
          hoverOffset: 18
        }]
      },
      options: {
        responsive: true,
        cutout: '72%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { 
              color: '#94a3b8', 
              padding: 16, 
              usePointStyle: true, 
              font: { size: 11 } 
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ctx.label + ': ' + ctx.raw + '%'
            }
          }
        }
      }
    });
  }

  // Live Performance Chart (real-time)
  const liveCtx = document.getElementById('live-performance-chart');
  if (liveCtx && !charts.livePerformance) {
    charts.livePerformance = new Chart(liveCtx.getContext('2d'), {
      type: 'line',
      data: {
        labels: liveLabels,
        datasets: [{
          label: 'Requests/min',
          data: livePerformanceData,
          borderColor: '#a855f7',
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          backgroundColor: 'rgba(168, 85, 247, 0.1)',
          pointRadius: 0,
          pointHoverRadius: 4,
          pointBackgroundColor: '#a855f7'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 10 } } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 10 } } }
        },
        animation: false
      }
    });
  }
}

// Update live performance chart with new data point
function updateLiveChart() {
  if (!charts.livePerformance) return;
  
  const chart = charts.livePerformance;
  const newValue = Math.floor(10500 + Math.random() * 5200);
  
  // Shift data
  chart.data.labels.shift();
  chart.data.datasets[0].data.shift();
  
  // Add new
  const now = new Date();
  const timeLabel = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
  chart.data.labels.push(timeLabel);
  chart.data.datasets[0].data.push(newValue);
  
  chart.update('none'); // no animation for smooth live feel
  
  // Update header value
  const liveEl = document.getElementById('live-value');
  if (liveEl) {
    liveEl.style.transitionDuration = '120ms';
    liveEl.textContent = newValue.toLocaleString();
    
    // brief flash
    liveEl.style.color = '#00f3ff';
    setTimeout(() => {
      if (liveEl) liveEl.style.color = '#a855f7';
    }, 280);
  }
  
  // Occasionally bump a metric
  if (Math.random() < 0.35) {
    currentMetrics.users = Math.floor(currentMetrics.users * 1.003 + Math.random() * 12);
    const usersEl = document.getElementById('metric-users');
    if (usersEl) usersEl.textContent = formatNumber(currentMetrics.users);
  }
}

// Start real-time updates
function startLiveUpdates() {
  if (liveUpdateInterval) clearInterval(liveUpdateInterval);
  
  liveUpdateInterval = setInterval(() => {
    updateLiveChart();
    
    // Random metric micro-updates
    if (Math.random() < 0.5) {
      const keys = Object.keys(currentMetrics);
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      
      let delta = 0;
      if (randomKey === 'revenue') delta = Math.floor(Math.random() * 180) + 40;
      else if (randomKey === 'users') delta = Math.floor(Math.random() * 9) + 2;
      else if (randomKey === 'conversion') delta = (Math.random() * 0.08);
      else if (randomKey === 'aiScore') delta = (Math.random() * 0.3);
      else if (randomKey === 'growth') delta = (Math.random() * 0.15);
      
      currentMetrics[randomKey] = parseFloat((currentMetrics[randomKey] + delta).toFixed(2));
      
      // refresh specific card
      updateMetrics();
    }
  }, 4200); // every ~4.2 seconds
}

// AI Insights data
const aiInsightsTemplates = [
  { icon: 'trending-up', title: 'Engagement Surge Predicted', text: 'AI predicts a 27% increase in user engagement over the next 7 days driven by new onboarding flows.', confidence: '94%' },
  { icon: 'users', title: 'Cohort Behavior Shift', text: 'Users acquired via AI Discovery show 41% higher retention. Recommend scaling paid acquisition in this channel.', confidence: '89%' },
  { icon: 'zap', title: 'Anomaly Detected & Resolved', text: 'Unusual spike in API latency at 03:14 UTC was auto-mitigated. No user impact detected. Root cause: edge cache invalidation.', confidence: '99%' },
  { icon: 'brain', title: 'New Feature Opportunity', text: 'Pattern analysis shows strong demand for collaborative workspaces. 68% of power users performed repeated multi-tab actions.', confidence: '81%' }
];

function renderAIInsights() {
  const container = document.getElementById('ai-insights-list');
  if (!container) return;
  container.innerHTML = '';
  
  // Show 3 insights
  const insightsToShow = aiInsightsTemplates.slice(0, 3);
  
  insightsToShow.forEach((insight, index) => {
    const div = document.createElement('div');
    div.className = `insight-card glass p-4 rounded-2xl border border-white/10 flex gap-4 items-start`;
    
    div.innerHTML = `
      <div class="mt-0.5">
        <div class="w-8 h-8 rounded-2xl bg-white/5 flex items-center justify-center text-[#a855f7]">
          <i data-lucide="${insight.icon}" class="w-4 h-4"></i>
        </div>
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between">
          <div class="font-semibold text-sm">${insight.title}</div>
          <div class="text-[10px] px-2 py-0.5 rounded-full bg-[#a855f7]/10 text-[#a855f7] font-mono">${insight.confidence}</div>
        </div>
        <p class="text-[#94a3b8] text-xs leading-relaxed mt-1.5 pr-1">${insight.text}</p>
        
        ${index === 0 ? `
        <div class="mt-3 flex items-center gap-x-2">
          <button onclick="simulateTypingInsight(this)" 
                  class="text-[10px] px-3 py-1 rounded-xl border border-white/10 hover:bg-white/5 flex items-center gap-x-1 text-[#00f3ff]">
            <i data-lucide="play" class="w-3 h-3"></i>
            <span>Simulate Deep Analysis</span>
          </button>
        </div>` : ''}
      </div>
    `;
    
    container.appendChild(div);
  });
  
  // Re-init lucide for new icons
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function simulateTypingInsight(button) {
  const parent = button.parentElement;
  button.style.display = 'none';
  
  const typingDiv = document.createElement('div');
  typingDiv.className = 'mt-2 text-xs font-mono text-[#00f3ff]';
  typingDiv.innerHTML = `<span class="typing-text"></span><span class="animate-pulse">▌</span>`;
  
  parent.appendChild(typingDiv);
  
  const fullText = "Quantum model analysis complete. Projected LTV uplift of +38% with recommended workflow automation.";
  const textEl = typingDiv.querySelector('.typing-text');
  
  let i = 0;
  const typeInterval = setInterval(() => {
    textEl.textContent = fullText.slice(0, i);
    i++;
    if (i > fullText.length) {
      clearInterval(typeInterval);
      setTimeout(() => {
        typingDiv.innerHTML = `<span class="text-emerald-400">✓ Analysis saved to knowledge base.</span>`;
      }, 900);
    }
  }, 22);
}

// Activity Feed
function addActivityItem(message, type = 'info') {
  const feed = document.getElementById('activity-feed');
  if (!feed) return;
  
  const time = new Date();
  const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  const item = document.createElement('div');
  item.className = `activity-item flex items-start gap-x-3 px-3 py-[9px] rounded-2xl text-sm border-l-2 border-transparent hover:border-[#00f3ff]/60`;
  
  let icon = 'activity';
  let color = '#64748b';
  
  if (type === 'success') { icon = 'check-circle'; color = '#22c55e'; }
  else if (type === 'warning') { icon = 'alert-triangle'; color = '#eab308'; }
  else if (type === 'ai') { icon = 'brain'; color = '#a855f7'; }
  else if (type === 'revenue') { icon = 'dollar-sign'; color = '#00f3ff'; }
  
  item.innerHTML = `
    <div class="mt-0.5 flex-shrink-0">
      <i data-lucide="${icon}" class="w-3.5 h-3.5" style="color: ${color}"></i>
    </div>
    <div class="flex-1 min-w-0">
      <div class="text-[#e2e8f0] pr-1">${message}</div>
      <div class="text-[#475569] text-[10px] font-mono mt-px">${timeStr}</div>
    </div>
  `;
  
  // Prepend newest
  feed.insertBefore(item, feed.firstChild);
  
  // Limit items
  while (feed.children.length > MAX_ACTIVITY_ITEMS) {
    feed.removeChild(feed.lastChild);
  }
  
  // Store for filtering
  activityItems.unshift({ element: item, message: message.toLowerCase(), time: timeStr });
  if (activityItems.length > MAX_ACTIVITY_ITEMS) activityItems.pop();
  
  // Re-init icons
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function seedInitialActivity() {
  const feed = document.getElementById('activity-feed');
  if (!feed) return;
  feed.innerHTML = '';
  activityItems = [];
  
  const initial = [
    { msg: "New user from Singapore joined the platform", type: 'success' },
    { msg: "Revenue milestone: $180k ARR crossed", type: 'revenue' },
    { msg: "AI model detected unusual session pattern — auto flagged", type: 'ai' },
    { msg: "Conversion rate optimization experiment #42 completed", type: 'success' },
    { msg: "Edge node #14 performance increased by 19%", type: 'info' },
    { msg: "Weekly cohort report generated and emailed to team", type: 'info' }
  ];
  
  initial.forEach((act, i) => {
    setTimeout(() => {
      addActivityItem(act.msg, act.type);
    }, i * 180);
  });
}

function startActivityAutoUpdates() {
  if (activityUpdateInterval) clearInterval(activityUpdateInterval);
  
  const messages = [
    { text: "New user signed up from Berlin", type: "success" },
    { text: "Revenue spike: +$4,820 in last 12 minutes", type: "revenue" },
    { text: "AI detected potential churn risk for 14 users", type: "ai" },
    { text: "System performance increased across all regions", type: "success" },
    { text: "New insight generated: Onboarding friction reduced", type: "ai" },
    { text: "Payment processor latency dropped to 48ms", type: "info" },
    { text: "Referral campaign #Q2-88 exceeded target by 31%", type: "success" }
  ];
  
  activityUpdateInterval = setInterval(() => {
    const random = messages[Math.floor(Math.random() * messages.length)];
    addActivityItem(random.text, random.type);
    
    // Occasionally show a toast for important events
    if (random.type === 'revenue' && Math.random() < 0.4) {
      showToast('Revenue milestone reached!', 'success');
    }
  }, 8500);
}

function filterActivityFeed() {
  const searchTerm = document.getElementById('activity-search').value.toLowerCase().trim();
  const feed = document.getElementById('activity-feed');
  
  Array.from(feed.children).forEach((item, index) => {
    const text = activityItems[index]?.message || item.textContent.toLowerCase();
    if (text.includes(searchTerm)) {
      item.style.display = '';
    } else {
      item.style.display = 'none';
    }
  });
}

function clearActivityFeed() {
  const feed = document.getElementById('activity-feed');
  feed.innerHTML = '';
  activityItems = [];
  showToast('Activity feed cleared');
}

// Particles Background (subtle cyberpunk)
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d', { alpha: true });
  let particles = [];
  let mouse = { x: null, y: null };
  
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();
  
  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 1.8 + 0.6;
      this.speedX = (Math.random() * 0.4 - 0.2);
      this.speedY = (Math.random() * 0.4 - 0.2);
      this.alpha = Math.random() * 0.5 + 0.2;
    }
    
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      
      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
      
      // subtle mouse attraction
      if (mouse.x && mouse.y) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 160 && dist > 0) {
          this.x += dx / dist * 0.6;
          this.y += dy / dist * 0.6;
        }
      }
    }
    
    draw() {
      ctx.fillStyle = `rgba(0, 243, 255, ${this.alpha})`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      
      // occasional connection lines
      if (Math.random() < 0.008) {
        ctx.strokeStyle = `rgba(168, 85, 247, 0.12)`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + (Math.random()-0.5)*70, this.y + (Math.random()-0.5)*70);
        ctx.stroke();
      }
    }
  }
  
  function initParticlesArray(count = 58) {
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }
  
  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
      
      // connect nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 95) {
          ctx.strokeStyle = `rgba(0, 243, 255, ${0.06 * (1 - distance/95)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animateParticles);
  }
  
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    setTimeout(() => {
      mouse.x = null; mouse.y = null;
    }, 1400);
  });
  
  initParticlesArray();
  animateParticles();
  
  // Gentle respawn
  setInterval(() => {
    if (particles.length < 48) {
      particles.push(new Particle());
    }
  }, 14000);
}

// Notifications
let notifications = [
  { id: 1, title: "Revenue milestone achieved", time: "2m ago", read: false },
  { id: 2, title: "New AI insight available", time: "14m ago", read: false },
  { id: 3, title: "Weekly report ready for download", time: "1h ago", read: true },
  { id: 4, title: "Team member invited you to project", time: "3h ago", read: true }
];

function renderNotifications() {
  const container = document.getElementById('notification-list');
  if (!container) return;
  container.innerHTML = '';
  
  notifications.forEach(notif => {
    const div = document.createElement('div');
    div.className = `px-4 py-3 flex gap-3 text-sm hover:bg-white/5 cursor-pointer ${notif.read ? 'opacity-60' : ''}`;
    div.innerHTML = `
      <div class="mt-1">
        <i data-lucide="${notif.read ? 'check' : 'bell'}" class="w-3.5 h-3.5 ${notif.read ? 'text-[#64748b]' : 'text-[#a855f7]'}"></i>
      </div>
      <div class="flex-1">
        <div class="font-medium text-[#e2e8f0]">${notif.title}</div>
        <div class="text-xs text-[#64748b]">${notif.time}</div>
      </div>
    `;
    div.onclick = () => {
      notif.read = true;
      renderNotifications();
      updateNotificationBadge();
      showToast('Notification marked as read');
    };
    container.appendChild(div);
  });
  
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function updateNotificationBadge() {
  const badge = document.getElementById('notif-badge');
  if (!badge) return;
  const unread = notifications.filter(n => !n.read).length;
  badge.textContent = unread;
  badge.style.display = unread > 0 ? 'flex' : 'none';
}

function toggleNotifications() {
  const dropdown = document.getElementById('notification-dropdown');
  dropdown.classList.toggle('hidden');
  
  if (!dropdown.classList.contains('hidden')) {
    renderNotifications();
  }
}

function markAllRead() {
  notifications.forEach(n => n.read = true);
  renderNotifications();
  updateNotificationBadge();
  showToast('All notifications marked as read');
}

// Toast system
function showToast(message, type = 'default') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = `toast glass-strong px-5 py-3 rounded-2xl flex items-center gap-x-3 text-sm shadow-xl border border-white/10 max-w-xs`;
  
  let icon = 'check';
  if (type === 'success') icon = 'check-circle';
  if (type === 'warning') icon = 'alert-triangle';
  
  toast.innerHTML = `
    <i data-lucide="${icon}" class="w-4 h-4 ${type === 'success' ? 'text-emerald-400' : 'text-[#00f3ff]'}"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  if (typeof lucide !== 'undefined') lucide.createIcons();
  
  setTimeout(() => {
    toast.style.transitionDuration = '220ms';
    toast.style.opacity = '0';
    setTimeout(() => toast.parentNode?.removeChild(toast), 220);
  }, 2800);
}

// Terminal
function handleTerminalCommand(inputEl) {
  const value = inputEl.value.trim().toLowerCase();
  if (!value) return;
  
  const output = document.getElementById('terminal-output');
  
  // Add command line
  const cmdLine = document.createElement('div');
  cmdLine.innerHTML = `<span class="text-emerald-400">user@neon</span>:~ <span class="text-white">${value}</span>`;
  output.appendChild(cmdLine);
  
  let response = '';
  
  switch (value) {
    case 'help':
      response = 'Available commands: status, predict, refresh, clear, metrics, insight';
      break;
    case 'status':
      response = 'All systems nominal • AI Engine: 94.7 • Uptime: 99d 14h';
      break;
    case 'predict':
      response = 'Next 7-day revenue forecast: +$41k — 87% confidence';
      break;
    case 'refresh':
      refreshAllData();
      response = 'Dashboard data refreshed from quantum cache.';
      break;
    case 'clear':
      output.innerHTML = '';
      inputEl.value = '';
      return;
    case 'metrics':
      response = `Revenue: $${currentMetrics.revenue.toLocaleString()} • Users: ${currentMetrics.users} • AI Score: ${currentMetrics.aiScore}`;
      break;
    case 'insight':
      generateNewInsight();
      response = 'New AI insight generated and pushed to panel.';
      break;
    default:
      response = `Unknown command. Try: help, status, predict`;
  }
  
  const respLine = document.createElement('div');
  respLine.className = 'text-emerald-400 pl-4';
  respLine.textContent = response;
  output.appendChild(respLine);
  
  // Auto scroll
  output.scrollTop = output.scrollHeight;
  
  inputEl.value = '';
  
  // Easter egg
  if (value === 'neon') {
    const orb = document.querySelector('.ai-orb');
    if (orb) {
      orb.style.transform = 'scale(1.6)';
      setTimeout(() => orb.style.transform = '', 600);
    }
  }
}

// AI Orb interaction
function interactWithAIOrb() {
  const orb = document.querySelector('.ai-orb');
  if (orb) {
    orb.style.transitionDuration = '120ms';
    orb.style.transform = 'scale(0.85)';
    setTimeout(() => {
      orb.style.transform = 'scale(1)';
    }, 180);
  }
  
  const insights = [
    "Quantum analysis: Your top 3 cohorts are showing record engagement.",
    "Recommendation: Increase AI Discovery budget by 18% this week.",
    "Pattern found: Users who complete 4+ actions in first session have 3.4x LTV."
  ];
  
  const randomInsight = insights[Math.floor(Math.random() * insights.length)];
  showToast(randomInsight, 'success');
  
  // Bonus: add to activity
  setTimeout(() => {
    addActivityItem('AI Orb insight delivered to user', 'ai');
  }, 800);
}

// Generate new random insight
function generateNewInsight() {
  const container = document.getElementById('ai-insights-list');
  if (!container) return;
  
  const newInsight = {
    icon: 'zap',
    title: 'Fresh Pattern Detected',
    text: 'High-intent users are 2.8× more likely to convert after viewing the new demo video. Consider featuring it in onboarding.',
    confidence: Math.floor(Math.random() * 12) + 84 + '%'
  };
  
  const div = document.createElement('div');
  div.className = `insight-card glass p-4 rounded-2xl border border-white/10 flex gap-4 items-start fade-in`;
  div.style.animationDelay = '80ms';
  
  div.innerHTML = `
    <div class="mt-0.5">
      <div class="w-8 h-8 rounded-2xl bg-white/5 flex items-center justify-center text-[#a855f7]">
        <i data-lucide="${newInsight.icon}" class="w-4 h-4"></i>
      </div>
    </div>
    <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between">
        <div class="font-semibold text-sm">${newInsight.title}</div>
        <div class="text-[10px] px-2 py-0.5 rounded-full bg-[#a855f7]/10 text-[#a855f7] font-mono">${newInsight.confidence}</div>
      </div>
      <p class="text-[#94a3b8] text-xs leading-relaxed mt-1.5 pr-1">${newInsight.text}</p>
    </div>
  `;
  
  container.prepend(div);
  if (typeof lucide !== 'undefined') lucide.createIcons();
  
  // Auto remove oldest if too many
  if (container.children.length > 4) {
    container.lastChild.remove();
  }
  
  showToast('New AI insight generated');
  addActivityItem('New AI insight published to dashboard', 'ai');
}

// Export fake report
function exportReport() {
  const data = {
    exportedAt: new Date().toISOString(),
    metrics: currentMetrics,
    revenueTrend: revenueData,
    liveRequests: livePerformanceData,
    summary: "Premium analytics export from Neon Dashboard. All values simulated for demonstration."
  };
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `neon-analytics-report-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast('Report exported successfully', 'success');
  addActivityItem('Analytics report exported by user', 'info');
}

// Refresh everything
function refreshAllData() {
  // Slight random variation to metrics
  currentMetrics.revenue = Math.floor(currentMetrics.revenue * (0.995 + Math.random() * 0.015));
  currentMetrics.users = Math.floor(currentMetrics.users * (0.998 + Math.random() * 0.012));
  currentMetrics.conversion = parseFloat((currentMetrics.conversion + (Math.random() - 0.5) * 0.15).toFixed(2));
  currentMetrics.aiScore = parseFloat((currentMetrics.aiScore + (Math.random() - 0.5) * 0.6).toFixed(1));
  
  updateMetrics();
  
  // Update one chart randomly
  if (charts.revenueLine) {
    revenueData[revenueData.length - 1] = currentMetrics.revenue;
    charts.revenueLine.data.datasets[0].data = revenueData;
    charts.revenueLine.update();
  }
  
  showToast('All data refreshed from live sources');
  addActivityItem('Dashboard manually refreshed', 'info');
}

// Sidebar navigation (highlight active)
function navigateToSection(section) {
  // Remove all active
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  
  // Find matching nav item
  const navItem = document.querySelector(`.nav-item[data-section="${section}"]`);
  if (navItem) navItem.classList.add('active');
  
  // Scroll behavior for sections
  const main = document.getElementById('main-content');
  
  if (section === 'ai-insights') {
    const el = document.getElementById('ai-insights-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else if (section === 'analytics' || section === 'revenue') {
    main.scrollTo({ top: 280, behavior: 'smooth' });
  } else if (section === 'notifications') {
    toggleNotifications();
  } else if (section === 'settings') {
    showToast('Settings panel would open here in full app');
  } else {
    main.scrollTo({ top: 0, behavior: 'smooth' });
  }
  
  // On mobile close sidebar
  if (window.innerWidth < 1024) {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.remove('open');
  }
}

// Theme toggle (simple accent shift)
let currentTheme = 'cyberpunk';

function toggleTheme() {
  const root = document.documentElement;
  
  if (currentTheme === 'cyberpunk') {
    // Switch to more blue/indigo sleek
    root.style.setProperty('--neon-cyan', '#38bdf8');
    root.style.setProperty('--neon-purple', '#6366f1');
    document.querySelectorAll('.neon-cyan').forEach(el => el.style.color = '#38bdf8');
    currentTheme = 'sleek';
    showToast('Theme: Sleek Midnight');
  } else {
    root.style.setProperty('--neon-cyan', '#00f3ff');
    root.style.setProperty('--neon-purple', '#a855f7');
    currentTheme = 'cyberpunk';
    showToast('Theme: Cyberpunk Neon');
  }
}

// Mobile sidebar
function toggleMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');
}

// Global search (demo)
function handleGlobalSearch(query) {
  if (!query || query.length < 2) return;
  
  const q = query.toLowerCase();
  
  if (q.includes('revenue') || q.includes('money')) {
    document.getElementById('metric-revenue')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    showToast('Focused on Revenue metrics');
  } else if (q.includes('ai') || q.includes('insight')) {
    const section = document.getElementById('ai-insights-section');
    if (section) section.scrollIntoView({ block: 'center', behavior: 'smooth' });
  } else if (q.includes('user')) {
    document.getElementById('metric-users')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  } else {
    showToast(`Searching for "${query}" across dashboard...`);
  }
  
  // Clear input after action
  setTimeout(() => {
    const input = document.getElementById('global-search');
    if (input) input.value = '';
  }, 1200);
}

// Sidebar collapse (desktop)
function initSidebarCollapse() {
  const sidebar = document.getElementById('sidebar');
  
  // Double click logo area to collapse
  const logoArea = sidebar.querySelector('.px-6.pt-6');
  if (logoArea) {
    logoArea.style.cursor = 'pointer';
    logoArea.onclick = () => {
      sidebar.classList.toggle('collapsed');
      
      const labels = sidebar.querySelectorAll('.sidebar-label');
      labels.forEach(label => {
        label.style.transitionDuration = '120ms';
        label.style.opacity = sidebar.classList.contains('collapsed') ? '0' : '1';
        if (sidebar.classList.contains('collapsed')) {
          setTimeout(() => label.style.display = 'none', 120);
        } else {
          label.style.display = '';
        }
      });
    };
  }
}

// Keyboard shortcuts
function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.metaKey && e.key === '/') {
      e.preventDefault();
      const search = document.getElementById('global-search');
      if (search) search.focus();
    }
    
    if (e.key.toLowerCase() === '?' && document.activeElement.tagName === 'BODY') {
      e.preventDefault();
      const terminalInput = document.getElementById('terminal-input');
      if (terminalInput) terminalInput.focus();
    }
    
    if (e.key === 'Escape') {
      const dropdown = document.getElementById('notification-dropdown');
      if (!dropdown.classList.contains('hidden')) dropdown.classList.add('hidden');
    }
  });
  
  // Easter egg: konami-ish
  let konami = '';
  document.addEventListener('keypress', (e) => {
    konami += e.key;
    if (konami.length > 6) konami = konami.slice(-6);
    if (konami.includes('neon')) {
      const orb = document.querySelector('.ai-orb');
      if (orb) {
        orb.style.boxShadow = '0 0 80px #a855f7, 0 0 140px #00f3ff';
        setTimeout(() => {
          if (orb) orb.style.boxShadow = '0 0 30px #a855f7, 0 0 60px rgba(0, 243, 255, 0.4)';
        }, 1600);
      }
      konami = '';
    }
  });
}

// Loader
function hideLoader() {
  const loader = document.getElementById('loader');
  const progress = document.getElementById('loader-progress');
  const percentEl = document.getElementById('loader-percent');
  
  let pct = 0;
  const interval = setInterval(() => {
    pct += Math.random() * 26 + 12;
    if (pct > 100) pct = 100;
    
    if (progress) progress.style.width = pct + '%';
    if (percentEl) percentEl.textContent = Math.floor(pct) + '%';
    
    if (pct >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        if (loader) {
          loader.style.transitionDuration = '420ms';
          loader.style.opacity = '0';
          setTimeout(() => {
            loader.style.display = 'none';
            // Trigger initial animations
            document.querySelectorAll('.metric-card').forEach((card, i) => {
              card.style.animation = `fadeInUp 0.5s ease forwards`;
              card.style.animationDelay = (i * 60) + 'ms';
            });
          }, 380);
        }
      }, 180);
    }
  }, 90);
}

// Main initialization
function initializeDashboard() {
  initTailwind();
  initLucide();
  
  // Set current date
  const dateEl = document.getElementById('current-date');
  if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
  
  // Seed metrics
  updateMetrics();
  
  // Charts
  initMainCharts();
  updateAllSparklines();
  
  // AI Insights
  renderAIInsights();
  
  // Activity
  seedInitialActivity();
  startActivityAutoUpdates();
  
  // Particles
  initParticles();
  
  // Notifications
  updateNotificationBadge();
  
  // Live updates
  startLiveUpdates();
  
  // Sidebar interactions
  initSidebarCollapse();
  
  // Keyboard
  initKeyboardShortcuts();
  
  // Initial toasts / polish
  setTimeout(() => {
    // showToast('Welcome back, Akhil. All systems nominal.');
  }, 2400);
  
  // Demo: add one extra activity after load
  setTimeout(() => {
    addActivityItem('Quantum cache synchronized — 14 new data points', 'info');
  }, 6200);
  
  // Random insight generation every ~45s
  setInterval(() => {
    if (Math.random() < 0.35 && document.visibilityState === 'visible') {
      generateNewInsight();
    }
  }, 45000);
  
  // Make sure lucide icons are ready
  setTimeout(() => {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }, 300);
  
  // Hide loader
  setTimeout(hideLoader, 1250);
  
  // Expose some functions to window for debugging / portfolio
  window.NEON_DASHBOARD = {
    refresh: refreshAllData,
    exportReport,
    generateInsight: generateNewInsight,
    updateMetrics
  };
  
  console.log('%c[Neon Analytics] Futuristic dashboard initialized successfully.', 'color:#64748b');
}

// Boot
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeDashboard);
} else {
  initializeDashboard();
}