// Missions, Daily/Weekly Challenges, Special Tuning Parts & Player Statistics System

const SPECIAL_PARTS_CATALOG = {
  drift_slicks: {
    id: 'drift_slicks',
    name: '🛞 لاستیک اسلیک دریفت',
    bonusText: '+0.8 فرمان‌پذیری دائمی',
    bonuses: { handling: 0.8 }
  },
  titanium_turbo: {
    id: 'titanium_turbo',
    name: '⚡ توربوی تیتانیومی',
    bonusText: '+12 km/h سرعت نهایی +0.5 شتاب',
    bonuses: { topSpeed: 12, accel: 0.5 }
  },
  nitro_suspension: {
    id: 'nitro_suspension',
    name: '🚀 فنربندی نیترو',
    bonusText: '+1.2s ظرفیت نیترو دائمی',
    bonuses: { nitro: 1.2 }
  },
  carbon_brakes: {
    id: 'carbon_brakes',
    name: '🛡️ ترمز سرامیکی کربن',
    bonusText: '+0.9 قدرت ترمز دائمی',
    bonuses: { braking: 0.9 }
  }
};

const CAREER_MISSIONS = [
  {
    id: 'near_miss_5',
    category: 'career',
    title: 'لایی‌کشی برق‌آسا',
    desc: 'ثبت ۵ لایی‌کشی موفق در یک راند',
    reward: 300,
    target: 5,
    type: 'single_run',
    progress: (stats) => stats.sessionNearMisses || 0,
    completed: false
  },
  {
    id: 'speed_200',
    category: 'career',
    title: 'دیوانگی سرعت',
    desc: 'رسیدن به سرعت ۲۰۰ کیلومتر بر ساعت',
    reward: 400,
    target: 200,
    type: 'single_run',
    progress: (stats) => Math.floor(stats.maxSpeed || 0),
    completed: false
  },
  {
    id: 'oncoming_10s',
    category: 'career',
    title: 'خلاف جهت مرگبار',
    desc: '۱۰ ثانیه رانندگی در لاین مخالف (حالت دو‌طرفه)',
    reward: 500,
    target: 10,
    type: 'single_run',
    progress: (stats) => Math.floor(stats.oncomingTime || 0),
    completed: false
  },
  {
    id: 'coins_40',
    category: 'career',
    title: 'کیسه پر از طلا',
    desc: 'جمع‌آوری ۴۰ سکه در یک راند',
    reward: 350,
    target: 40,
    type: 'single_run',
    progress: (stats) => stats.sessionCoins || 0,
    completed: false
  },
  {
    id: 'total_dist_5k',
    category: 'career',
    title: 'سفر در اتوبان',
    desc: 'طی کردن مسافت ۵ کیلومتر به صورت تجمعی',
    reward: 600,
    target: 5000,
    type: 'lifetime',
    progress: (stats) => Math.floor(stats.lifetimeDist || 0),
    completed: false
  },
  {
    id: 'nitro_master',
    category: 'career',
    title: 'آتش‌افروز اتوبان',
    desc: 'استفاده از نیترو به مدت ۲۰ ثانیه در مجموع',
    reward: 450,
    target: 20,
    type: 'lifetime',
    progress: (stats) => Math.floor(stats.nitroTimeUsed || 0),
    completed: false
  },
  {
    id: 'cyber_hack_3',
    category: 'career',
    title: 'هکر سایبری اتوبان',
    desc: '۳ بار هک موفق خودروهای ترافیک یا پلیس در یک راند',
    reward: 550,
    target: 3,
    type: 'single_run',
    progress: (stats) => stats.sessionHacks || 0,
    completed: false
  },
  {
    id: 'slowmo_dodge',
    category: 'career',
    title: 'واکنش ماتریسی',
    desc: 'استفاده از اسلوموشن به مدت ۶ ثانیه در یک مسابقه',
    reward: 400,
    target: 6,
    type: 'single_run',
    progress: (stats) => Math.floor(stats.slowmoTime || 0),
    completed: false
  }
];

