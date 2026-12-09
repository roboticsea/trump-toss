(function () {
  'use strict';

  const VIEW_W = 1280, VIEW_H = 720;
  const GROUND_TOP = 680;
  const STEP = 1000 / 60;
  const ANCHOR = { x: 221, y: 548 };
  const MAX_PULL = 90;
  const MIN_FIRE = 18;
  const MAX_SPEED = 16;
  const BIRD_R = 18;
  const SAVE_KEY = 'trump_toss_best';

  const { Engine, Events, Bodies, Body, Composite, Sleeping } = Matter;

  const KINDS = {
    plank: { hp: 28, density: 0.0012, restitution: 0.05, friction: 0.8, frictionStatic: 1, frictionAir: 0.02, score: 500, target: false, fill: '#c4a574' },
    podium: { hp: 40, density: 0.0014, restitution: 0.02, friction: 0.9, frictionStatic: 1, frictionAir: 0.02, score: 1500, target: false, fill: '#7a4e2d' },
    prompter: { hp: 14, density: 0.0005, restitution: 0.12, friction: 0.4, frictionStatic: 0.6, frictionAir: 0.015, score: 1000, target: false, fill: '#9fd4e8' },
    paper: { hp: 10, density: 0.0004, restitution: 0.02, friction: 0.7, frictionStatic: 0.8, frictionAir: 0.02, score: 500, target: false, fill: '#f4efe4' },
    gold: { hp: 18, density: 0.0016, restitution: 0.08, friction: 0.6, frictionStatic: 0.8, frictionAir: 0.02, score: 5000, target: true, fill: '#f0c93d' },
  };

  const LEVELS = [
    {
      id: 1,
      name: 'The Podium',
      birds: 3,
      pieces: [
        ['plank', 980, 672, 220, 16],
        ['podium', 900, 620, 52, 88],
        ['podium', 1060, 620, 52, 88],
        ['prompter', 980, 567, 210, 18],
        ['paper', 930, 536, 30, 44],
        ['paper', 1030, 536, 30, 44],
        ['gold', 930, 498, 32, 32],
        ['gold', 1030, 498, 32, 32],
      ],
    },
    {
      id: 2,
      name: 'Press Briefing',
      birds: 3,
      pieces: [
        ['podium', 800, 630, 56, 100],
        ['prompter', 800, 562, 70, 36],
        ['gold', 800, 529, 30, 30],
        ['plank', 990, 610, 16, 140],
        ['plank', 1110, 610, 16, 140],
        ['plank', 1050, 532, 160, 16],
        ['paper', 1015, 504, 28, 40],
        ['paper', 1085, 504, 28, 40],
        ['gold', 1015, 469, 30, 30],
        ['gold', 1085, 469, 30, 30],
      ],
    },
    {
      id: 3,
      name: 'The Tower',
      birds: 4,
      pieces: [
        ['podium', 860, 632, 50, 96],
        ['podium', 1000, 632, 50, 96],
        ['podium', 1140, 632, 50, 96],
        ['plank', 1000, 576, 360, 16],
        ['plank', 910, 518, 16, 100],
        ['plank', 1090, 518, 16, 100],
        ['paper', 960, 548, 28, 40],
        ['paper', 1040, 548, 28, 40],
        ['gold', 960, 513, 30, 30],
        ['gold', 1040, 513, 30, 30],
        ['plank', 1000, 460, 240, 16],
        ['prompter', 1000, 436, 76, 32],
        ['gold', 1000, 405, 30, 30],
        ['prompter', 740, 645, 18, 70],
        ['gold', 800, 665, 30, 30],
      ],
    },
    {
      id: 4,
      name: 'The Clubhouse Jenga',
      birds: 4,
      pieces: [
        ['podium', 780, 632, 50, 96],
        ['podium', 940, 632, 50, 96],
        ['podium', 1100, 632, 50, 96],
        ['plank', 940, 576, 360, 16],
        ['prompter', 840, 553, 120, 30],
        ['prompter', 1040, 553, 120, 30],
        ['paper', 840, 523, 30, 30],
        ['paper', 1040, 523, 30, 30],
        ['gold', 840, 493, 30, 30],
        ['gold', 1040, 493, 30, 30],
        ['podium', 940, 544, 50, 48],
        ['gold', 940, 505, 30, 30],
        ['plank', 940, 482, 200, 16],
        ['gold', 880, 459, 30, 30],
        ['gold', 1000, 459, 30, 30],
      ],
    },
    {
      id: 5,
      name: 'The Paperwork Blizzard',
      birds: 5,
      pieces: [
        ['paper', 810, 660, 30, 40],
        ['paper', 890, 660, 30, 40],
        ['paper', 1030, 660, 30, 40],
        ['paper', 1110, 660, 30, 40],
        ['plank', 850, 632, 140, 16],
        ['plank', 1070, 632, 140, 16],
        ['paper', 830, 612, 30, 24],
        ['paper', 870, 612, 30, 24],
        ['paper', 1050, 612, 30, 24],
        ['paper', 1090, 612, 30, 24],
        ['plank', 850, 592, 140, 16],
        ['plank', 1070, 592, 140, 16],
        ['gold', 820, 569, 30, 30],
        ['gold', 880, 569, 30, 30],
        ['gold', 1040, 569, 30, 30],
        ['gold', 1100, 569, 30, 30],
        ['podium', 960, 630, 50, 100],
        ['plank', 960, 572, 90, 16],
        ['prompter', 960, 545, 40, 38],
        ['gold', 960, 511, 30, 30],
      ],
    },
    {
      id: 6,
      name: 'The Golden Ego',
      birds: 5,
      pieces: [
        ['podium', 800, 630, 50, 100],
        ['podium', 900, 630, 50, 100],
        ['podium', 1000, 630, 50, 100],
        ['podium', 1100, 630, 50, 100],
        ['plank', 950, 572, 360, 16],
        ['podium', 850, 534, 50, 60],
        ['podium', 1050, 534, 50, 60],
        ['paper', 950, 544, 30, 40],
        ['plank', 950, 496, 300, 16],
        ['prompter', 890, 469, 60, 38],
        ['prompter', 1010, 469, 60, 38],
        ['gold', 890, 435, 30, 30],
        ['gold', 1010, 435, 30, 30],
        ['gold', 950, 509, 30, 30],
        ['gold', 820, 549, 30, 30],
        ['gold', 1080, 549, 30, 30],
      ],
    },
  ];

  const engine = Engine.create({
    gravity: { x: 0, y: 1, scale: 0.001 },
    enableSleeping: true,
    positionIterations: 12,
    velocityIterations: 8,
  });

  let state = 'menu';
  let auto = true;
  let inStep = false;
  let currentId = 1;
  let levelName = '';
  let score = 0;
  let targetsLeft = 0;
  let birdsRemaining = 0;
  let structures = [];
  let doomed = [];
  let particles = [];
  let floaters = [];
  let bird = null;
  let pull = { x: ANCHOR.x, y: ANCHOR.y };
  let dragging = false;
  let dragId = null;
  let launchQueue = null;
  let slowFrames = 0;
  let flightFrames = 0;
  let resolveLeft = 0;
  let resolveMode = null;
  let bonusApplied = false;

  function emptyBests() {
    const values = {};
    for (const level of LEVELS) values[level.id] = null;
    return values;
  }

  let bests = emptyBests();
  let storageOk = true;
  let canvas, ctx;
  let menuEl, hudEl, overlayEl, scoreEl, levelNameEl, overlayTitle, overlayScore, overlayNext;

  Events.on(engine, 'collisionStart', function (ev) {
    handlePairs(ev.pairs, 1, 2.4);
  });
  Events.on(engine, 'collisionActive', function (ev) {
    handlePairs(ev.pairs, 0.3, 6);
  });

  function handlePairs(pairs, scale, minSpeed) {
    for (let i = 0; i < pairs.length; i++) {
      const pair = pairs[i];
      const a = pair.bodyA;
      const b = pair.bodyB;
      const speed = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
      if (speed < minSpeed) continue;
      const birdHit = a.label === 'bird' || b.label === 'bird';
      const staticHit = a.isStatic || b.isStatic;
      const mult = (birdHit ? 3.2 : staticHit ? 2.6 : 1.8) * scale;
      const dmg = (speed - 1.2) * mult;
      hurt(a, dmg);
      hurt(b, dmg);
    }
  }

  function hurt(body, amount) {
    if (!body.game || body.game.dead) return;
    if (body.game.cooldown > 0) return;
    body.game.hp -= amount;
    body.game.cooldown = 6;
    if (body.game.hp <= 0) {
      body.game.dead = true;
      doomed.push(body);
    }
  }

  function flushDoomed() {
    if (!doomed.length) return;
    const batch = doomed;
    doomed = [];
    for (let i = 0; i < batch.length; i++) {
      const body = batch[i];
      if (!body.game || body.game.scored) continue;
      body.game.scored = true;
      body.game.dead = true;
      Composite.remove(engine.world, body);
      score += body.game.score;
      if (body.game.target) targetsLeft -= 1;
      const color = KINDS[body.game.kind].fill;
      for (let n = 0; n < 8; n++) {
        particles.push({
          x: body.position.x,
          y: body.position.y,
          vx: Math.random() * 6 - 3,
          vy: Math.random() * -3 - 1,
          life: 28,
          color: color,
        });
      }
      floaters.push({
        x: body.position.x,
        y: body.position.y,
        life: 40,
        text: '+' + body.game.score,
      });
    }
    structures = structures.filter(function (b) { return b.game && !b.game.scored; });
    for (let i = 0; i < structures.length; i++) Sleeping.set(structures[i], false);
  }

  function clampPull(px, py) {
    let dx = px - ANCHOR.x;
    let dy = py - ANCHOR.y;
    if (dx > 8) dx = 8;
    const len = Math.hypot(dx, dy) || 1;
    if (Math.hypot(dx, dy) > MAX_PULL) {
      dx = dx / len * MAX_PULL;
      dy = dy / len * MAX_PULL;
    }
    return { x: ANCHOR.x + dx, y: ANCHOR.y + dy };
  }

  function velocityFromPull(p) {
    const dx = ANCHOR.x - p.x;
    const dy = ANCHOR.y - p.y;
    const len = Math.hypot(dx, dy);
    if (len < MIN_FIRE) return null;
    const speed = (len / MAX_PULL) * MAX_SPEED;
    return { x: dx / len * speed, y: dy / len * speed };
  }

  function previewVelocity(px, py) {
    return velocityFromPull(clampPull(px, py));
  }

  function makeBody(kind, x, y, w, h, hpOverride) {
    const spec = KINDS[kind];
    const hp = hpOverride == null ? spec.hp : hpOverride;
    const body = Bodies.rectangle(x, y, w, h, {
      density: spec.density,
      restitution: spec.restitution,
      friction: spec.friction,
      frictionStatic: spec.frictionStatic,
      frictionAir: spec.frictionAir,
      label: kind,
    });
    body.game = {
      hp: hp,
      maxHp: hp,
      kind: kind,
      score: spec.score,
      target: spec.target,
      cooldown: 0,
      dead: false,
      spawn: { x: x, y: y },
      w: w,
      h: h,
    };
    return body;
  }

  function loadLevel(id) {
    const level = LEVELS[id - 1];
    currentId = level.id;
    levelName = level.name;
    score = 0;
    birdsRemaining = level.birds;
    targetsLeft = 0;
    bonusApplied = false;
    resolveMode = null;
    resolveLeft = 0;
    bird = null;
    doomed = [];
    particles = [];
    floaters = [];
    launchQueue = null;
    dragging = false;
    dragId = null;
    pull = { x: ANCHOR.x, y: ANCHOR.y };
    slowFrames = 0;
    flightFrames = 0;
    Composite.clear(engine.world, false);
    Engine.clear(engine);
    const ground = Bodies.rectangle(640, 700, 1400, 40, { isStatic: true, friction: 1, label: 'ground' });
    const left = Bodies.rectangle(-30, 360, 60, 800, { isStatic: true, label: 'wall' });
    const right = Bodies.rectangle(1310, 360, 60, 800, { isStatic: true, label: 'wall' });
    structures = [];
    for (let i = 0; i < level.pieces.length; i++) {
      const p = level.pieces[i];
      const hpOverride = level.id === 1 && p[0] === 'gold' ? 12 : null;
      const body = makeBody(p[0], p[1], p[2], p[3], p[4], hpOverride);
      if (body.game.target) targetsLeft += 1;
      structures.push(body);
    }
    Composite.add(engine.world, [ground, left, right].concat(structures));
  }

  function queueLaunch(x, y, vx, vy) {
    if (state !== 'aiming') return;
    if (launchQueue) return;
    if (birdsRemaining <= 0) return;
    launchQueue = { x: x, y: y, vx: vx, vy: vy };
  }

  function flushLaunch() {
    if (!launchQueue || state !== 'aiming') return;
    const q = launchQueue;
    launchQueue = null;
    birdsRemaining -= 1;
    bird = Bodies.circle(q.x, q.y, BIRD_R, {
      density: 0.008,
      restitution: 0.25,
      friction: 0.4,
      frictionAir: 0.001,
      label: 'bird',
    });
    Composite.add(engine.world, bird);
    Body.setVelocity(bird, { x: q.vx, y: q.vy });
    state = 'flying';
    slowFrames = 0;
    flightFrames = 0;
    dragging = false;
    pull = { x: ANCHOR.x, y: ANCHOR.y };
  }

  function enterResolve(mode) {
    if (state === 'resolve' || state === 'won' || state === 'lost') return;
    state = 'resolve';
    resolveMode = mode;
    resolveLeft = 40;
  }

  function finishResolve() {
    if (targetsLeft === 0) {
      if (!bonusApplied) {
        score += birdsRemaining * 10000;
        bonusApplied = true;
      }
      const prev = bests[currentId];
      const stored = prev == null || score > prev;
      if (stored) {
        bests[currentId] = score;
        saveBests();
      }
      state = 'won';
      updateHud();
      showWinOverlay(prev, stored);
    } else {
      state = 'lost';
      updateHud();
      showLoseOverlay();
    }
  }

  function endFlight() {
    if (bird) {
      Composite.remove(engine.world, bird);
      bird = null;
    }
    if (targetsLeft === 0) enterResolve('win');
    else if (birdsRemaining === 0) enterResolve('lose');
    else {
      state = 'aiming';
      pull = { x: ANCHOR.x, y: ANCHOR.y };
    }
  }

  function updateFx() {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.vy += 0.15;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1;
    }
    particles = particles.filter(function (p) { return p.life > 0; });
    for (let i = 0; i < floaters.length; i++) {
      floaters[i].y -= 0.6;
      floaters[i].life -= 1;
    }
    floaters = floaters.filter(function (f) { return f.life > 0; });
  }

  function step() {
    if (inStep || state === 'menu') return;
    inStep = true;
    try {
      flushLaunch();
      Engine.update(engine, STEP);
      for (let i = 0; i < structures.length; i++) {
        const g = structures[i].game;
        if (g && !g.dead && g.cooldown > 0) g.cooldown -= 1;
      }
      flushDoomed();
      updateFx();

      let justEntered = false;
      if (state === 'flying' && bird) {
        flightFrames += 1;
        if (bird.speed < 0.35) slowFrames += 1;
        else slowFrames = 0;
        const pos = bird.position;
        if (slowFrames >= 45 || bird.isSleeping || flightFrames >= 360 || pos.y > 760 || pos.x < -80 || pos.x > 1360) {
          endFlight();
          justEntered = state === 'resolve';
        }
      }

      if (state === 'aiming') {
        if (targetsLeft === 0) {
          enterResolve('win');
          justEntered = true;
        } else if (birdsRemaining === 0 && targetsLeft > 0) {
          enterResolve('lose');
          justEntered = true;
        }
      }

      if (state === 'resolve' && !justEntered) {
        resolveLeft -= 1;
        if (resolveLeft <= 0) finishResolve();
      }

      updateHud();
      draw();
    } finally {
      inStep = false;
    }
  }

  function tick(n) {
    const prev = auto;
    auto = false;
    for (let i = 0; i < n; i++) step();
    auto = prev;
  }

  function pause() {
    auto = false;
  }

  function start(levelId) {
    menuEl.hidden = true;
    hudEl.hidden = false;
    overlayEl.hidden = true;
    loadLevel(levelId);
    state = 'settle';
    for (let i = 0; i < 30; i++) step();
    state = 'aiming';
    pull = { x: ANCHOR.x, y: ANCHOR.y };
    auto = true;
    updateHud();
    draw();
  }

  function launch(vx, vy) {
    queueLaunch(ANCHOR.x, ANCHOR.y, vx, vy);
  }

  function killTargets() {
    for (let i = 0; i < structures.length; i++) {
      const body = structures[i];
      if (body.game && body.game.target && !body.game.dead) {
        body.game.hp = 0;
        body.game.dead = true;
        doomed.push(body);
      }
    }
    flushDoomed();
  }

  function setBirds(n) {
    if (state !== 'aiming') return;
    birdsRemaining = n;
  }

  function maxDrift() {
    let max = 0;
    for (let i = 0; i < structures.length; i++) {
      const body = structures[i];
      if (!body.game || body.game.dead) continue;
      const d = Math.hypot(body.position.x - body.game.spawn.x, body.position.y - body.game.spawn.y);
      if (d > max) max = d;
    }
    return max;
  }

  function damaged() {
    for (let i = 0; i < structures.length; i++) {
      const g = structures[i].game;
      if (g && !g.dead && g.hp < g.maxHp) return true;
    }
    return false;
  }

  function loadBests() {
    if (!storageOk) return;
    const next = emptyBests();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') {
          for (let id = 1; id <= LEVELS.length; id++) {
            const v = obj[String(id)];
            if (typeof v === 'number' && Number.isFinite(v)) next[id] = v;
          }
        }
      }
      bests = next;
    } catch (err) {
      bests = emptyBests();
      storageOk = false;
    }
  }

  function saveBests() {
    if (!storageOk) return;
    try {
      const obj = {};
      for (let id = 1; id <= LEVELS.length; id++) {
        if (bests[id] != null) obj[String(id)] = bests[id];
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(obj));
    } catch (err) {
      storageOk = false;
    }
  }

  function updateMenuBests() {
    for (let id = 1; id <= LEVELS.length; id++) {
      const btn = document.querySelector('[data-level="' + id + '"]');
      if (!btn) continue;
      const small = btn.querySelector('small');
      if (!small) continue;
      const v = bests[id];
      small.textContent = v == null ? 'Best: —' : 'Best: ' + v.toLocaleString('en-US');
    }
  }

  function updateHud() {
    if (!scoreEl) return;
    scoreEl.textContent = score.toLocaleString('en-US');
    levelNameEl.textContent = 'Level ' + currentId + ' — ' + levelName;
  }

  function showWinOverlay(prev, stored) {
    overlayTitle.textContent = currentId === 6 ? 'Ego down' : currentId === 3 ? 'Tower down' : 'Level clear';
    let text = 'Score: ' + score.toLocaleString('en-US');
    if (stored) text += ' · New best';
    else if (prev != null) text += ' · Best: ' + prev.toLocaleString('en-US');
    overlayScore.textContent = text;
    overlayNext.hidden = !(state === 'won' && currentId < LEVELS.length);
    overlayEl.hidden = false;
  }

  function showLoseOverlay() {
    overlayTitle.textContent = 'No more heads';
    overlayScore.textContent = 'Score: ' + score.toLocaleString('en-US');
    overlayNext.hidden = true;
    overlayEl.hidden = false;
  }

  function showMenu() {
    state = 'menu';
    bird = null;
    structures = [];
    doomed = [];
    particles = [];
    floaters = [];
    launchQueue = null;
    dragging = false;
    dragId = null;
    Composite.clear(engine.world, false);
    Engine.clear(engine);
    loadBests();
    updateMenuBests();
    menuEl.hidden = false;
    hudEl.hidden = true;
    overlayEl.hidden = true;
    drawSky();
  }

  function canvasPoint(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (VIEW_W / r.width),
      y: (e.clientY - r.top) * (VIEW_H / r.height),
    };
  }

  function onPointerDown(e) {
    if (state !== 'aiming') return;
    const p = canvasPoint(e);
    const hx = dragging ? pull.x : ANCHOR.x;
    const hy = dragging ? pull.y : ANCHOR.y;
    if (Math.hypot(p.x - hx, p.y - hy) > 80) return;
    dragging = true;
    dragId = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    pull = clampPull(p.x, p.y);
  }

  function onPointerMove(e) {
    if (!dragging || e.pointerId !== dragId) return;
    if (state !== 'aiming') return;
    const p = canvasPoint(e);
    pull = clampPull(p.x, p.y);
  }

  function onPointerUp(e) {
    if (!dragging) return;
    if (e.pointerId != null && dragId != null && e.pointerId !== dragId) return;
    dragging = false;
    dragId = null;
    if (state !== 'aiming') {
      pull = { x: ANCHOR.x, y: ANCHOR.y };
      return;
    }
    const vel = velocityFromPull(pull);
    if (vel) queueLaunch(pull.x, pull.y, vel.x, vel.y);
    else pull = { x: ANCHOR.x, y: ANCHOR.y };
  }

  function drawTrumpHead(c, x, y, angle, scale) {
    if (scale == null) scale = 1;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    c.fillStyle = '#f6d34d';
    c.beginPath();
    c.ellipse(-2, -10, 16, 12, -0.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f0a04b';
    c.beginPath();
    c.arc(0, 2, 14, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#c4782a';
    c.lineWidth = 1.5;
    c.stroke();
    c.strokeStyle = '#8a5a12';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-8, -4); c.lineTo(-2, -1);
    c.moveTo(8, -4); c.lineTo(2, -1);
    c.stroke();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(-5, 0, 3.2, 0, Math.PI * 2);
    c.arc(5, 0, 3.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#1a1a1a';
    c.beginPath();
    c.arc(-4.2, 0.4, 1.5, 0, Math.PI * 2);
    c.arc(5.8, 0.4, 1.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#6b2a22';
    c.beginPath();
    c.ellipse(1, 7, 4, 2.4, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f6d34d';
    c.beginPath();
    c.moveTo(-12, -2);
    c.quadraticCurveTo(-4, -16, 10, -8);
    c.quadraticCurveTo(4, -6, -2, -1);
    c.quadraticCurveTo(-8, -4, -12, -2);
    c.fill();
    c.restore();
  }

  function drawCloud(x, y, rx, ry) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSky() {
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, 680);
    g.addColorStop(0, '#7ec8f0');
    g.addColorStop(1, '#d7f0ff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, 680);
    ctx.fillStyle = '#6fbf4a';
    ctx.fillRect(0, 680, VIEW_W, 40);
    ctx.fillStyle = '#8a6232';
    ctx.fillRect(0, 680, VIEW_W, 6);
    drawCloud(180, 90, 70, 28);
    drawCloud(520, 60, 90, 32);
    drawCloud(860, 110, 60, 22);
  }

  function drawStructure(body) {
    const g = body.game;
    const w = g.w;
    const h = g.h;
    ctx.save();
    ctx.translate(body.position.x, body.position.y);
    ctx.rotate(body.angle);
    ctx.beginPath();
    ctx.rect(-w / 2, -h / 2, w, h);
    if (g.kind === 'plank') {
      ctx.fillStyle = '#c4a574';
      ctx.fill();
      ctx.strokeStyle = '#8a6a3b';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#a88858';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 4, -h / 5);
      ctx.lineTo(w / 2 - 4, -h / 5);
      ctx.moveTo(-w / 2 + 4, h / 5);
      ctx.lineTo(w / 2 - 4, h / 5);
      ctx.stroke();
    } else if (g.kind === 'podium') {
      ctx.fillStyle = '#7a4e2d';
      ctx.fill();
      ctx.strokeStyle = '#4a2e18';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#c9a227';
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(w, h) * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (g.kind === 'prompter') {
      ctx.fillStyle = '#9fd4e8';
      ctx.fill();
      ctx.strokeStyle = '#3d7f99';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (h >= 30) {
        ctx.fillStyle = '#16324a';
        ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
      } else {
        ctx.strokeStyle = '#16324a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-w / 2, -h / 2);
        ctx.lineTo(w / 2, -h / 2);
        ctx.stroke();
      }
    } else if (g.kind === 'paper') {
      ctx.fillStyle = '#f4efe4';
      ctx.fill();
      ctx.strokeStyle = '#c8bfae';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.strokeStyle = '#d9d0c1';
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 4, -h * 0.22);
      ctx.lineTo(w / 2 - 4, -h * 0.22);
      ctx.moveTo(-w / 2 + 4, 0);
      ctx.lineTo(w / 2 - 4, 0);
      ctx.moveTo(-w / 2 + 4, h * 0.22);
      ctx.lineTo(w / 2 - 4, h * 0.22);
      ctx.stroke();
    } else if (g.kind === 'gold') {
      ctx.fillStyle = '#f0c93d';
      ctx.fill();
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#7a5a10';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('T', 0, 1);
    }
    if (g.hp < g.maxHp * 0.5 && !g.dead) {
      ctx.strokeStyle = '#3a2414';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-w * 0.35, -h * 0.15);
      ctx.lineTo(w * 0.1, h * 0.3);
      ctx.moveTo(w * 0.28, -h * 0.25);
      ctx.lineTo(-w * 0.05, h * 0.22);
      ctx.stroke();
    }
    ctx.restore();
  }

  function trajectoryDots() {
    if (!dragging || state !== 'aiming') return;
    const vel = velocityFromPull(pull);
    if (!vel) return;
    const G = 0.001 * STEP * STEP;
    const AIR = 1 - 0.001;
    let x = pull.x;
    let y = pull.y;
    let vx = vel.x;
    let vy = vel.y;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 90; i++) {
      vx *= AIR;
      vy = vy * AIR + G;
      x += vx;
      y += vy;
      if (y > GROUND_TOP - BIRD_R) break;
      if ((i + 1) % 4 === 0) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function draw() {
    if (!ctx) return;
    drawSky();
    ctx.strokeStyle = '#6b3e1e';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(190, 680);
    ctx.lineTo(198, 530);
    ctx.moveTo(252, 680);
    ctx.lineTo(244, 530);
    ctx.stroke();
    ctx.lineCap = 'butt';

    const bandX = (state === 'aiming' && dragging) ? pull.x : ANCHOR.x;
    const bandY = (state === 'aiming' && dragging) ? pull.y : ANCHOR.y;
    ctx.strokeStyle = '#5c3317';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(198, 530);
    ctx.lineTo(bandX, bandY);
    ctx.moveTo(244, 530);
    ctx.lineTo(bandX, bandY);
    ctx.stroke();

    for (let i = 0; i < structures.length; i++) drawStructure(structures[i]);
    trajectoryDots();

    if (state === 'flying' && bird) {
      drawTrumpHead(ctx, bird.position.x, bird.position.y, bird.angle, 1);
    } else if (state === 'aiming' || state === 'settle') {
      const hx = (state === 'aiming' && dragging) ? pull.x : ANCHOR.x;
      const hy = (state === 'aiming' && dragging) ? pull.y : ANCHOR.y;
      drawTrumpHead(ctx, hx, hy, 0, 1);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.fillStyle = '#fff';
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < floaters.length; i++) {
      ctx.fillText(floaters[i].text, floaters[i].x, floaters[i].y);
    }

    for (let i = 0; i < birdsRemaining; i++) {
      drawTrumpHead(ctx, 1180 - i * 28, 28, 0, 0.45);
    }
  }

  function frame() {
    if (auto) {
      if (state === 'menu') drawSky();
      else step();
    }
    requestAnimationFrame(frame);
  }

  function boot() {
    canvas = document.getElementById('view');
    ctx = canvas.getContext('2d');
    menuEl = document.getElementById('menu');
    hudEl = document.getElementById('hud');
    overlayEl = document.getElementById('overlay');
    scoreEl = document.getElementById('score');
    levelNameEl = document.getElementById('level-name');
    overlayTitle = document.getElementById('overlay-title');
    overlayScore = document.getElementById('overlay-score');
    overlayNext = document.getElementById('overlay-next');

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('lostpointercapture', onPointerUp);

    document.getElementById('retry').addEventListener('click', function () { start(currentId); });
    document.getElementById('overlay-retry').addEventListener('click', function () { start(currentId); });
    document.getElementById('menu-btn').addEventListener('click', showMenu);
    document.getElementById('overlay-menu').addEventListener('click', showMenu);
    document.getElementById('overlay-next').addEventListener('click', function () {
      if (state === 'won' && currentId < LEVELS.length) start(currentId + 1);
    });
    const buttons = document.querySelectorAll('#menu button[data-level]');
    for (let i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        start(Number(this.getAttribute('data-level')));
      });
    }

    loadBests();
    updateMenuBests();
    drawSky();
    requestAnimationFrame(frame);
  }

  if (typeof window !== 'undefined') {
    window.__trumpToss = {
      pause: pause,
      start: start,
      tick: tick,
      launch: launch,
      previewVelocity: previewVelocity,
      killTargets: killTargets,
      setBirds: setBirds,
      maxDrift: maxDrift,
      targetsLeft: function () { return targetsLeft; },
      birdsRemaining: function () { return birdsRemaining; },
      score: function () { return score; },
      state: function () { return state; },
      damaged: damaged,
      showMenu: showMenu,
    };
  }

  if (typeof document !== 'undefined') boot();
})();
