// SHABGARD: Neon Highway — Widescreen Cinema & NFS Most Wanted Mode Intro Engine
// Plays real H.264/AAC MP4 videos for full Intro/Outro movies AND every game mode
// + Safehouse Garage entry stingers with kinetic NFS Most Wanted dossier overlays.

const MODE_CINEMATIC_CONFIGS = {
  one_way: {
    video: 'assets/videos/mode_highway.mp4',
    poster: 'src/assets/images/cinematic_intro_city_1796151375600.jpg',
    code: 'BLACKLIST #09 · HIGHWAY BLITZ',
    title: 'اتوبان نئونی یک‌طرفه',
    subtitle: 'HIGH-SPEED STREET RUN · ۴ مرحله داستانی',
    bounty: 'x1.0 · جایزه مراحل',
    heat: 'HEAT 2',
    accent: '#f59e0b',
    brief: 'ترافیک نئو-توکیو را بشکاف، دریفت بکش و ۴ مرحله شبانه را فتح کن.',
    duration: 4.5
  },
  two_way: {
    video: 'assets/videos/mode_highway.mp4',
    poster: 'src/assets/images/cinematic_intro_chase_1796151382482.jpg',
    code: 'BLACKLIST #07 · ONCOMING RISK',
    title: 'اتوبان دو‌طرفه پرخطر',
    subtitle: 'WRONG-WAY ADRENALINE · ضریب امتیاز x2.5',
    bounty: 'x2.5 · پاداش ریسک',
    heat: 'HEAT 3',
    accent: '#fb923c',
    brief: 'در لاین خلاف‌جهت بران، سبقت میلی‌متری بگیر و امتیازت را چندبرابر کن.',
    duration: 4.5
  },
  speed_bomb: {
    video: 'assets/videos/mode_police.mp4',
    poster: 'src/assets/images/cinematic_intro_chase_1796151382482.jpg',
    code: 'BLACKLIST #05 · SPEED BOMB',
    title: 'عملیات بمب سرعت',
    subtitle: 'NEVER DROP BELOW 75 KM/H · شمارش معکوس ۱۰ ثانیه',
    bounty: 'x2.0 · پاداش بقا',
    heat: 'HEAT 4',
    accent: '#ef4444',
    brief: 'سرعتت نباید زیر ۷۵ کیلومتر بیفتد؛ وگرنه بمب خودرو منفجر می‌شود!',
    duration: 4.5
  },
  police_chase: {
    video: 'assets/videos/mode_police.mp4',
    poster: 'src/assets/images/mw_police_chase_1796211119759.jpg',
    code: 'MOST WANTED #01 · PURSUIT',
    title: 'فرار از تعقیب پلیس',
    subtitle: 'ROCKPORT PURSUIT PROTOCOL · سطح تعقیب ۵ ستاره',
    bounty: '+5000 BOUNTY',
    heat: 'HEAT 5 · MAX',
    accent: '#ef4444',
    brief: 'از راهبندان‌های پلیس، نوار میخ و هلیکوپتر بگریز و جایزه تعقیب را بالا ببر!',
    duration: 4.6
  },
  tournament_race: {
    video: 'assets/videos/mode_grandprix.mp4',
    poster: 'src/assets/images/mw_grandprix_drift_1796211121316.jpg',
    code: 'BLACKLIST #02 · GRAND PRIX',
    title: 'مسابقه قهرمانی خیابانی',
    subtitle: '6-CAR STREET TOURNAMENT · ۴ پیست اختصاصی',
    bounty: '+3500 سکه سکو',
    heat: 'HEAT 4',
    accent: '#f59e0b',
    brief: 'مقابل ۵ رقیب هوش مصنوعی نام‌دار در پیچ‌های داغ و دریفت‌های نفس‌گیر برای جام بجنگ.',
    duration: 4.6
  },
  time_trial: {
    video: 'assets/videos/mode_timetrial.mp4',
    poster: 'src/assets/images/mw_timetrial_ghost_1796211123256.jpg',
    code: 'BLACKLIST #04 · GHOST TRIAL',
    title: 'رکوردزنی با سایه (Ghost)',
    subtitle: '1.8 KM SPRINT · رقابت شانه‌به‌شانه با رکوردها',
    bounty: 'کد اشتراک Base64',
    heat: 'PRO SPRINT',
    accent: '#00e5ff',
    brief: 'شانه‌به‌شانه با سایه بهترین رکورد خودت یا دوستانت بتاز و صدم ثانیه‌ها را بشکن.',
    duration: 4.5
  },
  skill_challenges: {
    video: 'assets/videos/mode_skill.mp4',
    poster: 'src/assets/images/mw_skill_serious_1796211122839.jpg',
    code: 'PRO DRIVER · SKILL ARENA',
    title: 'چالش‌های مهارتی رانندگی',
    subtitle: 'PARALLEL PARK · SLALOM · STUNT RAMP JUMP',
    bounty: 'مدال ۳ ستاره',
    heat: 'PRECISION',
    accent: '#38bdf8',
    brief: 'تسلط کامل بر فرمان را در پارک دوبل حرفه‌ای، اسلالوم باریک و پرش از موانع ثابت کن.',
    duration: 4.5
  },
  time_loop: {
    video: 'assets/videos/mode_timeloop.mp4',
    poster: 'src/assets/images/mw_timeloop_arena_1796211122343.jpg',
    code: 'CHRONO OPS · TIME-LOOP CO-OP',
    title: 'هم‌زمانی با گذشته',
    subtitle: '30-SECOND CO-OP LOOP · همکاری با نسخه قبلی خودت',
    bounty: '۳ مرحله معمایی',
    heat: 'TACTICAL',
    accent: '#a855f7',
    brief: 'با کامیون پل شکسته را بساز؛ در دور بعد نسخه قبلی تو پل را می‌سازد و تو از رویش می‌پری!',
    duration: 4.6
  },
  serious_test: {
    video: 'assets/videos/mode_serious.mp4',
    poster: 'src/assets/images/cinematic_outro_overlook_1796151383046.jpg',
    code: 'SAFEDRIVE AI · ACADEMY',
    title: 'آزمون رانندگی جدی و تدافعی',
    subtitle: 'REACTION TIME · 2-SECOND RULE · ECO TELEMETRY',
    bounty: 'کارنامه رسمی A+',
    heat: 'CERTIFIED',
    accent: '#10b981',
    brief: 'زمان عکس‌العمل، رعایت قانون ۲ ثانیه و رانندگی سبز را بسنج و کارنامه رسمی دریافت کن.',
    duration: 4.5
  },
  garage: {
    video: 'assets/videos/mode_garage.mp4',
    poster: 'src/assets/images/mw_safehouse_garage_1796211119741.jpg',
    code: 'ROCKPORT SAFEHOUSE · BAY 01',
    title: 'گاراژ مخفی و تیونینگ شبگرد',
    subtitle: 'PERFORMANCE · VISUALS · JUNKMAN SPECIAL PARTS',
    bounty: '۵ خودرو · ۵ سطح ارتقا',
    heat: 'SAFEHOUSE',
    accent: '#f59e0b',
    brief: 'خودرویت را روی صفحه گردان ببر، رنگ و وینیل Most Wanted بزن و موتور را تا مرز قرمز تیون کن.',
    duration: 3.4
  }
};

