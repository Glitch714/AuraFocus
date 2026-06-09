/* ==========================================
   AuraFocus — Application Logic
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- State Variables ---
  let timerInterval = null;
  let isRunning = false;
  let currentMode = 'pomodoro'; // pomodoro, shortBreak, longBreak
  let timeLeft = 25 * 60; // default to 25 mins
  let totalDuration = 25 * 60;
  
  // Timer durations in seconds
  const modeDurations = {
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  };

  // --- Theme Controller ---
  const themeBtns = document.querySelectorAll('.theme-btn');
  const storedTheme = localStorage.getItem('aurafocus_theme') || 'purple';
  
  function applyTheme(theme) {
    document.body.className = '';
    document.body.classList.add(`theme-${theme}`);
    themeBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === theme);
    });
    localStorage.setItem('aurafocus_theme', theme);
  }
  
  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.theme);
    });
  });
  applyTheme(storedTheme);

  // --- SVG Progress Ring Logic ---
  const ringFill = document.querySelector('.progress-ring-fill');
  const radius = ringFill.r.baseVal.value;
  const circumference = 2 * Math.PI * radius;
  
  ringFill.style.strokeDasharray = `${circumference} ${circumference}`;
  ringFill.style.strokeDashoffset = circumference;
  
  function setProgress(percent) {
    const offset = circumference - (percent / 100) * circumference;
    ringFill.style.strokeDashoffset = offset;
  }

  // --- Timer Operations ---
  const countdownEl = document.getElementById('timer-countdown');
  const timerLabelEl = document.getElementById('timer-label');
  const ctrlToggleBtn = document.getElementById('ctrl-toggle');
  const ctrlResetBtn = document.getElementById('ctrl-reset');
  const ctrlSkipBtn = document.getElementById('ctrl-skip');
  const modeBtns = document.querySelectorAll('.mode-btn');
  const alertSound = document.getElementById('alert-sound');

  function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    countdownEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    const percent = ((totalDuration - timeLeft) / totalDuration) * 100;
    setProgress(percent);
  }

  function setMode(mode) {
    currentMode = mode;
    totalDuration = modeDurations[mode];
    timeLeft = totalDuration;
    
    modeBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    if (mode === 'pomodoro') {
      timerLabelEl.textContent = 'Stay Focused';
    } else if (mode === 'shortBreak') {
      timerLabelEl.textContent = 'Take a Breath';
    } else {
      timerLabelEl.textContent = 'Deep Rest';
    }

    pauseTimer();
    updateTimerDisplay();
  }

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      setMode(btn.dataset.mode);
    });
  });

  function startTimer() {
    if (isRunning) return;
    isRunning = true;
    ctrlToggleBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    
    // Auto-resume audio context if soundscapes are active
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();
      
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        handleTimerExpiry();
      }
    }, 1000);
  }

  function pauseTimer() {
    isRunning = false;
    clearInterval(timerInterval);
    ctrlToggleBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
  }

  function resetTimer() {
    pauseTimer();
    timeLeft = totalDuration;
    updateTimerDisplay();
  }

  function handleTimerExpiry() {
    pauseTimer();
    
    // Play alert sound
    if (alertSound) {
      alertSound.currentTime = 0;
      alertSound.play().catch(e => console.log('Audio autoplay blocked or failed:', e));
    }
    
    // Trigger vibration if mobile
    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }

    // Register Statistics if focus block was completed
    if (currentMode === 'pomodoro') {
      registerSession(Math.floor(totalDuration / 60));
    }

    // Swap to breaks automatically
    if (currentMode === 'pomodoro') {
      setMode('shortBreak');
    } else {
      setMode('pomodoro');
    }
    
    // Visual indicator shake
    const timerSection = document.querySelector('.timer-section');
    timerSection.classList.add('shake');
    setTimeout(() => timerSection.classList.remove('shake'), 500);
  }

  ctrlToggleBtn.addEventListener('click', () => {
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  });

  ctrlResetBtn.addEventListener('click', resetTimer);
  
  ctrlSkipBtn.addEventListener('click', () => {
    if (confirm('Skip this focus session / break?')) {
      handleTimerExpiry();
    }
  });

  // --- Task Manager ---
  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const taskList = document.getElementById('task-list');
  const taskStats = document.getElementById('task-stats');

  let tasks = JSON.parse(localStorage.getItem('aurafocus_tasks')) || [];

  function saveTasks() {
    localStorage.setItem('aurafocus_tasks', JSON.stringify(tasks));
    renderTasks();
  }

  function renderTasks() {
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
      taskList.innerHTML = `<li style="text-align: center; color: var(--text-muted); padding: 1.5rem 0; font-size: 0.9rem;">
        No active tasks. Add one above to start focusing!
      </li>`;
      taskStats.textContent = '0 completed';
      return;
    }

    let completedCount = 0;

    tasks.forEach((task, index) => {
      if (task.completed) completedCount++;

      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;
      
      li.innerHTML = `
        <div class="task-item-left">
          <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-index="${index}">
          <span class="task-content">${escapeHTML(task.text)}</span>
        </div>
        <button class="delete-task-btn" data-index="${index}" title="Delete Task">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;
      
      taskList.appendChild(li);
    });

    taskStats.textContent = `${completedCount} completed`;

    // Attach listeners
    taskList.querySelectorAll('.task-checkbox').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const idx = parseInt(e.target.dataset.index);
        tasks[idx].completed = e.target.checked;
        saveTasks();
      });
    });

    taskList.querySelectorAll('.delete-task-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const button = e.currentTarget;
        const idx = parseInt(button.dataset.index);
        tasks.splice(idx, 1);
        saveTasks();
      });
    });
  }

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    tasks.push({ text, completed: false });
    taskInput.value = '';
    saveTasks();
  });

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  renderTasks();


  // --- Web Audio API Synthesized Ambient Soundscapes ---
  let audioCtx = null;
  const soundNodes = {};
  const activeSounds = { rain: false, ocean: false, fire: false, white: false };

  function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  // Generate Noise Buffer helper
  function getNoiseBuffer(type) {
    const sampleRate = audioCtx.sampleRate;
    const bufferSize = 2 * sampleRate;
    const buffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'brown') {
        // Brownian noise filter
        data[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5; // increase volume
      } else {
        // White noise
        data[i] = white;
      }
    }
    return buffer;
  }

  // Create Synth Sounds
  function setupSoundNode(type) {
    initAudio();
    
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.connect(audioCtx.destination);

    let source = null;
    let filter = null;
    let lfo = null;
    let lfoGain = null;

    if (type === 'white') {
      source = audioCtx.createBufferSource();
      source.buffer = getNoiseBuffer('white');
      source.loop = true;
      source.connect(gainNode);
      source.start();
    } 
    else if (type === 'rain') {
      // Rain uses brown noise + low pass filter for soft drops
      source = audioCtx.createBufferSource();
      source.buffer = getNoiseBuffer('brown');
      source.loop = true;
      
      filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(850, audioCtx.currentTime);
      
      source.connect(filter);
      filter.connect(gainNode);
      source.start();
    } 
    else if (type === 'ocean') {
      // Ocean waves: Brownian noise modulated by a very low frequency oscillator (LFO)
      source = audioCtx.createBufferSource();
      source.buffer = getNoiseBuffer('brown');
      source.loop = true;

      // Filter to shape wave frequency
      filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, audioCtx.currentTime);

      // Modulated volume control
      const waveGain = audioCtx.createGain();
      waveGain.gain.setValueAtTime(0.4, audioCtx.currentTime);

      // Wave modulator LFO
      lfo = audioCtx.createOscillator();
      lfo.frequency.setValueAtTime(0.08, audioCtx.currentTime); // Wave swell every ~12.5 seconds
      
      lfoGain = audioCtx.createGain();
      lfoGain.gain.setValueAtTime(0.35, audioCtx.currentTime); // depth of the swell

      lfo.connect(lfoGain);
      lfoGain.connect(waveGain.gain);
      
      source.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(gainNode);

      lfo.start();
      source.start();
    }
    else if (type === 'fire') {
      // Campfire: Brownian noise rumble + high frequency impulse pops
      source = audioCtx.createBufferSource();
      source.buffer = getNoiseBuffer('brown');
      source.loop = true;

      filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(250, audioCtx.currentTime); // Low rumble of crackle

      const fireBaseGain = audioCtx.createGain();
      fireBaseGain.gain.setValueAtTime(0.2, audioCtx.currentTime);

      source.connect(filter);
      filter.connect(fireBaseGain);
      fireBaseGain.connect(gainNode);
      source.start();

      // Start periodic high frequency pops
      soundNodes.fireInterval = setInterval(() => {
        if (activeSounds.fire && audioCtx && audioCtx.state === 'running') {
          playCampfirePop(gainNode);
        }
      }, 120);
    }

    soundNodes[type] = { source, gainNode, filter, lfo, lfoGain };
  }

  function playCampfirePop(destinationGain) {
    if (Math.random() > 0.45) return; // random distribution of crackle

    const osc = audioCtx.createOscillator();
    const popGain = audioCtx.createGain();
    const filterNode = audioCtx.createBiquadFilter();

    osc.type = 'triangle';
    // Random high frequency sparks
    osc.frequency.setValueAtTime(1200 + Math.random() * 2200, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.025);

    // Filter out deep crackles to sound like wood snapping
    filterNode.type = 'highpass';
    filterNode.frequency.setValueAtTime(800, audioCtx.currentTime);

    const volume = 0.05 + Math.random() * 0.12;
    popGain.gain.setValueAtTime(volume, audioCtx.currentTime);
    popGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.025);

    osc.connect(filterNode);
    filterNode.connect(popGain);
    popGain.connect(destinationGain);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.03);
  }

  const soundCards = document.querySelectorAll('.sound-card');

  soundCards.forEach(card => {
    const type = card.dataset.sound;
    const slider = card.querySelector('.sound-volume');

    slider.addEventListener('input', (e) => {
      initAudio();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const val = parseFloat(e.target.value);
      
      if (!soundNodes[type]) {
        setupSoundNode(type);
      }

      const sound = soundNodes[type];
      
      if (val > 0) {
        activeSounds[type] = true;
        card.classList.add('active');
        // Smooth transition to volume
        sound.gainNode.gain.setTargetAtTime(val, audioCtx.currentTime, 0.1);
      } else {
        activeSounds[type] = false;
        card.classList.remove('active');
        sound.gainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
      }
    });
  });


  // --- Analytics Tracker & SVG Chart ---
  const defaultStats = {
    sessions: 0,
    minutes: 0,
    weekData: { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 }
  };

  let stats = JSON.parse(localStorage.getItem('aurafocus_stats')) || defaultStats;

  // Sync missing structural values if it's old localstorage
  if (!stats.weekData) stats.weekData = { ...defaultStats.weekData };

  function registerSession(minutes) {
    stats.sessions += 1;
    stats.minutes += minutes;

    // Get current day name
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayName = days[new Date().getDay()];

    stats.weekData[todayName] = (stats.weekData[todayName] || 0) + minutes;

    localStorage.setItem('aurafocus_stats', JSON.stringify(stats));
    updateStatsDisplay();
  }

  function updateStatsDisplay() {
    document.getElementById('stat-sessions').textContent = stats.sessions;
    
    const hours = Math.floor(stats.minutes / 60);
    const mins = stats.minutes % 60;
    document.getElementById('stat-minutes').textContent = `${hours}h ${mins}m`;

    renderChart();
  }

  function renderChart() {
    const chartBarsContainer = document.getElementById('chart-bars');
    chartBarsContainer.innerHTML = '';

    const dayXPositions = {
      Mon: 65,
      Tue: 115,
      Wed: 165,
      Thu: 215,
      Fri: 265,
      Sat: 315,
      Sun: 365
    };

    // Find max value in week to scale graph (min scale is 60 minutes)
    const maxVal = Math.max(...Object.values(stats.weekData), 60);
    const maxBarHeight = 110; // y runs from 20 to 130

    Object.entries(stats.weekData).forEach(([day, minutes]) => {
      const x = dayXPositions[day];
      if (x === undefined) return;

      const barHeight = (minutes / maxVal) * maxBarHeight;
      const y = 130 - barHeight;

      // Create SVG Rect for bar
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('class', 'chart-bar');
      rect.setAttribute('x', x - 12); // offset width
      rect.setAttribute('y', y);
      rect.setAttribute('width', '24');
      rect.setAttribute('height', Math.max(barHeight, 2)); // min height 2px for visual trace
      
      // Add visual tooltip title
      const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = `${day}: ${minutes} min`;
      rect.appendChild(title);

      chartBarsContainer.appendChild(rect);
    });
  }

  document.getElementById('reset-stats').addEventListener('click', () => {
    if (confirm('Are you sure you want to clear your analytics history?')) {
      stats = JSON.parse(JSON.stringify(defaultStats));
      localStorage.setItem('aurafocus_stats', JSON.stringify(stats));
      updateStatsDisplay();
    }
  });

  updateStatsDisplay();
  updateTimerDisplay();
});
