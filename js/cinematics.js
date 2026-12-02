// SHABGARD: Neon Highway — Widescreen Intro & Outro Cinema Engine
// Plays real H.264/AAC MP4 cinematic videos with synchronized Persian story subtitles,
// timeline scrubbing, smart autoplay audio handling, and seamless fallback.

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
  }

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
      // RTL-aware: progress flows left-to-right for standard video timeline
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

    // Pause background game audio so video OST plays cleanly
    if (window.soundSystem) {
      if (window.soundSystem.stopEngine) window.soundSystem.stopEngine();
      if (window.soundSystem.setNitro) window.soundSystem.setNitro(false);
      if (window.soundSystem.stopMusic) window.soundSystem.stopMusic();
    }

    // Configure labels & poster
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

    // Reset & load video
    els.video.classList.remove('hidden');
    els.video.poster = cfg.poster;
    if (!els.video.src.endsWith(cfg.src)) {
      els.video.src = cfg.src;
    }
    els.video.currentTime = 0;
    els.video.volume = 0.85;

    // Try unmuted playback first; if blocked by autoplay policy on startup, play muted + highlight unmute button
    els.video.muted = false;
    const playPromise = els.video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(() => {
        this._updateSoundUI(false, false);
        this._updatePlayPauseUI(false);
      }).catch(() => {
        // Fallback to muted autoplay so video starts immediately on initial page load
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

    // Keyboard shortcuts while cinema overlay is open
    this._attachKeys();

    // Start 60fps UI/subtitle/progress loop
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

    // Active subtitle cue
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

    // End title card reveal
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
