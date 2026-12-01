// =====================================================================
// 2D TOP-DOWN TACTICAL ARENA ENGINE:
// 1) TIME-LOOP CO-OP ("هم‌زمانی با گذشته") — Record & Replay Past Self
// 2) SKILL CHALLENGES ("چالش‌های مهارتی"): Parallel Parking, Narrow Slalom, Mega Ramp Jumps
// =====================================================================

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./sim-utils.js'));
  } else {
    const api = factory(root.SimUtils);
    root.ArenaModesManager = api.ArenaModesManager;
    root.TIMELOOP_LEVELS = api.TIMELOOP_LEVELS;
    root.SKILL_CHALLENGES = api.SKILL_CHALLENGES;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (SimUtils) {

  const TIMELOOP_LEVELS = [
    {
      id: 0,
      name: 'مرحله ۱: پل شکسته اتوبان',
      duration: 30,
      rewardCoins: 900,
      worldLen: 1550,
      chasmY: -760,
      chasmHeight: 150,
      bridgeLaneX: 0, // center of road (offset from center)
      bridgeWidth: 120,
      hasLaserGate: false,
      hasFinalRamp: false,
      loops: [
        {
          role: 'cargo',
          vehicleName: 'کامیون باری پل‌ساز',
          color: '#f59e0b',
          maxSpeed: 215,
          hint: 'با کامیون باری به منطقه زرد کنار پل شکسته بروید و [SPACE] بزنید (یا ۱ ثانیه مکث کنید) تا پل پر شود!'
        },
        {
          role: 'racer',
          vehicleName: 'سوپراسپرت مسابقه‌ای',
          color: '#00f2ff',
          maxSpeed: 340,
          hint: 'نسخه قبلی شما دارد پل را می‌سازد! صبر کنید کامیون پل را بگذارد، بعد با سرعت از روی آن بپرید و به خط پایان برسید!'
        }
      ]
    },
    {
      id: 1,
      name: 'مرحله ۲: پل + دروازه لیزری (۳ دور)',
      duration: 30,
      rewardCoins: 1400,
      worldLen: 1850,
      chasmY: -680,
      chasmHeight: 145,
      bridgeLaneX: -75,
      bridgeWidth: 118,
      hasLaserGate: true,
      gateY: -1220,
      switchPos: { x: 115, y: -1020, r: 44 },
      hasFinalRamp: false,
      loops: [
        {
          role: 'cargo',
          vehicleName: 'کامیون باری پل‌ساز',
          color: '#f59e0b',
          maxSpeed: 220,
          hint: 'دور ۱ از ۳: با کامیون باری پل شکسته (سمت چپ) را با کلید [SPACE] پر کنید.'
        },
        {
          role: 'scout',
          vehicleName: 'جیپ هکر دروازه',
          color: '#a855f7',
          maxSpeed: 265,
          hint: 'دور ۲ از ۳: از روی پلِ دور ۱ رد شوید و روی دکمه بنفش سمت راست بمانید تا دروازه لیزری باز بماند!'
        },
        {
          role: 'racer',
          vehicleName: 'سوپراسپرت مسابقه‌ای',
          color: '#00f2ff',
          maxSpeed: 350,
          hint: 'دور ۳ از ۳: هم‌زمان با دو نسخه قبلی خودتان از پل و دروازه بازشده عبور کنید و به خط پایان برسید!'
        }
      ]
    },
    {
      id: 2,
      name: 'مرحله ۳: عملیات هم‌زمانی نئو-توکیو',
      duration: 30,
      rewardCoins: 2000,
      worldLen: 2150,
      chasmY: -650,
      chasmHeight: 150,
      bridgeLaneX: 70,
      bridgeWidth: 115,
      hasLaserGate: true,
      gateY: -1150,
      switchPos: { x: -115, y: -960, r: 42 },
      hasFinalRamp: true,
      rampY: -1520,
      secondChasmY: -1680,
      secondChasmH: 155,
      loops: [
        {
          role: 'cargo',
          vehicleName: 'کامیون باری سنگین',
          color: '#f59e0b',
          maxSpeed: 220,
          hint: 'دور ۱ از ۳: سریع پل شکسته (سمت راست) را پر کنید تا برای دو دور بعدی وقت بماند.'
        },
        {
          role: 'scout',
          vehicleName: 'جیپ امنیتی',
          color: '#a855f7',
          maxSpeed: 270,
          hint: 'دور ۲ از ۳: از روی پل رد شوید و روی صفحه کلید لیزری سمت چپ پارک کنید.'
        },
        {
          role: 'racer',
          vehicleName: 'هایپرکار ۲۰۷۷',
          color: '#00ff88',
          maxSpeed: 375,
          hint: 'دور ۳ از ۳: از پل و دروازه رد شوید و با حداکثر سرعت از روی رمپ نهایی بپرید!'
        }
      ]
    }
  ];

  const SKILL_CHALLENGES = [
    { id: 'parking', name: '🅿️ پارک دوبل حرفه‌ای', desc: 'دنده عقب (S) و فرمان دقیق برای پارک بی‌نقص بین دو خودرو', reward: 650 },
    { id: 'slalom', name: '🚧 عبور از مسیرهای باریک', desc: 'مارپیچ نئونی باریک بدون برخورد با مخروط‌ها و دیواره‌ها', reward: 750 },
    { id: 'ramp_jump', name: '🚀 پرش از روی موانع و رمپ‌ها', desc: 'پرش بلند از روی ۳ شکاف آتشین با رمپ‌های نیترو', reward: 850 }
  ];

  class ArenaModesManager {
    constructor(game) {
      this.game = game;
      this.active = false;
      this.kind = null; // 'time_loop' | 'skill_challenges'
      this.selectedTimeLoopLevel = 0;
      this.selectedSkillId = 'parking';
      this.prevCameraMode = 'cam-3d-out';

      this.resetInternal();
    }

    resetInternal() {
      this.elapsed = 0;
      this.maxTime = 30;
      this.finished = false;
      this.failed = false;
      this.failReason = '';
      this.rewindFlash = 0;
      this.camY = 0;

      // Time-Loop state
      this.level = TIMELOOP_LEVELS[0];
      this.loopIndex = 0;
      this.recordedLoops = []; // Array of { role, color, frames, deployTime }
      this.currentFrames = [];
      this.recordAccum = 0;
      this.bridgeBuilt = false;
      this.bridgeX = 0;
      this.bridgeDeployTime = null;
      this.gateOpen = false;
      this.switchActiveNow = false;
      this.deployHoldTimer = 0;

      // Player physics in 2D arena (world coords: x centered at 0, y starts at 0 going negative UP)
      this.car = {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        speed: 0,
        angle: 0, // 0 = pointing UP (-Y)
        steerVisual: 0,
        z: 0,
        vz: 0,
        width: 44,
        length: 84
      };

      // Skill Challenges state
      this.parkedCars = [];
      this.parkingBay = { cx: 118, cy: -140, w: 68, h: 122 };
      this.parkingHoldTimer = 0;
      this.parkingBumps = 0;
      this.parkingEval = { inside: false, parked: false, alignmentPct: 0, finalScore: 0, angleDeg: 0 };

      this.slalomWalls = [];
      this.slalomCones = [];
      this.slalomHits = 0;
      this.slalomFinishY = -1650;

      this.skillRamps = [];
      this.skillGaps = [];
      this.skillFinishY = -2050;
      this.totalJumpMeters = 0;
      this.jumpAirTime = 0;

      this._hudAccum = 0;
    }

    isActive() {
      return this.active;
    }

    start(kind) {
      this.resetInternal();
      this.active = true;
      this.kind = kind;

      // Switch canvas wrapper cleanly to crisp 2D top-down for tactical clarity
      const wrapper = document.getElementById('canvas-3d-wrapper');
      if (wrapper) {
        this.prevCameraMode = this.game.cameraMode || 'cam-3d-out';
        wrapper.classList.remove('cam-3d-out', 'cam-3d-in');
        wrapper.classList.add('cam-2d');
      }

      // Hide highway side telemetry panels, stage pill & bottom gauges; show clean Arena HUD
      document.getElementById('hud-left-panel')?.classList.add('hidden');
      document.getElementById('hud-right-panel')?.classList.add('hidden');
      document.getElementById('hud-mode-strip')?.classList.add('hidden');
      document.querySelector('.hud-stage-heat-pill')?.classList.add('hidden');
      document.querySelector('.hud-bottom-gauges')?.classList.add('hidden');
      document.getElementById('hud-arena-panel')?.classList.remove('hidden');

      if (kind === 'time_loop') {
        this.level = TIMELOOP_LEVELS[this.selectedTimeLoopLevel] || TIMELOOP_LEVELS[0];
        this.loopIndex = 0;
        this.recordedLoops = [];
        this.setupTimeLoopRound();
      } else if (kind === 'skill_challenges') {
        this.setupSkillChallenge(this.selectedSkillId);
      }

      this.updateArenaHud();
    }

    stop() {
      if (!this.active) return;
      this.active = false;
      this.kind = null;

      // Restore previous camera mode & highway HUD panels
      const wrapper = document.getElementById('canvas-3d-wrapper');
      if (wrapper) {
        wrapper.classList.remove('cam-2d', 'cam-3d-out', 'cam-3d-in');
        wrapper.classList.add(this.prevCameraMode || 'cam-3d-out');
      }
      document.getElementById('hud-left-panel')?.classList.remove('hidden');
      document.getElementById('hud-right-panel')?.classList.remove('hidden');
      document.querySelector('.hud-stage-heat-pill')?.classList.remove('hidden');
      document.querySelector('.hud-bottom-gauges')?.classList.remove('hidden');
      document.getElementById('hud-arena-panel')?.classList.add('hidden');
    }

    // -----------------------------------------------------------------
    // TIME-LOOP CO-OP SETUP & ROUND TRANSITIONS
    // -----------------------------------------------------------------
    setupTimeLoopRound() {
      this.elapsed = 0;
      this.maxTime = this.level.duration;
      this.finished = false;
      this.failed = false;
      this.failReason = '';
      this.bridgeBuilt = false;
      this.bridgeX = this.level.bridgeLaneX;
      this.gateOpen = !this.level.hasLaserGate;
      this.switchActiveNow = false;
      this.deployHoldTimer = 0;
      this.currentFrames = [];
      this.recordAccum = 0;

      const loopSpec = this.level.loops[this.loopIndex] || this.level.loops[0];
      const isCargo = loopSpec.role === 'cargo';

      this.car = {
        x: loopSpec.role === 'cargo' ? this.level.bridgeLaneX : (loopSpec.role === 'scout' ? -40 : 40),
        y: 0,
        vx: 0,
        vy: 0,
        speed: 0,
        angle: 0,
        steerVisual: 0,
        z: 0,
        vz: 0,
        width: isCargo ? 52 : 44,
        length: isCargo ? 116 : 84,
        color: loopSpec.color,
        role: loopSpec.role,
        maxSpeed: loopSpec.maxSpeed
      };
      this.camY = 0;

      this.currentFrames.push({
        t: 0,
        x: this.car.x,
        y: this.car.y,
        angle: 0,
        deployed: false,
        switchPressed: false
      });

      this.updateArenaHud();
    }

    advanceTimeLoop(reasonText) {
      const loopSpec = this.level.loops[this.loopIndex];
      // Freeze final frame so past-self stays parked at its spot for the remainder of 30s
      const last = this.currentFrames[this.currentFrames.length - 1] || {
        t: this.elapsed,
        x: this.car.x,
        y: this.car.y,
        angle: this.car.angle,
        deployed: this.bridgeBuilt,
        switchPressed: this.switchActiveNow
      };
      this.currentFrames.push({
        t: this.maxTime,
        x: last.x,
        y: last.y,
        angle: last.angle,
        deployed: Boolean(last.deployed || (loopSpec.role === 'cargo' && this.bridgeBuilt)),
        switchPressed: Boolean(last.switchPressed || (loopSpec.role === 'scout' && this.switchActiveNow))
      });

      this.recordedLoops.push({
        role: loopSpec.role,
        name: loopSpec.vehicleName,
        color: loopSpec.color,
        width: this.car.width,
        length: this.car.length,
        deployTime: this.elapsed,
        frames: this.currentFrames.slice()
      });

      this.loopIndex += 1;
      this.rewindFlash = 1.0;
      if (window.soundSystem?.playBootSweep) window.soundSystem.playBootSweep();

      if (window.particleSystem?.addFloatingText) {
        window.particleSystem.addFloatingText(
          reasonText || '⏪ بازگشت زمان! حالا با نسخه قبلی هم‌زمان شوید!',
          this.game.viewW * 0.5,
          this.game.viewH * 0.4,
          '#00f2ff'
        );
      }
      this.setupTimeLoopRound();
    }

    triggerActionKey() {
      if (!this.active || this.kind !== 'time_loop' || this.finished || this.failed) return;
      const loopSpec = this.level.loops[this.loopIndex];
      if (!loopSpec) return;

      if (loopSpec.role === 'cargo' && !this.bridgeBuilt) {
        const dropZoneY = this.level.chasmY + this.level.chasmHeight * 0.5 + 88;
        const distY = Math.abs(this.car.y - dropZoneY);
        const distX = Math.abs(this.car.x - this.level.bridgeLaneX);
        if (distY < 130 && distX < 95) {
          this.deployCargoBridge();
        }
      } else if (loopSpec.role === 'scout' && this.switchActiveNow) {
        // Confirm & advance straight to Loop 3!
        this.advanceTimeLoop('🔓 کلید لیزری ثبت شد! ورود به دور ۳ با سوپراسپرت...');
      }
    }

    deployCargoBridge() {
      this.bridgeBuilt = true;
      this.bridgeX = this.level.bridgeLaneX;
      this.bridgeDeployTime = this.elapsed;
      this.currentFrames.push({
        t: Number(this.elapsed.toFixed(2)),
        x: this.car.x,
        y: this.car.y,
        angle: this.car.angle,
        deployed: true,
        switchPressed: false
      });
      if (window.soundSystem?.playStageClear) window.soundSystem.playStageClear();
      this.advanceTimeLoop('🌉 پل ساخته شد! ⏪ بازگشت به ثانیه ۰ با ماشین مسابقه‌ای!');
    }

    // -----------------------------------------------------------------
    // SKILL CHALLENGES SETUP
    // -----------------------------------------------------------------
    setupSkillChallenge(skillId) {
      this.selectedSkillId = skillId;
      this.elapsed = 0;
      this.finished = false;
      this.failed = false;
      this.failReason = '';

      if (skillId === 'parking') {
        this.maxTime = 60;
        this.parkingHoldTimer = 0;
        this.parkingBumps = 0;
        // Street: x in [-200, 200], parking lane on right around x = +118
        this.parkingBay = { cx: 118, cy: -165, w: 68, h: 122 };
        this.parkedCars = [
          { x: 118, y: -335, w: 48, l: 92, color: '#ef4444', spriteKey: 'traffic_suv' },
          { x: 118, y: 5, w: 48, l: 92, color: '#3b82f6', spriteKey: 'traffic_sedan' },
          { x: -115, y: -240, w: 48, l: 92, color: '#eab308', spriteKey: 'muscle_gt' }
        ];
        this.car = {
          x: 24,
          y: 40,
          vx: 0,
          vy: 0,
          speed: 0,
          angle: 0,
          steerVisual: 0,
          z: 0,
          vz: 0,
          width: 44,
          length: 84,
          color: '#00f2ff'
        };
        this.camY = -140;
      } else if (skillId === 'slalom') {
        this.maxTime = 45;
        this.slalomHits = 0;
        this.slalomFinishY = -1680;
        this.slalomCones = [];
        this.slalomWalls = [];

        // Winding chicane corridor with safe passing width (~115px)
        const checkpoints = [
          { y: -260, centerX: -55 },
          { y: -520, centerX: 65 },
          { y: -780, centerX: -75 },
          { y: -1040, centerX: 70 },
          { y: -1300, centerX: -50 },
          { y: -1520, centerX: 0 }
        ];
        const halfGap = 62;
        for (let i = 0; i < checkpoints.length; i++) {
          const cp = checkpoints[i];
          // Left and right neon cones framing the narrow gate
          this.slalomCones.push({ x: cp.centerX - halfGap, y: cp.y, hit: false });
          this.slalomCones.push({ x: cp.centerX + halfGap, y: cp.y, hit: false });
          // Blocking side barriers outside the gate
          this.slalomWalls.push({ x: -210, y: cp.y - 12, w: (cp.centerX - halfGap) - (-210) - 10, h: 24 });
          this.slalomWalls.push({ x: cp.centerX + halfGap + 10, y: cp.y - 12, w: 210 - (cp.centerX + halfGap + 10), h: 24 });
        }

        this.car = {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          speed: 0,
          angle: 0,
          steerVisual: 0,
          z: 0,
          vz: 0,
          width: 44,
          length: 84,
          color: '#00ffcc'
        };
        this.camY = 0;
      } else if (skillId === 'ramp_jump') {
        this.maxTime = 40;
        this.totalJumpMeters = 0;
        this.jumpAirTime = 0;
        this.skillFinishY = -2050;
        this.skillRamps = [
          { x: 0, y: -420, w: 120, l: 100, triggered: false },
          { x: -65, y: -1020, w: 115, l: 100, triggered: false },
          { x: 65, y: -1580, w: 115, l: 100, triggered: false }
        ];
        this.skillGaps = [
          { y: -610, h: 165 },
          { y: -1210, h: 175 },
          { y: -1780, h: 185 }
        ];
        this.car = {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          speed: 140,
          angle: 0,
          steerVisual: 0,
          z: 0,
          vz: 0,
          width: 46,
          length: 88,
          color: '#ff0077'
        };
        this.camY = 0;
      }
    }

    // -----------------------------------------------------------------
    // MAIN UPDATE LOOP (60FPS delta-independent)
    // -----------------------------------------------------------------
    update(dt, keys) {
      if (!this.active || this.finished || this.failed) return;

      this.elapsed += dt;
      if (this.rewindFlash > 0) this.rewindFlash = Math.max(0, this.rewindFlash - dt * 2.2);

      if (this.kind === 'time_loop') {
        this.updateTimeLoop(dt, keys);
      } else if (this.kind === 'skill_challenges') {
        this.updateSkillChallenge(dt, keys);
      }

      this._hudAccum += dt;
      if (this._hudAccum >= 0.08) {
        this._hudAccum = 0;
        this.updateArenaHud();
      }
    }

    updateTimeLoop(dt, keys) {
      const loopSpec = this.level.loops[this.loopIndex];
      if (!loopSpec) return;

      // Check 30s loop timeout
      if (this.elapsed >= this.maxTime) {
        this.failArena('⏱️ زمان ۳۰ ثانیه‌ای حلقه به پایان رسید! دوباره تلاش کنید.');
        return;
      }

      // 1. Replay all Past Selfs at current elapsed time
      this.bridgeBuilt = false;
      this.switchActiveNow = false;
      const sw = this.level.switchPos;

      for (let i = 0; i < this.recordedLoops.length; i++) {
        const rec = this.recordedLoops[i];
        const sample = SimUtils.sampleGhostFrame(rec.frames, this.elapsed);
        rec.currentSample = sample;
        if (sample) {
          if (rec.role === 'cargo' && sample.deployed) {
            this.bridgeBuilt = true;
          }
          if (rec.role === 'scout' && sw) {
            const dSw = Math.hypot(sample.x - sw.x, sample.y - sw.y);
            if (dSw <= sw.r + 22 || sample.switchPressed) {
              this.switchActiveNow = true;
            }
          }
        }
      }

      // 2. Drive Present Vehicle (2D top-down responsive control)
      const accel = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
      const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const maxSpd = loopSpec.maxSpeed + (keys.nitro && loopSpec.role === 'racer' ? 90 : 0);

      if (accel > 0) {
        this.car.speed = Math.min(maxSpd, this.car.speed + 380 * dt);
      } else if (accel < 0) {
        this.car.speed = Math.max(-130, this.car.speed - 440 * dt);
      } else {
        this.car.speed *= Math.pow(0.18, dt);
        if (Math.abs(this.car.speed) < 3) this.car.speed = 0;
      }

      // Lateral & heading steering
      const lateralVx = steer * (loopSpec.role === 'cargo' ? 190 : 275);
      this.car.x += lateralVx * dt;
      this.car.y -= this.car.speed * dt;
      this.car.angle = steer * 0.18;

      // Clamp road bounds (-185 .. +185)
      this.car.x = Math.max(-185, Math.min(185, this.car.x));
      this.car.y = Math.min(80, this.car.y);

      // Update vertical jump if final ramp exists
      if (this.level.hasFinalRamp && this.car.z <= 1) {
        if (Math.abs(this.car.y - this.level.rampY) < 42 && Math.abs(this.car.x) < 120 && this.car.speed > 180) {
          this.car.vz = 320 + this.car.speed * 0.45;
          this.car.z = 5;
          if (window.soundSystem?.playLaunchRev) window.soundSystem.playLaunchRev();
        }
      }
      if (this.car.z > 0 || this.car.vz > 0) {
        this.car.z += this.car.vz * dt;
        this.car.vz -= 680 * dt;
        if (this.car.z <= 0) {
          this.car.z = 0;
          this.car.vz = 0;
        }
      }

      // Smooth camera follow
      this.camY += (this.car.y - this.camY) * Math.min(1, 8 * dt);

      // Check current player switch press (if scout role)
      if (loopSpec.role === 'scout' && sw) {
        const dSw = Math.hypot(this.car.x - sw.x, this.car.y - sw.y);
        if (dSw <= sw.r + 22) {
          this.switchActiveNow = true;
          this.deployHoldTimer += dt;
          if (this.deployHoldTimer >= 1.1) {
            this.advanceTimeLoop('🔓 دروازه لیزری باز نگه داشته شد! ورود به دور ۳...');
            return;
          }
        } else {
          this.deployHoldTimer = 0;
        }
      }

      this.gateOpen = !this.level.hasLaserGate || this.switchActiveNow;

      // Auto-deploy Cargo Bridge when Cargo Truck enters Drop Zone & slows/pauses (or presses Space)
      if (loopSpec.role === 'cargo') {
        const dropZoneY = this.level.chasmY + this.level.chasmHeight * 0.5 + 78;
        if (Math.abs(this.car.y - dropZoneY) < 92 && Math.abs(this.car.x - this.level.bridgeLaneX) < 75) {
          if (keys.nitro || keys.hack) {
            this.deployCargoBridge();
            return;
          }
          this.deployHoldTimer += dt;
          if (this.deployHoldTimer >= 0.75) {
            this.deployCargoBridge();
            return;
          }
        } else {
          this.deployHoldTimer = 0;
        }
      }

      // 3. Record frame every 50ms
      this.recordAccum += dt;
      if (this.recordAccum >= 0.05) {
        this.recordAccum = 0;
        this.currentFrames.push({
          t: Number(this.elapsed.toFixed(2)),
          x: Number(this.car.x.toFixed(1)),
          y: Number(this.car.y.toFixed(1)),
          angle: Number(this.car.angle.toFixed(3)),
          deployed: this.bridgeBuilt && loopSpec.role === 'cargo',
          switchPressed: this.switchActiveNow && loopSpec.role === 'scout'
        });
      }

      // 4. Hazard & Chasm Collisions
      const chasmTop = this.level.chasmY - this.level.chasmHeight * 0.5;
      const chasmBottom = this.level.chasmY + this.level.chasmHeight * 0.5;
      if (this.car.y < chasmBottom - 16 && this.car.y > chasmTop + 16 && this.car.z < 18) {
        const onBridge = this.bridgeBuilt && Math.abs(this.car.x - this.level.bridgeLaneX) <= this.level.bridgeWidth * 0.52;
        if (!onBridge) {
          if (loopSpec.role === 'cargo') {
            this.failArena('⚠️ کامیون در شکاف پل افتاد! قبل از پل توقف کنید و [SPACE] بزنید تا پل ساخته شود.');
          } else {
            this.failArena('⏳ زودتر از ساخته شدن پل رسیدید (یا خارج از پل راندید)! کمی صبر کنید تا نسخه قبلی پل را بگذارد.');
          }
          return;
        }
      }

      // Laser Gate Collision
      if (this.level.hasLaserGate && !this.gateOpen) {
        if (Math.abs(this.car.y - this.level.gateY) < 28) {
          this.car.y = this.level.gateY + 30;
          this.car.speed = -40;
          this.game.screenShake = 8;
          if (window.soundSystem?.playDamageHit) window.soundSystem.playDamageHit();
        }
      }

      // Second Chasm (Level 3 final ramp jump)
      if (this.level.hasFinalRamp) {
        const c2Top = this.level.secondChasmY - this.level.secondChasmH * 0.5;
        const c2Bot = this.level.secondChasmY + this.level.secondChasmH * 0.5;
        if (this.car.y < c2Bot - 15 && this.car.y > c2Top + 15 && this.car.z < 15) {
          this.failArena('🚀 برای عبور از شکاف دوم، با سرعت بالا از روی رمپ سبز میانی بپرید!');
          return;
        }
      }

      // 5. Finish Line Check (only final Racer loop wins the level!)
      if (loopSpec.role === 'racer' && this.car.y <= -this.level.worldLen) {
        this.completeTimeLoopLevel();
      }
    }

    completeTimeLoopLevel() {
      this.finished = true;
      const clearTime = Number(this.elapsed.toFixed(2));
      const prize = this.level.rewardCoins;
      window.carManager.addCoins(prize);
      if (window.soundSystem?.playStageClear) window.soundSystem.playStageClear();

      if (window.leaderboardManager) {
        window.leaderboardManager.submit('time_loop', clearTime, `${this.level.name}`);
      }
      if (window.missionManager?.recordModeWin) {
        window.missionManager.recordModeWin({ mode: 'time_loop', rank: 1, crashCount: 0, driftMeters: 0, bestJumpMeters: 0 });
      }

      const hasNext = this.selectedTimeLoopLevel < TIMELOOP_LEVELS.length - 1;
      const rows = `
        <tr class="lb-player-row"><td>⏳ مرحله</td><td>${this.level.name}</td><td>✅ هم‌زمانی موفق</td></tr>
        <tr><td>⏱️ زمان عبور</td><td>${clearTime.toFixed(2)} ثانیه</td><td>در حلقه ۳۰ ثانیه‌ای</td></tr>
        <tr><td>💰 پاداش</td><td>+${prize.toLocaleString()} سکه</td><td>ثبت در جدول رده‌بندی</td></tr>
      `;

      this.game.expandedModes?.openResultModal({
        title: '⏳ پیروزی در هم‌زمانی با گذشته!',
        subtitle: 'خودتان پل را ساختید و با نسخه مسابقه‌ای از روی شاهکار گذشته خودتان عبور کردید!',
        tableHead: '<tr><th>شاخص</th><th>مقدار</th><th>توضیح</th></tr>',
        tableBody: rows,
        primaryLabel: hasNext ? 'مرحله بعدی هم‌زمانی ▶' : 'تکرار مرحله 🔁',
        onPrimary: () => {
          if (hasNext) this.selectedTimeLoopLevel += 1;
          this.game.startGame('time_loop', 0, false);
        }
      });
    }

    // -----------------------------------------------------------------
    // SKILL CHALLENGES UPDATE (Parking, Slalom, Mega Ramp Jumps)
    // -----------------------------------------------------------------
    updateSkillChallenge(dt, keys) {
      if (this.elapsed >= this.maxTime) {
        this.failArena('⏱️ زمان چالش به پایان رسید! دوباره تلاش کنید.');
        return;
      }

      if (this.selectedSkillId === 'parking') {
        const accel = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
        const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

        if (accel > 0) this.car.speed = Math.min(130, this.car.speed + 240 * dt);
        else if (accel < 0) this.car.speed = Math.max(-105, this.car.speed - 240 * dt);
        else {
          this.car.speed *= Math.pow(0.06, dt);
          if (Math.abs(this.car.speed) < 2) this.car.speed = 0;
        }

        // Realistic Ackermann-like steering (reversing flips turn direction naturally!)
        const turnSign = this.car.speed >= 0 ? 1 : -1;
        const speedFactor = Math.min(1, Math.abs(this.car.speed) / 45);
        this.car.angle += steer * turnSign * 2.15 * speedFactor * dt;
        this.car.steerVisual = steer * 0.42;

        const nextX = this.car.x + Math.sin(this.car.angle) * this.car.speed * dt;
        const nextY = this.car.y - Math.cos(this.car.angle) * this.car.speed * dt;

        // Check curb bounds & parked car bumps
        let bumped = false;
        if (nextX < -175 || nextX > 152 || nextY < -440 || nextY > 220) {
          bumped = true;
        }
        for (let i = 0; i < this.parkedCars.length; i++) {
          const pc = this.parkedCars[i];
          if (Math.abs(nextX - pc.x) < 42 && Math.abs(nextY - pc.y) < 82) {
            bumped = true;
            break;
          }
        }

        if (bumped) {
          this.car.speed = -this.car.speed * 0.35;
          if (!this._bumpCooldown || this._bumpCooldown <= 0) {
            this.parkingBumps += 1;
            this._bumpCooldown = 0.7;
            this.game.screenShake = 8;
            if (window.soundSystem?.playDamageHit) window.soundSystem.playDamageHit();
          }
        } else {
          this.car.x = nextX;
          this.car.y = nextY;
        }
        if (this._bumpCooldown > 0) this._bumpCooldown -= dt;

        this.parkingEval = SimUtils.evaluateParkingScore(
          { x: this.car.x, y: this.car.y },
          this.parkingBay,
          this.car.angle,
          Math.abs(this.car.speed),
          this.parkingBumps
        );

        if (this.parkingEval.parked) {
          this.parkingHoldTimer += dt;
          if (this.parkingHoldTimer >= 1.1) {
            this.completeSkillChallenge(
              '🅿️ پارک دوبل بی‌نقص!',
              `امتیاز دقت: ${this.parkingEval.finalScore}% · زاویه انحراف: ${this.parkingEval.angleDeg}° · برخوردها: ${this.parkingBumps}`
            );
          }
        } else {
          this.parkingHoldTimer = 0;
        }
      } else if (this.selectedSkillId === 'slalom') {
        const accel = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
        const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

        if (accel > 0) this.car.speed = Math.min(260, this.car.speed + 320 * dt);
        else if (accel < 0) this.car.speed = Math.max(-80, this.car.speed - 380 * dt);
        else this.car.speed = Math.max(85, this.car.speed - 60 * dt);

        this.car.x += steer * 245 * dt;
        this.car.y -= this.car.speed * dt;
        this.car.angle = steer * 0.2;
        this.car.x = Math.max(-185, Math.min(185, this.car.x));
        this.camY += (this.car.y - this.camY) * Math.min(1, 8 * dt);

        // Check cones
        for (let i = 0; i < this.slalomCones.length; i++) {
          const c = this.slalomCones[i];
          if (!c.hit && Math.hypot(this.car.x - c.x, this.car.y - c.y) < 30) {
            c.hit = true;
            this.slalomHits += 1;
            this.game.screenShake = 7;
            if (window.soundSystem?.playBrake) window.soundSystem.playBrake();
          }
        }
        // Check barriers
        for (let i = 0; i < this.slalomWalls.length; i++) {
          const w = this.slalomWalls[i];
          if (this.car.x + 18 > w.x && this.car.x - 18 < w.x + w.w && Math.abs(this.car.y - (w.y + w.h * 0.5)) < 48) {
            this.car.y = w.y + w.h + 44;
            this.car.speed = 35;
            this.slalomHits += 1;
            this.game.screenShake = 10;
            if (window.soundSystem?.playDamageHit) window.soundSystem.playDamageHit();
          }
        }

        if (this.car.y <= this.slalomFinishY) {
          const precision = Math.max(30, 100 - this.slalomHits * 10);
          this.completeSkillChallenge(
            '🚧 عبور موفق از مسیر باریک!',
            `امتیاز دقت: ${precision}% · زمان: ${this.elapsed.toFixed(1)} ثانیه · برخورد با موانع: ${this.slalomHits}`
          );
        }
      } else if (this.selectedSkillId === 'ramp_jump') {
        const accel = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
        const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        const maxSpd = keys.nitro ? 420 : 340;

        if (accel > 0 || keys.nitro) this.car.speed = Math.min(maxSpd, this.car.speed + 360 * dt);
        else if (accel < 0) this.car.speed = Math.max(80, this.car.speed - 340 * dt);
        else this.car.speed = Math.max(170, this.car.speed - 40 * dt);

        this.car.x += steer * 260 * dt;
        this.car.y -= this.car.speed * dt;
        this.car.angle = steer * 0.16;
        this.car.x = Math.max(-180, Math.min(180, this.car.x));
        this.camY += (this.car.y - this.camY) * Math.min(1, 8 * dt);

        // Ramp trigger
        for (let i = 0; i < this.skillRamps.length; i++) {
          const r = this.skillRamps[i];
          if (!r.triggered && this.car.z <= 2 && Math.abs(this.car.y - r.y) < 46 && Math.abs(this.car.x - r.x) < r.w * 0.56) {
            r.triggered = true;
            this.car.vz = 330 + this.car.speed * 0.52;
            this.car.z = 5;
            this.jumpAirTime = 0;
            if (window.soundSystem?.playLaunchRev) window.soundSystem.playLaunchRev();
          }
        }

        // Jump physics
        if (this.car.z > 0 || this.car.vz > 0) {
          this.jumpAirTime += dt;
          this.car.z += this.car.vz * dt;
          this.car.vz -= 660 * dt;
          if (this.car.z <= 0) {
            this.car.z = 0;
            this.car.vz = 0;
            const res = SimUtils.computeJumpBonus(this.jumpAirTime, this.car.speed * 0.6);
            this.totalJumpMeters += res.distanceMeters;
            this.game.screenShake = 8;
          }
        }

        // Gap check
        for (let i = 0; i < this.skillGaps.length; i++) {
          const g = this.skillGaps[i];
          if (this.car.y < g.y + g.h * 0.5 - 16 && this.car.y > g.y - g.h * 0.5 + 16 && this.car.z < 14) {
            this.failArena('🔥 به داخل شکاف افتادید! مستقیم روی رمپ سبز برانید و با [W] + [SPACE] پرش بزنید.');
            return;
          }
        }

        if (this.car.y <= this.skillFinishY) {
          this.completeSkillChallenge(
            '🚀 قهرمان پرش از موانع!',
            `مجموع مسافت پرش‌ها: ${this.totalJumpMeters} متر · زمان: ${this.elapsed.toFixed(1)} ثانیه`
          );
        }
      }
    }

    completeSkillChallenge(title, subtitle) {
      this.finished = true;
      const spec = SKILL_CHALLENGES.find(s => s.id === this.selectedSkillId) || SKILL_CHALLENGES[0];
      window.carManager.addCoins(spec.reward);
      if (window.soundSystem?.playStageClear) window.soundSystem.playStageClear();

      if (window.missionManager?.recordModeWin) {
        window.missionManager.recordModeWin({
          mode: 'skill_challenges',
          rank: 1,
          crashCount: this.parkingBumps + this.slalomHits,
          driftMeters: 0,
          bestJumpMeters: this.totalJumpMeters
        });
      }

      const rows = `
        <tr class="lb-player-row"><td>🎯 چالش</td><td>${spec.name}</td><td>✅ موفق</td></tr>
        <tr><td>⏱️ زمان</td><td>${this.elapsed.toFixed(1)} ثانیه</td><td>در محدوده مجاز</td></tr>
        <tr><td>💰 پاداش</td><td>+${spec.reward} سکه</td><td>افزوده شد</td></tr>
      `;

      this.game.expandedModes?.openResultModal({
        title,
        subtitle,
        tableHead: '<tr><th>شاخص</th><th>مقدار</th><th>وضعیت</th></tr>',
        tableBody: rows,
        primaryLabel: 'تکرار چالش 🔁',
        onPrimary: () => this.game.startGame('skill_challenges', 0, false)
      });
    }

    failArena(reason) {
      this.failed = true;
      this.failReason = reason;
      if (window.soundSystem?.playCrash) window.soundSystem.playCrash();

      const isTimeLoop = this.kind === 'time_loop';
      const rows = `<tr><td colspan="3" style="text-align:center; color:#fca5a5;">${reason}</td></tr>`;

      this.game.expandedModes?.openResultModal({
        title: isTimeLoop ? '⏳ خطا در هم‌زمانی حلقه!' : '⚠️ چالش ناتمام ماند',
        subtitle: isTimeLoop ? `دور فعلی: ${this.loopIndex + 1} از ${this.level.loops.length}` : 'دوباره تلاش کنید و رکورد بزنید!',
        tableHead: '<tr><th colspan="3">علت توقف</th></tr>',
        tableBody: rows,
        primaryLabel: isTimeLoop && this.loopIndex > 0 ? 'تکرار همین دور 🔁' : 'تلاش مجدد 🔁',
        onPrimary: () => {
          if (isTimeLoop && this.loopIndex > 0) {
            this.setupTimeLoopRound();
          } else {
            this.game.startGame(this.kind, 0, false);
          }
        }
      });
    }

    updateArenaHud() {
      const titleEl = document.getElementById('arena-hud-title');
      const hintEl = document.getElementById('arena-hud-hint');
      const timerEl = document.getElementById('arena-hud-timer');
      const barEl = document.getElementById('arena-hud-bar');

      const remain = Math.max(0, this.maxTime - this.elapsed);
      if (timerEl) timerEl.textContent = `${remain.toFixed(1)}s`;
      if (barEl) barEl.style.width = `${Math.max(0, (remain / this.maxTime) * 100)}%`;

      if (this.kind === 'time_loop') {
        const loopSpec = this.level.loops[this.loopIndex] || this.level.loops[0];
        if (titleEl) {
          titleEl.textContent = `⏳ ${this.level.name} — دور ${this.loopIndex + 1} از ${this.level.loops.length} (${loopSpec.vehicleName})`;
        }
        if (hintEl) hintEl.textContent = loopSpec.hint;
      } else if (this.kind === 'skill_challenges') {
        if (this.selectedSkillId === 'parking') {
          if (titleEl) titleEl.textContent = `🅿️ پارک دوبل حرفه‌ای · هم‌ترازی: ${this.parkingEval.alignmentPct}% · برخورد: ${this.parkingBumps}`;
          if (hintEl) {
            hintEl.textContent = this.parkingEval.parked
              ? '✅ عالی! ماشین را ۱ ثانیه ثابت نگه دارید...'
              : 'با [W] جلو و [S] دنده عقب بروید و داخل کادر سبز سمت راست بین دو ماشین پارک کنید.';
          }
        } else if (this.selectedSkillId === 'slalom') {
          if (titleEl) titleEl.textContent = `🚧 عبور از مسیرهای باریک · برخورد: ${this.slalomHits}`;
          if (hintEl) hintEl.textContent = 'از میان دروازه‌های مخروطی بدون برخورد عبور کنید تا به خط پایان برسید.';
        } else {
          if (titleEl) titleEl.textContent = `🚀 پرش از روی موانع · مجموع پرش: ${this.totalJumpMeters}m`;
          if (hintEl) hintEl.textContent = 'روی رمپ‌های سبز نئونی قرار بگیرید و با [W] + [SPACE] از روی شکاف‌ها بپرید!';
        }
      }
    }

    // -----------------------------------------------------------------
    // 2D TOP-DOWN TACTICAL RENDERER (Zero lag, crisp visuals)
    // -----------------------------------------------------------------
    render(ctx, width, height) {
      if (!this.active) return;

      const centerX = width * 0.5;
      const playerScreenY = height * 0.68;

      // Dark cyberpunk blueprint background
      ctx.fillStyle = '#070b18';
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(centerX, playerScreenY - this.camY);

      // Subtle tactical grid
      ctx.strokeStyle = 'rgba(0, 242, 255, 0.05)';
      ctx.lineWidth = 1;
      const gridTop = Math.floor((this.camY - height) / 80) * 80;
      const gridBot = this.camY + height;
      for (let gy = gridTop; gy <= gridBot; gy += 80) {
        ctx.beginPath();
        ctx.moveTo(-420, gy);
        ctx.lineTo(420, gy);
        ctx.stroke();
      }

      // Draw Asphalt Arena Surface (-210 .. +210)
      const roadW = 420;
      ctx.fillStyle = '#13192e';
      ctx.fillRect(-roadW * 0.5, gridTop, roadW, gridBot - gridTop);

      // Neon Guardrails
      ctx.fillStyle = '#00f2ff';
      ctx.fillRect(-roadW * 0.5 - 6, gridTop, 6, gridBot - gridTop);
      ctx.fillStyle = '#ff0077';
      ctx.fillRect(roadW * 0.5, gridTop, 6, gridBot - gridTop);

      // Dashed lane dividers
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([28, 28]);
      [-70, 70].forEach(lx => {
        ctx.beginPath();
        ctx.moveTo(lx, gridTop);
        ctx.lineTo(lx, gridBot);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      if (this.kind === 'time_loop') {
        this.renderTimeLoopWorld(ctx, roadW);
      } else if (this.kind === 'skill_challenges') {
        this.renderSkillWorld(ctx, roadW);
      }

      // Draw Present Player Car (with Jump Z scale & shadow separation)
      this.renderArenaCar(ctx, this.car, 'شما (زمان حال)', false);

      ctx.restore();

      // Time-Rewind Flash Overlay
      if (this.rewindFlash > 0.02) {
        ctx.fillStyle = `rgba(0, 242, 255, ${(this.rewindFlash * 0.35).toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
      }
    }

    renderTimeLoopWorld(ctx, roadW) {
      const lv = this.level;
      const halfW = roadW * 0.5;

      // 1. Finish Line Banner
      this.drawCheckeredLine(ctx, -halfW, -lv.worldLen, roadW);
      ctx.font = 'bold 14px "Vazirmatn", sans-serif';
      ctx.fillStyle = '#00ff88';
      ctx.textAlign = 'center';
      ctx.fillText('🏁 خط پایان هم‌زمانی', 0, -lv.worldLen - 14);

      // 2. Broken Bridge Chasm
      const chasmTop = lv.chasmY - lv.chasmHeight * 0.5;
      ctx.fillStyle = '#04060d';
      ctx.fillRect(-halfW, chasmTop, roadW, lv.chasmHeight);
      // Glowing danger hazard stripes on chasm edges
      ctx.fillStyle = '#ff0044';
      ctx.fillRect(-halfW, chasmTop, roadW, 6);
      ctx.fillRect(-halfW, chasmTop + lv.chasmHeight - 6, roadW, 6);

      ctx.font = 'bold 13px "Vazirmatn", sans-serif';
      ctx.fillStyle = '#ff6b8b';
      ctx.textAlign = 'center';
      ctx.fillText('⚠️ پل شکسته (نیاز به محموله دور ۱)', 0, lv.chasmY + 5);

      // Cargo Drop Zone indicator (before chasm)
      const dropZoneY = chasmTop + lv.chasmHeight + 78;
      ctx.save();
      ctx.strokeStyle = this.bridgeBuilt ? '#00ff88' : '#f59e0b';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.strokeRect(lv.bridgeLaneX - 58, dropZoneY - 46, 116, 92);
      ctx.setLineDash([]);
      ctx.fillStyle = this.bridgeBuilt ? 'rgba(0, 255, 136, 0.12)' : 'rgba(245, 158, 11, 0.16)';
      ctx.fillRect(lv.bridgeLaneX - 58, dropZoneY - 46, 116, 92);
      ctx.font = 'bold 11px "Vazirmatn", sans-serif';
      ctx.fillStyle = this.bridgeBuilt ? '#00ff88' : '#fde047';
      ctx.fillText(this.bridgeBuilt ? '✅ پل ساخته شد!' : '📦 محل تخلیه پل [SPACE]', lv.bridgeLaneX, dropZoneY + 4);
      ctx.restore();

      // 3. Built Steel Cargo Bridge across the Chasm!
      if (this.bridgeBuilt) {
        const bx = lv.bridgeLaneX - lv.bridgeWidth * 0.5;
        ctx.fillStyle = '#334155';
        ctx.fillRect(bx, chasmTop - 4, lv.bridgeWidth, lv.chasmHeight + 8);
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 3;
        ctx.strokeRect(bx, chasmTop - 4, lv.bridgeWidth, lv.chasmHeight + 8);
        // Steel deck ribs
        ctx.fillStyle = '#f59e0b';
        for (let ry = chasmTop + 12; ry < chasmTop + lv.chasmHeight - 8; ry += 26) {
          ctx.fillRect(bx + 10, ry, lv.bridgeWidth - 20, 6);
        }
      }

      // 4. Optional Laser Gate & Switch Pad (Levels 2 & 3)
      if (lv.hasLaserGate) {
        const sw = lv.switchPos;
        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.fillStyle = this.switchActiveNow ? 'rgba(0, 255, 136, 0.28)' : 'rgba(168, 85, 247, 0.25)';
        ctx.fill();
        ctx.strokeStyle = this.switchActiveNow ? '#00ff88' : '#c084fc';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.font = 'bold 11px "Vazirmatn", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(this.switchActiveNow ? '🔓 کلید فعال' : '🟣 کلید دروازه', sw.x, sw.y + 4);
        ctx.restore();

        // Laser Gate beam
        if (!this.gateOpen) {
          ctx.fillStyle = 'rgba(255, 0, 85, 0.85)';
          ctx.fillRect(-halfW, lv.gateY - 6, roadW, 12);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-halfW, lv.gateY - 2, roadW, 4);
        } else {
          ctx.strokeStyle = 'rgba(0, 255, 136, 0.4)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
          ctx.beginPath();
          ctx.moveTo(-halfW, lv.gateY);
          ctx.lineTo(halfW, lv.gateY);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // 5. Optional Level 3 Final Ramp & Second Chasm
      if (lv.hasFinalRamp) {
        this.drawNeonRamp(ctx, 0, lv.rampY, 120, 95);
        const c2Top = lv.secondChasmY - lv.secondChasmH * 0.5;
        ctx.fillStyle = '#04060d';
        ctx.fillRect(-halfW, c2Top, roadW, lv.secondChasmH);
        ctx.fillStyle = '#ff0044';
        ctx.fillRect(-halfW, c2Top, roadW, 6);
        ctx.fillRect(-halfW, c2Top + lv.secondChasmH - 6, roadW, 6);
      }

      // 6. Render Past Self Recordings live!
      for (let i = 0; i < this.recordedLoops.length; i++) {
        const rec = this.recordedLoops[i];
        if (!rec.currentSample) continue;
        const s = rec.currentSample;
        this.renderArenaCar(ctx, {
          x: s.x,
          y: s.y,
          angle: s.angle,
          width: rec.width,
          length: rec.length,
          color: rec.color,
          z: 0,
          role: rec.role
        }, `⏪ نسخه قبلی (دور ${i + 1})`, true);
      }
    }

    renderSkillWorld(ctx, roadW) {
      const halfW = roadW * 0.5;

      if (this.selectedSkillId === 'parking') {
        // Right sidewalk curb
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(160, -480, 50, 740);

        // Glowing Target Parallel Parking Bay
        const bay = this.parkingBay;
        const bayColor = this.parkingEval.parked ? '#00ff88' : (this.parkingEval.inside ? '#ffe600' : '#00f2ff');
        ctx.fillStyle = this.parkingEval.parked ? 'rgba(0, 255, 136, 0.25)' : 'rgba(0, 242, 255, 0.14)';
        ctx.fillRect(bay.cx - bay.w * 0.5, bay.cy - bay.h * 0.5, bay.w, bay.h);
        ctx.strokeStyle = bayColor;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 6]);
        ctx.strokeRect(bay.cx - bay.w * 0.5, bay.cy - bay.h * 0.5, bay.w, bay.h);
        ctx.setLineDash([]);

        ctx.font = 'bold 13px "Vazirmatn", sans-serif';
        ctx.fillStyle = bayColor;
        ctx.textAlign = 'center';
        ctx.fillText('🅿️ محل پارک', bay.cx, bay.cy + 4);

        // Parked Cars
        for (let i = 0; i < this.parkedCars.length; i++) {
          const pc = this.parkedCars[i];
          this.renderArenaCar(ctx, {
            x: pc.x, y: pc.y, angle: 0, width: pc.w, length: pc.l, color: pc.color, z: 0
          }, '', false);
        }
      } else if (this.selectedSkillId === 'slalom') {
        this.drawCheckeredLine(ctx, -halfW, this.slalomFinishY, roadW);
        // Side barrier blocks
        for (let i = 0; i < this.slalomWalls.length; i++) {
          const w = this.slalomWalls[i];
          if (w.w <= 4) continue;
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(w.x, w.y, w.w, w.h);
          ctx.strokeStyle = '#ff0077';
          ctx.lineWidth = 2;
          ctx.strokeRect(w.x, w.y, w.w, w.h);
        }
        // Glowing Traffic Cones
        for (let i = 0; i < this.slalomCones.length; i++) {
          const c = this.slalomCones[i];
          ctx.beginPath();
          ctx.arc(c.x, c.y, 11, 0, Math.PI * 2);
          ctx.fillStyle = c.hit ? '#475569' : '#ff7b00';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else if (this.selectedSkillId === 'ramp_jump') {
        this.drawCheckeredLine(ctx, -halfW, this.skillFinishY, roadW);
        for (let i = 0; i < this.skillGaps.length; i++) {
          const g = this.skillGaps[i];
          ctx.fillStyle = '#19050c';
          ctx.fillRect(-halfW, g.y - g.h * 0.5, roadW, g.h);
          ctx.fillStyle = '#ff2244';
          ctx.fillRect(-halfW, g.y - g.h * 0.5, roadW, 6);
          ctx.fillRect(-halfW, g.y + g.h * 0.5 - 6, roadW, 6);
        }
        for (let i = 0; i < this.skillRamps.length; i++) {
          const r = this.skillRamps[i];
          this.drawNeonRamp(ctx, r.x, r.y, r.w, r.l);
        }
      }
    }

    drawNeonRamp(ctx, x, y, w, l) {
      ctx.save();
      ctx.translate(x, y);
      const grad = ctx.createLinearGradient(0, l * 0.5, 0, -l * 0.5);
      grad.addColorStop(0, 'rgba(0, 242, 255, 0.16)');
      grad.addColorStop(1, 'rgba(0, 255, 136, 0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(-w * 0.5, -l * 0.5, w, l);
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-w * 0.5, -l * 0.5, w, l);

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      for (let c = -1; c <= 1; c++) {
        const cy = c * 22;
        ctx.beginPath();
        ctx.moveTo(-w * 0.28, cy + 8);
        ctx.lineTo(0, cy - 8);
        ctx.lineTo(w * 0.28, cy + 8);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawCheckeredLine(ctx, x, y, w) {
      const sq = 16;
      for (let col = 0; col < Math.ceil(w / sq); col++) {
        for (let row = 0; row < 2; row++) {
          ctx.fillStyle = (col + row) % 2 === 0 ? '#ffffff' : '#0b1020';
          ctx.fillRect(x + col * sq, y + row * sq, Math.min(sq, w - col * sq), sq);
        }
      }
    }

    renderArenaCar(ctx, c, label, isPastGhost) {
      const jumpScale = 1 + Math.min(0.45, (c.z || 0) / 170);
      ctx.save();
      ctx.translate(c.x, c.y);

      // Ground shadow offset when airborne
      if ((c.z || 0) > 2) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(c.z * 0.25, c.z * 0.25, c.width * 0.55, c.length * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.scale(jumpScale, jumpScale);
      ctx.rotate(c.angle || 0);
      if (isPastGhost) ctx.globalAlpha = 0.62;

      const hw = c.width * 0.5;
      const hl = c.length * 0.5;

      // Body
      ctx.fillStyle = c.color || '#00f2ff';
      ctx.beginPath();
      ctx.roundRect(-hw, -hl, c.width, c.length, c.role === 'cargo' ? 6 : 10);
      ctx.fill();

      ctx.strokeStyle = isPastGhost ? '#ffffff' : 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = isPastGhost ? 2 : 1.5;
      ctx.stroke();

      // Cargo deck detail or sports windshield
      if (c.role === 'cargo') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-hw + 5, -hl + 10, c.width - 10, 22);
        ctx.fillStyle = '#334155';
        ctx.fillRect(-hw + 4, -hl + 36, c.width - 8, c.length - 44);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.strokeRect(-hw + 6, -hl + 38, c.width - 12, c.length - 48);
      } else {
        ctx.fillStyle = 'rgba(8, 14, 28, 0.88)';
        ctx.beginPath();
        ctx.roundRect(-hw + 5, -hl + 16, c.width - 10, c.length * 0.42, 4);
        ctx.fill();
      }

      // Headlights
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-hw + 5, -hl + 1, 9, 4);
      ctx.fillRect(hw - 14, -hl + 1, 9, 4);

      ctx.restore();

      if (label) {
        ctx.save();
        ctx.font = 'bold 11px "Vazirmatn", sans-serif';
        ctx.fillStyle = isPastGhost ? '#fde047' : '#00f2ff';
        ctx.textAlign = 'center';
        ctx.fillText(label, c.x, c.y - c.length * 0.5 - 12);
        ctx.restore();
      }
    }
  }

  return {
    TIMELOOP_LEVELS,
    SKILL_CHALLENGES,
    ArenaModesManager
  };
});
