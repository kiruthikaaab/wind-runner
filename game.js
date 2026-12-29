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
    gravity: 1600,
    maxFallSpeed: 900,
    maxDeltaTime: 0.05,
    groundHeight: 72,
    player: {
      width: 36,
      height: 48,
      speed: 310,
      jumpForce: 620,
      startX: 100,
      startY: 360,
    },
  };

  // =========================================================================
  // 2. Game State & World Entities
  // =========================================================================
  const keys = {
    left: false,
    right: false,
    jump: false,
  };

  const ground = {
    x: 0,
    y: CONFIG.height - CONFIG.groundHeight,
    width: CONFIG.width,
    height: CONFIG.groundHeight,
  };

  const platforms = [
    { x: 180, y: 380, width: 170, height: 22 },
    { x: 420, y: 310, width: 180, height: 22 },
    { x: 670, y: 245, width: 170, height: 22 },
    { x: 300, y: 205, width: 150, height: 22 },
    { x: 740, y: 390, width: 150, height: 22 },
  ];

  const clouds = [
    { x: 110, y: 90, radius: 28, speed: 14 },
    { x: 390, y: 65, radius: 34, speed: 10 },
    { x: 680, y: 110, radius: 26, speed: 18 },
    { x: 860, y: 72, radius: 30, speed: 12 },
  ];

  const skyPlayer = createPlayer();

  let lastTime = 0;

  function createPlayer() {
    return {
      x: CONFIG.player.startX,
      y: CONFIG.player.startY,
      width: CONFIG.player.width,
      height: CONFIG.player.height,
      vx: 0,
      vy: 0,
      grounded: false,
      facing: 1, // 1 = right, -1 = left
    };
  }

  function resetGame() {
    Object.assign(skyPlayer, createPlayer());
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
        keys.jump = true;
      }
      if (code === 'KeyR') resetGame();
    });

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
  function updateClouds(dt) {
    for (const cloud of clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x - cloud.radius * 2 > CONFIG.width) {
        cloud.x = -cloud.radius * 2;
      }
    }
  }

  function updatePlayer(dt) {
    const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    skyPlayer.vx = moveDir * CONFIG.player.speed;

    if (moveDir !== 0) {
      skyPlayer.facing = moveDir;
    }

    if (keys.jump && skyPlayer.grounded) {
      skyPlayer.vy = -CONFIG.player.jumpForce;
      skyPlayer.grounded = false;
    }

    // Apply gravity
    skyPlayer.vy = Math.min(skyPlayer.vy + CONFIG.gravity * dt, CONFIG.maxFallSpeed);

    // Move horizontally
    skyPlayer.x += skyPlayer.vx * dt;

    // Move vertically and resolve collisions
    const prevBottom = skyPlayer.y + skyPlayer.height;
    skyPlayer.y += skyPlayer.vy * dt;
    skyPlayer.grounded = false;

    resolvePlatformCollisions(prevBottom);
    resolveGroundCollision();
    enforceBoundaries();
  }

  function resolvePlatformCollisions(prevBottom) {
    for (const platform of platforms) {
      const overlapsX =
        skyPlayer.x + skyPlayer.width > platform.x &&
        skyPlayer.x < platform.x + platform.width;

      const crossingTop =
        skyPlayer.vy >= 0 &&
        prevBottom <= platform.y + 6 &&
        skyPlayer.y + skyPlayer.height >= platform.y;

      if (overlapsX && crossingTop) {
        skyPlayer.y = platform.y - skyPlayer.height;
        skyPlayer.vy = 0;
        skyPlayer.grounded = true;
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

  function update(dt) {
    updateClouds(dt);
    updatePlayer(dt);
  }

  // =========================================================================
  // 5. Render Functions
  // =========================================================================
  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.55, '#bae6fd');
    sky.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    // Subtle sun
    ctx.beginPath();
    ctx.arc(820, 95, 42, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.fill();
  }

  function drawClouds() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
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

  function drawPlatforms() {
    for (const p of platforms) {
      // Platform shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.beginPath();
      ctx.roundRect(p.x + 3, p.y + 5, p.width, p.height, 8);
      ctx.fill();

      // Platform body
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.width, p.height, 8);
      ctx.fill();

      // Platform top highlight
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.roundRect(p.x + 4, p.y + 3, p.width - 8, 6, 4);
      ctx.fill();
    }
  }

  function drawPlayer() {
    const p = skyPlayer;

    // Flowing wind scarf behind player
    ctx.fillStyle = '#f97316';
    const scarfDir = -p.facing;
    const scarfX = p.facing === 1 ? p.x + 4 : p.x + p.width - 4;
    ctx.beginPath();
    ctx.moveTo(scarfX, p.y + 18);
    ctx.lineTo(scarfX + scarfDir * 16, p.y + 14);
    ctx.lineTo(scarfX + scarfDir * 12, p.y + 24);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.width, p.height, 10);
    ctx.fill();

    // Sky visor / eyes
    ctx.fillStyle = '#38bdf8';
    const eyeOffsetX = p.facing === 1 ? p.width - 14 : 6;
    ctx.beginPath();
    ctx.roundRect(p.x + eyeOffsetX, p.y + 12, 8, 10, 3);
    ctx.fill();
  }

  function drawHUD() {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.roundRect(14, 14, 190, 34, 8);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 14px system-ui, -apple-system, sans-serif';
    ctx.fillText('Wind Runner · Phase 1', 26, 36);
  }

  function render() {
    ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
    drawBackground();
    drawClouds();
    drawPlatforms();
    drawGround();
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

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function init() {
    setupInput();
    requestAnimationFrame(gameLoop);
  }

  init();
})();
