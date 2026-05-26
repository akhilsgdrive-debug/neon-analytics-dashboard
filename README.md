# 🌌 NEON Analytics Dashboard

**A premium, futuristic, fully frontend AI analytics control center.**

Built with **HTML + Tailwind CSS + Vanilla JavaScript + Chart.js**. Designed to feel like a production-grade dashboard from Vercel, Linear, or a cyberpunk AI startup.

![Neon Dashboard Preview](https://raw.githubusercontent.com/akhilsgdrive-debug/neon-analytics-dashboard/main/preview.png)

> **Live Demo**: Deployed automatically via GitHub Pages → [Visit Dashboard](https://akhilsgdrive-debug.github.io/neon-analytics-dashboard)

---

## ✨ Features

### Core Experience
- **Stunning Neon + Glassmorphism UI** — Deep dark theme with cyan & purple neon accents
- **Animated Metric Cards** with live counters, sparklines, and hover glow effects
- **Interactive Charts** (Line, Bar, Doughnut) powered by Chart.js with smooth animations
- **Real-time Live Updating Chart** — Performance metrics stream every few seconds
- **AI Insights Panel** with confidence scores + simulated deep analysis typing effect
- **Live Activity Feed** — Auto-populating events with search + filtering
- **Floating AI Orb** — Interactive assistant that delivers contextual insights
- **Simulated Terminal** — Fully functional command interface (`help`, `predict`, `status`, etc.)
- **Infrastructure Health** monitoring cards with animated status

### Functional Polish
- Sidebar navigation with active states + mobile drawer
- Collapsible sidebar (double-click logo)
- Theme toggle (Cyberpunk ↔ Sleek Midnight)
- Global search (highlights relevant sections)
- Notification center with unread badge
- One-click **Export Report** (JSON)
- Toast notifications
- Keyboard shortcuts (`Cmd/Ctrl + /` for search)
- Smooth particle background + connection lines
- Fully responsive (desktop-first premium experience)

### Technical
- 100% frontend — zero backend, database, or auth required
- Works perfectly on GitHub Pages
- Clean, well-commented, production-ready code
- Easy to customize data & styling

---

## 🚀 Quick Start (Local)

```bash
# Clone the repo
git clone https://github.com/akhilsgdrive-debug/neon-analytics-dashboard.git
cd neon-analytics-dashboard

# Simply open in browser
open index.html
# or
# python -m http.server 8000
```

No build step. No dependencies to install.

---

## 📦 GitHub Pages Deployment (Automatic)

This repository includes a ready-to-use GitHub Actions workflow (`.github/workflows/deploy.yml`).

### How it works:
1. Push to `main` branch
2. GitHub Actions automatically builds & deploys to GitHub Pages
3. Your dashboard is live at: `https://<username>.github.io/neon-analytics-dashboard`

### First-time setup:
1. Go to your repo → **Settings** → **Pages**
2. Under "Build and deployment", select **GitHub Actions** as source
3. Save — the workflow will handle the rest on next push

The workflow is already configured and will run on every push to `main`.

---

## 🛠 Customization

### Change Fake Data
Edit `script.js`:
- `currentMetrics` object
- `revenueData`, `acquisitionData`, `trafficData` arrays
- `aiInsightsTemplates`

### Colors & Theme
Primary neon colors are defined in `style.css` under `:root`:
```css
--neon-cyan: #00f3ff;
--neon-purple: #a855f7;
```

### Add New Charts / Sections
All chart instances live in the `charts` object. Extend `initMainCharts()` or create new functions.

### Add Real Data
Replace the fake data generation logic in `updateLiveChart()` and `updateMetrics()` with calls to your preferred API (the structure is already clean for it).

---

## 📁 Project Structure

```
neon-analytics-dashboard/
├── index.html          # Main markup + Tailwind + CDNs
├── style.css           # All custom neon/glass/animations
├── script.js           # Full dashboard logic, charts, live updates
├── .github/
│   └── workflows/
│       └── deploy.yml  # GitHub Pages auto-deploy
├── README.md
└── .gitignore
```

---

## 🧠 Tech Stack

- **HTML5** + **Tailwind CSS** (via CDN)
- **Vanilla JavaScript** (no frameworks)
- **Chart.js 4** — beautiful animated charts
- **Lucide Icons**
- Pure CSS particles + glassmorphism
- GitHub Actions for CI/CD

---

## 📸 Screenshots / Demo

The dashboard includes:
- 5 glowing metric cards with animated sparklines
- 4 interactive charts including a true real-time updating line
- AI insights with interactive typing simulation
- Fully working terminal widget
- Floating interactive AI orb

---

## 📄 License

MIT License — free to use for personal & commercial portfolio projects.

Built with ❤️ by **Akhil Alladi** as a demonstration of advanced frontend capabilities, UI/UX craftsmanship, and modern SaaS dashboard design.

---

## 🌟 Next Steps / Ideas to Extend

- Connect real analytics API (Plausible, Mixpanel, custom)
- Add date range picker + filtering
- Persist layout with localStorage
- Add more terminal commands & voice input simulation
- Dark/light mode full toggle
- Export to PDF using jsPDF

---

**Enjoy the future.** ✨

If you like this project, consider starring the repo and following for more premium frontend experiments.