const DAILY_MISSIONS_TEMPLATE = [
  {
    id: 'daily_drift_1k',
    category: 'daily',
    title: '🔥 دریفت روزانه (۱ کیلومتر)',
    desc: 'در مجموع ۱۰۰۰ متر دریفت بکشید (کلید X + فرمان)',
    reward: 450,
    target: 1000,
    type: 'daily_stat',
    statKey: 'dailyDriftMeters',
    progress: (stats) => Math.floor(stats.dailyDriftMeters || 0),
    completed: false
  },
  {
    id: 'daily_clean_race',
    category: 'daily',
    title: '🛡️ مسابقه بدون تصادف',
    desc: 'یک مسابقه قهرمانی، تایم‌ترایل یا هم‌زمانی را بدون تصادف تمام کنید',
    reward: 550,
    partReward: 'carbon_brakes',
    target: 1,
    type: 'daily_stat',
    statKey: 'dailyCleanWins',
    progress: (stats) => Math.floor(stats.dailyCleanWins || 0),
    completed: false
  },
  {
    id: 'daily_nearmiss_6',
    category: 'daily',
    title: '⚡ استاد سبقت نزدیک روزانه',
    desc: 'ثبت ۶ سبقت بسیار نزدیک (Near Miss) در طول امروز',
    reward: 350,
    target: 6,
    type: 'daily_stat',
    statKey: 'dailyNearMisses',
    progress: (stats) => Math.floor(stats.dailyNearMisses || 0),
    completed: false
  }
];

