// =====================================================================
// EXPANDED MODES: DRIFT, JUMP RAMPS, POLICE CHASE, GRAND PRIX TOURNAMENT,
// TIME TRIAL GHOST RECORDER/REPLAY, & LEADERBOARD MANAGER
// =====================================================================

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./sim-utils.js'));
  } else {
    const api = factory(root.SimUtils);
    root.ExpandedModesManager = api.ExpandedModesManager;
    root.LeaderboardManager = api.LeaderboardManager;
    root.TOURNAMENT_CIRCUITS = api.TOURNAMENT_CIRCUITS;
    root.FRIEND_GHOSTS = api.FRIEND_GHOSTS;
    root.leaderboardManager = new api.LeaderboardManager();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (SimUtils) {

  const TOURNAMENT_CIRCUITS = [
    {
      id: 'neo_tokyo',
      name: 'اتوبان نئو-توکیو',
      desc: 'شب نئونی · چسبندگی ۱۰۰٪ · مسیر استاندارد',
      weather: 'night',
      gripMult: 1.0,
      tint: null,
      targetDist: 2200,
      prizes: [1500, 900, 500, 250]
    },
    {
      id: 'rain_mountain',
      name: 'کوهستان بارانی',
      desc: 'باران شدید · چسبندگی ۷۵٪ · بهشت دریفت',
      weather: 'rain',
      gripMult: 0.78,
      tint: 'rgba(14, 165, 233, 0.08)',
      targetDist: 2200,
      prizes: [1800, 1100, 650, 300]
    },
    {
      id: 'cyber_desert',
      name: 'صحرای غروب سایبری',
      desc: 'غروب داغ · سرعت بالا · کورس مستقیم',
      weather: 'sunset',
      gripMult: 1.04,
      tint: 'rgba(249, 115, 22, 0.08)',
      targetDist: 2500,
      prizes: [2000, 1200, 700, 350]
    },
    {
      id: 'ice_harbor',
      name: 'بندرگاه یخی نئون',
      desc: 'آسفالت یخ‌زده · لغزش بالا · جایزه ویژه',
      weather: 'rain',
      gripMult: 0.66,
      tint: 'rgba(186, 230, 253, 0.14)',
      targetDist: 2400,
      prizes: [2400, 1500, 900, 450]
    }
  ];

  // Generate smooth deterministic synthetic ghost paths for Friend/Pro Ghosts
  function buildPresetGhost(id, name, totalTimeSec, totalDist, seedOffset) {
    const frames = [];
    const step = 0.25;
    for (let t = 0; t <= totalTimeSec + step; t += step) {
      const progress = Math.min(1, t / totalTimeSec);
      // Slight acceleration curve at launch then high cruise
      const eased = Math.pow(progress, 1.08);
      const dist = eased * totalDist;
      const laneNorm = 0.5 + Math.sin(t * 0.75 + seedOffset) * 0.28 + Math.cos(t * 0.35 + seedOffset) * 0.08;
      const angle = Math.cos(t * 0.75 + seedOffset) * 0.09;
      frames.push({
        t: Number(t.toFixed(2)),
        dist: Number(dist.toFixed(1)),
        laneNorm: Math.max(0.14, Math.min(0.86, Number(laneNorm.toFixed(3)))),
        angle: Number(angle.toFixed(3)),
        x: 0,
        y: 0
      });
    }
    return { id, name, timeSec: totalTimeSec, totalDist, frames };
  }

  const TIME_TRIAL_DIST = 1800;
  const FRIEND_GHOSTS = [
    buildPresetGhost('friend_ehsan', 'سایه احسان (۰:۳۷.۵)', 37.5, TIME_TRIAL_DIST, 0.4),
    buildPresetGhost('friend_maryam', 'سایه مریم (۰:۳۴.۲)', 34.2, TIME_TRIAL_DIST, 1.9),
    buildPresetGhost('friend_haniyeh', 'سایه هانیه (۰:۳۱.۸)', 31.8, TIME_TRIAL_DIST, 3.1)
  ];

  // ===================================================================
  // LEADERBOARD MANAGER (Persistent Local + Competitive Seeded Rivals)
  // ===================================================================
  class LeaderboardManager {
    constructor() {
      this.storageKey = 'shabgard_leaderboard_v2';
      this.playerName = 'رسول استواری';
      this.boards = this.getDefaultBoards();
      this.load();
    }

    getDefaultBoards() {
      return {
        highscore: [
          { name: 'آرش سایبری', value: 18500, detail: 'Hyper Cyber 2077', isPlayer: false },
          { name: 'سارا دریفت', value: 14200, detail: 'Tokyo RX-Drift', isPlayer: false },
          { name: 'احسان کاظمی', value: 11800, detail: 'Interceptor V8', isPlayer: false },
          { name: 'مریم ناظم‌سادات', value: 9400, detail: 'Muscle GT 69', isPlayer: false },
          { name: 'هانیه کاویانی', value: 7800, detail: 'Cyber Hatch', isPlayer: false }
        ],
        time_trial: [
          { name: 'هانیه کاویانی', value: 31.8, detail: '۱.۸ km · Hyper 2077', isPlayer: false },
          { name: 'مریم ناظم‌سادات', value: 34.2, detail: '۱.۸ km · RX-Drift', isPlayer: false },
          { name: 'احسان کاظمی', value: 37.5, detail: '۱.۸ km · Muscle GT', isPlayer: false },
          { name: 'کیان نئونی', value: 40.9, detail: '۱.۸ km · Cyber Hatch', isPlayer: false }
        ],
        drift: [
          { name: 'سارا دریفت', value: 9600, detail: '۱.۹ km دریفت', isPlayer: false },
          { name: 'پویا توکیو', value: 7400, detail: '۱.۴ km دریفت', isPlayer: false },
          { name: 'مریم ناظم‌سادات', value: 5200, detail: '۱.۰ km دریفت', isPlayer: false },
          { name: 'آرش سایبری', value: 3900, detail: '۰.۸ km دریفت', isPlayer: false }
        ],
        police_chase: [
          { name: 'احسان کاظمی', value: 95, detail: '۹۵ ثانیه فرار · ۵ ستاره', isPlayer: false },
          { name: 'آرش سایبری', value: 72, detail: '۷۲ ثانیه فرار · ۵ ستاره', isPlayer: false },
          { name: 'کیان نئونی', value: 54, detail: '۵۴ ثانیه فرار · ۴ ستاره', isPlayer: false },
          { name: 'نیما سرعت', value: 38, detail: '۳۸ ثانیه فرار · ۳ ستاره', isPlayer: false }
        ],
        time_loop: [
          { name: 'هانیه کاویانی', value: 16.4, detail: 'هم‌زمانی کامل · ۳ مرحله', isPlayer: false },
          { name: 'مریم ناظم‌سادات', value: 19.2, detail: 'هم‌زمانی کامل · ۲ مرحله', isPlayer: false },
          { name: 'احسان کاظمی', value: 22.8, detail: 'هم‌زمانی کامل · ۱ مرحله', isPlayer: false }
        ]
      };
    }

    load() {
      try {
        const raw = localStorage.getItem(this.storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.playerName) this.playerName = parsed.playerName;
          if (parsed.boards) {
            Object.keys(this.boards).forEach((k) => {
              if (Array.isArray(parsed.boards[k]) && parsed.boards[k].length > 0) {
                this.boards[k] = parsed.boards[k];
              }
            });
          }
        }
      } catch (e) {}
    }

    save() {
      try {
        localStorage.setItem(this.storageKey, JSON.stringify({
          playerName: this.playerName,
          boards: this.boards
        }));
      } catch (e) {}
    }

    setPlayerName(name) {
      const cleaned = String(name || '').trim().slice(0, 24);
      if (cleaned) {
        this.playerName = cleaned;
        this.save();
      }
    }

    submit(category, value, detail = '') {
      if (!this.boards[category]) return;
      const numericVal = Number(value);
      if (!Number.isFinite(numericVal) || numericVal <= 0) return;

      const lowerIsBetter = (category === 'time_trial' || category === 'time_loop');
      const list = this.boards[category];

      const existingIdx = list.findIndex(item => item.isPlayer && item.name === this.playerName);
      if (existingIdx !== -1) {
        const prev = list[existingIdx].value;
        const improved = lowerIsBetter ? (numericVal < prev) : (numericVal > prev);
        if (improved) {
          list[existingIdx].value = lowerIsBetter ? Number(numericVal.toFixed(2)) : Math.round(numericVal);
          list[existingIdx].detail = detail;
        }
      } else {
        list.push({
          name: this.playerName,
          value: lowerIsBetter ? Number(numericVal.toFixed(2)) : Math.round(numericVal),
          detail,
          isPlayer: true
        });
      }

      list.sort((a, b) => lowerIsBetter ? (a.value - b.value) : (b.value - a.value));
      this.boards[category] = list.slice(0, 10);
      this.save();
    }

    formatValue(category, value) {
      if (category === 'time_trial' || category === 'time_loop') {
        return `${Number(value).toFixed(2)}s`;
      }
      if (category === 'police_chase') {
        return `${Math.round(value)} ثانیه`;
      }
      return Math.round(value).toLocaleString();
    }

    renderModal(activeCategory = 'highscore') {
      const tbody = document.getElementById('leaderboard-tbody');
      const nameInput = document.getElementById('lb-player-name');
      if (nameInput && document.activeElement !== nameInput) {
        nameInput.value = this.playerName;
      }

      document.querySelectorAll('.lb-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lb === activeCategory);
      });

      if (!tbody) return;
      const rows = this.boards[activeCategory] || [];
      tbody.innerHTML = rows.map((entry, idx) => {
        const medal = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : `#${idx + 1}`));
        const highlight = entry.isPlayer ? ' class="lb-player-row"' : '';
        return `
          <tr${highlight}>
            <td class="lb-rank">${medal}</td>
            <td class="lb-name">${entry.name}${entry.isPlayer ? ' <span class="lb-you-tag">شما</span>' : ''}</td>
            <td class="lb-detail">${entry.detail || '-'}</td>
            <td class="lb-score">${this.formatValue(activeCategory, entry.value)}</td>
          </tr>
        `;
      }).join('');
    }
  }

  // ===================================================================
  // EXPANDED MODES MANAGER (Drift, Ramps, Police Chase, Tournament, Ghost)
  // ===================================================================
  class ExpandedModesManager {
    constructor(game) {
      this.game = game;
      this.selectedCircuitId = 'neo_tokyo';
      this.selectedGhostId = 'personal'; // 'personal' | friend id | 'custom'
      this.customGhost = null;

      this.personalBestKey = 'shabgard_tt_ghost_v1';
      this.personalGhost = this.loadPersonalGhost();

      this.resetSession();
    }

    loadPersonalGhost() {
      try {
        const raw = localStorage.getItem(this.personalBestKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.frames) && parsed.frames.length > 2) {
            return parsed;
          }
        }
      } catch (e) {}
      return null;
    }

    savePersonalGhost(ghostObj) {
      this.personalGhost = ghostObj;
      try {
        localStorage.setItem(this.personalBestKey, JSON.stringify(ghostObj));
      } catch (e) {}
    }

    exportPersonalGhostCode() {
      if (!this.personalGhost) return '';
      try {
        // Compress frames lightly (sample every 2nd frame) for compact share code
        const compact = {
          n: (window.leaderboardManager?.playerName || 'دوست').slice(0, 16),
          t: this.personalGhost.timeSec,
          d: this.personalGhost.totalDist,
          f: this.personalGhost.frames
            .filter((_, idx) => idx % 2 === 0 || idx === this.personalGhost.frames.length - 1)
            .map(f => [f.t, f.dist, f.laneNorm, f.angle])
        };
        return btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
      } catch (e) {
        return '';
      }
    }

    importFriendGhostCode(code) {
      try {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(String(code || '').trim()))));
        if (!decoded || !Array.isArray(decoded.f) || decoded.f.length < 2) return null;
        const frames = decoded.f.map(arr => ({
          t: Number(arr[0]) || 0,
          dist: Number(arr[1]) || 0,
          laneNorm: Number(arr[2]) || 0.5,
          angle: Number(arr[3]) || 0,
          x: 0,
          y: 0
        }));
        this.customGhost = {
          id: 'custom',
          name: `سایه ${decoded.n || 'دوست'} (${Number(decoded.t).toFixed(1)}s)`,
          timeSec: Number(decoded.t) || 40,
          totalDist: Number(decoded.d) || TIME_TRIAL_DIST,
          frames
        };
        this.selectedGhostId = 'custom';
        return this.customGhost;
      } catch (e) {
        return null;
      }
    }

    getActiveCircuit() {
      return TOURNAMENT_CIRCUITS.find(c => c.id === this.selectedCircuitId) || TOURNAMENT_CIRCUITS[0];
    }

    getActiveGhost() {
      if (this.selectedGhostId === 'custom' && this.customGhost) return this.customGhost;
      if (this.selectedGhostId === 'personal') {
        return this.personalGhost || FRIEND_GHOSTS[0];
      }
      return FRIEND_GHOSTS.find(g => g.id === this.selectedGhostId) || FRIEND_GHOSTS[0];
    }

    resetSession() {
      // Drift state
      this.isDrifting = false;
      this.driftAngle = 0;
      this.driftDuration = 0;
      this.currentDriftPoints = 0;
      this.driftMultiplier = 1;
      this.driftGraceTimer = 0;
      this.sessionDriftScore = 0;
      this.sessionDriftMeters = 0;
      this.skidMarks = [];

      // Jump ramp & Risk stunts state
      this.ramps = [];
      this.rampSpawnTimer = 0;
      this.jumpZ = 0;
      this.jumpVz = 0;
      this.jumpAirTime = 0;
      this.jumpLaunchSpeed = 0;
      this.sessionJumps = 0;
      this.bestJumpMeters = 0;
      this.crashCount = 0;

      // Police Chase mode state
      this.chaseElapsed = 0;
      this.chaseBountyTimer = 0;
      this.chaseRoadblocks = [];
      this.chaseSpikes = [];
      this.roadblockTimer = 0;
      this.spikeTimer = 0;
      this.heliAngle = 0;
      this.policeEvaded = 0;

      // Tournament Race mode state
      this.rivals = [];
      this.raceFinished = false;
      this.raceElapsed = 0;
      this.currentRank = 1;
      this.circuit = this.getActiveCircuit();

      // Time Trial Ghost state
      this.ttElapsed = 0;
      this.ttRecordAccum = 0;
      this.ttRecordedFrames = [];
      this.ttTargetGhost = null;
      this.ttGhostSample = null;
      this.ttDeltaSec = 0;

      this._hudAccum = 0;
    }

    startSession(mode) {
      this.resetSession();
      this.mode = mode;

      // Hide mode-specific HUD strip by default
      const banner = document.getElementById('hud-mode-strip');
      const driftWidget = document.getElementById('hud-drift-widget');
      const stagePill = document.querySelector('.hud-stage-heat-pill');
      if (driftWidget) driftWidget.classList.add('hidden');

      if (mode === 'tournament_race') {
        this.circuit = this.getActiveCircuit();
        this.game.weather = this.circuit.weather;
        this.game.userSelectedWeather = this.circuit.weather;
        if (window.particleSystem) window.particleSystem.setWeather(this.circuit.weather);
        this.spawnRivals();
        if (stagePill) stagePill.classList.add('hidden');
        if (banner) banner.classList.remove('hidden');
      } else if (mode === 'time_trial') {
        this.ttTargetGhost = this.getActiveGhost();
        this.ttRecordedFrames = [{ t: 0, dist: 0, laneNorm: 0.625, angle: 0, x: 0, y: 0 }];
        if (stagePill) stagePill.classList.add('hidden');
        if (banner) banner.classList.remove('hidden');
      } else if (mode === 'police_chase') {
        this.game.heatLevel = 4;
        if (window.soundSystem?.startPoliceSiren) window.soundSystem.startPoliceSiren();
        if (stagePill) stagePill.classList.add('hidden');
        if (banner) banner.classList.remove('hidden');
      } else {
        if (stagePill) stagePill.classList.remove('hidden');
        if (banner) banner.classList.add('hidden');
      }
    }

    spawnRivals() {
      const rivalSpecs = [
        { id: 'r1', name: 'آرش سایبری', spriteKey: 'hyper_2077', color: '#ff0077', baseSpeed: 158, lane: 0, dist: 45 },
        { id: 'r2', name: 'سارا دریفت', spriteKey: 'tokyo_drift', color: '#00f2ff', baseSpeed: 150, lane: 1, dist: 30 },
        { id: 'r3', name: 'کیان سرعت', spriteKey: 'muscle_gt', color: '#ff9900', baseSpeed: 142, lane: 2, dist: 15 },
        { id: 'r4', name: 'نیما توربو', spriteKey: 'police_interceptor', color: '#a855f7', baseSpeed: 136, lane: 3, dist: 20 },
        { id: 'r5', name: 'پویا نئون', spriteKey: 'cyber_hatch', color: '#00ff88', baseSpeed: 128, lane: 1, dist: -15 }
      ];
      const rw = this.game.road.width;
      const laneW = this.game.road.laneWidth;

      this.rivals = rivalSpecs.map((spec, idx) => ({
        ...spec,
        width: 46,
        length: 88,
        speed: spec.baseSpeed,
        laneOffset: (spec.lane + 0.5) * laneW,
        targetLaneOffset: (spec.lane + 0.5) * laneW,
        laneTimer: 1.5 + idx * 0.7,
        steerAngle: 0,
        x: this.game.road.baseX + (spec.lane + 0.5) * laneW,
        y: this.game.player.y - spec.dist * 3.2,
        finished: false,
        finishTime: null,
        maxLaneX: rw
      }));
    }

    // Main update called from GameEngine.update() during active highway driving
    update(delta, dt, player, keys) {
      if (!player) return;

      // 1. Update Drift Physics & Scoring
      this.updateDrift(delta, player, keys);

      // 2. Update Jump Ramps & Airborne Physics (all highway modes except serious_test)
      if (this.mode !== 'serious_test') {
        this.updateRampsAndJump(delta, player);
      }

      // 3. Mode-specific updates
      if (this.mode === 'police_chase') {
        this.updatePoliceChase(delta, player);
      } else if (this.mode === 'tournament_race') {
        this.updateTournament(delta, player);
      } else if (this.mode === 'time_trial') {
        this.updateTimeTrial(delta, player);
      }

      // 4. Throttled HUD updates (~14 Hz)
      this._hudAccum += dt;
      if (this._hudAccum >= 0.07) {
        this._hudAccum = 0;
        this.updateModeHud();
      }
    }

    updateDrift(delta, player, keys) {
      const steerDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const wantsDrift = Boolean(keys.drift) && player.speed > 70 && steerDir !== 0 && this.jumpZ <= 1;
      const sharpCornerDrift = !keys.drift && Math.abs(player.vx) > 290 && player.speed > 135 && steerDir !== 0 && this.jumpZ <= 1;
      const driftingNow = wantsDrift || sharpCornerDrift;

      if (driftingNow) {
        this.isDrifting = true;
        this.driftGraceTimer = 0.35;
        this.driftDuration += delta;

        // Amplify slip angle smoothly up to ~30 deg (0.52 rad)
        const targetSlip = steerDir * (wantsDrift ? 0.48 : 0.28);
        this.driftAngle += (targetSlip - this.driftAngle) * Math.min(1, 9 * delta);

        // Apply extra lateral slide for tactile drift feel
        const circuitGrip = (this.mode === 'tournament_race' && this.circuit) ? this.circuit.gripMult : 1.0;
        player.x += steerDir * (wantsDrift ? 125 : 40) * (1.2 - circuitGrip * 0.2) * delta;
        player.steerAngle = this.driftAngle;

        // Compute drift points via unit-tested SimUtils helper
        const tick = SimUtils.computeDriftTick(player.speed, Math.abs(this.driftAngle), this.driftDuration, delta);
        if (tick.active) {
          this.currentDriftPoints += tick.pointsDelta;
          this.driftMultiplier = tick.multiplier;
          this.sessionDriftMeters += tick.distMeters;
        }

        // Emit rubber skid marks & thick drift tire smoke
        const carLen = (player.carData?.length || 86) * 0.42;
        this.skidMarks.push({
          x1: player.x - 14,
          x2: player.x + 14,
          y: player.y + carLen,
          alpha: 0.65
        });
        if (this.skidMarks.length > 70) this.skidMarks.shift();

        if (!this.game.lowSpecMode && Math.random() < 0.55 && window.particleSystem) {
          window.particleSystem.addTireSmoke(player.x - 15, player.y + carLen);
          window.particleSystem.addTireSmoke(player.x + 15, player.y + carLen);
        }
      } else {
        this.driftAngle += (0 - this.driftAngle) * Math.min(1, 10 * delta);
        if (this.isDrifting) {
          this.driftGraceTimer -= delta;
          if (this.driftGraceTimer <= 0) {
            this.bankDriftPoints();
          }
        }
      }

      // Scroll & fade skid marks down the highway
      const roadDy = player.speed * 0.18 * delta * 60;
      for (let i = this.skidMarks.length - 1; i >= 0; i--) {
        this.skidMarks[i].y += roadDy;
        this.skidMarks[i].alpha -= delta * 0.55;
        if (this.skidMarks[i].alpha <= 0.02 || this.skidMarks[i].y > this.game.viewH + 60) {
          this.skidMarks.splice(i, 1);
        }
      }
    }

    bankDriftPoints() {
      if (this.currentDriftPoints >= 60) {
        const earned = Math.round(this.currentDriftPoints);
        const coins = Math.max(1, Math.floor(earned / 280));
        this.game.score += earned;
        this.game.sessionCoins += coins;
        this.sessionDriftScore += earned;

        if (window.particleSystem?.addFloatingText) {
          window.particleSystem.addFloatingText(
            `🔥 DRIFT +${earned.toLocaleString()} (+${coins}💰)`,
            this.game.player.x,
            this.game.player.y - 60,
            '#ff9900'
          );
        }
        if (window.soundSystem?.playNearMiss) {
          window.soundSystem.playNearMiss(2);
        }
      }
      this.isDrifting = false;
      this.driftDuration = 0;
      this.currentDriftPoints = 0;
      this.driftMultiplier = 1;
    }

    cancelDriftOnCrash() {
      this.crashCount += 1;
      if (this.currentDriftPoints > 80 && window.particleSystem?.addFloatingText) {
        window.particleSystem.addFloatingText('💥 DRIFT LOST!', this.game.player.x, this.game.player.y - 45, '#ff3366');
      }
      this.isDrifting = false;
      this.driftDuration = 0;
      this.currentDriftPoints = 0;
      this.driftMultiplier = 1;
    }

    updateRampsAndJump(delta, player) {
      const roadDy = player.speed * 0.18 * delta * 60;

      // Spawn neon launch ramps periodically
      this.rampSpawnTimer += delta;
      const rampInterval = this.mode === 'time_trial' ? 10 : 8.5;
      if (this.rampSpawnTimer >= rampInterval) {
        this.rampSpawnTimer = 0;
        const lane = Math.floor(Math.random() * 4);
        const laneX = this.game.road.baseX + (lane + 0.5) * this.game.road.laneWidth;
        this.ramps.push({
          x: laneX,
          y: -140,
          width: Math.min(72, this.game.road.laneWidth * 0.78),
          length: 95,
          triggered: false
        });
      }

      // Move ramps and detect launch
      for (let i = this.ramps.length - 1; i >= 0; i--) {
        const r = this.ramps[i];
        r.y += roadDy;
        if (!r.triggered && this.jumpZ <= 2 && player.speed > 75) {
          if (Math.abs(player.x - r.x) < r.width * 0.55 && Math.abs(player.y - r.y) < 42) {
            r.triggered = true;
            this.jumpVz = 290 + Math.min(240, player.speed * 1.15);
            this.jumpZ = 4;
            this.jumpAirTime = 0;
            this.jumpLaunchSpeed = player.speed;
            this.game.screenShake = Math.max(this.game.screenShake, 5);
            if (window.soundSystem?.playLaunchRev) window.soundSystem.playLaunchRev();
            if (window.particleSystem?.addFloatingText) {
              window.particleSystem.addFloatingText('🚀 AIRBORNE!', player.x, player.y - 55, '#00ffcc');
            }
          }
        }
        if (r.y > this.game.viewH + 160) {
          this.ramps.splice(i, 1);
        }
      }

      // Parabolic jump gravity arc
      if (this.jumpZ > 0 || this.jumpVz > 0) {
        this.jumpAirTime += delta;
        this.jumpZ += this.jumpVz * delta;
        this.jumpVz -= 640 * delta;
        // Brief airborne invulnerability over cars
        player.isAirborne = this.jumpZ > 18;

        if (this.jumpZ <= 0) {
          this.jumpZ = 0;
          this.jumpVz = 0;
          player.isAirborne = false;
          this.sessionJumps += 1;

          const jumpRes = SimUtils.computeJumpBonus(this.jumpAirTime, this.jumpLaunchSpeed);
          if (jumpRes.distanceMeters > this.bestJumpMeters) {
            this.bestJumpMeters = jumpRes.distanceMeters;
          }
          this.game.score += jumpRes.bonusPoints;
          this.game.sessionCoins += jumpRes.bonusCoins;
          this.game.screenShake = Math.max(this.game.screenShake, 7);

          if (window.particleSystem?.addFloatingText) {
            window.particleSystem.addFloatingText(
              `🚀 ${jumpRes.tier} ${jumpRes.distanceMeters}m (+${jumpRes.bonusPoints})`,
              player.x,
              player.y - 60,
              '#ffe600'
            );
          }
        }
      } else {
        player.isAirborne = false;
      }
    }

    updatePoliceChase(delta, player) {
      this.chaseElapsed += delta;
      this.chaseBountyTimer += delta;
      this.heliAngle += delta * 1.35;

      // Escalate heat smoothly from 3 -> 5
      this.game.heatLevel = Math.min(5, 3 + Math.floor(this.chaseElapsed / 18));

      // Survival Escape Bounty every 12 seconds
      if (this.chaseBountyTimer >= 12) {
        this.chaseBountyTimer = 0;
        const bounty = 80 + this.game.heatLevel * 30;
        this.game.sessionCoins += Math.round(bounty / 4);
        this.game.score += bounty * 3;
        this.policeEvaded += 1;
        if (window.particleSystem?.addFloatingText) {
          window.particleSystem.addFloatingText(`🚨 فرار موفق! +${Math.round(bounty / 4)}💰`, player.x, player.y - 70, '#00ff88');
        }
      }

      const roadDy = player.speed * 0.18 * delta * 60;

      // Spawn Police Roadblocks (2 blocking squad cars + 2 open escape lanes)
      this.roadblockTimer += delta;
      if (this.roadblockTimer >= 9.5) {
        this.roadblockTimer = 0;
        const gapLane = Math.floor(Math.random() * 4);
        const secondGap = (gapLane + 1) % 4;
        const blockedLanes = [0, 1, 2, 3].filter(l => l !== gapLane && l !== secondGap);
        this.chaseRoadblocks.push({
          y: -150,
          blockedLanes,
          cleared: false
        });
        if (window.particleSystem?.addFloatingText) {
          window.particleSystem.addFloatingText('🚨 ایست بازرسی پلیس جلوتر!', player.x, player.y - 120, '#ff3366');
        }
      }

      for (let i = this.chaseRoadblocks.length - 1; i >= 0; i--) {
        const rb = this.chaseRoadblocks[i];
        rb.y += roadDy * 0.92;
        if (!rb.cleared && !player.isAirborne && Math.abs(player.y - rb.y) < 38) {
          const laneIdx = Math.max(0, Math.min(3, Math.floor((player.x - this.game.road.baseX) / this.game.road.laneWidth)));
          if (rb.blockedLanes.includes(laneIdx) && (!player.invulnerableTimer || player.invulnerableTimer <= 0)) {
            player.health = Math.max(0, player.health - 24);
            player.invulnerableTimer = 0.9;
            player.speed = Math.max(40, player.speed * 0.6);
            this.game.screenShake = 18;
            this.game.damageFlash = 0.7;
            this.cancelDriftOnCrash();
            if (window.soundSystem?.playDamageHit) window.soundSystem.playDamageHit();
            if (player.health <= 0) {
              this.game.gameOver();
              return;
            }
          }
        }
        if (!rb.cleared && rb.y > player.y + 70) {
          rb.cleared = true;
          this.game.score += 350;
          this.game.sessionCoins += 10;
          this.policeEvaded += 1;
          if (window.particleSystem?.addFloatingText) {
            window.particleSystem.addFloatingText('⚡ عبور از سد پلیس +350', player.x, player.y - 50, '#00f2ff');
          }
        }
        if (rb.y > this.game.viewH + 160) {
          this.chaseRoadblocks.splice(i, 1);
        }
      }

      // Spawn Spike Strips
      this.spikeTimer += delta;
      if (this.spikeTimer >= 7.2) {
        this.spikeTimer = 0;
        const lane = Math.floor(Math.random() * 4);
        this.chaseSpikes.push({
          x: this.game.road.baseX + (lane + 0.5) * this.game.road.laneWidth,
          y: -120,
          width: this.game.road.laneWidth * 0.82,
          hit: false
        });
      }

      for (let i = this.chaseSpikes.length - 1; i >= 0; i--) {
        const sp = this.chaseSpikes[i];
        sp.y += roadDy;
        if (!sp.hit && !player.isAirborne && Math.abs(player.y - sp.y) < 28 && Math.abs(player.x - sp.x) < sp.width * 0.52) {
          sp.hit = true;
          player.spinTimer = 0.75;
          player.speed = Math.max(45, player.speed * 0.72);
          player.health = Math.max(0, player.health - 12);
          this.game.screenShake = 12;
          if (window.soundSystem?.playBrake) window.soundSystem.playBrake();
          if (window.particleSystem?.addFloatingText) {
            window.particleSystem.addFloatingText('⚠️ تله میخ! (-12 HP)', player.x, player.y - 45, '#ffaa00');
          }
          if (player.health <= 0) {
            this.game.gameOver();
            return;
          }
        }
        if (sp.y > this.game.viewH + 120) this.chaseSpikes.splice(i, 1);
      }
    }

    updateTournament(delta, player) {
      if (this.raceFinished) return;
      this.raceElapsed += delta;
      const laneW = this.game.road.laneWidth;
      const roadX = this.game.road.baseX;
      const targetDist = this.circuit.targetDist;

      // Update AI Rivals with competitive rubber-banding & lane weaving
      for (let i = 0; i < this.rivals.length; i++) {
        const r = this.rivals[i];
        const distDiff = this.game.distance - r.dist;

        // Gentle rubber-banding keeps pack exciting without feeling unfair
        let desiredSpeed = r.baseSpeed;
        if (distDiff > 160) desiredSpeed += 26;
        else if (distDiff < -220) desiredSpeed -= 18;

        r.speed += (desiredSpeed - r.speed) * Math.min(1, 2.2 * delta);
        r.dist += (r.speed * (1000 / 3600)) * delta;

        // Overtake lane changes
        r.laneTimer -= delta;
        if (r.laneTimer <= 0) {
          r.laneTimer = 2.0 + Math.random() * 2.5;
          const nextLane = Math.floor(Math.random() * 4);
          r.targetLaneOffset = (nextLane + 0.5) * laneW;
        }
        const prevOff = r.laneOffset;
        r.laneOffset += (r.targetLaneOffset - r.laneOffset) * Math.min(1, 3.5 * delta);
        r.steerAngle = Math.max(-0.16, Math.min(0.16, (r.laneOffset - prevOff) * 0.08));

        r.x = roadX + r.laneOffset;
        // Map distance delta to screen Y (3.2 px per meter)
        r.y = player.y - (r.dist - this.game.distance) * 3.2;

        // Check soft bumper collision with rival
        if (!player.isAirborne && Math.abs(player.x - r.x) < 38 && Math.abs(player.y - r.y) < 76) {
          const pushDir = player.x >= r.x ? 1 : -1;
          player.vx = pushDir * 240;
          r.targetLaneOffset = Math.max(0.5 * laneW, Math.min(3.5 * laneW, r.laneOffset - pushDir * laneW * 0.7));
          this.game.screenShake = Math.max(this.game.screenShake, 7);
          if (window.soundSystem?.playHorn) window.soundSystem.playHorn();
        }

        if (!r.finished && r.dist >= targetDist) {
          r.finished = true;
          r.finishTime = this.raceElapsed;
        }
      }

      // Compute standings
      const standings = SimUtils.computeRaceStandings(this.game.distance, this.rivals);
      this.currentRank = standings.rank;

      // Player crosses checkered finish line!
      if (this.game.distance >= targetDist) {
        this.raceFinished = true;
        this.bankDriftPoints();
        this.finishTournament(standings);
      }
    }

    finishTournament(standings) {
      this.game.setGameState('stage_clear');
      this.game.clearHeldKeys();
      window.soundSystem?.stopEngine();
      window.soundSystem?.setNitro(false);
      window.soundSystem?.stopMusic();
      if (window.soundSystem?.playStageClear) window.soundSystem.playStageClear();

      const rank = standings.rank;
      const prize = this.circuit.prizes[Math.min(rank - 1, this.circuit.prizes.length - 1)] || 150;
      this.game.sessionCoins += prize;
      window.carManager.addCoins(prize);

      // Update Daily/Weekly missions & Leaderboard
      if (window.missionManager?.recordModeWin) {
        window.missionManager.recordModeWin({
          mode: 'tournament_race',
          rank,
          crashCount: this.crashCount,
          driftMeters: this.sessionDriftMeters,
          bestJumpMeters: this.bestJumpMeters
        });
      }
      if (window.leaderboardManager) {
        window.leaderboardManager.submit('highscore', this.game.score, `${this.circuit.name} · رتبه ${rank}`);
        if (this.sessionDriftScore > 0) {
          window.leaderboardManager.submit('drift', this.sessionDriftScore, `${(this.sessionDriftMeters / 1000).toFixed(2)} km دریفت`);
        }
      }

      const podiumRows = standings.order.map((item, idx) => {
        const medal = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : `${idx + 1}.`));
        const diffM = Math.max(0, Math.round(this.circuit.targetDist - item.dist));
        const timeStr = item.isPlayer
          ? `${this.raceElapsed.toFixed(2)}s`
          : (item.dist >= this.circuit.targetDist ? `${(this.raceElapsed - 0.3 * (rank - idx - 1)).toFixed(2)}s` : `+${diffM}m`);
        return `<tr class="${item.isPlayer ? 'lb-player-row' : ''}"><td>${medal}</td><td>${item.name}</td><td>${timeStr}</td></tr>`;
      }).join('');

      this.openResultModal({
        title: rank === 1 ? `🏆 قهرمانی در ${this.circuit.name}!` : `🏁 پایان مسابقه — رتبه ${rank} از ${standings.total}`,
        subtitle: `زمان شما: ${this.raceElapsed.toFixed(2)} ثانیه · جایزه: +${prize.toLocaleString()} 💰`,
        tableHead: '<tr><th>رتبه</th><th>راننده</th><th>زمان / فاصله</th></tr>',
        tableBody: podiumRows,
        primaryLabel: 'مسابقه مجدد 🔁',
        onPrimary: () => this.game.startGame('tournament_race', 0, false)
      });
    }

    updateTimeTrial(delta, player) {
      if (this.raceFinished) return;
      this.ttElapsed += delta;
      this.ttRecordAccum += delta;

      // Record player frame every 50ms
      if (this.ttRecordAccum >= 0.05) {
        this.ttRecordAccum = 0;
        const laneNorm = Math.max(0.08, Math.min(0.92, (player.x - this.game.road.baseX) / this.game.road.width));
        this.ttRecordedFrames.push({
          t: Number(this.ttElapsed.toFixed(2)),
          dist: Number(this.game.distance.toFixed(1)),
          laneNorm: Number(laneNorm.toFixed(3)),
          angle: Number((player.steerAngle || 0).toFixed(3)),
          x: 0,
          y: 0
        });
      }

      // Sample target ghost at current elapsed time
      if (this.ttTargetGhost && this.ttTargetGhost.frames) {
        const sample = SimUtils.sampleGhostFrame(this.ttTargetGhost.frames, this.ttElapsed);
        this.ttGhostSample = sample;
        if (sample) {
          // Estimate time delta from distance gap at current speed
          const speedMs = Math.max(20, player.speed / 3.6);
          this.ttDeltaSec = (sample.dist - this.game.distance) / speedMs;
        }
      }

      // Finish line at TIME_TRIAL_DIST
      if (this.game.distance >= TIME_TRIAL_DIST) {
        this.raceFinished = true;
        this.bankDriftPoints();
        this.finishTimeTrial();
      }
    }

    finishTimeTrial() {
      this.game.setGameState('stage_clear');
      this.game.clearHeldKeys();
      window.soundSystem?.stopEngine();
      window.soundSystem?.setNitro(false);
      window.soundSystem?.stopMusic();
      if (window.soundSystem?.playStageClear) window.soundSystem.playStageClear();

      const finalTime = Number(this.ttElapsed.toFixed(2));
      const targetTime = this.ttTargetGhost ? this.ttTargetGhost.timeSec : 999;
      const beatGhost = finalTime < targetTime;
      const isNewPB = !this.personalGhost || finalTime < this.personalGhost.timeSec;

      if (isNewPB) {
        this.savePersonalGhost({
          id: 'personal',
          name: `بهترین سایه شما (${finalTime}s)`,
          timeSec: finalTime,
          totalDist: TIME_TRIAL_DIST,
          frames: this.ttRecordedFrames
        });
      }

      const prize = beatGhost ? 900 : 350;
      this.game.sessionCoins += prize;
      window.carManager.addCoins(prize);

      if (window.leaderboardManager) {
        window.leaderboardManager.submit('time_trial', finalTime, `۱.۸ km · ${this.game.player.carData?.name || 'Car'}`);
      }
      if (window.missionManager?.recordModeWin) {
        window.missionManager.recordModeWin({
          mode: 'time_trial',
          rank: beatGhost ? 1 : 2,
          crashCount: this.crashCount,
          driftMeters: this.sessionDriftMeters,
          bestJumpMeters: this.bestJumpMeters
        });
      }

      const shareCode = this.exportPersonalGhostCode();
      const rows = `
        <tr class="lb-player-row"><td>🏁 زمان شما</td><td>${finalTime.toFixed(2)} ثانیه</td><td>${isNewPB ? '🌟 رکورد شخصی جدید!' : 'ثبت شد'}</td></tr>
        <tr><td>👻 سایه رقیب</td><td>${targetTime.toFixed(2)} ثانیه</td><td>${beatGhost ? '✅ شکست دادید!' : 'کمی عقب‌تر'}</td></tr>
        <tr><td>💰 پاداش</td><td>+${prize} سکه</td><td>${this.crashCount === 0 ? 'رانندگی بدون تصادف' : `${this.crashCount} برخورد`}</td></tr>
      `;

      this.openResultModal({
        title: beatGhost ? '👻 پیروزی بر سایه رکورد!' : '⏱️ پایان تایم‌ترایل',
        subtitle: `رکورد شما ذخیره شد و در دور بعدی به‌عنوان سایه شخصی نمایش داده می‌شود.`,
        tableHead: '<tr><th>شاخص</th><th>مقدار</th><th>وضعیت</th></tr>',
        tableBody: rows,
        ghostShareCode: shareCode,
        primaryLabel: 'مسابقه دوباره با سایه 👻',
        onPrimary: () => this.game.startGame('time_trial', 0, false)
      });
    }

    openResultModal(cfg) {
      const modal = document.getElementById('mode-result-modal');
      if (!modal) return;
      const titleEl = document.getElementById('mode-result-title');
      const subEl = document.getElementById('mode-result-subtitle');
      const theadEl = document.getElementById('mode-result-thead');
      const tbodyEl = document.getElementById('mode-result-tbody');
      const shareWrap = document.getElementById('ghost-share-wrap');
      const shareInput = document.getElementById('ghost-share-code');
      const primaryBtn = document.getElementById('btn-mode-result-primary');

      if (titleEl) titleEl.textContent = cfg.title || 'پایان مرحله';
      if (subEl) subEl.textContent = cfg.subtitle || '';
      if (theadEl) theadEl.innerHTML = cfg.tableHead || '';
      if (tbodyEl) tbodyEl.innerHTML = cfg.tableBody || '';

      if (shareWrap && shareInput) {
        if (cfg.ghostShareCode) {
          shareWrap.classList.remove('hidden');
          shareInput.value = cfg.ghostShareCode;
        } else {
          shareWrap.classList.add('hidden');
        }
      }

      if (primaryBtn) {
        primaryBtn.textContent = cfg.primaryLabel || 'تکرار 🔁';
        primaryBtn.onclick = () => {
          modal.classList.add('hidden');
          if (typeof cfg.onPrimary === 'function') cfg.onPrimary();
        };
      }
      modal.classList.remove('hidden');
    }

    updateModeHud() {
      // Drift live badge
      const driftWidget = document.getElementById('hud-drift-widget');
      if (driftWidget) {
        if (this.currentDriftPoints >= 25) {
          driftWidget.classList.remove('hidden');
          const ptsEl = document.getElementById('hud-drift-pts');
          const metaEl = document.getElementById('hud-drift-meta');
          if (ptsEl) ptsEl.textContent = `+${Math.round(this.currentDriftPoints).toLocaleString()}`;
          if (metaEl) metaEl.textContent = `${Math.round(Math.abs(this.driftAngle) * 57.3)}° · x${this.driftMultiplier.toFixed(1)}`;
        } else {
          driftWidget.classList.add('hidden');
        }
      }

      // Top mode status strip
      const strip = document.getElementById('hud-mode-strip');
      if (!strip) return;
      const titleEl = document.getElementById('hud-mode-strip-title');
      const valEl = document.getElementById('hud-mode-strip-val');

      if (this.mode === 'tournament_race') {
        strip.classList.remove('hidden');
        const remainKm = Math.max(0, (this.circuit.targetDist - this.game.distance) / 1000).toFixed(2);
        if (titleEl) titleEl.textContent = `🏆 ${this.circuit.name} · باقیمانده: ${remainKm} km`;
        if (valEl) {
          valEl.textContent = `رتبه ${this.currentRank} از ${this.rivals.length + 1}`;
          valEl.style.color = this.currentRank === 1 ? '#00ff88' : (this.currentRank <= 3 ? '#ffe600' : '#ff3366');
        }
      } else if (this.mode === 'time_trial') {
        strip.classList.remove('hidden');
        const remainKm = Math.max(0, (TIME_TRIAL_DIST - this.game.distance) / 1000).toFixed(2);
        const sign = this.ttDeltaSec >= 0 ? '+' : '';
        if (titleEl) titleEl.textContent = `👻 ${this.ttTargetGhost?.name || 'سایه'} · ${remainKm} km`;
        if (valEl) {
          valEl.textContent = `${this.ttElapsed.toFixed(1)}s (${sign}${this.ttDeltaSec.toFixed(2)}s)`;
          valEl.style.color = this.ttDeltaSec <= 0 ? '#00ff88' : '#ff3366';
        }
      } else if (this.mode === 'police_chase') {
        strip.classList.remove('hidden');
        if (titleEl) titleEl.textContent = `🚨 فرار از پلیس · سدهای رد شده: ${this.policeEvaded}`;
        if (valEl) {
          valEl.textContent = `زمان بقا: ${Math.floor(this.chaseElapsed)}s`;
          valEl.style.color = '#ff3366';
        }
      } else {
        strip.classList.add('hidden');
      }
    }

    // Rendered on the highway asphalt BEFORE vehicles
    renderRoadOverlay(ctx) {
      const rx = this.game.road.baseX;
      const rw = this.game.road.width;
      const laneW = this.game.road.laneWidth;

      // Circuit subtle atmosphere tint
      if (this.mode === 'tournament_race' && this.circuit && this.circuit.tint) {
        ctx.fillStyle = this.circuit.tint;
        ctx.fillRect(rx, 0, rw, this.game.viewH);
      }

      // 1. Twin Drift Skid Marks
      if (this.skidMarks.length > 1) {
        ctx.lineWidth = 4;
        for (let i = 1; i < this.skidMarks.length; i++) {
          const prev = this.skidMarks[i - 1];
          const cur = this.skidMarks[i];
          if (Math.abs(cur.y - prev.y) < 42) {
            ctx.strokeStyle = `rgba(12, 12, 18, ${(cur.alpha * 0.7).toFixed(2)})`;
            ctx.beginPath();
            ctx.moveTo(prev.x1, prev.y);
            ctx.lineTo(cur.x1, cur.y);
            ctx.moveTo(prev.x2, prev.y);
            ctx.lineTo(cur.x2, cur.y);
            ctx.stroke();
          }
        }
      }

      // 2. Neon Jump Ramps
      for (let i = 0; i < this.ramps.length; i++) {
        const r = this.ramps[i];
        ctx.save();
        ctx.translate(r.x, r.y);
        const grad = ctx.createLinearGradient(0, r.length * 0.5, 0, -r.length * 0.5);
        grad.addColorStop(0, 'rgba(0, 242, 255, 0.15)');
        grad.addColorStop(1, 'rgba(0, 255, 170, 0.85)');
        ctx.fillStyle = grad;
        ctx.fillRect(-r.width * 0.5, -r.length * 0.5, r.width, r.length);

        ctx.strokeStyle = '#00ffcc';
        ctx.lineWidth = 2;
        ctx.strokeRect(-r.width * 0.5, -r.length * 0.5, r.width, r.length);

        // Glowing chevrons pointing upward
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        for (let c = -1; c <= 1; c++) {
          const cy = c * 22;
          ctx.beginPath();
          ctx.moveTo(-r.width * 0.3, cy + 8);
          ctx.lineTo(0, cy - 8);
          ctx.lineTo(r.width * 0.3, cy + 8);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Police Chase Spike Strips & Roadblocks
      if (this.mode === 'police_chase') {
        for (let i = 0; i < this.chaseSpikes.length; i++) {
          const sp = this.chaseSpikes[i];
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(sp.x - sp.width * 0.5, sp.y - 6, sp.width, 12);
          ctx.fillStyle = '#ffe600';
          for (let sx = -sp.width * 0.44; sx < sp.width * 0.45; sx += 11) {
            ctx.beginPath();
            ctx.moveTo(sp.x + sx, sp.y + 5);
            ctx.lineTo(sp.x + sx + 4, sp.y - 6);
            ctx.lineTo(sp.x + sx + 8, sp.y + 5);
            ctx.fill();
          }
        }

        const strobe = Math.floor(Date.now() / 120) % 2 === 0;
        for (let i = 0; i < this.chaseRoadblocks.length; i++) {
          const rb = this.chaseRoadblocks[i];
          rb.blockedLanes.forEach((lane) => {
            const bx = rx + lane * laneW + 6;
            const bw = laneW - 12;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx, rb.y - 16, bw, 32);
            ctx.strokeStyle = strobe ? '#ff0044' : '#0088ff';
            ctx.lineWidth = 3;
            ctx.strokeRect(bx, rb.y - 16, bw, 32);
            // Red/blue strobe bar
            ctx.fillStyle = strobe ? '#ff0044' : '#0088ff';
            ctx.fillRect(bx + 8, rb.y - 4, bw * 0.4, 8);
            ctx.fillStyle = strobe ? '#0088ff' : '#ff0044';
            ctx.fillRect(bx + bw * 0.52, rb.y - 4, bw * 0.4, 8);
          });
        }
      }

      // 4. Checkered Finish Line (Tournament & Time Trial)
      if (this.mode === 'tournament_race' || this.mode === 'time_trial') {
        const targetDist = this.mode === 'tournament_race' ? this.circuit.targetDist : TIME_TRIAL_DIST;
        const distRemain = targetDist - this.game.distance;
        if (distRemain < 320 && distRemain > -120) {
          const fy = this.game.player.y - distRemain * 3.2;
          const sq = 16;
          for (let col = 0; col < Math.ceil(rw / sq); col++) {
            for (let row = 0; row < 2; row++) {
              ctx.fillStyle = (col + row) % 2 === 0 ? '#ffffff' : '#090d1a';
              ctx.fillRect(rx + col * sq, fy + row * sq, Math.min(sq, rw - col * sq), sq);
            }
          }
        }
      }
    }

    // Rendered AFTER traffic & BEFORE/OVER player (Rivals, Ghost Car, Heli Searchlight)
    renderWorldOverlay(ctx) {
      // 1. Tournament AI Rivals
      if (this.mode === 'tournament_race' && typeof drawCar === 'function') {
        for (let i = 0; i < this.rivals.length; i++) {
          const r = this.rivals[i];
          if (r.y < -140 || r.y > this.game.viewH + 140) continue;
          drawCar(ctx, r.x, r.y, r.width, r.length, r.color, {
            defaultColor: r.color,
            underglow: r.color,
            spriteKey: r.spriteKey,
            headlights: true,
            steerAngle: r.steerAngle,
            lowSpec: this.game.lowSpecMode
          });
          // Crisp Rival Name Tag
          ctx.fillStyle = 'rgba(7, 10, 22, 0.85)';
          ctx.fillRect(r.x - 42, r.y - 62, 84, 18);
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 1;
          ctx.strokeRect(r.x - 42, r.y - 62, 84, 18);
          ctx.font = 'bold 10px "Vazirmatn", sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.fillText(r.name, r.x, r.y - 49);
        }
      }

      // 2. Time Trial Holographic Ghost Car
      if (this.mode === 'time_trial' && this.ttGhostSample && typeof drawCar === 'function') {
        const g = this.ttGhostSample;
        const gx = this.game.road.baseX + g.laneNorm * this.game.road.width;
        const gy = this.game.player.y - (g.dist - this.game.distance) * 3.2;
        if (gy > -160 && gy < this.game.viewH + 160) {
          ctx.save();
          ctx.globalAlpha = 0.45;
          drawCar(ctx, gx, gy, 46, 88, '#00f2ff', {
            defaultColor: '#00f2ff',
            underglow: '#00f2ff',
            spriteKey: 'hyper_2077',
            headlights: false,
            steerAngle: g.angle,
            lowSpec: true
          });
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = 'rgba(0, 242, 255, 0.22)';
          ctx.fillRect(gx - 40, gy - 62, 80, 18);
          ctx.font = 'bold 10px "Vazirmatn", sans-serif';
          ctx.fillStyle = '#00f2ff';
          ctx.textAlign = 'center';
          ctx.fillText('👻 GHOST', gx, gy - 49);
          ctx.restore();
        }
      }

      // 3. Police Chase Helicopter Sweeping Searchlight
      if (this.mode === 'police_chase' && !this.game.lowSpecMode) {
        const sx = this.game.player.x + Math.sin(this.heliAngle) * 110;
        const sy = this.game.player.y - 40 + Math.cos(this.heliAngle * 0.7) * 70;
        ctx.save();
        const rad = ctx.createRadialGradient(sx, sy, 15, sx, sy, 145);
        rad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
        rad.addColorStop(0.65, 'rgba(0, 220, 255, 0.08)');
        rad.addColorStop(1, 'transparent');
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(sx, sy, 145, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    onGameOver() {
      if (this.mode === 'police_chase' && this.chaseElapsed > 5 && window.leaderboardManager) {
        window.leaderboardManager.submit('police_chase', this.chaseElapsed, `${Math.floor(this.chaseElapsed)} ثانیه فرار · ${this.game.heatLevel} ستاره`);
      }
      if (this.sessionDriftScore > 200 && window.leaderboardManager) {
        window.leaderboardManager.submit('drift', this.sessionDriftScore, `${(this.sessionDriftMeters / 1000).toFixed(2)} km دریفت`);
      }
      if (this.game.score > 200 && window.leaderboardManager) {
        window.leaderboardManager.submit('highscore', this.game.score, this.game.player.carData?.name || 'SHABGARD');
      }
    }
  }

  return {
    TOURNAMENT_CIRCUITS,
    FRIEND_GHOSTS,
    LeaderboardManager,
    ExpandedModesManager
  };
});
