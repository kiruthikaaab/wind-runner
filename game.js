(() => {
  'use strict';

  // =========================================================================
  // 1. Canvas Setup & Configuration
  // =========================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const CONFIG = {
    width: canvas.width,
    height: canvas.height,
    gravity: 1500,
    fallGravityMultiplier: 1.45,
    maxFallSpeed: 920,
    maxDeltaTime: 0.05,
    groundHeight: 72,
    player: {
      width: 36,
      height: 48,
      maxSpeed: 330,
      groundAccel: 2600,
      groundDecel: 2400,
      airAccel: 1700,
      airDecel: 550,
      jumpForce: 610,
      jumpCutMultiplier: 0.48,
      jumpWindImpulseX: 110,
      jumpWindBoostY: 95,
      coyoteTime: 0.12,
      jumpBufferTime: 0.12,
      startX: 100,
      startY: 360,
    },
    wind: {
      horizontalAccel: 520,
      upwardAccel: 2050,
      groundFactor: 0.5,
      airDrag: 1.6,
      groundDrag: 2.2,
      maxWindSpeedX: 460,
      maxUpwardSpeed: 440,
      transitionRate: 4.5,
      particleCount: 28,
    },
  };

  const WIND_DIRECTIONS = {
    left: { label: 'LEFT', arrow: '←', ax: -1, ay: 0, color: '#38bdf8' },
    neutral: { label: 'NEUTRAL', arrow: '•', ax: 0, ay: 0, color: '#cbd5e1' },
    right: { label: 'RIGHT', arrow: '→', ax: 1, ay: 0, color: '#38bdf8' },
    up: { label: 'UPWARD', arrow: '↑', ax: 0, ay: -1, color: '#34d399' },
  };

  // =========================================================================
  // 2. Game State, Level Definitions & World Entities
  // =========================================================================
  const keys = {
    left: false,
    right: false,
    jump: false,
    jumpPressed: false,
  };

  const ground = {
    x: 0,
    y: CONFIG.height - CONFIG.groundHeight,
    width: CONFIG.width,
    height: CONFIG.groundHeight,
  };

  const LEVELS = [
    {
      name: 'Level 1 · Wind Basics',
      timeLimit: 75,
      startX: 100,
      startY: 340,
      hasHazardGround: false,
      createPlatforms: () => [
        { type: 'static', x: 70, y: 405, width: 210, height: 22, dx: 0, dy: 0 },
        { type: 'static', x: 355, y: 365, width: 215, height: 22, dx: 0, dy: 0 },
        {
          type: 'moving',
          x: 590,
          y: 315,
          width: 175,
          height: 22,
          speed: 58,
          path: [
            { x: 560, y: 315 },
            { x: 720, y: 315 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 590,
          prevY: 315,
        },
        {
          type: 'moving',
          x: 310,
          y: 255,
          width: 185,
          height: 22,
          speed: 52,
          path: [
            { x: 310, y: 270 },
            { x: 310, y: 185 },
          ],
          targetIndex: 0,
          dx: 0,
          dy: 0,
          prevX: 310,
          prevY: 255,
        },
        { type: 'finish', x: 735, y: 175, width: 175, height: 24, dx: 0, dy: 0 },
      ],
      tutorialSigns: [
        { x: 175, y: 360, text: 'Try Right Wind [3] →' },
        { x: 650, y: 270, text: 'Ride or Upward Wind [4] ↑' },
        { x: 402, y: 145, text: '← Reach Finish [3] →' },
      ],
      createCheckpoints: () => [],
      windZones: [],
      createCollectibles: () => [
        { id: 'l1-s1', type: 'star', x: 175, y: 368, radius: 13, value: 10, collected: false, phase: 0.0 },
        { id: 'l1-s2', type: 'star', x: 420, y: 325, radius: 13, value: 10, collected: false, phase: 1.1 },
        { id: 'l1-s3', type: 'star', x: 510, y: 325, radius: 13, value: 10, collected: false, phase: 2.0 },
        { id: 'l1-s4', type: 'star', x: 675, y: 270, radius: 13, value: 10, collected: false, phase: 3.1 },
        { id: 'l1-s5', type: 'star', x: 402, y: 135, radius: 13, value: 10, collected: false, phase: 4.2 },
        { id: 'l1-c1', type: 'crystal', x: 465, y: 290, radius: 15, value: 25, collected: false, phase: 0.6 },
        { id: 'l1-c2', type: 'crystal', x: 245, y: 220, radius: 15, value: 25, collected: false, phase: 2.3 },
        { id: 'l1-c3', type: 'crystal', x: 822, y: 132, radius: 15, value: 25, collected: false, phase: 3.9 },
      ],
    },
    {
      name: 'Level 2 · Wind Challenge',
      timeLimit: 70,
      startX: 52,
      startY: 350,
      hasHazardGround: false,
      createPlatforms: () => [
        // Narrow static start & checkpoint platforms
        { type: 'static', x: 30, y: 405, width: 96, height: 20, dx: 0, dy: 0 },
        { type: 'static', x: 410, y: 340, width: 108, height: 20, dx: 0, dy: 0 },
        // Faster horizontal & vertical moving narrow platforms
        {
          type: 'moving',
          x: 180,
          y: 375,
          width: 92,
          height: 20,
          speed: 108,
          path: [
            { x: 155, y: 375 },
            { x: 300, y: 375 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 180,
          prevY: 375,
        },
        {
          type: 'moving',
          x: 560,
          y: 320,
          width: 88,
          height: 20,
          speed: 112,
          path: [
            { x: 560, y: 345 },
            { x: 560, y: 195 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 560,
          prevY: 320,
        },
        {
          type: 'moving',
          x: 685,
          y: 235,
          width: 86,
          height: 20,
          speed: 118,
          path: [
            { x: 660, y: 265 },
            { x: 750, y: 175 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 685,
          prevY: 235,
        },
        // Narrow finish platform
        { type: 'finish', x: 825, y: 175, width: 110, height: 22, dx: 0, dy: 0 },
      ],
      tutorialSigns: [
        { x: 464, y: 280, text: 'Checkpoint!' },
      ],
      createCheckpoints: () => [
        { id: 'cp1', x: 464, y: 340, active: false },
      ],
      // Competing wind zones (push opposite/perpendicular to player wind)
      windZones: [
        { x: 165, y: 190, width: 185, height: 250, fx: -360, fy: 0, label: '← GUST' },
        { x: 550, y: 100, width: 160, height: 270, fx: 0, fy: 620, label: '↓ DOWNDRAFT' },
      ],
      createCollectibles: () => [
        { id: 'l2-s1', type: 'star', x: 245, y: 330, radius: 12, value: 10, collected: false, phase: 0.2 },
        { id: 'l2-s2', type: 'star', x: 350, y: 300, radius: 12, value: 10, collected: false, phase: 1.0 },
        { id: 'l2-s3', type: 'star', x: 464, y: 302, radius: 12, value: 10, collected: false, phase: 1.8 },
        { id: 'l2-s4', type: 'star', x: 604, y: 210, radius: 12, value: 10, collected: false, phase: 2.7 },
        { id: 'l2-s5', type: 'star', x: 755, y: 145, radius: 12, value: 10, collected: false, phase: 3.5 },
        { id: 'l2-c1', type: 'crystal', x: 265, y: 250, radius: 14, value: 25, collected: false, phase: 0.8 },
        { id: 'l2-c2', type: 'crystal', x: 604, y: 135, radius: 14, value: 25, collected: false, phase: 2.4 },
        { id: 'l2-c3', type: 'crystal', x: 880, y: 132, radius: 14, value: 25, collected: false, phase: 4.0 },
      ],
    },
    {
      name: 'Level 3 · Sky Adventure',
      timeLimit: 75,
      startX: 52,
      startY: 380,
      hasHazardGround: false,
      createPlatforms: () => [
        // Starter ledge
        { type: 'static', x: 25, y: 428, width: 105, height: 20, dx: 0, dy: 0 },
        // Vertical climbing ledges & tall elevator platforms
        {
          type: 'moving',
          x: 195,
          y: 350,
          width: 82,
          height: 20,
          speed: 135,
          path: [
            { x: 195, y: 390 },
            { x: 195, y: 170 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 195,
          prevY: 350,
        },
        { type: 'static', x: 355, y: 175, width: 96, height: 20, dx: 0, dy: 0 },
        {
          type: 'moving',
          x: 560,
          y: 290,
          width: 84,
          height: 20,
          speed: 145,
          path: [
            { x: 560, y: 395 },
            { x: 560, y: 145 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 560,
          prevY: 290,
        },
        { type: 'static', x: 700, y: 345, width: 90, height: 20, dx: 0, dy: 0 },
        // High sky finish platform
        { type: 'finish', x: 815, y: 120, width: 120, height: 22, dx: 0, dy: 0 },
      ],
      tutorialSigns: [
        { x: 403, y: 138, text: 'Checkpoint!' },
      ],
      createCheckpoints: () => [
        { id: 'l3-cp1', x: 403, y: 175, active: false },
      ],
      // Strong wind zones: powerful updrafts & upper sky jetstream
      windZones: [
        { x: 115, y: 120, width: 120, height: 320, fx: 0, fy: -1150, label: '↑↑ UPDRAFT' },
        { x: 465, y: 80, width: 220, height: 110, fx: 460, fy: -400, label: '→→ JETSTREAM' },
        { x: 710, y: 140, width: 110, height: 220, fx: 0, fy: -1250, label: '↑↑ UPDRAFT' },
      ],
      createCollectibles: () => [
        { id: 'l3-s1', type: 'star', x: 236, y: 245, radius: 12, value: 10, collected: false, phase: 0.0 },
        { id: 'l3-s2', type: 'star', x: 403, y: 140, radius: 12, value: 10, collected: false, phase: 1.0 },
        { id: 'l3-s3', type: 'star', x: 602, y: 240, radius: 12, value: 10, collected: false, phase: 2.0 },
        { id: 'l3-c1', type: 'crystal', x: 175, y: 165, radius: 14, value: 25, collected: false, phase: 0.5 },
        { id: 'l3-c2', type: 'crystal', x: 520, y: 120, radius: 14, value: 25, collected: false, phase: 1.7 },
        { id: 'l3-c3', type: 'crystal', x: 602, y: 110, radius: 14, value: 25, collected: false, phase: 2.8 },
        { id: 'l3-c4', type: 'crystal', x: 745, y: 265, radius: 14, value: 25, collected: false, phase: 3.6 },
        { id: 'l3-c5', type: 'crystal', x: 875, y: 82, radius: 14, value: 25, collected: false, phase: 4.4 },
      ],
    },
    {
      name: 'Level 4 · Storm Escape',
      timeLimit: 65,
      theme: 'storm',
      autoWind: true,
      windChangeInterval: 4.0,
      startX: 48,
      startY: 365,
      hasHazardGround: false,
      createPlatforms: () => [
        { type: 'static', x: 25, y: 415, width: 98, height: 20, dx: 0, dy: 0 },
        {
          type: 'moving',
          x: 190,
          y: 360,
          width: 90,
          height: 20,
          speed: 135,
          path: [
            { x: 170, y: 360 },
            { x: 315, y: 360 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 190,
          prevY: 360,
        },
        // Mid checkpoint platform
        { type: 'static', x: 435, y: 310, width: 106, height: 20, dx: 0, dy: 0 },
        // Unstable crumbling platform (shakes then drops, then respawns)
        {
          type: 'unstable',
          x: 310,
          y: 335,
          width: 102,
          height: 20,
          dx: 0,
          dy: 0,
          broken: false,
          shakeTimer: 0,
          respawnTimer: 0,
        },
        {
          type: 'moving',
          x: 610,
          y: 260,
          width: 92,
          height: 20,
          speed: 125,
          path: [
            { x: 610, y: 340 },
            { x: 610, y: 155 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 610,
          prevY: 260,
        },
        { type: 'static', x: 720, y: 215, width: 82, height: 20, dx: 0, dy: 0 },
        // Storm escape finish platform
        { type: 'finish', x: 825, y: 145, width: 112, height: 22, dx: 0, dy: 0 },
      ],
      tutorialSigns: [
        { x: 488, y: 250, text: 'Checkpoint!' },
      ],
      createCheckpoints: () => [
        { id: 'l4-cp1', x: 488, y: 310, active: false },
      ],
      // Moving storm hazards (patrolling lightning orbs)
      createHazards: () => [
        {
          x: 245,
          y: 270,
          radius: 15,
          speed: 130,
          path: [
            { x: 200, y: 255 },
            { x: 360, y: 320 },
          ],
          targetIndex: 1,
        },
        {
          x: 560,
          y: 210,
          radius: 15,
          speed: 145,
          path: [
            { x: 545, y: 150 },
            { x: 545, y: 365 },
          ],
          targetIndex: 1,
        },
        {
          x: 745,
          y: 165,
          radius: 14,
          speed: 120,
          path: [
            { x: 690, y: 145 },
            { x: 800, y: 145 },
          ],
          targetIndex: 1,
        },
        // Storm barrier (cycles safe -> warning -> active)
        {
          type: 'barrier',
          x: 382,
          y: 155,
          width: 14,
          height: 165,
          cycle: 4.0,
          offset: 0.4,
        },
        // Moving hazard cloud
        {
          type: 'cloud',
          x: 690,
          y: 115,
          width: 78,
          height: 30,
          speed: 85,
          path: [
            { x: 620, y: 105 },
            { x: 775, y: 105 },
          ],
          targetIndex: 1,
        },
      ],
      // Strong storm wind zones
      windZones: [
        { x: 140, y: 140, width: 145, height: 290, fx: -420, fy: -650, label: '↖ GALE' },
        { x: 575, y: 100, width: 130, height: 270, fx: 320, fy: -1150, label: '↗ STORM LIFT' },
      ],
      createCollectibles: () => [
        { id: 'l4-s1', type: 'star', x: 250, y: 320, radius: 12, value: 10, collected: false, phase: 0.1 },
        { id: 'l4-s2', type: 'star', x: 488, y: 272, radius: 12, value: 10, collected: false, phase: 1.2 },
        { id: 'l4-s3', type: 'star', x: 761, y: 175, radius: 12, value: 10, collected: false, phase: 2.3 },
        { id: 'l4-c1', type: 'crystal', x: 365, y: 235, radius: 14, value: 25, collected: false, phase: 0.7 },
        { id: 'l4-c2', type: 'crystal', x: 653, y: 135, radius: 14, value: 25, collected: false, phase: 1.9 },
        { id: 'l4-c3', type: 'crystal', x: 881, y: 102, radius: 14, value: 25, collected: false, phase: 3.4 },
      ],
    },
    {
      name: 'Level 5 · Ultimate Wind Master',
      timeLimit: 80,
      theme: 'storm',
      autoWind: true,
      windChangeInterval: 3.5,
      startX: 44,
      startY: 385,
      hasHazardGround: false,
      createPlatforms: () => [
        // Tight starter ledge
        { type: 'static', x: 20, y: 430, width: 84, height: 20, dx: 0, dy: 0 },
        // Fast horizontal shuttle
        {
          type: 'moving',
          x: 155,
          y: 385,
          width: 78,
          height: 20,
          speed: 155,
          path: [
            { x: 135, y: 385 },
            { x: 270, y: 385 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 155,
          prevY: 385,
        },
        // First vertical climb elevator
        {
          type: 'moving',
          x: 345,
          y: 310,
          width: 76,
          height: 20,
          speed: 150,
          path: [
            { x: 345, y: 360 },
            { x: 345, y: 170 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 345,
          prevY: 310,
        },
        // Checkpoint ledge
        { type: 'static', x: 455, y: 185, width: 92, height: 20, dx: 0, dy: 0 },
        // Fast diagonal vector platform
        {
          type: 'moving',
          x: 615,
          y: 295,
          width: 78,
          height: 20,
          speed: 165,
          path: [
            { x: 585, y: 340 },
            { x: 705, y: 175 },
          ],
          targetIndex: 1,
          dx: 0,
          dy: 0,
          prevX: 615,
          prevY: 295,
        },
        // Final victory finish platform
        { type: 'finish', x: 820, y: 120, width: 120, height: 22, dx: 0, dy: 0 },
      ],
      tutorialSigns: [
        { x: 501, y: 145, text: 'Checkpoint!' },
        { x: 745, y: 105, text: 'Final Vector!' },
      ],
      createCheckpoints: () => [
        { id: 'l5-cp1', x: 501, y: 185, active: false },
      ],
      createHazards: () => [
        {
          x: 205,
          y: 300,
          radius: 14,
          speed: 118,
          path: [
            { x: 150, y: 290 },
            { x: 295, y: 340 },
          ],
          targetIndex: 1,
        },
        {
          x: 420,
          y: 250,
          radius: 14,
          speed: 125,
          path: [
            { x: 425, y: 145 },
            { x: 425, y: 365 },
          ],
          targetIndex: 1,
        },
        {
          x: 625,
          y: 220,
          radius: 15,
          speed: 130,
          path: [
            { x: 565, y: 250 },
            { x: 715, y: 250 },
          ],
          targetIndex: 1,
        },
        {
          x: 785,
          y: 165,
          radius: 14,
          speed: 115,
          path: [
            { x: 765, y: 110 },
            { x: 765, y: 265 },
          ],
          targetIndex: 1,
        },
      ],
      // Final vector sequence wind zones
      windZones: [
        { x: 120, y: 170, width: 125, height: 260, fx: -400, fy: -600, label: '↖ GALE' },
        { x: 460, y: 220, width: 115, height: 200, fx: 0, fy: 680, label: '↓ DOWNDRAFT' },
        { x: 645, y: 80, width: 170, height: 240, fx: 460, fy: -1250, label: '↗ FINAL VECTOR' },
      ],
      createCollectibles: () => [
        { id: 'l5-s1', type: 'star', x: 215, y: 345, radius: 12, value: 10, collected: false, phase: 0.0 },
        { id: 'l5-s2', type: 'star', x: 383, y: 255, radius: 12, value: 10, collected: false, phase: 1.0 },
        { id: 'l5-s3', type: 'star', x: 501, y: 145, radius: 12, value: 10, collected: false, phase: 2.0 },
        { id: 'l5-c1', type: 'crystal', x: 310, y: 210, radius: 14, value: 25, collected: false, phase: 0.6 },
        { id: 'l5-c2', type: 'crystal', x: 600, y: 160, radius: 14, value: 25, collected: false, phase: 1.8 },
        { id: 'l5-c3', type: 'crystal', x: 725, y: 125, radius: 14, value: 25, collected: false, phase: 2.9 },
        { id: 'l5-c4', type: 'crystal', x: 880, y: 80, radius: 14, value: 25, collected: false, phase: 3.9 },
      ],
    },
  ];

  let currentLevelIndex = 0;
  let platforms = [];
  let tutorialSigns = [];
  let checkpoints = [];
  let hazards = [];
  let windZones = [];
  let autoWindTimer = 0;
  let respawnPos = { x: CONFIG.player.startX, y: CONFIG.player.startY };

  const clouds = [
    { x: 110, y: 90, radius: 28, speed: 14 },
    { x: 390, y: 65, radius: 34, speed: 10 },
    { x: 680, y: 110, radius: 26, speed: 18 },
    { x: 860, y: 72, radius: 30, speed: 12 },
  ];

  const windState = {
    direction: 'neutral',
    currentX: 0,
    currentY: 0,
    targetX: 0,
    targetY: 0,
  };

  const windButtons = Array.from(document.querySelectorAll('.wind-btn'));

  const windParticles = Array.from({ length: CONFIG.wind.particleCount }, () => ({
    x: Math.random() * CONFIG.width,
    y: Math.random() * (CONFIG.height - CONFIG.groundHeight),
    length: 22 + Math.random() * 28,
    speed: 200 + Math.random() * 160,
    alpha: 0.22 + Math.random() * 0.42,
    width: 1.5 + Math.random() * 1.5,
    phase: Math.random() * Math.PI * 2,
  }));

  const windArrows = Array.from({ length: 6 }, (_, i) => ({
    x: (i / 6) * CONFIG.width + 60,
    y: 95 + (i % 3) * 115,
    speed: 75 + (i % 2) * 28,
    alpha: 0.16 + (i % 3) * 0.05,
  }));

  const playerTrail = [];
  let effectTime = 0;

  const collectibles = [];
  const collectEffects = [];

  const scoreState = {
    score: 0,
    stars: 0,
    crystals: 0,
    elapsedTime: 0,
    timeRemaining: 75,
    levelComplete: false,
    gameOver: false,
  };

  function getGameStatus() {
    if (scoreState.gameOver) return 'GAME OVER';
    if (scoreState.levelComplete) {
      return currentLevelIndex >= LEVELS.length - 1 ? 'VICTORY' : 'COMPLETED';
    }
    if (isPaused) return 'PAUSED';
    return 'PLAYING';
  }

  const skyPlayer = createPlayer();

  let lastTime = 0;

  const STORAGE_KEY = 'windRunnerProgress_v1';

  const progressData = loadProgress();
  const levelBar = document.getElementById('levelBar');
  const completeOverlay = document.getElementById('completeOverlay');
  const completeTitle = document.getElementById('completeTitle');
  const completeLevelName = document.getElementById('completeLevelName');
  const statScore = document.getElementById('statScore');
  const statBest = document.getElementById('statBest');
  const statItems = document.getElementById('statItems');
  const statTime = document.getElementById('statTime');
  const btnNextLevel = document.getElementById('btnNextLevel');
  const btnReplay = document.getElementById('btnReplay');
  const btnMainMenu = document.getElementById('btnMainMenu');
  const menuOverlay = document.getElementById('menuOverlay');
  const btnPlay = document.getElementById('btnPlay');
  const btnLevelSelect = document.getElementById('btnLevelSelect');
  const btnInstructions = document.getElementById('btnInstructions');
  const btnSoundToggle = document.getElementById('btnSoundToggle');
  const menuMainPanel = document.getElementById('menuMainPanel');
  const menuLevelsPanel = document.getElementById('menuLevelsPanel');
  const menuInstructionsPanel = document.getElementById('menuInstructionsPanel');
  const menuLevelGrid = document.getElementById('menuLevelGrid');
  const btnBackFromLevels = document.getElementById('btnBackFromLevels');
  const btnBackFromInstructions = document.getElementById('btnBackFromInstructions');
  const btnPause = document.getElementById('btnPause');
  const btnHudSound = document.getElementById('btnHudSound');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const btnResume = document.getElementById('btnResume');
  const btnPauseRestart = document.getElementById('btnPauseRestart');
  const btnPauseMenu = document.getElementById('btnPauseMenu');

  let isPaused = false;

  function setPaused(paused) {
    if (scoreState.levelComplete || scoreState.gameOver) return;
    if (menuOverlay && !menuOverlay.classList.contains('hidden')) return;
    isPaused = paused;
    if (pauseOverlay) pauseOverlay.classList.toggle('hidden', !paused);
    if (btnPause) btnPause.textContent = paused ? '▶' : '⏸';
  }

  let soundEnabled = true;
  let audioCtx = null;
  let musicTimer = null;
  let musicStep = 0;

  const MUSIC_NOTES = [523.25, 659.25, 783.99, 659.25, 493.88, 587.33, 659.25, 392.0];

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function startMusic() {
    if (musicTimer || !soundEnabled) return;
    musicTimer = setInterval(() => {
      if (!soundEnabled || isPaused || scoreState.gameOver || scoreState.levelComplete) return;
      if (menuOverlay && !menuOverlay.classList.contains('hidden')) return;
      const note = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
      musicStep += 1;
      playTone(note, 0.34, 'sine', 0.025);
    }, 380);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    updateSoundButton();
    if (soundEnabled) {
      ensureAudio();
      playTone(520, 0.08, 'sine', 0.08);
      startMusic();
    } else {
      stopMusic();
    }
  }

  function playTone(freq, duration = 0.08, type = 'sine', gain = 0.08) {
    if (!soundEnabled) return;
    try {
      const ctxAudio = ensureAudio();
      if (!ctxAudio) return;
      const osc = ctxAudio.createOscillator();
      const g = ctxAudio.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain, ctxAudio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctxAudio.currentTime + duration);
      osc.connect(g);
      g.connect(ctxAudio.destination);
      osc.start();
      osc.stop(ctxAudio.currentTime + duration);
    } catch (_) {
      // Ignore audio autoplay restrictions
    }
  }

  function updateSoundButton() {
    if (btnSoundToggle) {
      btnSoundToggle.textContent = soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
    }
    if (btnHudSound) {
      btnHudSound.textContent = soundEnabled ? '🔊' : '🔇';
    }
  }

  function showMenuPanel(panel) {
    if (!menuMainPanel || !menuLevelsPanel || !menuInstructionsPanel) return;
    menuMainPanel.classList.toggle('hidden', panel !== 'main');
    menuLevelsPanel.classList.toggle('hidden', panel !== 'levels');
    menuInstructionsPanel.classList.toggle('hidden', panel !== 'instructions');
    if (panel === 'levels') renderMenuLevels();
  }

  function renderMenuLevels() {
    if (!menuLevelGrid) return;
    menuLevelGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const unlocked = idx < progressData.unlockedLevel;
      const best = progressData.bestScores[idx];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-level-item';
      btn.disabled = !unlocked;
      btn.innerHTML = `<span>${unlocked ? '' : '🔒 '}${lvl.name}</span><span>${unlocked && best > 0 ? `Best: ${best}` : unlocked ? 'Play' : 'Locked'}</span>`;
      btn.addEventListener('click', () => {
        if (unlocked) {
          loadLevel(idx);
          canvas.focus();
        }
      });
      menuLevelGrid.appendChild(btn);
    });
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedLevel) || 1)),
          bestScores: Array.from({ length: LEVELS.length }, (_, i) =>
            Number(parsed.bestScores && parsed.bestScores[i]) || 0
          ),
        };
      }
    } catch (_) {
      // Fallback to default progress if storage is unavailable
    }
    return {
      unlockedLevel: 1,
      bestScores: Array(LEVELS.length).fill(0),
    };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progressData));
    } catch (_) {
      // Ignore storage quota/privacy errors
    }
  }

  function renderLevelBar() {
    if (!levelBar) return;
    levelBar.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-btn';
      const unlocked = idx < progressData.unlockedLevel;
      if (idx === currentLevelIndex) btn.classList.add('active');
      btn.disabled = !unlocked;
      const best = progressData.bestScores[idx];
      btn.textContent = unlocked
        ? `L${idx + 1}${best > 0 ? ` · ${best}` : ''}`
        : `🔒 L${idx + 1}`;
      btn.title = unlocked
        ? `${lvl.name}${best > 0 ? ` (Best: ${best})` : ''}`
        : `Complete Level ${idx} to unlock`;
      btn.addEventListener('click', () => {
        if (unlocked) {
          loadLevel(idx);
          canvas.focus();
        }
      });
      levelBar.appendChild(btn);
    });
  }

  function completeCurrentLevel() {
    if (scoreState.levelComplete) return;
    scoreState.levelComplete = true;

    // Save best score for current level
    if (scoreState.score > progressData.bestScores[currentLevelIndex]) {
      progressData.bestScores[currentLevelIndex] = scoreState.score;
    }

    // Unlock the next level
    if (currentLevelIndex + 1 < LEVELS.length) {
      progressData.unlockedLevel = Math.max(
        progressData.unlockedLevel,
        currentLevelIndex + 2
      );
    }

    saveProgress();
    renderLevelBar();
    playTone(587, 0.12, 'triangle', 0.1);
    setTimeout(() => playTone(880, 0.22, 'triangle', 0.1), 110);
    showCompleteOverlay();
  }

  function showCompleteOverlay() {
    if (!completeOverlay) return;
    const isLast = currentLevelIndex >= LEVELS.length - 1;
    completeTitle.textContent = isLast ? 'Game Complete!' : 'Level Complete!';
    completeLevelName.textContent = LEVELS[currentLevelIndex].name;
    statScore.textContent = String(scoreState.score);
    statBest.textContent = String(progressData.bestScores[currentLevelIndex]);
    statItems.textContent = `${scoreState.stars + scoreState.crystals}/${collectibles.length}`;
    statTime.textContent = formatTime(scoreState.elapsedTime);
    btnNextLevel.style.display = isLast ? 'none' : 'inline-block';
    completeOverlay.classList.remove('hidden');
  }

  function hideOverlays() {
    isPaused = false;
    if (completeOverlay) completeOverlay.classList.add('hidden');
    if (menuOverlay) menuOverlay.classList.add('hidden');
    if (pauseOverlay) pauseOverlay.classList.add('hidden');
    if (btnPause) btnPause.textContent = '⏸';
  }

  function showMainMenu() {
    isPaused = false;
    if (completeOverlay) completeOverlay.classList.add('hidden');
    if (pauseOverlay) pauseOverlay.classList.add('hidden');
    if (menuOverlay) menuOverlay.classList.remove('hidden');
    showMenuPanel('main');
    updateSoundButton();
  }

  function loadLevel(index) {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
    if (clamped >= progressData.unlockedLevel) return;
    currentLevelIndex = clamped;
    const lvl = LEVELS[currentLevelIndex];
    platforms = lvl.createPlatforms();
    tutorialSigns = lvl.tutorialSigns;
    checkpoints = lvl.createCheckpoints();
    hazards = lvl.createHazards ? lvl.createHazards() : [];
    windZones = lvl.windZones;
    autoWindTimer = lvl.windChangeInterval || 0;
    respawnPos = { x: lvl.startX, y: lvl.startY };

    const fresh = lvl.createCollectibles();
    collectibles.length = 0;
    collectibles.push(...fresh);

    playerTrail.length = 0;
    collectEffects.length = 0;
    scoreState.score = 0;
    scoreState.stars = 0;
    scoreState.crystals = 0;
    scoreState.elapsedTime = 0;
    scoreState.timeRemaining = lvl.timeLimit || 75;
    scoreState.levelComplete = false;
    scoreState.gameOver = false;

    Object.assign(skyPlayer, createPlayer(), { x: lvl.startX, y: lvl.startY });
    setWindDirection('neutral');
    hideOverlays();
    renderLevelBar();
    startMusic();
  }

  function setWindDirection(dir) {
    if (!WIND_DIRECTIONS[dir]) return;
    windState.direction = dir;
    windState.targetX = WIND_DIRECTIONS[dir].ax;
    windState.targetY = WIND_DIRECTIONS[dir].ay;
    for (const btn of windButtons) {
      btn.classList.toggle('active', btn.dataset.wind === dir);
    }
    if (dir !== 'neutral') {
      playTone(dir === 'up' ? 440 : 300, 0.12, 'triangle', 0.045);
    }
  }

  function createPlayer() {
    return {
      x: CONFIG.player.startX,
      y: CONFIG.player.startY,
      width: CONFIG.player.width,
      height: CONFIG.player.height,
      vx: 0,
      vy: 0,
      grounded: false,
      standingPlatform: null,
      facing: 1, // 1 = right, -1 = left
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      scaleX: 1,
      scaleY: 1,
      invulnTimer: 0,
      state: 'idle', // idle | running | jumping | falling | riding
    };
  }

  function resetGame() {
    loadLevel(currentLevelIndex);
  }

  function respawnAtCheckpoint(reason = 'RESPAWN') {
    Object.assign(skyPlayer, createPlayer(), {
      x: respawnPos.x,
      y: respawnPos.y,
      invulnTimer: 1.0,
    });
    playerTrail.length = 0;
    collectEffects.push({
      x: respawnPos.x + skyPlayer.width / 2,
      y: respawnPos.y,
      color: '#38bdf8',
      text: reason,
      life: 0.75,
      maxLife: 0.75,
    });
  }

  // =========================================================================
  // 3. Input Handling
  // =========================================================================
  function setupInput() {
    window.addEventListener('keydown', (event) => {
      const code = event.code;

      if (code === 'ArrowLeft' || code === 'KeyA') keys.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') keys.right = true;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        event.preventDefault();
        if (!keys.jump) keys.jumpPressed = true;
        keys.jump = true;
      }
      if (code === 'KeyP' || code === 'Escape') setPaused(!isPaused);
      if (code === 'KeyR') {
        resetGame();
        return;
      }
      if (isPaused) return;
      if (code === 'KeyC') respawnAtCheckpoint();
      if (code === 'KeyN' && scoreState.levelComplete) loadLevel(currentLevelIndex + 1);
      if (code === 'Enter' && scoreState.levelComplete) loadLevel(currentLevelIndex + 1);
      if (code === 'BracketRight') loadLevel(currentLevelIndex + 1);
      if (code === 'BracketLeft') loadLevel(currentLevelIndex - 1);
      if (code === 'Digit1') setWindDirection('left');
      if (code === 'Digit2') setWindDirection('neutral');
      if (code === 'Digit3') setWindDirection('right');
      if (code === 'Digit4') setWindDirection('up');
    });

    for (const btn of windButtons) {
      btn.addEventListener('click', () => {
        setWindDirection(btn.dataset.wind);
        canvas.focus();
      });
    }

    if (btnNextLevel) {
      btnNextLevel.addEventListener('click', () => {
        loadLevel(currentLevelIndex + 1);
        canvas.focus();
      });
    }
    if (btnReplay) {
      btnReplay.addEventListener('click', () => {
        loadLevel(currentLevelIndex);
        canvas.focus();
      });
    }
    if (btnMainMenu) {
      btnMainMenu.addEventListener('click', () => {
        showMainMenu();
      });
    }
    if (btnPlay) {
      btnPlay.addEventListener('click', () => {
        loadLevel(Math.min(currentLevelIndex, progressData.unlockedLevel - 1));
        canvas.focus();
      });
    }
    if (btnLevelSelect) {
      btnLevelSelect.addEventListener('click', () => showMenuPanel('levels'));
    }
    if (btnInstructions) {
      btnInstructions.addEventListener('click', () => showMenuPanel('instructions'));
    }
    if (btnBackFromLevels) {
      btnBackFromLevels.addEventListener('click', () => showMenuPanel('main'));
    }
    if (btnBackFromInstructions) {
      btnBackFromInstructions.addEventListener('click', () => showMenuPanel('main'));
    }
    if (btnSoundToggle) {
      btnSoundToggle.addEventListener('click', toggleSound);
    }
    if (btnHudSound) {
      btnHudSound.addEventListener('click', () => {
        toggleSound();
        canvas.focus();
      });
    }
    if (btnPause) {
      btnPause.addEventListener('click', () => setPaused(!isPaused));
    }
    if (btnResume) {
      btnResume.addEventListener('click', () => {
        setPaused(false);
        canvas.focus();
      });
    }
    if (btnPauseRestart) {
      btnPauseRestart.addEventListener('click', () => {
        loadLevel(currentLevelIndex);
        canvas.focus();
      });
    }
    if (btnPauseMenu) {
      btnPauseMenu.addEventListener('click', () => showMainMenu());
    }

    // Mobile / touch controls
    const bindHoldButton = (id, onDown, onUp) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        onDown();
      });
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointerleave', onUp);
      el.addEventListener('pointercancel', onUp);
    };

    bindHoldButton(
      'touchLeft',
      () => { keys.left = true; },
      () => { keys.left = false; }
    );
    bindHoldButton(
      'touchRight',
      () => { keys.right = true; },
      () => { keys.right = false; }
    );
    bindHoldButton(
      'touchJump',
      () => {
        if (!keys.jump) keys.jumpPressed = true;
        keys.jump = true;
      },
      () => { keys.jump = false; }
    );

    window.addEventListener('keyup', (event) => {
      const code = event.code;

      if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') keys.jump = false;
    });
  }

  // =========================================================================
  // 4. Update & Physics Functions
  // =========================================================================
  function updateWind(dt) {
    // Auto-changing winds in storm levels
    const lvl = LEVELS[currentLevelIndex];
    if (lvl && lvl.autoWind && !scoreState.levelComplete) {
      autoWindTimer -= dt;
      if (autoWindTimer <= 0) {
        autoWindTimer = lvl.windChangeInterval || 4.0;
        const order = ['left', 'up', 'right', 'neutral'];
        const nextIdx = (order.indexOf(windState.direction) + 1) % order.length;
        setWindDirection(order[nextIdx]);
      }
    }

    // Smoothly transition current wind vector toward target direction
    const step = CONFIG.wind.transitionRate * dt;
    windState.currentX = moveToward(windState.currentX, windState.targetX, step);
    windState.currentY = moveToward(windState.currentY, windState.targetY, step);
  }

  function updateClouds(dt) {
    const windBoost = windState.currentX * 55;
    for (const cloud of clouds) {
      cloud.x += (cloud.speed + windBoost) * dt;
      if (cloud.x - cloud.radius * 2 > CONFIG.width) {
        cloud.x = -cloud.radius * 2;
      } else if (cloud.x + cloud.radius * 2 < 0) {
        cloud.x = CONFIG.width + cloud.radius * 2;
      }
    }
  }

  function updateWindParticles(dt) {
    effectTime += dt;
    const mag = Math.hypot(windState.currentX, windState.currentY);
    if (mag < 0.04) {
      playerTrail.length = 0;
      return;
    }

    const maxH = CONFIG.height - CONFIG.groundHeight;
    for (const pt of windParticles) {
      pt.x += windState.currentX * pt.speed * dt;
      pt.y += windState.currentY * pt.speed * dt;

      if (pt.x > CONFIG.width + pt.length) pt.x = -pt.length;
      if (pt.x < -pt.length) pt.x = CONFIG.width + pt.length;
      if (pt.y < -pt.length) pt.y = maxH + pt.length;
      if (pt.y > maxH + pt.length) pt.y = -pt.length;
    }

    for (const arr of windArrows) {
      arr.x += windState.currentX * arr.speed * dt;
      arr.y += windState.currentY * arr.speed * dt;
      if (arr.x > CONFIG.width + 40) arr.x = -40;
      if (arr.x < -40) arr.x = CONFIG.width + 40;
      if (arr.y < 40) arr.y = maxH - 20;
      if (arr.y > maxH - 10) arr.y = 50;
    }

    // Record player airflow trail
    const speed = Math.hypot(skyPlayer.vx, skyPlayer.vy);
    if (speed > 45 || !skyPlayer.grounded) {
      playerTrail.push({
        x: skyPlayer.x + skyPlayer.width / 2,
        y: skyPlayer.y + skyPlayer.height / 2,
        life: 0.28,
      });
    }
    for (let i = playerTrail.length - 1; i >= 0; i--) {
      playerTrail[i].life -= dt;
      if (playerTrail[i].life <= 0) playerTrail.splice(i, 1);
    }
  }

  function moveToward(current, target, maxDelta) {
    if (current < target) return Math.min(current + maxDelta, target);
    if (current > target) return Math.max(current - maxDelta, target);
    return target;
  }

  function updatePlatforms(dt) {
    for (const p of platforms) {
      p.prevX = p.x;
      p.prevY = p.y;
      p.dx = 0;
      p.dy = 0;

      // Unstable crumbling platform lifecycle
      if (p.type === 'unstable') {
        if (p.broken) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) {
            p.broken = false;
            p.shakeTimer = 0;
          }
        } else if (p.shakeTimer > 0) {
          p.shakeTimer += dt;
          if (p.shakeTimer >= 0.65) {
            p.broken = true;
            p.respawnTimer = 2.8;
            if (skyPlayer.standingPlatform === p) {
              skyPlayer.standingPlatform = null;
              skyPlayer.grounded = false;
            }
          }
        }
        continue;
      }

      if (p.type !== 'moving' || !p.path || p.path.length < 2) continue;

      const target = p.path[p.targetIndex];
      const toX = target.x - p.x;
      const toY = target.y - p.y;
      const dist = Math.hypot(toX, toY);
      const step = p.speed * dt;

      if (dist <= step) {
        p.x = target.x;
        p.y = target.y;
        p.targetIndex = (p.targetIndex + 1) % p.path.length;
      } else {
        p.x += (toX / dist) * step;
        p.y += (toY / dist) * step;
      }

      p.dx = p.x - p.prevX;
      p.dy = p.y - p.prevY;
    }
  }

  function updatePlayer(dt) {
    const p = skyPlayer;
    const cfg = CONFIG.player;
    const wasGrounded = p.grounded;

    // Carry player smoothly with any horizontal/vertical moving platform
    const ridingPlatform = p.standingPlatform;
    if (ridingPlatform) {
      p.x += ridingPlatform.dx;
      p.y += ridingPlatform.dy;
    }

    // 1. Horizontal smooth movement with acceleration & deceleration
    const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const targetVx = moveDir * cfg.maxSpeed;
    const accel = p.grounded ? cfg.groundAccel : cfg.airAccel;
    const decel = p.grounded ? cfg.groundDecel : cfg.airDecel;
    const rate = moveDir !== 0 ? accel : decel;

    p.vx = moveToward(p.vx, targetVx, rate * dt);

    if (moveDir !== 0) {
      p.facing = moveDir;
    }

    // 2. Coyote time & jump buffering
    if (p.grounded) {
      p.coyoteTimer = cfg.coyoteTime;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (keys.jumpPressed) {
      p.jumpBufferTimer = cfg.jumpBufferTime;
      keys.jumpPressed = false;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      // Connect active wind direction to jump height, distance & trajectory
      const windBoostY = Math.max(0, -windState.currentY) * cfg.jumpWindBoostY;
      p.vy = -(cfg.jumpForce + windBoostY);
      p.vx += windState.currentX * cfg.jumpWindImpulseX;
      p.vx = Math.max(-CONFIG.wind.maxWindSpeedX, Math.min(CONFIG.wind.maxWindSpeedX, p.vx));

      p.grounded = false;
      p.standingPlatform = null;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.scaleX = 0.82;
      p.scaleY = 1.22;
      playTone(320, 0.09, 'sine', 0.06);
      setTimeout(() => playTone(510, 0.09, 'sine', 0.05), 40);
    }

    // Variable jump height: releasing jump early cuts upward velocity
    if (!keys.jump && p.vy < 0) {
      const cutFactor = windState.currentY < -0.1 ? 0.65 : cfg.jumpCutMultiplier;
      p.vy *= Math.pow(cutFactor, dt * 15);
    }

    // 3. Apply gravity, smoothed wind acceleration, competing wind zones, resistance & limits
    const wCfg = CONFIG.wind;
    const groundScale = p.grounded ? wCfg.groundFactor : 1;
    let windAccelX = windState.currentX * wCfg.horizontalAccel * groundScale;
    let windAccelY = windState.currentY * wCfg.upwardAccel;

    // Competing wind zones (e.g. Level 2 gusts & downdrafts)
    const pCx = p.x + p.width / 2;
    const pCy = p.y + p.height / 2;
    for (const z of windZones) {
      if (pCx >= z.x && pCx <= z.x + z.width && pCy >= z.y && pCy <= z.y + z.height) {
        windAccelX += z.fx * groundScale;
        windAccelY += z.fy;
      }
    }

    // Wind acceleration
    p.vx += windAccelX * dt;

    // Wind/air resistance (prevents runaway speed while keeping input responsive)
    const drag = p.grounded ? wCfg.groundDrag : wCfg.airDrag;
    const hasWindX = Math.abs(windState.currentX) > 0.01;
    if (hasWindX && Math.abs(p.vx) > cfg.maxSpeed * 0.5) {
      p.vx -= p.vx * drag * dt * 0.45;
    }

    // Clamp horizontal velocity within predictable limits
    p.vx = Math.max(-wCfg.maxWindSpeedX, Math.min(wCfg.maxWindSpeedX, p.vx));

    const gravity = p.vy > 0 ? CONFIG.gravity * CONFIG.fallGravityMultiplier : CONFIG.gravity;
    p.vy += (gravity + windAccelY) * dt;

    // Vertical resistance & velocity limits for upward wind
    if (windState.currentY < -0.01 && p.vy < 0) {
      p.vy -= p.vy * wCfg.airDrag * dt * 0.35;
    }
    p.vy = Math.max(-wCfg.maxUpwardSpeed, Math.min(CONFIG.maxFallSpeed, p.vy));

    // 4. Integrate position and resolve collisions
    p.x += p.vx * dt;

    const prevBottom = p.y + p.height;
    p.y += p.vy * dt;
    p.grounded = false;
    p.standingPlatform = null;

    resolvePlatformCollisions(prevBottom, ridingPlatform);
    resolveGroundCollision();
    enforceBoundaries();

    // 5. Landing squash feedback
    if (!wasGrounded && p.grounded) {
      p.scaleX = 1.22;
      p.scaleY = 0.78;
      playTone(135, 0.07, 'triangle', 0.05);
    }

    // Ease squash & stretch back to normal & tick invulnerability
    p.scaleX = moveToward(p.scaleX, 1, dt * 5.5);
    p.scaleY = moveToward(p.scaleY, 1, dt * 5.5);
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

    // 6. Track movement state
    if (!p.grounded) {
      p.state = p.vy < 0 ? 'jumping' : 'falling';
    } else if (p.standingPlatform && p.standingPlatform.type === 'moving') {
      p.state = 'riding';
    } else if (Math.abs(p.vx) > 10) {
      p.state = 'running';
    } else {
      p.state = 'idle';
    }
  }

  function resolvePlatformCollisions(prevBottom, ridingPlatform) {
    for (const platform of platforms) {
      if (platform.type === 'unstable' && platform.broken) continue;

      const overlapsX =
        skyPlayer.x + skyPlayer.width > platform.x + 2 &&
        skyPlayer.x < platform.x + platform.width - 2;

      const isRidingThis = ridingPlatform === platform && skyPlayer.vy >= 0;
      const moveMargin = Math.abs(platform.dy || 0);
      const snapTolerance = isRidingThis ? Math.max(12, moveMargin + 10) : Math.max(8, moveMargin + 6);
      const prevTop = platform.prevY !== undefined ? platform.prevY : platform.y;
      const crossingTop =
        skyPlayer.vy >= 0 &&
        prevBottom <= prevTop + snapTolerance &&
        skyPlayer.y + skyPlayer.height >= platform.y - (isRidingThis ? 2 : 0);

      if (overlapsX && crossingTop) {
        skyPlayer.y = platform.y - skyPlayer.height;
        skyPlayer.vy = 0;
        skyPlayer.grounded = true;
        skyPlayer.standingPlatform = platform;
        if (platform.type === 'unstable' && platform.shakeTimer === 0) {
          platform.shakeTimer = 0.01;
        }
        if (platform.type === 'finish' && !scoreState.levelComplete) {
          completeCurrentLevel();
        }
        break;
      }
    }
  }

  function resolveGroundCollision() {
    if (skyPlayer.y + skyPlayer.height >= ground.y) {
      skyPlayer.y = ground.y - skyPlayer.height;
      skyPlayer.vy = 0;
      skyPlayer.grounded = true;
    }
  }

  function enforceBoundaries() {
    // Left boundary
    if (skyPlayer.x < 0) {
      skyPlayer.x = 0;
    }
    // Right boundary
    if (skyPlayer.x + skyPlayer.width > CONFIG.width) {
      skyPlayer.x = CONFIG.width - skyPlayer.width;
    }
    // Top boundary
    if (skyPlayer.y < 0) {
      skyPlayer.y = 0;
      if (skyPlayer.vy < 0) skyPlayer.vy = 0;
    }
    // Bottom boundary (fallback safety)
    if (skyPlayer.y + skyPlayer.height > CONFIG.height) {
      skyPlayer.y = CONFIG.height - skyPlayer.height;
      skyPlayer.vy = 0;
      skyPlayer.grounded = true;
    }
  }

  function triggerGameOver() {
    if (scoreState.gameOver || scoreState.levelComplete) return;
    scoreState.gameOver = true;
    scoreState.timeRemaining = 0;
    playTone(220, 0.28, 'sawtooth', 0.08);
    if (completeOverlay) {
      completeTitle.textContent = 'Game Over';
      completeLevelName.textContent = `${LEVELS[currentLevelIndex].name} · Time's Up!`;
      statScore.textContent = String(scoreState.score);
      statBest.textContent = String(progressData.bestScores[currentLevelIndex]);
      statItems.textContent = `${scoreState.stars + scoreState.crystals}/${collectibles.length}`;
      statTime.textContent = '00:00';
      btnNextLevel.style.display = 'none';
      completeOverlay.classList.remove('hidden');
    }
  }

  function updateCollectibles(dt) {
    if (!scoreState.levelComplete && !scoreState.gameOver) {
      scoreState.elapsedTime += dt;
      scoreState.timeRemaining = Math.max(0, scoreState.timeRemaining - dt);
      if (scoreState.timeRemaining <= 0) {
        triggerGameOver();
        return;
      }
    }

    const pCenterX = skyPlayer.x + skyPlayer.width / 2;
    const pCenterY = skyPlayer.y + skyPlayer.height / 2;
    const pRadius = Math.max(skyPlayer.width, skyPlayer.height) * 0.45;

    for (const item of collectibles) {
      // Duplicate-collection prevention
      if (item.collected) continue;

      const bobY = item.y + Math.sin(effectTime * 3.2 + item.phase) * 5;
      const dist = Math.hypot(pCenterX - item.x, pCenterY - bobY);

      if (dist <= item.radius + pRadius) {
        item.collected = true;
        scoreState.score += item.value;
        if (item.type === 'star') {
          scoreState.stars += 1;
          playTone(660, 0.1, 'triangle', 0.07);
        } else {
          scoreState.crystals += 1;
          playTone(784, 0.1, 'triangle', 0.07);
          setTimeout(() => playTone(1046, 0.14, 'sine', 0.06), 60);
        }

        const color = item.type === 'star' ? '#facc15' : '#34d399';
        collectEffects.push({
          x: item.x,
          y: bobY,
          color,
          text: `+${item.value}`,
          life: 0.65,
          maxLife: 0.65,
        });
      }
    }

    if (
      !scoreState.levelComplete &&
      collectibles.length > 0 &&
      scoreState.stars + scoreState.crystals === collectibles.length
    ) {
      completeCurrentLevel();
    }

    for (let i = collectEffects.length - 1; i >= 0; i--) {
      collectEffects[i].life -= dt;
      if (collectEffects[i].life <= 0) collectEffects.splice(i, 1);
    }

    // Activate checkpoints when touched
    for (const cp of checkpoints) {
      if (cp.active) continue;
      const dist = Math.hypot(pCenterX - cp.x, pCenterY - (cp.y - 24));
      if (dist <= 36) {
        cp.active = true;
        respawnPos = { x: cp.x - skyPlayer.width / 2, y: cp.y - skyPlayer.height };
        collectEffects.push({
          x: cp.x,
          y: cp.y - 34,
          color: '#34d399',
          text: 'CHECKPOINT',
          life: 0.9,
          maxLife: 0.9,
        });
      }
    }
  }

  function updateHazards(dt) {
    const pCx = skyPlayer.x + skyPlayer.width / 2;
    const pCy = skyPlayer.y + skyPlayer.height / 2;
    const pRad = Math.min(skyPlayer.width, skyPlayer.height) * 0.42;

    for (const h of hazards) {
      // Storm barrier: safe -> warning -> active
      if (h.type === 'barrier') {
        const phase = (effectTime + (h.offset || 0)) % h.cycle;
        const activeStart = h.cycle * 0.58;
        const warnStart = activeStart - 0.75;
        h.state = phase >= activeStart ? 'active' : phase >= warnStart ? 'warning' : 'safe';

        if (h.state === 'active' && skyPlayer.invulnTimer <= 0) {
          const hit =
            skyPlayer.x + skyPlayer.width > h.x &&
            skyPlayer.x < h.x + h.width &&
            skyPlayer.y + skyPlayer.height > h.y &&
            skyPlayer.y < h.y + h.height;
          if (hit) {
            respawnAtCheckpoint('SHOCKED!');
            break;
          }
        }
        continue;
      }

      // Move hazard along path (orbs & moving hazard clouds)
      if (h.path && h.path.length >= 2) {
        const target = h.path[h.targetIndex];
        const dx = target.x - h.x;
        const dy = target.y - h.y;
        const dist = Math.hypot(dx, dy);
        const step = h.speed * dt;
        if (dist <= step) {
          h.x = target.x;
          h.y = target.y;
          h.targetIndex = (h.targetIndex + 1) % h.path.length;
        } else {
          h.x += (dx / dist) * step;
          h.y += (dy / dist) * step;
        }
      }

      if (h.type === 'cloud') {
        if (skyPlayer.invulnTimer <= 0) {
          const hit =
            skyPlayer.x + skyPlayer.width > h.x + 6 &&
            skyPlayer.x < h.x + h.width - 6 &&
            skyPlayer.y + skyPlayer.height > h.y + 4 &&
            skyPlayer.y < h.y + h.height - 2;
          if (hit) {
            respawnAtCheckpoint('STORM!');
            break;
          }
        }
        continue;
      }

      if (skyPlayer.invulnTimer <= 0 && Math.hypot(pCx - h.x, pCy - h.y) <= h.radius + pRad) {
        respawnAtCheckpoint('ZAP!');
        break;
      }
    }
  }

  function update(dt) {
    updateWind(dt);
    updateClouds(dt);
    updateWindParticles(dt);
    updatePlatforms(dt);
    updatePlayer(dt);
    updateHazards(dt);
    updateCollectibles(dt);
  }

  // =========================================================================
  // 5. Render Functions
  // =========================================================================
  function drawBackground() {
    const isStorm = LEVELS[currentLevelIndex] && LEVELS[currentLevelIndex].theme === 'storm';
    const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    if (isStorm) {
      sky.addColorStop(0, '#0f172a');
      sky.addColorStop(0.55, '#1e293b');
      sky.addColorStop(1, '#334155');
    } else {
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(0.55, '#bae6fd');
      sky.addColorStop(1, '#e0f2fe');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    if (!isStorm) {
      // Subtle sun
      ctx.beginPath();
      ctx.arc(820, 95, 42, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
      ctx.fill();
    }
  }

  function drawClouds() {
    const isStorm = LEVELS[currentLevelIndex] && LEVELS[currentLevelIndex].theme === 'storm';
    ctx.fillStyle = isStorm ? 'rgba(71, 85, 105, 0.85)' : 'rgba(255, 255, 255, 0.85)';
    for (const c of clouds) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.arc(c.x + c.radius * 0.85, c.y - c.radius * 0.25, c.radius * 0.8, 0, Math.PI * 2);
      ctx.arc(c.x + c.radius * 1.65, c.y + c.radius * 0.05, c.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGround() {
    // Dirt base
    ctx.fillStyle = '#92400e';
    ctx.fillRect(ground.x, ground.y, ground.width, ground.height);

    // Grass top strip
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(ground.x, ground.y, ground.width, 16);

    // Highlight edge
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(ground.x, ground.y, ground.width, 5);
  }

  function drawWindZones() {
    for (const z of windZones) {
      const isDown = z.fy > 0;
      ctx.save();
      ctx.fillStyle = isDown ? 'rgba(244, 63, 94, 0.14)' : 'rgba(168, 85, 247, 0.14)';
      ctx.strokeStyle = isDown ? 'rgba(244, 63, 94, 0.45)' : 'rgba(168, 85, 247, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.roundRect(z.x, z.y, z.width, z.height, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isDown ? '#fecdd3' : '#e9d5ff';
      ctx.font = '700 12px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(z.label, z.x + z.width / 2, z.y + 20);
      ctx.restore();
    }
  }

  function drawHazards() {
    for (const h of hazards) {
      // Storm barrier rendering
      if (h.type === 'barrier') {
        ctx.save();
        if (h.state === 'safe') {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 7]);
          ctx.strokeRect(h.x, h.y, h.width, h.height);
        } else if (h.state === 'warning') {
          const blink = 0.4 + Math.sin(effectTime * 28) * 0.35;
          ctx.fillStyle = `rgba(250, 204, 21, ${blink})`;
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.strokeRect(h.x, h.y, h.width, h.height);
        } else {
          ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
          ctx.fillRect(h.x - 6, h.y, h.width + 12, h.height);
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(h.x + h.width * 0.35, h.y, h.width * 0.3, h.height);
        }
        ctx.restore();
        continue;
      }

      // Moving hazard cloud rendering
      if (h.type === 'cloud') {
        ctx.save();
        // Warning spark under cloud
        const sparkAlpha = 0.25 + Math.abs(Math.sin(effectTime * 9)) * 0.55;
        ctx.fillStyle = `rgba(250, 204, 21, ${sparkAlpha})`;
        ctx.beginPath();
        ctx.moveTo(h.x + h.width / 2, h.y + h.height - 2);
        ctx.lineTo(h.x + h.width / 2 - 7, h.y + h.height + 12);
        ctx.lineTo(h.x + h.width / 2 + 2, h.y + h.height + 12);
        ctx.lineTo(h.x + h.width / 2 - 3, h.y + h.height + 24);
        ctx.lineTo(h.x + h.width / 2 + 9, h.y + h.height + 8);
        ctx.lineTo(h.x + h.width / 2 + 1, h.y + h.height + 8);
        ctx.closePath();
        ctx.fill();

        // Dark storm cloud body
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(h.x, h.y, h.width, h.height, 14);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        continue;
      }

      // Standard lightning orb hazard
      const pulse = 1 + Math.sin(effectTime * 8) * 0.1;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.scale(pulse, pulse);

      ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, h.radius + 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f43f5e';
      ctx.strokeStyle = '#fecdd3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, h.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(2, -8);
      ctx.lineTo(-5, 1);
      ctx.lineTo(0, 1);
      ctx.lineTo(-2, 8);
      ctx.lineTo(5, -1);
      ctx.lineTo(0, -1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawCheckpoints() {
    for (const cp of checkpoints) {
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cp.x - 2, cp.y - 46, 4, 46);
      ctx.fillStyle = cp.active ? '#34d399' : '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(cp.x + 2, cp.y - 46);
      ctx.lineTo(cp.x + 24, cp.y - 36);
      ctx.lineTo(cp.x + 2, cp.y - 26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPlatforms() {
    // Draw predefined path guides behind moving platforms
    for (const p of platforms) {
      if (p.type !== 'moving' || !p.path || p.path.length < 2) continue;
      ctx.save();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      const halfW = p.width / 2;
      const halfH = p.height / 2;
      ctx.moveTo(p.path[0].x + halfW, p.path[0].y + halfH);
      for (let i = 1; i < p.path.length; i++) {
        ctx.lineTo(p.path[i].x + halfW, p.path[i].y + halfH);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Endpoint dots
      ctx.fillStyle = 'rgba(245, 158, 11, 0.7)';
      for (const pt of p.path) {
        ctx.beginPath();
        ctx.arc(pt.x + halfW, pt.y + halfH, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const p of platforms) {
      const isMoving = p.type === 'moving';
      const isFinish = p.type === 'finish';
      const isUnstable = p.type === 'unstable';

      if (isUnstable && p.broken) {
        // Faint dashed outline showing where it will reform
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.35)';
        ctx.setLineDash([4, 5]);
        ctx.strokeRect(p.x, p.y, p.width, p.height);
        ctx.restore();
        continue;
      }

      const shakeX =
        isUnstable && p.shakeTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
      const shakeY =
        isUnstable && p.shakeTimer > 0 ? (Math.random() - 0.5) * 3 : 0;
      const drawX = p.x + shakeX;
      const drawY = p.y + shakeY;

      // Platform shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.beginPath();
      ctx.roundRect(drawX + 3, drawY + 5, p.width, p.height, 8);
      ctx.fill();

      // Platform body
      ctx.fillStyle = isFinish
        ? '#059669'
        : isUnstable
          ? '#ea580c'
          : isMoving
            ? '#d97706'
            : '#0284c7';
      ctx.beginPath();
      ctx.roundRect(drawX, drawY, p.width, p.height, 8);
      ctx.fill();

      // Platform top highlight
      ctx.fillStyle = isFinish
        ? '#6ee7b7'
        : isUnstable
          ? '#fdba74'
          : isMoving
            ? '#fcd34d'
            : '#7dd3fc';
      ctx.beginPath();
      ctx.roundRect(drawX + 4, drawY + 3, p.width - 8, 6, 4);
      ctx.fill();

      // Finish platform flag/banner
      if (isFinish) {
        const flagX = p.x + p.width - 28;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(flagX, p.y - 44, 4, 44);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(flagX + 4, p.y - 44);
        ctx.lineTo(flagX + 28, p.y - 34);
        ctx.lineTo(flagX + 4, p.y - 24);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px system-ui, -apple-system, sans-serif';
        ctx.fillText('FINISH', p.x + 16, p.y + 16);
      }
    }

    // Draw Level 1 wind tutorial signposts
    ctx.save();
    ctx.font = '600 12px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    for (const sign of tutorialSigns) {
      const tw = ctx.measureText(sign.text).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(sign.x - tw / 2 - 10, sign.y - 16, tw + 20, 24, 6);
      ctx.fill();

      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(sign.text, sign.x, sign.y);
    }
    ctx.restore();
  }

  function drawJumpTrajectory() {
    const p = skyPlayer;
    if (!p.grounded) return;
    const windMag = Math.hypot(windState.currentX, windState.currentY);
    if (windMag < 0.08) return;

    const cfg = CONFIG.player;
    const wCfg = CONFIG.wind;
    const windBoostY = Math.max(0, -windState.currentY) * cfg.jumpWindBoostY;

    let simX = p.x + p.width / 2;
    let simY = p.y + p.height / 2;
    let simVx = p.vx + windState.currentX * cfg.jumpWindImpulseX;
    let simVy = -(cfg.jumpForce + windBoostY);
    const stepDt = 0.045;

    ctx.save();
    for (let i = 1; i <= 9; i++) {
      simVx += windState.currentX * wCfg.horizontalAccel * stepDt;
      simVx = Math.max(-wCfg.maxWindSpeedX, Math.min(wCfg.maxWindSpeedX, simVx));
      const g = simVy > 0 ? CONFIG.gravity * CONFIG.fallGravityMultiplier : CONFIG.gravity;
      simVy += (g + windState.currentY * wCfg.upwardAccel) * stepDt;
      simVy = Math.max(-wCfg.maxUpwardSpeed, Math.min(CONFIG.maxFallSpeed, simVy));
      simX += simVx * stepDt;
      simY += simVy * stepDt;

      if (simY > ground.y) break;
      ctx.globalAlpha = (1 - i / 10) * 0.65;
      ctx.fillStyle = WIND_DIRECTIONS[windState.direction].color;
      ctx.beginPath();
      ctx.arc(simX, simY, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlayer() {
    const p = skyPlayer;
    const pivotX = p.x + p.width / 2;
    const pivotY = p.y + p.height;

    ctx.save();
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    ctx.translate(pivotX, pivotY);
    ctx.scale(p.scaleX, p.scaleY);

    const drawX = -p.width / 2;
    const drawY = -p.height;

    // Flowing wind scarf behind player
    ctx.fillStyle = '#f97316';
    const scarfDir = -p.facing;
    const scarfX = p.facing === 1 ? drawX + 4 : drawX + p.width - 4;
    const scarfLift = Math.max(-8, Math.min(8, p.vy * 0.015));
    ctx.beginPath();
    ctx.moveTo(scarfX, drawY + 18);
    ctx.lineTo(scarfX + scarfDir * 16, drawY + 14 + scarfLift);
    ctx.lineTo(scarfX + scarfDir * 12, drawY + 24 + scarfLift);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(drawX, drawY, p.width, p.height, 10);
    ctx.fill();

    // Sky visor / eyes
    ctx.fillStyle = '#38bdf8';
    const eyeOffsetX = p.facing === 1 ? p.width - 14 : 6;
    ctx.beginPath();
    ctx.roundRect(drawX + eyeOffsetX, drawY + 12, 8, 10, 3);
    ctx.fill();

    ctx.restore();
  }

  function drawWindParticles() {
    const mag = Math.hypot(windState.currentX, windState.currentY);
    if (mag < 0.04) return;
    const wind = WIND_DIRECTIONS[windState.direction];
    const intensity = Math.min(1, mag);
    const maxH = CONFIG.height - CONFIG.groundHeight;
    const angle = Math.atan2(windState.currentY, windState.currentX);

    ctx.save();

    // 1. Subtle wind-zone atmosphere tint & flowing bands
    const zoneGrad =
      Math.abs(windState.currentY) > Math.abs(windState.currentX)
        ? ctx.createLinearGradient(0, maxH, 0, 0)
        : windState.currentX >= 0
          ? ctx.createLinearGradient(0, 0, CONFIG.width, 0)
          : ctx.createLinearGradient(CONFIG.width, 0, 0, 0);

    zoneGrad.addColorStop(0, 'rgba(56, 189, 248, 0.0)');
    zoneGrad.addColorStop(0.5, windState.direction === 'up' ? 'rgba(52, 211, 153, 0.12)' : 'rgba(56, 189, 248, 0.10)');
    zoneGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.globalAlpha = intensity;
    ctx.fillStyle = zoneGrad;
    ctx.fillRect(0, 0, CONFIG.width, maxH);

    // 2. Drifting directional wind arrows (chevrons)
    ctx.strokeStyle = wind.color;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const arr of windArrows) {
      ctx.save();
      ctx.translate(arr.x, arr.y);
      ctx.rotate(angle);
      ctx.globalAlpha = arr.alpha * intensity;
      ctx.beginPath();
      ctx.moveTo(-10, -7);
      ctx.lineTo(0, 0);
      ctx.lineTo(-10, 7);
      ctx.moveTo(-1, -7);
      ctx.lineTo(9, 0);
      ctx.lineTo(-1, 7);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Directional wind particles with subtle wave motion
    for (const pt of windParticles) {
      const wave = Math.sin(effectTime * 4 + pt.phase) * 3.5;
      const perpX = -Math.sin(angle) * wave;
      const perpY = Math.cos(angle) * wave;
      ctx.globalAlpha = pt.alpha * intensity;
      ctx.lineWidth = pt.width;
      ctx.beginPath();
      ctx.moveTo(pt.x + perpX, pt.y + perpY);
      ctx.lineTo(
        pt.x + perpX - windState.currentX * pt.length,
        pt.y + perpY - windState.currentY * pt.length
      );
      ctx.stroke();
    }

    // 4. Player airflow trail
    if (playerTrail.length > 1) {
      ctx.strokeStyle = wind.color;
      ctx.lineWidth = 3;
      for (let i = 1; i < playerTrail.length; i++) {
        const prev = playerTrail[i - 1];
        const curr = playerTrail[i];
        ctx.globalAlpha = (curr.life / 0.28) * 0.45 * intensity;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawCollectibles() {
    for (const item of collectibles) {
      if (item.collected) continue;

      const bobY = item.y + Math.sin(effectTime * 3.2 + item.phase) * 5;
      ctx.save();
      ctx.translate(item.x, bobY);

      if (item.type === 'star') {
        ctx.rotate(Math.sin(effectTime * 2 + item.phase) * 0.15);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? item.radius : item.radius * 0.48;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Wind crystal diamond
        ctx.fillStyle = '#34d399';
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -item.radius - 2);
        ctx.lineTo(item.radius * 0.75, 0);
        ctx.lineTo(0, item.radius + 2);
        ctx.lineTo(-item.radius * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.moveTo(0, -item.radius * 0.6);
        ctx.lineTo(item.radius * 0.3, 0);
        ctx.lineTo(0, item.radius * 0.35);
        ctx.lineTo(-item.radius * 0.3, 0);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    // Collection burst ring & floating score popups
    for (const fx of collectEffects) {
      const progress = 1 - fx.life / fx.maxLife;
      const alpha = Math.max(0, fx.life / fx.maxLife);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3 * alpha;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 12 + progress * 28, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 15px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fx.text, fx.x, fx.y - 10 - progress * 26);
      ctx.restore();
    }
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function drawHUD() {
    const totalItems = collectibles.length || 1;
    const collectedCount = scoreState.stars + scoreState.crystals;
    const progress = collectedCount / totalItems;
    const progressPct = Math.round(progress * 100);
    const wind = WIND_DIRECTIONS[windState.direction];
    const windMag = Math.min(1, Math.hypot(windState.currentX, windState.currentY));

    // Top-left panel: Score, Collectibles & Level Progress
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(14, 14, 270, 62, 10);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 14px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `SCORE: ${scoreState.score}   ★ ${scoreState.stars}/5   ◆ ${scoreState.crystals}/3`,
      26,
      36
    );

    // Progress bar
    const barX = 26;
    const barY = 48;
    const barW = 195;
    const barH = 10;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 5);
    ctx.fill();

    ctx.fillStyle = scoreState.levelComplete ? '#34d399' : '#38bdf8';
    if (progress > 0) {
      ctx.beginPath();
      ctx.roundRect(barX, barY, Math.max(barH, barW * progress), barH, 5);
      ctx.fill();
    }

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 12px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${progressPct}%`, barX + barW + 10, barY + 9);

    // Top-center panel: Timer & Player Status
    const midW = 210;
    const midX = (CONFIG.width - midW) / 2;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(midX, 14, midW, 50, 10);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = scoreState.timeRemaining <= 10 ? '#f87171' : '#f8fafc';
    ctx.font = '700 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(`⏱ ${formatTime(scoreState.timeRemaining)}`, CONFIG.width / 2, 35);

    const statusText = getGameStatus();
    ctx.fillStyle =
      statusText === 'GAME OVER'
        ? '#f87171'
        : statusText === 'VICTORY' || statusText === 'COMPLETED'
          ? '#34d399'
          : statusText === 'PAUSED'
            ? '#facc15'
            : '#94a3b8';
    ctx.font = '600 11px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${statusText} · ${skyPlayer.state.toUpperCase()}`, CONFIG.width / 2, 54);
    ctx.textAlign = 'left';

    // Top-right panel: Live Wind Direction & Strength Bar
    const indW = 176;
    const indX = CONFIG.width - indW - 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(indX, 14, indW, 50, 10);
    ctx.fill();

    ctx.fillStyle = wind.color;
    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(wind.arrow, indX + 14, 39);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 13px system-ui, -apple-system, sans-serif';
    ctx.fillText(`WIND: ${wind.label}`, indX + 38, 37);

    // Wind intensity bar
    const wBarX = indX + 38;
    const wBarY = 46;
    const wBarW = 120;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.beginPath();
    ctx.roundRect(wBarX, wBarY, wBarW, 6, 3);
    ctx.fill();

    if (windMag > 0.02) {
      ctx.fillStyle = wind.color;
      ctx.beginPath();
      ctx.roundRect(wBarX, wBarY, Math.max(6, wBarW * windMag), 6, 3);
      ctx.fill();
    }

    // Level complete banner
    if (scoreState.levelComplete) {
      const bw = 320;
      const bh = 68;
      const bx = (CONFIG.width - bw) / 2;
      const by = 86;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12);
      ctx.fill();

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#34d399';
      ctx.font = '700 20px system-ui, -apple-system, sans-serif';
      ctx.fillText('LEVEL COMPLETE!', CONFIG.width / 2, by + 30);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 13px system-ui, -apple-system, sans-serif';
      const best = progressData.bestScores[currentLevelIndex];
      const nextHint =
        currentLevelIndex < LEVELS.length - 1 ? 'N/Enter: Next Level' : 'R: Replay';
      ctx.fillText(
        `Time: ${formatTime(scoreState.elapsedTime)} · Score: ${scoreState.score} · Best: ${best} · ${nextHint}`,
        CONFIG.width / 2,
        by + 52
      );
      ctx.textAlign = 'left';
    }
  }

  function render() {
    ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
    drawBackground();
    drawClouds();
    drawWindZones();
    drawWindParticles();
    drawPlatforms();
    drawCheckpoints();
    drawHazards();
    drawGround();
    drawCollectibles();
    drawJumpTrajectory();
    drawPlayer();
    drawHUD();
  }

  // =========================================================================
  // 6. Main Loop & Initialization
  // =========================================================================
  function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, CONFIG.maxDeltaTime);
    lastTime = timestamp;

    if (!isPaused && !scoreState.gameOver) {
      update(dt);
    }
    render();

    requestAnimationFrame(gameLoop);
  }

  function init() {
    loadLevel(0);
    setupInput();
    showMainMenu();
    requestAnimationFrame(gameLoop);
  }

  init();
})();