const WEEKLY_MISSIONS_TEMPLATE = [
  {
    id: 'weekly_drift_5k',
    category: 'weekly',
    title: '👑 پادشاه دریفت (۵ کیلومتر)',
    desc: '۵ کیلومتر (۵۰۰۰ متر) دریفت بکشید و قطعه خاص بگیرید!',
    reward: 1200,
    partReward: 'drift_slicks',
    target: 5000,
    type: 'weekly_stat',
    statKey: 'weeklyDriftMeters',
    progress: (stats) => Math.floor(stats.weeklyDriftMeters || 0),
    completed: false
  },
  {
    id: 'weekly_wins_3',
    category: 'weekly',
    title: '🏆 قهرمان هفته (۳ پیروزی)',
    desc: '۳ پیروزی در مسابقات قهرمانی، تایم‌ترایل، چالش‌ها یا هم‌زمانی',
    reward: 1500,
    partReward: 'titanium_turbo',
    target: 3,
    type: 'weekly_stat',
    statKey: 'weeklyWins',
    progress: (stats) => Math.floor(stats.weeklyWins || 0),
    completed: false
  },
  {
    id: 'weekly_jump_70m',
    category: 'weekly',
    title: '🚀 پرش فضایی هفتگی',
    desc: 'پرش بلند بیش از ۷۰ متر از روی رمپ‌های نئونی',
    reward: 1000,
    partReward: 'nitro_suspension',
    target: 70,
    type: 'weekly_stat',
    statKey: 'weeklyBestJump',
    progress: (stats) => Math.floor(stats.weeklyBestJump || 0),
    completed: false
  }
];

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getWeekKey() {
  const d = new Date();
  const jan1 = new Date(d.getFullYear(), 0, 1);
  const weekNum = Math.ceil((((d - jan1) / 86400000) + jan1.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

class MissionManager {
  constructor() {
    this.missions = [
      ...DAILY_MISSIONS_TEMPLATE.map(m => Object.assign({}, m)),
      ...WEEKLY_MISSIONS_TEMPLATE.map(m => Object.assign({}, m)),
      ...CAREER_MISSIONS.map(m => Object.assign({}, m))
    ];
    this.activeTab = 'all';
    this.dayKey = getTodayKey();
    this.weekKey = getWeekKey();

    this.lifetimeStats = {
      totalRaces: 0,
      lifetimeDist: 0,
      lifetimeCoins: 0,
      lifetimeNearMisses: 0,
      highestSpeed: 0,
      nitroTimeUsed: 0,
      lifetimeDriftMeters: 0,
      bestJumpMeters: 0,
      modeWins: 0
    };

    this.periodicStats = {
      dailyDriftMeters: 0,
      dailyCleanWins: 0,
      dailyNearMisses: 0,
      weeklyDriftMeters: 0,
      weeklyWins: 0,
      weeklyBestJump: 0
    };

    this.completedMissions = [];
    this.unlockedParts = [];
    this.loadData();
  }

  loadData() {
    try {
      const saved = localStorage.getItem('neon_highway_missions_v2') || localStorage.getItem('neon_highway_missions_v1');
      if (saved) {
        const data = JSON.parse(saved);
        this.lifetimeStats = Object.assign(this.lifetimeStats, data.lifetimeStats || {});
        this.completedMissions = Array.isArray(data.completedMissions) ? data.completedMissions : [];
        this.unlockedParts = Array.isArray(data.unlockedParts) ? data.unlockedParts : [];

        const savedPeriodic = data.periodicStats || {};
        const today = getTodayKey();
        const week = getWeekKey();

        if (data.dayKey === today) {
          this.periodicStats.dailyDriftMeters = savedPeriodic.dailyDriftMeters || 0;
          this.periodicStats.dailyCleanWins = savedPeriodic.dailyCleanWins || 0;
          this.periodicStats.dailyNearMisses = savedPeriodic.dailyNearMisses || 0;
        } else {
          // Reset daily completions on new calendar day
          this.completedMissions = this.completedMissions.filter(id => !id.startsWith('daily_'));
        }

        if (data.weekKey === week) {
          this.periodicStats.weeklyDriftMeters = savedPeriodic.weeklyDriftMeters || 0;
          this.periodicStats.weeklyWins = savedPeriodic.weeklyWins || 0;
          this.periodicStats.weeklyBestJump = savedPeriodic.weeklyBestJump || 0;
        } else {
          // Reset weekly completions on new week
          this.completedMissions = this.completedMissions.filter(id => !id.startsWith('weekly_'));
        }

        this.dayKey = today;
        this.weekKey = week;

        this.missions.forEach(m => {
          m.completed = this.completedMissions.includes(m.id);
        });
      }
    } catch (e) {
      console.warn('Missions load error', e);
    }
  }

  saveData() {
    try {
      const data = {
        dayKey: this.dayKey,
        weekKey: this.weekKey,
        lifetimeStats: this.lifetimeStats,
        periodicStats: this.periodicStats,
        completedMissions: this.completedMissions,
        unlockedParts: this.unlockedParts
      };
      localStorage.setItem('neon_highway_missions_v2', JSON.stringify(data));
    } catch (e) {
      console.warn('Missions save error', e);
    }
  }

  getPartBonuses() {
    const totals = { topSpeed: 0, accel: 0, handling: 0, braking: 0, nitro: 0 };
    for (let i = 0; i < this.unlockedParts.length; i++) {
      const part = SPECIAL_PARTS_CATALOG[this.unlockedParts[i]];
      if (!part || !part.bonuses) continue;
      Object.keys(part.bonuses).forEach((k) => {
        totals[k] = (totals[k] || 0) + part.bonuses[k];
      });
    }
    return totals;
  }

  getProgressValue(mission, liveStats = null) {
    if (!mission || typeof mission.progress !== 'function') return 0;
    const stats = Object.assign(
      {},
      this.lifetimeStats,
      this.periodicStats,
      liveStats || {}
    );
    return mission.progress(stats);
  }

  checkMissions(currentRunStats) {
    const runDrift = currentRunStats.driftMeters || 0;
    const runNear = currentRunStats.nearMisses || 0;
    const runJump = currentRunStats.bestJumpMeters || 0;

    const combinedStats = {
      sessionNearMisses: runNear,
      maxSpeed: currentRunStats.maxSpeed || 0,
      oncomingTime: currentRunStats.oncomingTime || 0,
      sessionCoins: currentRunStats.sessionCoins || 0,
      sessionHacks: currentRunStats.sessionHacks || 0,
      slowmoTime: currentRunStats.slowmoTime || 0,
      lifetimeDist: this.lifetimeStats.lifetimeDist + (currentRunStats.distance || 0),
      nitroTimeUsed: this.lifetimeStats.nitroTimeUsed + (currentRunStats.nitroTime || 0),
      dailyDriftMeters: this.periodicStats.dailyDriftMeters + runDrift,
      dailyCleanWins: this.periodicStats.dailyCleanWins,
      dailyNearMisses: this.periodicStats.dailyNearMisses + runNear,
      weeklyDriftMeters: this.periodicStats.weeklyDriftMeters + runDrift,
      weeklyWins: this.periodicStats.weeklyWins,
      weeklyBestJump: Math.max(this.periodicStats.weeklyBestJump, runJump)
    };

    for (const m of this.missions) {
      if (!m.completed && typeof m.progress === 'function') {
        const currentVal = m.progress(combinedStats);
        if (currentVal >= m.target) {
          this.completeMission(m);
        }
      }
    }
  }

  completeMission(mission) {
    mission.completed = true;
    if (!this.completedMissions.includes(mission.id)) {
      this.completedMissions.push(mission.id);
    }
    window.carManager?.addCoins(mission.reward);

    let partMsg = '';
    if (mission.partReward && SPECIAL_PARTS_CATALOG[mission.partReward] && !this.unlockedParts.includes(mission.partReward)) {
      this.unlockedParts.push(mission.partReward);
      partMsg = ` + قطعه ${SPECIAL_PARTS_CATALOG[mission.partReward].name}`;
    }
    this.saveData();

    window.soundSystem?.playCoin();
    const banner = document.getElementById('mission-popup-banner');
    if (banner) {
      banner.innerHTML = `🏆 مأموریت انجام شد: <b>${mission.title}</b> (+${mission.reward} 💰${partMsg})`;
      banner.classList.add('show');
      setTimeout(() => banner.classList.remove('show'), 3600);
    }
  }

  recordModeWin(info = {}) {
    const rank = info.rank || 1;
    const crashCount = info.crashCount || 0;
    const driftMeters = info.driftMeters || 0;
    const bestJumpMeters = info.bestJumpMeters || 0;

    if (rank === 1) {
      this.lifetimeStats.modeWins += 1;
      this.periodicStats.weeklyWins += 1;
    }
    if (crashCount === 0) {
      this.periodicStats.dailyCleanWins += 1;
    }
    if (driftMeters > 0) {
      this.lifetimeStats.lifetimeDriftMeters += driftMeters;
      this.periodicStats.dailyDriftMeters += driftMeters;
      this.periodicStats.weeklyDriftMeters += driftMeters;
    }
    if (bestJumpMeters > this.periodicStats.weeklyBestJump) {
      this.periodicStats.weeklyBestJump = Math.round(bestJumpMeters);
    }
    if (bestJumpMeters > this.lifetimeStats.bestJumpMeters) {
      this.lifetimeStats.bestJumpMeters = Math.round(bestJumpMeters);
    }

    this.checkMissions({
      nearMisses: 0,
      maxSpeed: 0,
      oncomingTime: 0,
      sessionCoins: 0,
      distance: 0,
      nitroTime: 0,
      driftMeters: 0,
      bestJumpMeters: 0
    });
    this.saveData();
  }

  recordRaceEnd(runStats) {
    const driftM = runStats.driftMeters || 0;
    const jumpM = runStats.bestJumpMeters || 0;
    const nearM = runStats.nearMisses || 0;

    this.lifetimeStats.totalRaces++;
    this.lifetimeStats.lifetimeDist += runStats.distance || 0;
    this.lifetimeStats.lifetimeCoins += runStats.sessionCoins || 0;
    this.lifetimeStats.lifetimeNearMisses += nearM;
    this.lifetimeStats.nitroTimeUsed += runStats.nitroTime || 0;
    this.lifetimeStats.lifetimeDriftMeters += driftM;
    if (jumpM > this.lifetimeStats.bestJumpMeters) {
      this.lifetimeStats.bestJumpMeters = Math.round(jumpM);
    }
    if ((runStats.maxSpeed || 0) > this.lifetimeStats.highestSpeed) {
      this.lifetimeStats.highestSpeed = Math.floor(runStats.maxSpeed);
    }

    // Update daily & weekly accumulators
    this.periodicStats.dailyDriftMeters += driftM;
    this.periodicStats.weeklyDriftMeters += driftM;
    this.periodicStats.dailyNearMisses += nearM;
    if (jumpM > this.periodicStats.weeklyBestJump) {
      this.periodicStats.weeklyBestJump = Math.round(jumpM);
    }

    this.checkMissions({
      nearMisses: 0,
      maxSpeed: 0,
      oncomingTime: 0,
      sessionCoins: 0,
      distance: 0,
      nitroTime: 0,
      driftMeters: 0,
      bestJumpMeters: 0
    });
    this.saveData();
  }

  renderMissionsUI(tab = null) {
    if (tab) this.activeTab = tab;
    const activeTab = this.activeTab || 'all';

    document.querySelectorAll('.mission-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mtab === activeTab);
    });

    const container = document.getElementById('missions-list-container');
    if (!container) return;
    container.innerHTML = '';

    const filtered = activeTab === 'all'
      ? this.missions
      : this.missions.filter(m => m.category === activeTab);

    for (const m of filtered) {
      const card = document.createElement('div');
      card.className = `mission-item ${m.completed ? 'completed' : ''}`;
      const curVal = Math.min(m.target, Math.max(0, this.getProgressValue(m)));
      const badgeLabel = m.category === 'daily' ? 'روزانه' : (m.category === 'weekly' ? 'هفتگی' : 'دستاورد');
      const badgeClass = m.category === 'daily' ? 'm-badge-daily' : (m.category === 'weekly' ? 'm-badge-weekly' : 'm-badge-career');
      const partObj = m.partReward ? SPECIAL_PARTS_CATALOG[m.partReward] : null;
      const partHtml = partObj ? `<div class="mission-part-tag">🎁 قطعه خاص: ${partObj.name} (${partObj.bonusText})</div>` : '';

      card.innerHTML = `
        <div class="mission-info">
          <div class="mission-title">
            <span class="mission-cat-badge ${badgeClass}">${badgeLabel}</span>
            ${m.completed ? '✓ ' : ''}${m.title}
          </div>
          <div class="mission-desc">${m.desc} · <b>${curVal.toLocaleString()} / ${m.target.toLocaleString()}</b></div>
          ${partHtml}
        </div>
        <div class="mission-reward">
          <span>+${m.reward} 💰</span>
          <span class="mission-status">${m.completed ? 'تکمیل شد' : 'در حال انجام'}</span>
        </div>
      `;
      container.appendChild(card);
    }

    // Render Special Unlocked Parts Strip
    const partsStrip = document.getElementById('special-parts-strip');
    if (partsStrip) {
      if (this.unlockedParts.length === 0) {
        partsStrip.innerHTML = '<span style="color:var(--text-dim); font-size:0.78rem;">هنوز قطعه خاصی آزاد نشده — مأموریت‌های روزانه و هفتگی را تکمیل کنید!</span>';
      } else {
        partsStrip.innerHTML = this.unlockedParts.map(pid => {
          const p = SPECIAL_PARTS_CATALOG[pid];
          return p ? `<span class="part-chip">${p.name} <small>(${p.bonusText})</small></span>` : '';
        }).join('');
      }
    }

    // Render Lifetime stats
    const statsContainer = document.getElementById('lifetime-stats-container');
    if (statsContainer) {
      statsContainer.innerHTML = `
        <div class="stat-grid-row"><span>تعداد کل مسابقات:</span> <b>${this.lifetimeStats.totalRaces}</b></div>
        <div class="stat-grid-row"><span>کل مسافت رانده شده:</span> <b>${(this.lifetimeStats.lifetimeDist / 1000).toFixed(1)} km</b></div>
        <div class="stat-grid-row"><span>کل مسافت دریفت:</span> <b>${(this.lifetimeStats.lifetimeDriftMeters / 1000).toFixed(2)} km</b></div>
        <div class="stat-grid-row"><span>رکورد پرش بلند:</span> <b>${this.lifetimeStats.bestJumpMeters} m</b></div>
        <div class="stat-grid-row"><span>بالاترین سرعت ثبت شده:</span> <b>${this.lifetimeStats.highestSpeed} km/h</b></div>
        <div class="stat-grid-row"><span>مجموع لایی‌کشی‌ها:</span> <b>${this.lifetimeStats.lifetimeNearMisses}</b></div>
      `;
    }
  }
}

window.SPECIAL_PARTS_CATALOG = SPECIAL_PARTS_CATALOG;
window.missionManager = new MissionManager();