class CinematicManager {
  constructor() {
    this.isOpen = false;
    this.currentType = null; // 'intro' | 'outro'
    this.onComplete = null;
    this.rafId = null;
    this.fallbackTimer = null;
    this.fallbackElapsed = 0;
    this.useFallback = false;
    this.boundKeyHandler = null;

    // Mode stinger state (NFS Most Wanted transitions)
    this.isModeStingerOpen = false;
    this.modeStingerRaf = null;
    this.modeStingerComplete = null;
    this.modeStingerKeyHandler = null;
    this.modeStingerStartTs = 0;
    this.modeStingerDuration = 4.5;
    this.modeCinematicsEnabled = this._loadModeCinemaPref();

    this.modeConfigs = MODE_CINEMATIC_CONFIGS;

    this.configs = {
      intro: {
        src: 'assets/videos/intro.mp4',
        poster: 'src/assets/images/cinematic_intro_city_1796151375600.jpg',
        fallbackSlides: [
          'src/assets/images/cinematic_intro_city_1796151375600.jpg',
          'src/assets/images/cinematic_intro_garage_1796151377275.jpg',
          'src/assets/images/cinematic_intro_chase_1796151382482.jpg'
        ],
        duration: 15.0,
        chapter: 'افتتاحیه سینمایی · SHABGARD: NEON HIGHWAY',
        skipLabel: 'ورود به منوی بازی',
        endRevealStart: 13.0,
        endRevealTitle: 'SHABGARD',
        endRevealSub: 'NEON HIGHWAY · گشت شبانه',
        cues: [
          {
            start: 0.4,
            end: 4.7,
            kicker: 'سال ۲۰۷۷ · اتوبان نئو-توکیو',
            text: 'در شبی بارانی، خیابان‌های نئونی در سکوت پیش از طوفان نفس می‌کشند...'
          },
          {
            start: 4.9,
            end: 9.4,
            kicker: 'گاراژ مخفی شبگرد',
            text: 'موتور روشن می‌شود؛ زمان آن رسیده که مرز سرعت، دریفت و مهارت را جابه‌جا کنی.'
          },
          {
            start: 9.6,
            end: 13.0,
            kicker: 'گشت شبانه آغاز شد',
            text: 'نیترو بزن، از تعقیب پلیس بگریز و اسطوره اتوبان شبگرد شو.'
          }
        ]
      },
      outro: {
        src: 'assets/videos/outro.mp4',
        poster: 'src/assets/images/cinematic_outro_finish_1796151382504.jpg',
        fallbackSlides: [
          'src/assets/images/cinematic_outro_finish_1796151382504.jpg',
          'src/assets/images/cinematic_outro_overlook_1796151383046.jpg',
          'src/assets/images/cinematic_outro_horizon_1796151383666.jpg'
        ],
        duration: 16.0,
        chapter: 'سکانس پایانی · MISSION ACCOMPLISHED',
        skipLabel: 'مشاهده تیتراژ سازندگان',
        endRevealStart: 13.8,
        endRevealTitle: 'پایان مأموریت',
        endRevealSub: 'اتوبان نئو-توکیو فتح شد · سپاس از همراهی شما',
        cues: [
          {
            start: 0.5,
            end: 5.1,
            kicker: 'خط پایان فتح شد',
            text: 'از دل باران، دریفت‌های نفس‌گیر و تعقیب‌وگریزها عبور کردی و به خط پایان رسیدی.'
          },
          {
            start: 5.3,
            end: 10.2,
            kicker: 'طلوع آرامش بر فراز شهر',
            text: 'شهر زیر نور سپیده‌دم نفس می‌کشد؛ نام تو در تاریخ اتوبان نئو-توکیو ماندگار شد.'
          },
          {
            start: 10.4,
            end: 13.8,
            kicker: 'افق تازه',
            text: 'هر پایان، آغاز یک رکورد و چالش تازه است — گشت شبانه همچنان ادامه دارد.'
          }
        ]
      }
    };

    this._bindControls();
    this._bindModeStingerControls();
  }

