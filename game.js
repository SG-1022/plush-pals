(() => {
  "use strict";

  const MIN_CLAW_X = 7;
  const MAX_CLAW_X = 93.5;
  const KEYBOARD_STEP = 1;
  const CLAW_PINCH_HALF_WIDTH = 13;
  const CLAW_TIP_RADIUS = 5;
  const CLAW_TIP_OFFSET = 48;
  const GRAVITY = 1450;
  const MOUSE_RADIUS = 12;
  const MOUSE_MASS = 1.2;
  const MAX_MOUSE_SPEED = 1250;
  const MAX_MOUSE_PUSH = 560;
  const MOUSE_FRICTION = 0.16;
  const BODY_RESTITUTION = 0.1;
  const BODY_FRICTION = 0.24;
  const PHYSICS_STEP = 1 / 60;
  const MAX_PHYSICS_FRAMES = 240;
  const RESET_EXIT_DURATION = 420;
  const RESET_ENTRY_DURATION = 460;
  const RESET_STAGGER = 14;
  const CHUTE_DROP_DURATION = 540;
  const CHUTE_OPEN_DURATION = 180;
  const MAX_PILE_COLUMNS = 8;
  const BODY_MASS_BY_KIND = {
    bear: 1.15,
    bunny: 0.9,
    penguin: 1.05,
    duck: 0.86,
    dino: 1.12
  };
  const PLUSH_DESIGNS = [
    { id: "teddy", kind: "bear", name: "Teddy", color: "#d99b69" },
    { id: "bunny", kind: "bunny", name: "Bunny", color: "#e99bb0" },
    { id: "penguin", kind: "penguin", name: "Pip", color: "#82b7cf" },
    { id: "duck", kind: "duck", name: "Ducky", color: "#f0c84f" },
    { id: "dino", kind: "dino", name: "Dino", color: "#91bd78" },
    { id: "rosie", kind: "bunny", name: "Rosie", color: "#dc7798" },
    { id: "honey", kind: "bear", name: "Honey", color: "#e6b35f" },
    { id: "sunny", kind: "duck", name: "Sunny", color: "#eeb238" },
    { id: "rex", kind: "dino", name: "Rex", color: "#7fa875" },
    { id: "waddles", kind: "penguin", name: "Waddles", color: "#6da2c0" },
    { id: "sprout", kind: "dino", name: "Sprout", color: "#a1c96e" },
    { id: "cocoa", kind: "bear", name: "Cocoa", color: "#ab796d" },
    { id: "snowdrop", kind: "bunny", name: "Snowdrop", color: "#d8cbd0" },
    { id: "lemon", kind: "duck", name: "Lemon", color: "#eadc83" },
    { id: "frosty", kind: "penguin", name: "Frosty", color: "#b0d1d8" }
  ];
  const PRIZES = [
    ...PLUSH_DESIGNS,
    ...PLUSH_DESIGNS.map((prize) => ({ ...prize, id: `${prize.id}-copy` }))
  ];

  const CHARACTER_ART = {
    bear: `
      <g stroke="#72535d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <ellipse cx="50" cy="61" rx="29" ry="27" fill="var(--prize-color)"/>
        <circle cx="31" cy="27" r="13" fill="var(--prize-color)"/>
        <circle cx="69" cy="27" r="13" fill="var(--prize-color)"/>
        <circle cx="31" cy="27" r="6" fill="#f3c2b9" stroke="none"/>
        <circle cx="69" cy="27" r="6" fill="#f3c2b9" stroke="none"/>
        <ellipse cx="50" cy="43" rx="25" ry="23" fill="var(--prize-color)"/>
        <ellipse cx="50" cy="70" rx="17" ry="14" fill="#f5d7b8" stroke="none"/>
        <ellipse cx="27" cy="59" rx="9" ry="17" fill="var(--prize-color)" transform="rotate(-25 27 59)"/>
        <ellipse cx="73" cy="59" rx="9" ry="17" fill="var(--prize-color)" transform="rotate(25 73 59)"/>
        <ellipse cx="38" cy="82" rx="11" ry="7" fill="#f5d7b8"/>
        <ellipse cx="62" cy="82" rx="11" ry="7" fill="#f5d7b8"/>
        <circle cx="42" cy="41" r="2.2" fill="#493b49" stroke="none"/>
        <circle cx="58" cy="41" r="2.2" fill="#493b49" stroke="none"/>
        <ellipse cx="50" cy="49" rx="6" ry="4.3" fill="#79545c" stroke="none"/>
        <path d="M47 54q3 4 6 0" fill="none"/>
        <circle cx="36" cy="49" r="3" fill="#e88f96" stroke="none" opacity=".8"/>
        <circle cx="64" cy="49" r="3" fill="#e88f96" stroke="none" opacity=".8"/>
        <path d="M39 69q11 6 22 0" fill="none" stroke="#d4aa91" stroke-dasharray="2 3"/>
      </g>`,
    bunny: `
      <g stroke="#72535d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <ellipse cx="50" cy="63" rx="28" ry="26" fill="var(--prize-color)"/>
        <ellipse cx="37" cy="23" rx="10" ry="23" fill="var(--prize-color)" transform="rotate(-12 37 23)"/>
        <ellipse cx="63" cy="23" rx="10" ry="23" fill="var(--prize-color)" transform="rotate(12 63 23)"/>
        <ellipse cx="37" cy="23" rx="4" ry="14" fill="#f5c2c7" stroke="none" transform="rotate(-12 37 23)"/>
        <ellipse cx="63" cy="23" rx="4" ry="14" fill="#f5c2c7" stroke="none" transform="rotate(12 63 23)"/>
        <ellipse cx="50" cy="43" rx="25" ry="22" fill="var(--prize-color)"/>
        <ellipse cx="50" cy="72" rx="16" ry="12" fill="#f8e7dd" stroke="none"/>
        <ellipse cx="27" cy="62" rx="8" ry="16" fill="var(--prize-color)" transform="rotate(-24 27 62)"/>
        <ellipse cx="73" cy="62" rx="8" ry="16" fill="var(--prize-color)" transform="rotate(24 73 62)"/>
        <circle cx="42" cy="42" r="2.2" fill="#493b49" stroke="none"/>
        <circle cx="58" cy="42" r="2.2" fill="#493b49" stroke="none"/>
        <path d="M47 49q3-3 6 0q-3 5-6 0" fill="#d9788c"/>
        <path d="M50 54q-4 5-8 1m8-1q4 5 8 1" fill="none"/>
        <circle cx="35" cy="51" r="3" fill="#ed9ba3" stroke="none"/>
        <circle cx="65" cy="51" r="3" fill="#ed9ba3" stroke="none"/>
      </g>`,
    duck: `
      <g stroke="#72535d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <ellipse cx="51" cy="60" rx="31" ry="27" fill="var(--prize-color)"/>
        <path d="M31 70q19 15 39 0" fill="none" stroke="#f8e8b0" stroke-dasharray="2 3"/>
        <ellipse cx="72" cy="58" rx="11" ry="16" fill="var(--prize-color)" transform="rotate(24 72 58)"/>
        <ellipse cx="48" cy="38" rx="24" ry="22" fill="var(--prize-color)"/>
        <path d="M28 34q-3-13 8-18q4 10 0 17" fill="var(--prize-color)"/>
        <path d="M67 46q20-4 25 4q-7 9-25 3z" fill="#ee9953"/>
        <ellipse cx="37" cy="55" rx="11" ry="16" fill="var(--prize-color)" transform="rotate(-28 37 55)"/>
        <ellipse cx="43" cy="83" rx="12" ry="5" fill="#e99a55"/>
        <ellipse cx="66" cy="83" rx="12" ry="5" fill="#e99a55"/>
        <circle cx="57" cy="37" r="2.4" fill="#493b49" stroke="none"/>
        <circle cx="69" cy="37" r="2.4" fill="#493b49" stroke="none"/>
        <circle cx="38" cy="47" r="3" fill="#f39a91" stroke="none"/>
        <path d="M44 69q9 4 17 0" fill="none" stroke="#d6a64c" stroke-dasharray="2 3"/>
      </g>`,
    penguin: `
      <g stroke="#536779" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <ellipse cx="50" cy="55" rx="31" ry="37" fill="var(--prize-color)"/>
        <ellipse cx="50" cy="64" rx="21" ry="25" fill="#f8f2e7" stroke="none"/>
        <ellipse cx="23" cy="57" rx="9" ry="20" fill="var(--prize-color)" transform="rotate(-20 23 57)"/>
        <ellipse cx="77" cy="57" rx="9" ry="20" fill="var(--prize-color)" transform="rotate(20 77 57)"/>
        <ellipse cx="39" cy="83" rx="12" ry="6" fill="#ee9c59"/>
        <ellipse cx="61" cy="83" rx="12" ry="6" fill="#ee9c59"/>
        <circle cx="41" cy="39" r="2.4" fill="#36424c" stroke="none"/>
        <circle cx="59" cy="39" r="2.4" fill="#36424c" stroke="none"/>
        <path d="M45 46q5-4 10 0l-5 7z" fill="#eea354"/>
        <path d="M40 66q10 6 20 0" fill="none" stroke="#d8d0c4" stroke-dasharray="2 3"/>
      </g>`,
    dino: `
      <g stroke="#52684f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 57q-15-3-17-16q15 4 24 11" fill="var(--prize-color)"/>
        <ellipse cx="49" cy="63" rx="30" ry="23" fill="var(--prize-color)"/>
        <path d="M61 55q-1-26 13-38q10-8 20 0q6 7 0 16q-5 7-16 4q-1 14 4 22" fill="var(--prize-color)"/>
        <path d="M65 19l7-12l7 12l7-13l7 16" fill="var(--prize-color)"/>
        <ellipse cx="52" cy="68" rx="17" ry="12" fill="#d3e2ac" stroke="none"/>
        <ellipse cx="33" cy="82" rx="11" ry="7" fill="var(--prize-color)"/>
        <ellipse cx="57" cy="82" rx="11" ry="7" fill="var(--prize-color)"/>
        <ellipse cx="83" cy="30" rx="2.2" ry="2.7" fill="#374638" stroke="none"/>
        <path d="M85 39q6 2 10-1" fill="none"/>
        <circle cx="92" cy="39" r="1.3" fill="#52684f" stroke="none"/>
        <circle cx="75" cy="44" r="2.3" fill="#f4d57c" stroke="none"/>
        <circle cx="67" cy="57" r="2.3" fill="#f4d57c" stroke="none"/>
        <circle cx="45" cy="58" r="2.3" fill="#f4d57c" stroke="none"/>
        <path d="M43 69q9 4 18 0" fill="none" stroke="#a9c27f" stroke-dasharray="2 3"/>
      </g>`
  };

  function makeCharacterArt(kind) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = CHARACTER_ART[kind];
    return svg;
  }

  const elements = {
    machine: document.getElementById("machine"),
    glassWindow: document.getElementById("glass-window"),
    prizePile: document.getElementById("prize-pile"),
    falloutLayer: document.getElementById("fallout-layer"),
    chute: document.querySelector(".chute"),
    chuteMouth: document.querySelector(".chute-mouth"),
    chuteTransitLayer: document.getElementById("chute-transit-layer"),
    claw: document.getElementById("claw"),
    status: document.getElementById("status"),
    roundCount: document.getElementById("round-count"),
    dropButton: document.getElementById("drop-button"),
    resetButton: document.getElementById("reset-pile"),
    touchDrop: document.getElementById("touch-drop"),
    moveLeft: document.getElementById("move-left"),
    moveRight: document.getElementById("move-right"),
    collectionGrid: document.getElementById("collection-grid"),
    collectionCount: document.getElementById("collection-count"),
    clearCollectionButton: document.getElementById("clear-collection")
  };

  const prizeElements = new Map();
  const state = {
    busy: false,
    clawX: 48,
    pressedDirections: new Set(),
    lastFrame: 0,
    collection: new Set(),
    roundWins: [],
    bodies: new Map(),
    physicsWidth: 0,
    physicsHeight: 0,
    chuteBounds: null,
    mouse: {
      active: false,
      x: 0,
      y: 0,
      lastTime: 0
    },
    physicsFrame: 0,
    physicsLastFrame: 0,
    physicsAccumulator: 0,
    physicsFrameCount: 0,
    physicsQuietFrames: 0,
    physicsTask: null,
    physicsResolve: null
  };

  function clearCollection() {
    if (state.busy) return;
    if (state.collection.size === 0) {
      setStatus("Your collection is already empty.");
      return;
    }
    if (!window.confirm("Clear all plushies from this session? This cannot be undone.")) return;

    state.collection.clear();
    renderCollection();
    setStatus("Collection cleared for this session. Your shelf is ready for new pals!");
  }

  function makePrize(prize, index) {
    const item = document.createElement("div");
    item.className = "prize";
    item.dataset.prizeId = prize.id;
    item.dataset.kind = prize.kind;
    item.style.setProperty("--prize-color", prize.color);
    item.style.setProperty("--prize-tilt", `${((index * 17) % 19) - 9}deg`);
    item.setAttribute("aria-label", prize.name);

    const art = document.createElement("span");
    art.className = "prize-art";
    art.append(makeCharacterArt(prize.kind));
    item.append(art);
    elements.prizePile.append(item);
    prizeElements.set(prize.id, item);
  }

  function renderCollection() {
    elements.collectionGrid.replaceChildren();
    elements.collectionCount.textContent = String(state.collection.size);
    if (state.collection.size === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-collection";
      empty.innerHTML = '<span aria-hidden="true">♡</span><span>Your shelf is waiting for its first pal!</span>';
      elements.collectionGrid.append(empty);
      return;
    }

    for (const prize of PRIZES) {
      if (!state.collection.has(prize.id)) continue;
      const card = document.createElement("div");
      card.className = "collection-card";
      const art = document.createElement("span");
      art.className = "collection-art";
      art.style.setProperty("--prize-color", prize.color);
      art.setAttribute("aria-hidden", "true");
      art.append(makeCharacterArt(prize.kind));
      const name = document.createElement("span");
      name.className = "collection-name";
      name.textContent = prize.name;
      card.append(art, name);
      elements.collectionGrid.append(card);
    }
  }

  function updateControls() {
    const disabled = state.busy;
    elements.dropButton.disabled = disabled;
    elements.resetButton.disabled = disabled;
    elements.touchDrop.disabled = disabled;
    elements.moveLeft.disabled = disabled;
    elements.moveRight.disabled = disabled;
    elements.clearCollectionButton.disabled = disabled;
  }

  function setStatus(message) {
    elements.status.textContent = message;
  }

  function setClawX(x) {
    state.clawX = Math.max(MIN_CLAW_X, Math.min(MAX_CLAW_X, x));
    elements.machine.style.setProperty("--machine-x", `${state.clawX}%`);
  }

  function setDropHeight(height) {
    elements.machine.style.setProperty("--drop-height", `${height}%`);
    elements.machine.style.setProperty("--drop-scale", String(height / 100));
  }

  async function dropPrizeThroughChute(prizeElement) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animation;
    elements.chute.classList.add("is-open");
    try {
      if (!reducedMotion) await sleep(CHUTE_OPEN_DURATION);

      const layerBounds = elements.chuteTransitLayer.getBoundingClientRect();
      const mouthBounds = elements.chuteMouth.getBoundingClientRect();
      const mouthCenterX = mouthBounds.left + mouthBounds.width / 2;
      const mouthCenterY = mouthBounds.top + mouthBounds.height / 2;
      const prizeHeight = prizeElement.getBoundingClientRect().height;
      const dropOffset = Math.max(0, mouthBounds.top - layerBounds.top - prizeHeight - 19);
      setClawX(((mouthCenterX - layerBounds.left) / elements.chuteTransitLayer.clientWidth) * 100);
      setDropHeight((dropOffset / elements.chuteTransitLayer.clientHeight) * 100);
      if (!reducedMotion) await sleep(700);

      const insetTop = Math.max(0, mouthBounds.top - layerBounds.top);
      const insetRight = Math.max(0, layerBounds.right - mouthBounds.right);
      const insetBottom = Math.max(0, layerBounds.bottom - mouthBounds.bottom);
      const insetLeft = Math.max(0, mouthBounds.left - layerBounds.left);
      elements.chuteTransitLayer.style.clipPath =
        `inset(${insetTop}px ${insetRight}px ${insetBottom}px ${insetLeft}px round 8px 8px 2px 2px)`;
      elements.chuteTransitLayer.style.visibility = "visible";
      elements.chuteTransitLayer.append(prizeElement);
      prizeElement.classList.remove("captured");
      prizeElement.classList.add("physics-active", "falling");
      prizeElement.style.left = `${mouthCenterX - layerBounds.left}px`;
      prizeElement.style.top = `${mouthCenterY - layerBounds.top}px`;
      elements.claw.classList.remove("closed");

      if (!reducedMotion) {
        animation = prizeElement.animate(
          [
            { translate: "0 0", rotate: "0deg", scale: "1" },
            { translate: "0 84px", rotate: "12deg", scale: ".72" }
          ],
          {
            duration: CHUTE_DROP_DURATION,
            easing: "cubic-bezier(.42, 0, .78, .35)",
            fill: "both"
          }
        );
        await animation.finished;
      }

      prizeElement.classList.add("won");
      prizeElement.classList.remove("physics-active", "falling");
      prizeElement.style.left = "";
      prizeElement.style.top = "";
      return true;
    } finally {
      if (animation) animation.cancel();
      elements.chuteTransitLayer.style.visibility = "hidden";
      elements.chuteTransitLayer.style.clipPath = "";
      elements.chute.classList.remove("is-open");
      setDropHeight(0);
    }
  }

  function physicsBounds() {
    return {
      width: elements.prizePile.clientWidth,
      height: elements.prizePile.clientHeight
    };
  }

  function updateChuteBounds() {
    const pileRect = elements.prizePile.getBoundingClientRect();
    const chuteRect = elements.chute.getBoundingClientRect();
    const prize = prizeElements.values().next().value;
    const prizeRect = prize.getBoundingClientRect();
    state.chuteBounds = {
      left: chuteRect.left - pileRect.left,
      top: chuteRect.top - pileRect.top,
      halfWidth: prizeRect.width / 2 + 4,
      halfHeight: prizeRect.height / 2 + 4
    };
  }

  function prizeRadius(width) {
    return Math.min(30, Math.max(17, width * 0.07));
  }

  function massForBody(kind, radius) {
    return BODY_MASS_BY_KIND[kind] * (radius / 24) ** 2;
  }

  function clampValue(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
  }

  function getPileRowCounts(total, width, radius) {
    if (total === 0) return [];

    const spacing = radius * 2;
    const columns = Math.min(
      MAX_PILE_COLUMNS,
      Math.max(1, Math.floor((width - radius * 3) / spacing) + 1)
    );
    const rowCount = Math.ceil(total / columns);
    const rowSize = Math.floor(total / rowCount);
    const largerRows = total % rowCount;
    return Array.from({ length: rowCount }, (_, row) => rowSize + Number(row < largerRows));
  }

  function renderBody(body) {
    const item = prizeElements.get(body.id);
    item.style.left = `${body.x}px`;
    item.style.top = `${body.y}px`;
    item.style.setProperty("--physics-rotation", `${body.angle}rad`);
  }

  function renderBodies() {
    state.bodies.forEach(renderBody);
  }

  function createPileBodies(prizes = PRIZES) {
    const { width, height } = physicsBounds();
    updateChuteBounds();
    const radius = prizeRadius(width);
    state.physicsWidth = width;
    state.physicsHeight = height;
    state.bodies.clear();
    let prizeIndex = 0;
    const spacing = radius * 2;
    const verticalSpacing = radius * Math.sqrt(3);

    getPileRowCounts(prizes.length, width, radius).forEach((count, row) => {
      const rowWidth = (count - 1) * spacing;
      const left = (width - rowWidth) / 2;
      const stagger = row % 2 === 1 ? spacing / 2 : 0;
      for (let column = 0; column < count; column += 1) {
        const prize = prizes[prizeIndex];
        const jitter = ((prizeIndex % 3) - 1) * radius * 0.045;
        const mass = massForBody(prize.kind, radius);
        const body = {
          id: prize.id,
          kind: prize.kind,
          x: left + stagger + column * spacing + jitter,
          y: height - radius - row * verticalSpacing,
          vx: 0,
          vy: 0,
          radius,
          mass,
          inertia: 0.5 * mass * radius * radius,
          angle: 0,
          angularVelocity: 0
        };
        state.bodies.set(prize.id, body);
        prizeIndex += 1;
      }
    });

    for (let step = 0; step < 300; step += 1) simulatePhysicsStep(PHYSICS_STEP);
    state.bodies.forEach((body) => {
      body.vx = 0;
      body.vy = 0;
      body.angularVelocity = 0;
    });
    renderBodies();
  }

  function constrainBody(body, bounds, delta) {
    const { width, height } = bounds;
    const chute = state.chuteBounds;
    if (chute && body.y + chute.halfHeight > chute.top && body.x + chute.halfWidth > chute.left) {
      body.x = chute.left - chute.halfWidth;
      if (body.vx > 0) body.vx *= -0.12;
    }

    if (body.x < body.radius) {
      body.x = body.radius;
      if (body.vx < 0) body.vx *= -0.12;
    } else if (body.x > width - body.radius) {
      body.x = width - body.radius;
      if (body.vx > 0) body.vx *= -0.12;
    }

    if (body.y > height - body.radius) {
      body.y = height - body.radius;
      if (body.vy > 0) body.vy *= -0.12;
      const floorFriction = Math.pow(0.82, delta / PHYSICS_STEP);
      body.vx *= floorFriction;
      body.angularVelocity *= floorFriction;
      if (Math.abs(body.vy) < 22) body.vy = 0;
      if (Math.abs(body.vx) < 5) body.vx = 0;
      if (Math.abs(body.angularVelocity) < 0.06) body.angularVelocity = 0;
    }
  }

  function resolveMouseContact(body) {
    if (!state.mouse.active) return;

    let dx = body.x - state.mouse.x;
    let dy = body.y - state.mouse.y;
    let distance = Math.hypot(dx, dy);
    const minimumDistance = body.radius + MOUSE_RADIUS;
    if (distance >= minimumDistance) return;
    if (distance < 0.001) {
      dx = 1;
      dy = 0;
      distance = 1;
    }

    const nx = dx / distance;
    const ny = dy / distance;
    const overlap = minimumDistance - distance;
    body.x += nx * overlap;
    body.y += ny * overlap;

    const normalSpeed = body.vx * nx + body.vy * ny;
    if (normalSpeed < 0) {
      const bounce = -(1 + BODY_RESTITUTION) * normalSpeed;
      body.vx += bounce * nx;
      body.vy += bounce * ny;
    }
  }

  function simulatePhysicsStep(delta) {
    const bounds = physicsBounds();
    const bodies = [...state.bodies.values()];
    bodies.forEach((body) => {
      body.vy += GRAVITY * delta;
      body.x += body.vx * delta;
      body.y += body.vy * delta;
      body.angle += body.angularVelocity * delta;
      body.vx *= Math.exp(-0.08 * delta);
      body.vy *= Math.exp(-0.08 * delta);
      body.angularVelocity *= Math.exp(-1.8 * delta);
      constrainBody(body, bounds, delta);
    });

    for (let pass = 0; pass < 4; pass += 1) {
      for (let first = 0; first < bodies.length; first += 1) {
        for (let second = first + 1; second < bodies.length; second += 1) {
          const a = bodies[first];
          const b = bodies[second];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let distance = Math.hypot(dx, dy);
          const minimumDistance = a.radius + b.radius;
          if (distance >= minimumDistance) continue;
          if (distance < 0.001) {
            dx = 0.001;
            dy = 0;
            distance = 0.001;
          }

          const nx = dx / distance;
          const ny = dy / distance;
          const overlap = minimumDistance - distance;
          const inverseMassA = 1 / a.mass;
          const inverseMassB = 1 / b.mass;
          const inverseMassTotal = inverseMassA + inverseMassB;
          const correction = Math.max(0, overlap - 0.2) * 0.78 / inverseMassTotal;
          a.x -= nx * correction * inverseMassA;
          a.y -= ny * correction * inverseMassA;
          b.x += nx * correction * inverseMassB;
          b.y += ny * correction * inverseMassB;

          const relativeNormalSpeed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          let normalImpulse = 0;
          if (relativeNormalSpeed < 0) {
            normalImpulse = -(1 + BODY_RESTITUTION) * relativeNormalSpeed / inverseMassTotal;
            a.vx -= normalImpulse * nx * inverseMassA;
            a.vy -= normalImpulse * ny * inverseMassA;
            b.vx += normalImpulse * nx * inverseMassB;
            b.vy += normalImpulse * ny * inverseMassB;
          }

          if (normalImpulse > 0) {
            const tangentX = -ny;
            const tangentY = nx;
            const contactAX = nx * a.radius;
            const contactAY = ny * a.radius;
            const contactBX = -nx * b.radius;
            const contactBY = -ny * b.radius;
            const crossATangent = contactAX * tangentY - contactAY * tangentX;
            const crossBTangent = contactBX * tangentY - contactBY * tangentX;
            const tangentSpeedA = a.vx * tangentX + a.vy * tangentY
              + a.angularVelocity * crossATangent;
            const tangentSpeedB = b.vx * tangentX + b.vy * tangentY
              + b.angularVelocity * crossBTangent;
            const tangentDenominator = inverseMassTotal
              + crossATangent * crossATangent / a.inertia
              + crossBTangent * crossBTangent / b.inertia;
            const tangentImpulse = clampValue(
              -(tangentSpeedB - tangentSpeedA) / tangentDenominator,
              -normalImpulse * BODY_FRICTION,
              normalImpulse * BODY_FRICTION
            );
            a.vx -= tangentImpulse * tangentX * inverseMassA;
            a.vy -= tangentImpulse * tangentY * inverseMassA;
            b.vx += tangentImpulse * tangentX * inverseMassB;
            b.vy += tangentImpulse * tangentY * inverseMassB;
            a.angularVelocity -= crossATangent * tangentImpulse / a.inertia;
            b.angularVelocity += crossBTangent * tangentImpulse / b.inertia;
          }
          constrainBody(a, bounds, delta);
          constrainBody(b, bounds, delta);
        }
      }
      bodies.forEach((body) => {
        resolveMouseContact(body);
        constrainBody(body, bounds, delta);
      });
    }
  }

  function mouseImpactTime(startX, startY, endX, endY, centerX, centerY, radius) {
    const dx = endX - startX;
    const dy = endY - startY;
    const offsetX = startX - centerX;
    const offsetY = startY - centerY;
    const startDistanceSquared = offsetX * offsetX + offsetY * offsetY;
    if (startDistanceSquared <= radius * radius) return 0;

    const segmentLengthSquared = dx * dx + dy * dy;
    if (segmentLengthSquared < 0.001) return null;
    const projection = (offsetX * dx + offsetY * dy);
    const discriminant = projection * projection
      - segmentLengthSquared * (startDistanceSquared - radius * radius);
    if (discriminant < 0) return null;

    const impactTime = (-projection - Math.sqrt(discriminant)) / segmentLengthSquared;
    return impactTime >= 0 && impactTime <= 1 ? impactTime : null;
  }

  function applyMouseImpact(startX, startY, endX, endY, velocityX, velocityY) {
    const speed = Math.hypot(velocityX, velocityY);
    if (speed < 1) return;

    let impact = null;
    state.bodies.forEach((body) => {
      const impactTime = mouseImpactTime(
        startX,
        startY,
        endX,
        endY,
        body.x,
        body.y,
        body.radius + MOUSE_RADIUS
      );
      if (impactTime === null || (impact && impactTime >= impact.impactTime)) return;

      const contactX = startX + (endX - startX) * impactTime;
      const contactY = startY + (endY - startY) * impactTime;
      let normalX = body.x - contactX;
      let normalY = body.y - contactY;
      let normalLength = Math.hypot(normalX, normalY);
      if (normalLength < 0.001) {
        normalX = velocityX / speed;
        normalY = velocityY / speed;
        normalLength = 1;
      }
      normalX /= normalLength;
      normalY /= normalLength;
      const approachingSpeed = velocityX * normalX + velocityY * normalY
        - body.vx * normalX - body.vy * normalY;
      if (approachingSpeed <= 0) return;

      impact = { body, impactTime, normalX, normalY, approachingSpeed };
    });

    if (!impact) return;

    const { body, normalX, normalY, approachingSpeed } = impact;
    const inverseMass = 1 / body.mass;
    const inverseMassTotal = inverseMass + 1 / MOUSE_MASS;
    const normalImpulse = Math.min(
      MAX_MOUSE_PUSH,
      Math.max(24, (1 + BODY_RESTITUTION) * approachingSpeed / inverseMassTotal)
    );
    body.vx += normalX * normalImpulse * inverseMass;
    body.vy += normalY * normalImpulse * inverseMass;

    const tangentX = -normalY;
    const tangentY = normalX;
    const contactX = -normalX * body.radius;
    const contactY = -normalY * body.radius;
    const crossContactTangent = contactX * tangentY - contactY * tangentX;
    const bodyTangentSpeed = body.vx * tangentX + body.vy * tangentY
      + body.angularVelocity * crossContactTangent;
    const mouseTangentSpeed = velocityX * tangentX + velocityY * tangentY;
    const tangentDenominator = inverseMassTotal
      + crossContactTangent * crossContactTangent / body.inertia;
    const tangentImpulse = clampValue(
      (mouseTangentSpeed - bodyTangentSpeed) / tangentDenominator,
      -normalImpulse * MOUSE_FRICTION,
      normalImpulse * MOUSE_FRICTION
    );
    body.vx += tangentImpulse * tangentX * inverseMass;
    body.vy += tangentImpulse * tangentY * inverseMass;
    body.angularVelocity += crossContactTangent * tangentImpulse / body.inertia;
    startPilePhysics();
  }

  function setMousePosition(event) {
    if (event.pointerType !== "mouse" || state.busy) return;
    const pileBounds = elements.prizePile.getBoundingClientRect();
    const x = event.clientX - pileBounds.left;
    const y = event.clientY - pileBounds.top;
    const justEntered = !state.mouse.active;
    state.mouse.active = true;
    state.mouse.x = x;
    state.mouse.y = y;
    state.mouse.lastTime = event.timeStamp;

    if (justEntered) {
      let nearest = null;
      state.bodies.forEach((body) => {
        const distance = Math.hypot(body.x - x, body.y - y);
        if (distance <= body.radius + MOUSE_RADIUS && (!nearest || distance < nearest.distance)) {
          nearest = { body, distance };
        }
      });
      if (nearest) {
        let directionX = nearest.body.x - x;
        let directionY = nearest.body.y - y;
        let length = Math.hypot(directionX, directionY);
        if (length < 0.001) {
          directionX = 1;
          directionY = 0;
          length = 1;
        }
        directionX /= length;
        directionY /= length;
        const entryImpulse = MOUSE_MASS * 42;
        nearest.body.vx += directionX * entryImpulse / nearest.body.mass;
        nearest.body.vy += directionY * entryImpulse / nearest.body.mass;
        startPilePhysics();
      }
    }
  }

  function moveMouseCollider(event) {
    if (event.pointerType !== "mouse" || state.busy) return;
    const pileBounds = elements.prizePile.getBoundingClientRect();
    const x = event.clientX - pileBounds.left;
    const y = event.clientY - pileBounds.top;
    if (!state.mouse.active) {
      setMousePosition(event);
      return;
    }

    const elapsed = clampValue((event.timeStamp - state.mouse.lastTime) / 1000, 1 / 240, 0.08);
    const velocityX = clampValue((x - state.mouse.x) / elapsed, -MAX_MOUSE_SPEED, MAX_MOUSE_SPEED);
    const velocityY = clampValue((y - state.mouse.y) / elapsed, -MAX_MOUSE_SPEED, MAX_MOUSE_SPEED);
    if (Math.hypot(x - state.mouse.x, y - state.mouse.y) > 0.1) {
      applyMouseImpact(state.mouse.x, state.mouse.y, x, y, velocityX, velocityY);
    }

    state.mouse.x = x;
    state.mouse.y = y;
    state.mouse.lastTime = event.timeStamp;
  }

  function deactivateMouse() {
    state.mouse.active = false;
    state.mouse.lastTime = 0;
  }

  function pileIsMoving() {
    return [...state.bodies.values()].some((body) =>
      Math.abs(body.vx) > 7 || Math.abs(body.vy) > 7 || Math.abs(body.angularVelocity) > 0.06
    );
  }

  function finishPilePhysics() {
    state.physicsFrame = 0;
    state.physicsLastFrame = 0;
    state.physicsAccumulator = 0;
    state.physicsFrameCount = 0;
    state.physicsQuietFrames = 0;
    state.bodies.forEach((body) => {
      if (Math.abs(body.vx) < 8) body.vx = 0;
      if (Math.abs(body.vy) < 8) body.vy = 0;
      if (Math.abs(body.angularVelocity) < 0.08) body.angularVelocity = 0;
    });
    renderBodies();
    elements.prizePile.querySelectorAll(".physics-active").forEach((item) => {
      item.classList.remove("physics-active");
      item.classList.add("settling");
      window.setTimeout(() => item.classList.remove("settling"), 650);
    });
    const resolve = state.physicsResolve;
    state.physicsResolve = null;
    state.physicsTask = null;
    if (resolve) resolve();
  }

  function animatePilePhysics(timestamp) {
    state.physicsFrame = 0;
    const elapsed = state.physicsLastFrame
      ? Math.min((timestamp - state.physicsLastFrame) / 1000, 0.04)
      : PHYSICS_STEP;
    state.physicsLastFrame = timestamp;
    state.physicsAccumulator += elapsed;

    let steps = 0;
    while (state.physicsAccumulator >= PHYSICS_STEP && steps < 3) {
      simulatePhysicsStep(PHYSICS_STEP);
      state.physicsAccumulator -= PHYSICS_STEP;
      steps += 1;
    }
    renderBodies();
    state.physicsFrameCount += steps;

    if (pileIsMoving()) {
      state.physicsQuietFrames = 0;
    } else {
      state.physicsQuietFrames += 1;
    }

    if (state.physicsQuietFrames < 6 && state.physicsFrameCount < MAX_PHYSICS_FRAMES) {
      state.physicsFrame = window.requestAnimationFrame(animatePilePhysics);
      return;
    }

    if (state.physicsFrameCount >= MAX_PHYSICS_FRAMES) {
      state.bodies.forEach((body) => {
        body.vx = 0;
        body.vy = 0;
        body.angularVelocity = 0;
      });
    }
    finishPilePhysics();
  }

  function startPilePhysics() {
    if (state.physicsTask) return;

    state.physicsTask = new Promise((resolve) => {
      state.physicsResolve = resolve;
    });
    state.physicsLastFrame = 0;
    state.physicsAccumulator = 0;
    state.physicsFrameCount = 0;
    state.physicsQuietFrames = 0;
    elements.prizePile.querySelectorAll(".prize:not(.won)").forEach((item) => {
      item.classList.add("physics-active");
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let step = 0; step < 180; step += 1) simulatePhysicsStep(PHYSICS_STEP);
      renderBodies();
      finishPilePhysics();
      return;
    }
    state.physicsFrame = window.requestAnimationFrame(animatePilePhysics);
  }

  async function waitForPilePhysics() {
    if (state.physicsTask) await state.physicsTask;
  }

  function findClawCollision() {
    const { width } = physicsBounds();
    const clawX = width * state.clawX / 100;
    const collisions = [];

    state.bodies.forEach((body) => {
      const centerOffset = body.x - clawX;
      if (Math.abs(centerOffset) > CLAW_PINCH_HALF_WIDTH) return;
      const reach = body.radius + CLAW_TIP_RADIUS;
      const leftOffset = centerOffset + CLAW_PINCH_HALF_WIDTH;
      const rightOffset = centerOffset - CLAW_PINCH_HALF_WIDTH;
      if (Math.abs(leftOffset) >= reach || Math.abs(rightOffset) >= reach) return;
      const leftContact = body.y - Math.sqrt(reach * reach - leftOffset * leftOffset);
      const rightContact = body.y - Math.sqrt(reach * reach - rightOffset * rightOffset);
      const contactY = Math.max(leftContact, rightContact);
      collisions.push({ body, contactY, offset: Math.abs(centerOffset) });
    });

    return collisions.sort((a, b) => a.contactY - b.contactY || a.offset - b.offset)[0] || null;
  }

  async function settlePile() {
    elements.prizePile.querySelectorAll(".prize:not(.won)").forEach((item) => item.classList.add("physics-active"));
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let frame = 0; frame < 54; frame += 1) {
        await new Promise((resolve) => window.requestAnimationFrame(resolve));
        simulatePhysicsStep(1 / 60);
        simulatePhysicsStep(1 / 60);
        renderBodies();
      }
    }
    for (let step = 0; step < 180; step += 1) simulatePhysicsStep(1 / 60);
    state.bodies.forEach((body) => {
      if (Math.abs(body.vx) < 8) body.vx = 0;
      if (Math.abs(body.vy) < 8) body.vy = 0;
      if (Math.abs(body.angularVelocity) < 0.08) body.angularVelocity = 0;
    });
    renderBodies();
    elements.prizePile.querySelectorAll(".physics-active").forEach((item) => {
      item.classList.remove("physics-active");
      item.classList.add("settling");
      window.setTimeout(() => item.classList.remove("settling"), 650);
    });
  }

  function reflowPile() {
    updateChuteBounds();
    if (state.busy || state.bodies.size === 0) return;
    const { width, height } = physicsBounds();
    if (!width || !height || !state.physicsWidth || !state.physicsHeight) return;
    const scaleX = width / state.physicsWidth;
    const scaleY = height / state.physicsHeight;
    state.bodies.forEach((body) => {
      body.x *= scaleX;
      body.y *= scaleY;
      body.radius = prizeRadius(width);
      body.mass = massForBody(body.kind, body.radius);
      body.inertia = 0.5 * body.mass * body.radius * body.radius;
      body.vx = 0;
      body.vy = 0;
      body.angularVelocity = 0;
    });
    state.physicsWidth = width;
    state.physicsHeight = height;
    renderBodies();
  }

  function sleep(milliseconds) {
    return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
  }

  async function dropClaw() {
    if (state.busy) return;

    state.busy = true;
    state.pressedDirections.clear();
    deactivateMouse();
    updateControls();
    await waitForPilePhysics();
    setStatus("Down, down, down…");
    const collision = findClawCollision();
    const target = collision ? PRIZES.find((prize) => prize.id === collision.body.id) : null;
    const targetElement = target ? prizeElements.get(target.id) : null;
    const emptyDrop = elements.prizePile.clientHeight - CLAW_TIP_OFFSET;
    const contactDrop = collision ? collision.contactY - CLAW_TIP_OFFSET : emptyDrop;
    const descent = Math.max(8, Math.min(76, (contactDrop / elements.glassWindow.clientHeight) * 100));
    setDropHeight(descent);
    await sleep(720);

    if (!target) {
      elements.claw.classList.add("closed");
      setStatus("So close! Try lining up right over a pal.");
      await sleep(250);
      setDropHeight(0);
      await sleep(700);
    } else {
      const prize = target;
      elements.claw.classList.add("closed");
      const prizeElement = prizeElements.get(prize.id);
      const capturedBody = state.bodies.get(prize.id);
      state.bodies.delete(prize.id);
      prizeElement.style.left = "";
      prizeElement.style.top = "";
      elements.glassWindow.append(prizeElement);
      prizeElement.classList.add("captured");
      setStatus(`Got a good grip on ${prize.name}!`);
      await sleep(260);
      setDropHeight(0);
      await sleep(720);
      setStatus("Taking your prize to the chute…");
      setClawX(MAX_CLAW_X);
      await sleep(760);
      setStatus(`Dropping ${prize.name} through the prize chute…`);
      let chuteSucceeded = false;
      try {
        chuteSucceeded = await dropPrizeThroughChute(prizeElement);
      } catch (error) {
        console.error("Could not complete the plush's chute drop.", error);
      }

      if (chuteSucceeded) {
        state.roundWins.push(prize);
        if (state.collection.has(prize.id)) {
          setStatus(`${prize.name} is already on your shelf this session — what a cute repeat!`);
        } else {
          state.collection.add(prize.id);
          renderCollection();
          setStatus(`${prize.name} is yours! Added to your collection for this session.`);
        }
        await sleep(700);
        await settlePile();
        await sleep(320);
      } else {
        prizeElement.classList.remove("won", "captured", "falling", "physics-active", "settling");
        prizeElement.style.left = "";
        prizeElement.style.top = "";
        elements.prizePile.append(prizeElement);
        if (capturedBody) {
          state.bodies.set(prize.id, capturedBody);
          renderBody(capturedBody);
          await settlePile();
        }
        setStatus(`The drop was interrupted. ${prize.name} is back in the pile; try again.`);
      }
    }

    elements.claw.classList.remove("closed");
    state.busy = false;
    elements.roundCount.textContent = String(state.roundWins.length);
    updateControls();
  }

  function shufflePrizes() {
    const shuffled = [...PRIZES];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  }

  async function animatePrizeSet(items, fallingIn) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || items.length === 0) return [];

    const duration = fallingIn ? RESET_ENTRY_DURATION : RESET_EXIT_DURATION;
    const glassTop = elements.glassWindow.getBoundingClientRect().top;
    const animations = items.map((item, index) => {
      const angle = index % 2 === 0 ? "-10deg" : "10deg";
      const bounds = item.getBoundingClientRect();
      const distance = fallingIn
        ? Math.min(-190, Math.floor(glassTop - bounds.bottom - 12))
        : Math.max(12, Math.ceil(window.innerHeight - bounds.top + 12));
      const frames = fallingIn
        ? [
            { translate: `0 ${distance}px`, rotate: angle, scale: ".92", opacity: 1 },
            { translate: "0 0", rotate: "0deg", scale: "1", opacity: 1 }
          ]
        : [
            { translate: "0 0", rotate: "0deg", scale: "1" },
            { translate: `0 ${distance}px`, rotate: angle, scale: "1" }
          ];
      return item.animate(frames, {
        duration,
        delay: index * RESET_STAGGER,
        easing: fallingIn ? "cubic-bezier(.16, 1, .3, 1)" : "cubic-bezier(.4, 0, .8, .5)",
        fill: "both"
      });
    });

    try {
      await Promise.all(animations.map((animation) => animation.finished));
    } catch (error) {
      animations.forEach((animation) => animation.cancel());
      throw error;
    }
    if (fallingIn) animations.forEach((animation) => animation.cancel());
    return fallingIn ? [] : animations;
  }

  async function resetPile() {
    if (state.busy) return;

    state.busy = true;
    state.pressedDirections.clear();
    deactivateMouse();
    updateControls();
    await waitForPilePhysics();
    let exitAnimations = [];
    const currentItems = [...elements.prizePile.querySelectorAll(".prize")];
    const archivedItems = [...elements.chuteTransitLayer.querySelectorAll(".prize.won")];
    const originalItemState = new Map(currentItems.map((item) => [item, {
      className: item.className,
      left: item.style.left,
      top: item.style.top,
      physicsRotation: item.style.getPropertyValue("--physics-rotation")
    }]));
    const originalArchivedState = new Map(archivedItems.map((item) => [item, {
      className: item.className,
      left: item.style.left,
      top: item.style.top,
      physicsRotation: item.style.getPropertyValue("--physics-rotation")
    }]));
    const previousBodies = [...state.bodies].map(([id, body]) => [id, { ...body }]);
    const previousRoundWins = [...state.roundWins];
    const previousRoundCount = elements.roundCount.textContent;
    const previousPhysicsWidth = state.physicsWidth;
    const previousPhysicsHeight = state.physicsHeight;
    const previousClawX = state.clawX;
    try {
      const activeItems = currentItems.filter((item) => !item.classList.contains("won"));
      setStatus("The old pals are tumbling out…");
      activeItems.forEach((item) => {
        const bounds = item.getBoundingClientRect();
        elements.falloutLayer.append(item);
        item.style.left = `${bounds.left + bounds.width / 2}px`;
        item.style.top = `${bounds.top + bounds.height / 2}px`;
      });
      exitAnimations = await animatePrizeSet(activeItems, false);
      elements.falloutLayer.replaceChildren();
      exitAnimations.forEach((animation) => animation.cancel());
      exitAnimations = [];
      elements.prizePile.replaceChildren();

      const freshPrizes = shufflePrizes();
      const freshItems = freshPrizes.map((prize) => prizeElements.get(prize.id));
      freshItems.forEach((item) => {
        item.classList.remove("won", "captured", "settling", "physics-active");
        item.style.left = "";
        item.style.top = "";
      });
      elements.prizePile.append(...freshItems);
      createPileBodies(freshPrizes);

      state.roundWins = [];
      elements.roundCount.textContent = "0";
      setClawX(48);
      setDropHeight(0);
      setStatus("A fresh batch is falling in…");
      await animatePrizeSet(freshItems, true);
      setStatus("Ready when you are — line up a plush!");
    } catch (error) {
      exitAnimations.forEach((animation) => animation.cancel());
      elements.falloutLayer.replaceChildren();
      elements.prizePile.replaceChildren(...currentItems);
      currentItems.forEach((item) => {
        const original = originalItemState.get(item);
        item.className = original.className;
        item.style.left = original.left;
        item.style.top = original.top;
        item.style.setProperty("--physics-rotation", original.physicsRotation);
      });
      archivedItems.forEach((item) => {
        const original = originalArchivedState.get(item);
        item.className = original.className;
        item.style.left = original.left;
        item.style.top = original.top;
        item.style.setProperty("--physics-rotation", original.physicsRotation);
        elements.chuteTransitLayer.append(item);
      });
      elements.chuteTransitLayer.style.visibility = "hidden";
      elements.chuteTransitLayer.style.clipPath = "";
      state.bodies = new Map(previousBodies);
      state.roundWins = previousRoundWins;
      state.physicsWidth = previousPhysicsWidth;
      state.physicsHeight = previousPhysicsHeight;
      elements.roundCount.textContent = previousRoundCount;
      setClawX(previousClawX);
      setDropHeight(0);
      setStatus("The reset couldn't finish. Try again.");
      console.error("Could not reset the plush pile.", error);
      throw error;
    } finally {
      state.busy = false;
      state.pressedDirections.clear();
      updateControls();
    }
  }

  function animateMovement(timestamp) {
    if (!state.lastFrame) state.lastFrame = timestamp;
    const elapsed = Math.min(timestamp - state.lastFrame, 40);
    state.lastFrame = timestamp;
    if (!state.busy && state.pressedDirections.size > 0) {
      const direction = Number(state.pressedDirections.has("right")) - Number(state.pressedDirections.has("left"));
      setClawX(state.clawX + direction * elapsed * 0.035);
    }
    window.requestAnimationFrame(animateMovement);
  }

  function directionForKey(key) {
    const normalized = key.toLowerCase();
    if (normalized === "arrowleft" || normalized === "a") return "left";
    if (normalized === "arrowright" || normalized === "d") return "right";
    return null;
  }

  document.addEventListener("keydown", (event) => {
    const direction = directionForKey(event.key);
    if (direction) {
      event.preventDefault();
      if (state.busy) return;
      if (!state.pressedDirections.has(direction)) {
        setClawX(state.clawX + (direction === "right" ? KEYBOARD_STEP : -KEYBOARD_STEP));
      }
      state.pressedDirections.add(direction);
    } else if (event.code === "Space" || event.key === "Enter") {
      if (event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      dropClaw();
    }
  });

  document.addEventListener("keyup", (event) => {
    const direction = directionForKey(event.key);
    if (direction) state.pressedDirections.delete(direction);
  });

  window.addEventListener("blur", () => {
    state.pressedDirections.clear();
    deactivateMouse();
  });

  function bindHoldButton(button, direction) {
    button.addEventListener("pointerdown", (event) => {
      if (state.busy) return;
      event.preventDefault();
      state.pressedDirections.add(direction);
      button.setPointerCapture(event.pointerId);
    });
    const release = () => state.pressedDirections.delete(direction);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
    button.addEventListener("contextmenu", (event) => event.preventDefault());
  }

  bindHoldButton(elements.moveLeft, "left");
  bindHoldButton(elements.moveRight, "right");
  elements.glassWindow.addEventListener("pointerenter", setMousePosition);
  elements.glassWindow.addEventListener("pointermove", moveMouseCollider);
  elements.glassWindow.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") deactivateMouse();
  });
  elements.dropButton.addEventListener("click", dropClaw);
  elements.touchDrop.addEventListener("click", dropClaw);
  elements.resetButton.addEventListener("click", resetPile);
  elements.clearCollectionButton.addEventListener("click", clearCollection);

  PRIZES.forEach(makePrize);
  renderCollection();
  createPileBodies();
  updateControls();
  setClawX(state.clawX);
  window.requestAnimationFrame(animateMovement);
  window.addEventListener("resize", () => window.requestAnimationFrame(reflowPile));
})();
