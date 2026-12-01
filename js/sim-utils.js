// Pure simulation, telemetry, collision, and sprite-cropping helpers
// Compatible with both browser (window.SimUtils) and Node.js unit tests (module.exports)

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SimUtils = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function clampDelta(rawSeconds, maxDelta = 0.05) {
    if (!Number.isFinite(rawSeconds) || rawSeconds < 0) return 0;
    return Math.min(maxDelta, rawSeconds);
  }

  function toFrameScale(deltaSeconds) {
    return clampDelta(deltaSeconds) * 60;
  }

  function computeTelemetry(speedKmh, isAccelerating, isNitroActive, lateralVx) {
    const spd = Math.max(0, Number(speedKmh) || 0);
    let gear = 1;
    if (spd > 230) gear = 7;
    else if (spd > 185) gear = 6;
    else if (spd > 140) gear = 5;
    else if (spd > 95) gear = 4;
    else if (spd > 55) gear = 3;
    else if (spd > 25) gear = 2;

    const gearBase = [0, 0, 25, 55, 95, 140, 185, 230][gear] || 0;
    const gearMax = [0, 30, 60, 100, 145, 190, 235, 280][gear] || 100;
    const ratio = Math.max(0, Math.min(1, (spd - gearBase) / (gearMax - gearBase || 1)));
    const rpm = Math.round(
      2100 + gear * 260 + ratio * 4600 + (isAccelerating ? 450 : 0) + (isNitroActive ? 1400 : 0)
    );
    const rpmPct = Math.min(100, Math.round((rpm / 9000) * 100));

    const turboBar = isNitroActive
      ? 2.2
      : (isAccelerating ? Number((1.1 + (spd / 260) * 0.65).toFixed(1)) : 0.4);
    const turboPct = Math.min(100, Math.round((turboBar / 2.5) * 100));

    const lateralG = Number((((Number(lateralVx) || 0) / 380) * 0.85).toFixed(2));
    const lateralGPct = Math.min(100, Math.round(Math.abs(lateralG) * 110));

    return {
      gear,
      rpm,
      rpmPct,
      turboBar,
      turboPct,
      lateralG,
      lateralGPct
    };
  }

  function computeHeatLevel(baseHeat, speedKmh, nearMissCount) {
    let heat = Math.max(0, Math.floor(baseHeat || 0));
    if (speedKmh > 135) heat += 1;
    if (speedKmh > 185) heat += 1;
    if (nearMissCount >= 3) heat += 1;
    return Math.min(5, heat);
  }

  function checkBoxOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function isNearMiss(player, vehicle, carWidth, carLength, threshold = 22) {
    if (!player || !vehicle || player.speed <= 75) return false;
    const pTop = player.y - carLength * 0.5 + 6;
    const pBottom = player.y + carLength * 0.5 - 6;
    const vTop = vehicle.y - vehicle.length * 0.5 + 5;
    const vBottom = vehicle.y + vehicle.length * 0.5 - 5;
    if (!(pTop < vBottom && pBottom > vTop)) return false;
    const lateralDist = Math.abs(player.x - vehicle.x) - (carWidth * 0.5 + vehicle.width * 0.5);
    return lateralDist >= 0 && lateralDist < threshold;
  }

  function findAlphaBounds(rgbaData, width, height, alphaThreshold = 20) {
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < height; y++) {
      const rowOffset = y * width * 4;
      for (let x = 0; x < width; x++) {
        if (rgbaData[rowOffset + x * 4 + 3] > alphaThreshold) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      return { x: 0, y: 0, width, height, empty: true };
    }

    return {
      x: minX,
      y: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
      empty: false
    };
  }

  // -------------------------------------------------------------
  // SERIOUS GAME PHYSICS & TELEMETRY EVALUATION
  // -------------------------------------------------------------

  function computeStoppingDistance(speedKmh, weather = 'night', reactionTimeSec = 0.8) {
    const spd = Math.max(0, Number(speedKmh) || 0);
    const v = spd / 3.6; // m/s
    const mu = weather === 'rain' ? 0.42 : (weather === 'sunset' ? 0.78 : 0.80);
    const tr = Math.max(0.2, Number(reactionTimeSec) || 0.8);
    const dReaction = v * tr;
    const dBraking = (v * v) / (2 * mu * 9.81);
    const dTotal = dReaction + dBraking;

    return {
      speedKmh: spd,
      speedMs: Number(v.toFixed(1)),
      frictionCoeff: mu,
      reactionTimeSec: tr,
      reactionDistanceM: Number(dReaction.toFixed(1)),
      brakingDistanceM: Number(dBraking.toFixed(1)),
      totalStoppingDistanceM: Number(dTotal.toFixed(1))
    };
  }

  function computeSafeDistanceThreshold(speedKmh, weather = 'night') {
    const spd = Math.max(0, Number(speedKmh) || 0);
    const v = spd / 3.6;
    const timeGapSec = weather === 'rain' ? 3.6 : 2.0;
    const safeDistanceM = v * timeGapSec;
    // Conversion to canvas pixel units (approx 3.2px per meter)
    const safeDistancePx = Math.max(90, Math.round(safeDistanceM * 3.2));

    return {
      timeGapSec,
      safeDistanceM: Number(safeDistanceM.toFixed(1)),
      safeDistancePx
    };
  }

  function computeEcoTelemetry(speedKmh, rpm = 2500, isAccelerating = false, isBraking = false, isNitroActive = false) {
    const spd = Math.max(0, Number(speedKmh) || 0);
    if (isNitroActive) {
      return { ecoScore: 15, fuelRateL100: 24.5, co2Gkm: 390, status: 'تزریق حداکثری نیتروژن (مصرف بحرانی)' };
    }
    if (spd < 5) {
      return { ecoScore: 80, fuelRateL100: 1.2, co2Gkm: 25, status: 'درجا / توقف' };
    }

    let ecoScore = 85;
    let fuelRate = 6.2;
    let co2 = 145;

    if (isAccelerating) {
      if (rpm > 5500) {
        ecoScore = 35;
        fuelRate = 18.0;
        co2 = 310;
      } else if (rpm > 4000) {
        ecoScore = 55;
        fuelRate = 12.5;
        co2 = 230;
      } else {
        ecoScore = 75;
        fuelRate = 8.5;
        co2 = 175;
      }
    } else if (isBraking) {
      ecoScore = 70;
      fuelRate = 3.5;
      co2 = 75;
    } else {
      // Cruising
      if (spd >= 70 && spd <= 110 && rpm >= 2000 && rpm <= 3200) {
        ecoScore = 96;
        fuelRate = 5.1;
        co2 = 118;
      } else {
        ecoScore = 82;
        fuelRate = 7.0;
        co2 = 155;
      }
    }

    return {
      ecoScore: Math.max(10, Math.min(100, Math.round(ecoScore))),
      fuelRateL100: Number(fuelRate.toFixed(1)),
      co2Gkm: Math.round(co2),
      status: ecoScore >= 80 ? 'رانندگی بهینه و سبز' : (ecoScore >= 50 ? 'رانندگی استاندارد' : 'شتاب‌گیری پرمصرف')
    };
  }

  function evaluateDriverSafetyGrade(stats = {}) {
    const reactionTimes = Array.isArray(stats.reactionTimes) ? stats.reactionTimes : [];
    const avgReactionMs = reactionTimes.length > 0
      ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
      : 350;

    let reactionScore = 100;
    if (avgReactionMs > 750) reactionScore = 50;
    else if (avgReactionMs > 550) reactionScore = 68;
    else if (avgReactionMs > 400) reactionScore = 82;
    else if (avgReactionMs > 320) reactionScore = 92;

    const safeDistanceAdherence = Math.max(0, Math.min(100, Number(stats.safeDistanceAdherencePct) || 85));
    const ecoAvg = Math.max(0, Math.min(100, Number(stats.ecoScoreAvg) || 75));
    const hazardsTotal = Math.max(0, Number(stats.hazardsTotal) || 0);
    const hazardsDetected = Math.max(0, Number(stats.hazardsDetected) || 0);
    const hazardSuccessRate = hazardsTotal > 0 ? (hazardsDetected / hazardsTotal) * 100 : 90;
    const violations = Math.max(0, Number(stats.violationsCount) || 0);

    // Weighted Formula:
    // Reaction: 25%, Safe Distance: 30%, Hazard Perception: 25%, Eco: 20% - Penalties
    let composite = (reactionScore * 0.25) +
                    (safeDistanceAdherence * 0.30) +
                    (hazardSuccessRate * 0.25) +
                    (ecoAvg * 0.20) -
                    (violations * 4.5);

    composite = Math.max(10, Math.min(100, Math.round(composite)));

    let ratingTitle = 'راننده نیازمند تمرین و آموزش تدافعی';
    let ratingColor = '#ff3366';
    let gradeLetter = 'C';

    if (composite >= 90) {
      ratingTitle = 'راننده فوق‌حرفه‌ای و تدافعی (Master Defensive Driver)';
      ratingColor = '#00ff88';
      gradeLetter = 'A+';
    } else if (composite >= 78) {
      ratingTitle = 'راننده هوشیار و محتاط (Competent Driver)';
      ratingColor = '#00e5ff';
      gradeLetter = 'A';
    } else if (composite >= 65) {
      ratingTitle = 'راننده متوسط شهری (Average Driver)';
      ratingColor = '#ffcc00';
      gradeLetter = 'B';
    }

    return {
      safetyScore: composite,
      gradeLetter,
      ratingTitle,
      ratingColor,
      avgReactionMs,
      reactionScore,
      safeDistanceAdherence,
      ecoAvg,
      hazardSuccessRate: Math.round(hazardSuccessRate),
      hazardsTotal,
      hazardsDetected,
      violationsCount: violations
    };
  }

  // -------------------------------------------------------------
  // DRIFT, STUNT JUMP, RACE STANDINGS, GHOST/TIME-LOOP & PARKING
  // -------------------------------------------------------------

  function computeDriftTick(speedKmh, absAngleRad, durationSec, deltaSec) {
    const spd = Math.max(0, Number(speedKmh) || 0);
    const angleDeg = Math.min(55, Math.abs(Number(absAngleRad) || 0) * (180 / Math.PI));
    const dt = Math.max(0, Number(deltaSec) || 0);
    const dur = Math.max(0, Number(durationSec) || 0);

    if (spd < 65 || angleDeg < 7 || dt <= 0) {
      return { active: false, pointsDelta: 0, multiplier: 1, angleDeg: Math.round(angleDeg), distMeters: 0 };
    }

    const multiplier = Math.min(5, Number((1 + Math.min(4, dur * 0.45 + (angleDeg / 45) * 0.8)).toFixed(2)));
    const baseRate = (spd / 100) * (angleDeg * 1.45);
    const pointsDelta = Math.round(baseRate * multiplier * dt * 10);
    const distMeters = (spd / 3.6) * dt;

    return {
      active: true,
      pointsDelta,
      multiplier,
      angleDeg: Math.round(angleDeg),
      distMeters
    };
  }

  function computeJumpBonus(airTimeSec, speedKmh) {
    const air = Math.max(0, Number(airTimeSec) || 0);
    const spd = Math.max(0, Number(speedKmh) || 0);
    const distanceMeters = Math.round((spd / 3.6) * air);
    const bonusPoints = Math.round(distanceMeters * 6 + air * 180);
    const bonusCoins = Math.max(3, Math.round(distanceMeters / 12));
    return {
      distanceMeters,
      bonusPoints,
      bonusCoins,
      tier: distanceMeters >= 75 ? 'MEGA JUMP' : (distanceMeters >= 45 ? 'LONG JUMP' : 'AIR JUMP')
    };
  }

  function computeRaceStandings(playerDist, rivals = []) {
    const list = [{ id: 'player', name: 'شما', dist: Number(playerDist) || 0, isPlayer: true }];
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i];
      list.push({ id: r.id || `r${i}`, name: r.name || `Rival ${i + 1}`, dist: Number(r.dist) || 0, isPlayer: false });
    }
    list.sort((a, b) => b.dist - a.dist);
    const playerRank = list.findIndex(item => item.isPlayer) + 1;
    return {
      rank: playerRank,
      total: list.length,
      order: list
    };
  }

  function sampleGhostFrame(frames, elapsedSec) {
    if (!Array.isArray(frames) || frames.length === 0) return null;
    const t = Math.max(0, Number(elapsedSec) || 0);
    if (t <= frames[0].t) return Object.assign({}, frames[0]);
    const last = frames[frames.length - 1];
    if (t >= last.t) return Object.assign({}, last);

    // Binary search for fast O(log n) lookup
    let lo = 0;
    let hi = frames.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (frames[mid].t <= t) lo = mid;
      else hi = mid;
    }

    const a = frames[lo];
    const b = frames[hi];
    const span = Math.max(0.0001, b.t - a.t);
    const alpha = Math.max(0, Math.min(1, (t - a.t) / span));

    return {
      t,
      x: a.x + (b.x - a.x) * alpha,
      y: a.y + (b.y - a.y) * alpha,
      angle: a.angle + (b.angle - a.angle) * alpha,
      dist: (a.dist || 0) + ((b.dist || 0) - (a.dist || 0)) * alpha,
      laneNorm: (a.laneNorm || 0.5) + ((b.laneNorm || 0.5) - (a.laneNorm || 0.5)) * alpha,
      deployed: Boolean(a.deployed || (alpha > 0.5 && b.deployed)),
      switchPressed: Boolean(a.switchPressed || (alpha > 0.5 && b.switchPressed))
    };
  }

  function evaluateParkingScore(carCenter, bayRect, angleRad, speedAbs, bumpCount = 0) {
    const dx = Math.abs((carCenter.x || 0) - (bayRect.cx || 0));
    const dy = Math.abs((carCenter.y || 0) - (bayRect.cy || 0));
    const maxDx = Math.max(1, (bayRect.w || 64) * 0.45);
    const maxDy = Math.max(1, (bayRect.h || 110) * 0.45);

    const posScoreX = Math.max(0, 1 - dx / maxDx);
    const posScoreY = Math.max(0, 1 - dy / maxDy);
    const inside = dx <= maxDx * 0.65 && dy <= maxDy * 0.65;

    // Normalize angle deviation from vertical (0 or PI)
    let normAngle = Math.abs(Number(angleRad) || 0) % Math.PI;
    if (normAngle > Math.PI * 0.5) normAngle = Math.PI - normAngle;
    const angleDeg = normAngle * (180 / Math.PI);
    const angleScore = Math.max(0, 1 - angleDeg / 25);

    const rawAlignment = Math.round(((posScoreX * 0.42 + posScoreY * 0.38 + angleScore * 0.20) * 100));
    const finalScore = Math.max(0, Math.min(100, rawAlignment - (Number(bumpCount) || 0) * 15));
    const parked = inside && angleDeg <= 14 && Math.abs(Number(speedAbs) || 0) < 12;

    return {
      inside,
      parked,
      alignmentPct: rawAlignment,
      finalScore,
      angleDeg: Number(angleDeg.toFixed(1))
    };
  }

  return {
    clampDelta,
    toFrameScale,
    computeTelemetry,
    computeHeatLevel,
    checkBoxOverlap,
    isNearMiss,
    findAlphaBounds,
    computeStoppingDistance,
    computeSafeDistanceThreshold,
    computeEcoTelemetry,
    evaluateDriverSafetyGrade,
    computeDriftTick,
    computeJumpBonus,
    computeRaceStandings,
    sampleGhostFrame,
    evaluateParkingScore
  };
});
