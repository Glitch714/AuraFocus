# 🌌 AuraFocus — Minimalist Focus Dashboard & Pomodoro Tracker

A premium, highly aesthetic productivity dashboard designed to help you stay focused, manage tasks, and relax with synthesized ambient soundscapes.

![AuraFocus Preview](https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80) *(Note: Customize this with your own screenshots once deployed!)*

## ✨ Features

- **⏱️ Glassmorphic Pomodoro Timer**: Custom focus, short break, and long break intervals with a smooth, glowing SVG circular progress ring.
- **🎨 Custom Ambient Themes**: Easily switch between four custom-tailored color palettes:
  - 💜 **Aura Purple** (Mystical & Deep)
  - 💚 **Emerald Forest** (Calm & Organic)
  - 🧡 **Sunset Glow** (Energetic & Warm)
  - 💙 **Deep Space** (Cool & Focus-oriented)
- **🌊 Web Audio API Synthesized Soundscapes**: Ambient sounds generated directly in your browser using pure math and sound waves—**no heavy audio files to load**:
  - *Rainfall*: Brownian noise shaped with a low-pass filter for cozy drops.
  - *Ocean Waves*: Brownian noise modulated by a very low frequency oscillator (LFO) for natural wave swells.
  - *Campfire*: Brownian noise background rumble combined with high-frequency triangle pop sweeps to simulate crackling wood.
  - *White Noise*: Smooth mathematical white noise to block out distracting external sounds.
- **📋 LocalStorage-backed Task Checklist**: Write and track tasks. Your lists persist automatically even if you refresh or close the page.
- **📊 Interactive Analytics**: Keep track of your daily focus time and completed sessions using a custom dynamic SVG bar chart.

## 🚀 Getting Started

Since AuraFocus is built using vanilla web technologies (HTML5, CSS3, and JavaScript), it runs entirely in the browser without requiring any installation or build steps.

### Run Locally

1. Clone or download this repository:
   ```bash
   git clone <your-repo-url>
   cd aurafocus
   ```
2. Open `index.html` directly in your browser, or serve it using a lightweight local server (e.g. Live Server in VS Code, `npx serve`, or Python's HTTP server):
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   ```
3. Open `http://localhost:8000` (or the address provided by serve) in your browser.

## 📦 Deployment to GitHub Pages

AuraFocus is completely static, which makes it perfect for **GitHub Pages**!

To deploy:
1. Create a new repository on GitHub.
2. Link your local repo to your GitHub remote:
   ```bash
   git remote add origin https://github.com/USERNAME/REPO_NAME.git
   git branch -M main
   git push -u origin main
   ```
3. On GitHub, go to your repository's **Settings** tab.
4. Scroll down to the **Pages** section on the left sidebar.
5. Under **Build and deployment**, select the source as **Deploy from a branch**.
6. Choose the `main` branch and `/ (root)` folder, then click **Save**.
7. In a few minutes, your dashboard will be live at `https://USERNAME.github.io/REPO_NAME/`!

## 🛠️ Built With

- **HTML5 & CSS3**: Core layout, custom animations, and CSS variables.
- **JavaScript (ES6+)**: Core business logic and states.
- **Web Audio API**: Real-time sound synthesis for ambient noise.
- **SVG (Scalable Vector Graphics)**: Custom radial progress rings and analytics chart rendering.
- **FontAwesome**: Clean, lightweight interface iconography.

---
Created with ❤️ to keep you focused. Feel free to fork, customize, or star the repo!