  _loadModeCinemaPref() {
    try {
      const v = localStorage.getItem('shabgard_mode_cinematics');
      if (v === 'false') return false;
    } catch (e) {}
    return true;
  }

  setModeCinematicsEnabled(enabled) {
    this.modeCinematicsEnabled = !!enabled;
    try {
      localStorage.setItem('shabgard_mode_cinematics', this.modeCinematicsEnabled ? 'true' : 'false');
    } catch (e) {}
  }

  getModeConfig(modeKey) {
    return this.modeConfigs[modeKey] || this.modeConfigs.one_way;
  }

  syncAmbientVideo(videoEl, modeKey) {
    if (!videoEl) return;
    const cfg = this.getModeConfig(modeKey);
    if (!cfg) return;
    const currentSrc = videoEl.getAttribute('data-active-src') || '';
    if (currentSrc !== cfg.video) {
      videoEl.setAttribute('data-active-src', cfg.video);
      videoEl.poster = cfg.poster;
      videoEl.src = cfg.video;
      videoEl.muted = true;
      videoEl.loop = true;
      videoEl.playsInline = true;
      videoEl.currentTime = 0;
      const p = videoEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else if (videoEl.paused) {
      const p = videoEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  }

  _stingerEls() {
    return {
      overlay: document.getElementById('mw-mode-cinema-overlay'),
      video: document.getElementById('mw-mode-cinema-video'),
      code: document.getElementById('mw-cinema-code'),
      heat: document.getElementById('mw-cinema-heat'),
      title: document.getElementById('mw-cinema-title'),
      subtitle: document.getElementById('mw-cinema-subtitle'),
      brief: document.getElementById('mw-cinema-brief'),
      bounty: document.getElementById('mw-cinema-bounty'),
      barFill: document.getElementById('mw-cinema-progress-fill'),
      btnSkip: document.getElementById('btn-mw-cinema-skip'),
      btnMute: document.getElementById('btn-mw-cinema-mute')
    };
  }

  _bindModeStingerControls() {
    const els = this._stingerEls();
    if (!els.overlay) return;

    els.btnSkip?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.finishModeStinger();
    });

    els.btnMute?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!els.video) return;
      els.video.muted = !els.video.muted;
      els.btnMute.textContent = els.video.muted ? '🔇 بی‌صدا' : '🔊 صدا روشن';
    });

    // Clicking anywhere on the stage lets impatient players skip swiftly
    els.overlay.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      this.finishModeStinger();
    });

    if (els.video) {
      els.video.addEventListener('ended', () => {
        if (this.isModeStingerOpen) {
          this.finishModeStinger();
        }
      });
    }
  }

  playModeIntro(modeKey, onComplete = null, options = {}) {
    const force = !!options.force;
    const cfg = this.getModeConfig(modeKey);
    const els = this._stingerEls();

    if (!force && !this.modeCinematicsEnabled) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }
    if (!cfg || !els.overlay || !els.video) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    this._stopModeStingerTimers();
    this.isModeStingerOpen = true;
    this.modeStingerComplete = onComplete;
    this.modeStingerDuration = cfg.duration || 4.5;
    this.modeStingerStartTs = performance.now();

    // Update accent color and dossier text
    els.overlay.style.setProperty('--mw-accent', cfg.accent || '#f59e0b');
    els.overlay.dataset.mode = modeKey;
    if (els.code) els.code.textContent = cfg.code;
    if (els.heat) els.heat.textContent = cfg.heat;
    if (els.title) els.title.textContent = cfg.title;
    if (els.subtitle) els.subtitle.textContent = cfg.subtitle;
    if (els.brief) els.brief.textContent = cfg.brief;
    if (els.bounty) els.bounty.textContent = cfg.bounty;
    if (els.barFill) els.barFill.style.width = '0%';

    // Restart CSS entrance animations cleanly
    els.overlay.classList.remove('hidden', 'mw-exiting', 'mw-active');
    void els.overlay.offsetWidth;
    els.overlay.classList.add('mw-active');

    // Load & play MP4 video
    els.video.poster = cfg.poster;
    if (!els.video.src.endsWith(cfg.video)) {
      els.video.src = cfg.video;
    }
    els.video.currentTime = 0;
    els.video.volume = 0.85;
    els.video.muted = false;
    if (els.btnMute) els.btnMute.textContent = '🔊 صدا روشن';

    const playPromise = els.video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        els.video.muted = true;
        if (els.btnMute) els.btnMute.textContent = '🔇 بی‌صدا';
        els.video.play().catch(() => {});
      });
    }

    // Play a quick dramatic synth slam FX if soundSystem is initialized
    if (window.soundSystem && typeof window.soundSystem.playClick === 'function') {
      try { window.soundSystem.playClick(); } catch (e) {}
    }

    // Attach instant skip keys
    this._detachModeStingerKeys();
    this.modeStingerKeyHandler = (e) => {
      if (!this.isModeStingerOpen) return;
      const code = e.code || '';
      if (code === 'Space' || code === 'Enter' || code === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.finishModeStinger();
      }
    };
    window.addEventListener('keydown', this.modeStingerKeyHandler, true);

    const tick = (now) => {
      if (!this.isModeStingerOpen) return;
      const elapsedWall = (now - this.modeStingerStartTs) / 1000;
      const vidTime = (els.video && !els.video.paused && isFinite(els.video.currentTime))
        ? els.video.currentTime
        : elapsedWall;
      const dur = this.modeStingerDuration;
      const pct = Math.min(100, (Math.max(vidTime, elapsedWall * 0.92) / dur) * 100);
      if (els.barFill) els.barFill.style.width = `${pct.toFixed(1)}%`;

      if (elapsedWall >= dur + 0.15) {
        this.finishModeStinger();
        return;
      }
      this.modeStingerRaf = requestAnimationFrame(tick);
    };
    this.modeStingerRaf = requestAnimationFrame(tick);
  }

  _stopModeStingerTimers() {
    if (this.modeStingerRaf) {
      cancelAnimationFrame(this.modeStingerRaf);
      this.modeStingerRaf = null;
    }
  }

  _detachModeStingerKeys() {
    if (this.modeStingerKeyHandler) {
      window.removeEventListener('keydown', this.modeStingerKeyHandler, true);
      this.modeStingerKeyHandler = null;
    }
  }

  finishModeStinger() {
    if (!this.isModeStingerOpen) return;
    this.isModeStingerOpen = false;
    this._stopModeStingerTimers();
    this._detachModeStingerKeys();

    const els = this._stingerEls();
    if (els.video) els.video.pause();

    const cb = this.modeStingerComplete;
    this.modeStingerComplete = null;

    if (els.overlay) {
      els.overlay.classList.add('mw-exiting');
      setTimeout(() => {
        els.overlay.classList.add('hidden');
        els.overlay.classList.remove('mw-active', 'mw-exiting');
        if (typeof cb === 'function') cb();
      }, 240);
    } else if (typeof cb === 'function') {
      cb();
    }
  }

  // ===== FULL INTRO & OUTRO MOVIES =====

  _els() {
    return {
      overlay: document.getElementById('cinematic-video-overlay'),
      video: document.getElementById('cinematic-video-el'),
      fallbackImg: document.getElementById('cinematic-fallback-img'),
      chapter: document.getElementById('cinematic-chapter-label'),
      timecode: document.getElementById('cinematic-timecode'),
      kicker: document.getElementById('cinematic-sub-kicker'),
      subText: document.getElementById('cinematic-sub-text'),
      subBox: document.getElementById('cinematic-subtitle-box'),
      titleCard: document.getElementById('cinematic-title-reveal'),
      titleMain: document.getElementById('cinematic-reveal-main'),
      titleSub: document.getElementById('cinematic-reveal-sub'),
      progressTrack: document.getElementById('cinematic-progress-track'),
      progressFill: document.getElementById('cinematic-progress-fill'),
      btnPlayPause: document.getElementById('btn-cinematic-playpause'),
      btnSound: document.getElementById('btn-cinematic-sound'),
      btnReplay: document.getElementById('btn-cinematic-replay'),
      btnSkip: document.getElementById('btn-cinematic-skip'),
      skipLabel: document.getElementById('cinematic-skip-label'),
      unmuteBanner: document.getElementById('cinematic-unmute-banner')
    };
  }

  _bindControls() {
    const els = this._els();
    if (!els.overlay) return;

    els.btnPlayPause?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.togglePlayPause();
    });

    els.btnSound?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMute();
    });

    els.unmuteBanner?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setMuted(false);
    });

    els.btnReplay?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.replay();
    });

    els.btnSkip?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.finish();
    });

    els.progressTrack?.addEventListener('click', (e) => {
      e.stopPropagation();
      const rect = els.progressTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const cfg = this.configs[this.currentType];
      if (!cfg) return;
      if (this.useFallback) {
        this.fallbackElapsed = ratio * cfg.duration;
        this._syncUI(this.fallbackElapsed, cfg.duration);
      } else if (els.video && isFinite(els.video.duration) && els.video.duration > 0) {
        els.video.currentTime = ratio * els.video.duration;
        this._syncUI(els.video.currentTime, els.video.duration);
      }
    });

    if (els.video) {
      els.video.addEventListener('ended', () => {
        if (this.isOpen && !this.useFallback) {
          this.finish();
        }
      });

      els.video.addEventListener('error', () => {
        if (this.isOpen && !this.useFallback) {
          this._startFallbackSlideshow();
        }
      });
    }
  }

  playIntro(onComplete) {
    this.play('intro', onComplete);
  }

  playOutro(onComplete) {
    this.play('outro', onComplete);
  }

  play(type, onComplete = null) {
    const cfg = this.configs[type];
    const els = this._els();
    if (!cfg || !els.overlay || !els.video) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    this._stopTimers();
    this.currentType = type;
    this.onComplete = onComplete;
    this.isOpen = true;
    this.useFallback = false;
    this.fallbackElapsed = 0;

    if (window.soundSystem) {
      if (window.soundSystem.stopEngine) window.soundSystem.stopEngine();
      if (window.soundSystem.setNitro) window.soundSystem.setNitro(false);
      if (window.soundSystem.stopMusic) window.soundSystem.stopMusic();
    }

    if (els.chapter) els.chapter.textContent = cfg.chapter;
    if (els.skipLabel) els.skipLabel.textContent = cfg.skipLabel;
    if (els.titleMain) els.titleMain.textContent = cfg.endRevealTitle;
    if (els.titleSub) els.titleSub.textContent = cfg.endRevealSub;
    if (els.titleCard) els.titleCard.classList.remove('visible');
    if (els.subBox) els.subBox.classList.remove('visible');
    if (els.fallbackImg) {
      els.fallbackImg.classList.add('hidden');
      els.fallbackImg.src = cfg.poster;
    }

    els.overlay.classList.remove('hidden', 'fade-out');
    els.overlay.dataset.cinematic = type;

    els.video.classList.remove('hidden');
    els.video.poster = cfg.poster;
    if (!els.video.src.endsWith(cfg.src)) {
      els.video.src = cfg.src;
    }
    els.video.currentTime = 0;
    els.video.volume = 0.85;

    els.video.muted = false;
    const playPromise = els.video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(() => {
        this._updateSoundUI(false, false);
        this._updatePlayPauseUI(false);
      }).catch(() => {
        els.video.muted = true;
        els.video.play().then(() => {
          this._updateSoundUI(true, true);
          this._updatePlayPauseUI(false);
        }).catch(() => {
          this._startFallbackSlideshow();
        });
      });
    } else {
      this._updateSoundUI(els.video.muted, els.video.muted);
      this._updatePlayPauseUI(els.video.paused);
    }

    this._attachKeys();

    const tick = () => {
      if (!this.isOpen) return;
      if (!this.useFallback && els.video) {
        const dur = (isFinite(els.video.duration) && els.video.duration > 0) ? els.video.duration : cfg.duration;
        const cur = els.video.currentTime || 0;
        this._syncUI(cur, dur);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _startFallbackSlideshow() {
    const cfg = this.configs[this.currentType];
    const els = this._els();
    if (!cfg || !els.fallbackImg) return;

    this.useFallback = true;
    this.fallbackElapsed = 0;
    if (els.video) {
      els.video.pause();
      els.video.classList.add('hidden');
    }
    els.fallbackImg.classList.remove('hidden');
    els.fallbackImg.src = cfg.fallbackSlides[0];
    this._updateSoundUI(true, false);
    this._updatePlayPauseUI(false);

    let lastSlide = 0;
    let lastTs = performance.now();
    const step = (now) => {
      if (!this.isOpen || !this.useFallback) return;
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      this.fallbackElapsed += dt;

      const slideIdx = Math.min(
        cfg.fallbackSlides.length - 1,
        Math.floor((this.fallbackElapsed / cfg.duration) * cfg.fallbackSlides.length)
      );
      if (slideIdx !== lastSlide) {
        lastSlide = slideIdx;
        els.fallbackImg.src = cfg.fallbackSlides[slideIdx];
      }

      this._syncUI(this.fallbackElapsed, cfg.duration);

      if (this.fallbackElapsed >= cfg.duration) {
        this.finish();
        return;
      }
      this.fallbackTimer = requestAnimationFrame(step);
    };
    this.fallbackTimer = requestAnimationFrame(step);
  }

  _syncUI(currentTime, duration) {
    const cfg = this.configs[this.currentType];
    const els = this._els();
    if (!cfg || !els.overlay) return;

    const pct = Math.max(0, Math.min(100, (currentTime / Math.max(0.1, duration)) * 100));
    if (els.progressFill) els.progressFill.style.width = `${pct.toFixed(2)}%`;
    if (els.timecode) {
      els.timecode.textContent = `${this._fmtTime(currentTime)} / ${this._fmtTime(duration)}`;
    }

    const activeCue = cfg.cues.find(c => currentTime >= c.start && currentTime <= c.end);
    if (activeCue) {
      if (els.kicker && els.kicker.textContent !== activeCue.kicker) {
        els.kicker.textContent = activeCue.kicker;
      }
      if (els.subText && els.subText.textContent !== activeCue.text) {
        els.subText.textContent = activeCue.text;
      }
      els.subBox?.classList.add('visible');
    } else {
      els.subBox?.classList.remove('visible');
    }

    if (els.titleCard) {
      if (currentTime >= cfg.endRevealStart) {
        els.titleCard.classList.add('visible');
      } else {
        els.titleCard.classList.remove('visible');
      }
    }
  }

  _fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  togglePlayPause() {
    const els = this._els();
    if (!this.isOpen || !els.video || this.useFallback) return;
    if (els.video.paused) {
      els.video.play().catch(() => {});
      this._updatePlayPauseUI(false);
    } else {
      els.video.pause();
      this._updatePlayPauseUI(true);
    }
  }

  toggleMute() {
    const els = this._els();
    if (!this.isOpen || !els.video) return;
    this.setMuted(!els.video.muted);
  }

  setMuted(muted) {
    const els = this._els();
    if (!els.video) return;
    els.video.muted = !!muted;
    if (!muted) {
      els.video.volume = 0.85;
      if (els.video.paused) els.video.play().catch(() => {});
    }
    this._updateSoundUI(els.video.muted, false);
  }

  replay() {
    const els = this._els();
    if (!this.isOpen) return;
    if (this.useFallback) {
      this.fallbackElapsed = 0;
      return;
    }
    if (els.video) {
      els.video.currentTime = 0;
      els.video.muted = false;
      els.video.volume = 0.85;
      els.video.play().catch(() => {});
      this._updateSoundUI(false, false);
      this._updatePlayPauseUI(false);
    }
  }

  _updatePlayPauseUI(isPaused) {
    const els = this._els();
    if (!els.btnPlayPause) return;
    els.btnPlayPause.textContent = isPaused ? '▶ ادامه' : '⏸ توقف';
  }

  _updateSoundUI(isMuted, showBanner) {
    const els = this._els();
    if (els.btnSound) {
      els.btnSound.textContent = isMuted ? '🔇 بی‌صدا' : '🔊 صدا روشن';
      els.btnSound.classList.toggle('is-muted', isMuted);
    }
    if (els.unmuteBanner) {
      els.unmuteBanner.classList.toggle('hidden', !showBanner);
    }
  }

  _attachKeys() {
    this._detachKeys();
    this.boundKeyHandler = (e) => {
      if (!this.isOpen) return;
      const code = e.code || '';
      if (code === 'Space' || code === 'Enter' || code === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.finish();
      } else if (code === 'KeyM') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.toggleMute();
      } else if (code === 'KeyK') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.togglePlayPause();
      }
    };
    window.addEventListener('keydown', this.boundKeyHandler, true);
  }

  _detachKeys() {
    if (this.boundKeyHandler) {
      window.removeEventListener('keydown', this.boundKeyHandler, true);
      this.boundKeyHandler = null;
    }
  }

  _stopTimers() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.fallbackTimer) {
      cancelAnimationFrame(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }

  finish() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this._stopTimers();
    this._detachKeys();

    const els = this._els();
    if (els.video) {
      els.video.pause();
    }
    if (els.unmuteBanner) {
      els.unmuteBanner.classList.add('hidden');
    }

    const cb = this.onComplete;
    this.onComplete = null;

    if (els.overlay) {
      els.overlay.classList.add('fade-out');
      setTimeout(() => {
        els.overlay.classList.add('hidden');
        els.overlay.classList.remove('fade-out');
        if (typeof cb === 'function') cb();
      }, 360);
    } else if (typeof cb === 'function') {
      cb();
    }
  }
}

window.cinematicManager = new CinematicManager();
