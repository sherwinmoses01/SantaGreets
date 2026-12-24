(() => {
  const siteBg = document.querySelector(".site-bg");

  // Phase 1 elements
  const banner = document.getElementById("cookie-banner");
  const acceptBtn = document.getElementById("cookie-accept");
  const rejectBtn = document.getElementById("cookie-reject");
  const overlay = document.getElementById("cutscene-overlay");
  const crumbsContainer = document.getElementById("crumbs");

  const bite1 = document.getElementById("bite-1");
  const bite2 = document.getElementById("bite-2");
  const bite3 = document.getElementById("bite-3");

  // Phase 2 elements
  const orderSection = document.getElementById("order-section");
  const orderAcceptBtn = document.getElementById("order-accept");
  const orderRejectBtn = document.getElementById("order-reject");
  const tauntOverlay = document.getElementById("taunt-overlay");
  const santaBackImg = document.querySelector(".santa-back");

  // Phase 3 elements
  const snowSection = document.getElementById("snow-section");
  const snowCanvas = document.getElementById("snow-canvas");
  const snowmanSprite = document.getElementById("snowman-sprite");
  const giftSection = document.getElementById("gift-section");
  const giftAcceptBtn = document.getElementById("gift-accept");
  const giftRejectBtn = document.getElementById("gift-reject");
  const merrySection = document.getElementById("merry-section");
  const cannonOverlay = document.getElementById("cannon-overlay");
  const confettiLayer = document.getElementById("confetti-layer");

  // Fallback if assets/santa-back.png hasn't been generated yet
  if (santaBackImg) {
    santaBackImg.addEventListener("error", () => {
      santaBackImg.src = "assets/santa.png";
      santaBackImg.style.filter = "brightness(0.88) saturate(1.05)";
    }, { once: true });
  }

  let isPlaying = false;
  let orderActive = false;
  let isCornered = false;
  let giftActive = false;
  let giftTouches = 0;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function spawnCrumbs(count = 10) {
    for (let i = 0; i < count; i++) {
      const crumb = document.createElement("span");
      crumb.className = `crumb ${Math.random() > 0.5 ? "dark" : ""}`;
      const angle = Math.random() * Math.PI * 2;
      const dist = 35 + Math.random() * 65;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist + 25;
      crumb.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      crumb.style.setProperty("--dy", `${dy.toFixed(1)}px`);
      crumbsContainer.appendChild(crumb);
      setTimeout(() => crumb.remove(), 700);
    }
  }

  function resetCutscene() {
    overlay.classList.remove(
      "active",
      "climb",
      "pull-cookie",
      "show-cookie",
      "show-message",
      "hide-message",
      "put-back",
      "munch",
      "cookie-gone",
      "exit"
    );
    bite1.setAttribute("r", "0");
    bite2.setAttribute("r", "0");
    bite3.setAttribute("r", "0");
    crumbsContainer.innerHTML = "";
  }

  function showOrderSection() {
    orderSection.setAttribute("aria-hidden", "false");
    orderSection.classList.add("visible");
    orderActive = true;
  }

  function hideOrderSection() {
    orderSection.classList.remove("visible");
    orderSection.setAttribute("aria-hidden", "true");
    orderActive = false;
  }

  function showGiftSection() {
    siteBg.classList.remove("work-mode");
    giftSection.setAttribute("aria-hidden", "false");
    giftSection.classList.add("visible");
    giftActive = true;
  }

  function hideGiftSection() {
    giftSection.classList.remove("visible");
    giftSection.setAttribute("aria-hidden", "true");
    giftActive = false;
  }

  function resetTauntCutscene() {
    tauntOverlay.classList.remove(
      "active",
      "climb",
      "turn",
      "shake",
      "show-message",
      "hide-message",
      "exit"
    );
  }

  function resetCannonCutscene() {
    cannonOverlay.classList.remove(
      "active",
      "climb",
      "aim",
      "shoot",
      "crack",
      "confetti",
      "exit"
    );
    confettiLayer.innerHTML = "";
  }

  // Phase 1 Cutscene: Cookie Accepted
  async function playCookieCutscene() {
    if (isPlaying) return;
    isPlaying = true;

    banner.classList.add("hidden");
    playSantaLaugh();
    resetCutscene();
    overlay.setAttribute("aria-hidden", "false");
    overlay.classList.add("active");

    await wait(300);
    overlay.classList.add("climb");
    await wait(1450);

    overlay.classList.add("pull-cookie");
    await wait(850);

    overlay.classList.remove("pull-cookie");
    overlay.classList.add("show-cookie", "show-message");
    await wait(1900);

    overlay.classList.remove("show-cookie", "show-message");
    overlay.classList.add("hide-message", "put-back");
    await wait(650);

    overlay.classList.remove("put-back");
    overlay.classList.add("munch");

    spawnCrumbs(8);
    bite1.setAttribute("r", "18");
    await wait(450);

    spawnCrumbs(10);
    bite2.setAttribute("r", "20");
    await wait(450);

    spawnCrumbs(12);
    bite3.setAttribute("r", "28");
    await wait(350);

    overlay.classList.add("cookie-gone");
    await wait(450);

    overlay.classList.remove("munch");
    overlay.classList.add("exit");
    await wait(800);

    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
    await wait(450);

    resetCutscene();
    isPlaying = false;
    showOrderSection();
  }

  // Phase 2 Cutscene: Reject Taunt
  async function playTauntCutscene() {
    if (isPlaying) return;
    isPlaying = true;
    orderActive = false;
    playSantaLaugh();

    resetTauntCutscene();
    tauntOverlay.setAttribute("aria-hidden", "false");
    tauntOverlay.classList.add("active");

    await wait(250);
    tauntOverlay.classList.add("climb");
    await wait(1450);

    tauntOverlay.classList.add("turn");
    await wait(700);

    tauntOverlay.classList.add("shake", "show-message");
    await wait(2400);

    tauntOverlay.classList.remove("show-message", "shake");
    tauntOverlay.classList.add("hide-message", "exit");
    await wait(850);

    tauntOverlay.classList.remove("active");
    tauntOverlay.setAttribute("aria-hidden", "true");
    await wait(450);

    resetTauntCutscene();
    isPlaying = false;
    orderActive = true;
  }

  // Phase 2: Runaway Accept button (must be cornered to be clicked)
  function handleRunaway(e) {
    if (!orderActive || isPlaying || isCornered) return;

    const rect = orderAcceptBtn.getBoundingClientRect();
    const btnCenterX = rect.left + rect.width / 2;
    const btnCenterY = rect.top + rect.height / 2;

    const dx = btnCenterX - e.clientX;
    const dy = btnCenterY - e.clientY;
    const distance = Math.hypot(dx, dy);

    const triggerRadius = 115;
    if (distance >= triggerRadius || distance === 0) return;

    if (!orderAcceptBtn.classList.contains("runaway")) {
      orderAcceptBtn.style.left = `${rect.left}px`;
      orderAcceptBtn.style.top = `${rect.top}px`;
      orderAcceptBtn.classList.add("runaway");
    }

    const pad = 16;
    const maxX = window.innerWidth - rect.width - pad;
    const maxY = window.innerHeight - rect.height - pad;

    const step = 155;
    let nextLeft = Math.max(pad, Math.min(maxX, rect.left + (dx / distance) * step));
    let nextTop = Math.max(pad, Math.min(maxY, rect.top + (dy / distance) * step));

    const atLeft = nextLeft <= pad + 2;
    const atRight = nextLeft >= maxX - 2;
    const atTop = nextTop <= pad + 2;
    const atBottom = nextTop >= maxY - 2;

    if ((atLeft || atRight) && (atTop || atBottom)) {
      isCornered = true;
    }

    orderAcceptBtn.style.left = `${nextLeft}px`;
    orderAcceptBtn.style.top = `${nextTop}px`;
  }

  document.addEventListener("mousemove", handleRunaway);

  // Phase 3: Interactive Snow Shoveling & Snowman Builder
  function startSnowGame() {
    hideOrderSection();
    siteBg.classList.add("work-mode");
    snowSection.setAttribute("aria-hidden", "false");
    snowSection.classList.add("visible");

    const ctx = snowCanvas.getContext("2d");
    let width = (snowCanvas.width = window.innerWidth);
    let height = (snowCanvas.height = window.innerHeight);

    const groundY = () => height - 76;

    // 3 snowballs that can be dragged and stacked on top of each other
    const balls = [
      { x: width * 0.25, y: groundY() - 52, r: 52, base: true },
      { x: width * 0.5, y: groundY() - 42, r: 42 },
      { x: width * 0.75, y: groundY() - 32, r: 32 }
    ];

    let dragging = null;
    let dragOffX = 0;
    let dragOffY = 0;
    let completed = false;
    const trail = [];

    function render() {
      ctx.clearRect(0, 0, width, height);

      // Snow layer at bottom
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(0, groundY());
      ctx.quadraticCurveTo(width * 0.25, groundY() - 18, width * 0.5, groundY());
      ctx.quadraticCurveTo(width * 0.75, groundY() + 14, width, groundY() - 6);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Shovel snow puffs trail
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.alpha -= 0.03;
        p.r += 0.35;
        if (p.alpha <= 0) {
          trail.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!completed) {
        for (const b of balls) {
          const grad = ctx.createRadialGradient(
            b.x - b.r * 0.3,
            b.y - b.r * 0.3,
            b.r * 0.15,
            b.x,
            b.y,
            b.r
          );
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(1, "#dbeafe");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#bfdbfe";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      if (!completed) requestAnimationFrame(render);
    }

    function checkStackComplete() {
      // Sort by radius descending (large, medium, small)
      const [big, mid, small] = balls;
      const midOnBig = Math.abs(mid.x - big.x) < 62 && mid.y < big.y - 25 && Math.hypot(mid.x - big.x, mid.y - big.y) < big.r + mid.r + 36;
      const smallOnMid = Math.abs(small.x - mid.x) < 56 && small.y < mid.y - 20 && Math.hypot(small.x - mid.x, small.y - mid.y) < mid.r + small.r + 36;

      if (midOnBig && smallOnMid) {
        completed = true;
        ctx.clearRect(0, 0, width, height);
        snowmanSprite.style.left = `${big.x}px`;
        snowmanSprite.classList.add("active");

        setTimeout(() => {
          snowSection.classList.remove("visible");
          snowSection.setAttribute("aria-hidden", "true");
          snowmanSprite.classList.remove("active");
          showGiftSection();
        }, 1650);
      }
    }

    function getPos(e) {
      const rect = snowCanvas.getBoundingClientRect();
      return {
        x: (e.touches ? e.touches[0].clientX : e.clientX) - rect.left,
        y: (e.touches ? e.touches[0].clientY : e.clientY) - rect.top
      };
    }

    function onDown(e) {
      if (completed) return;
      const pos = getPos(e);
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (Math.hypot(pos.x - b.x, pos.y - b.y) <= b.r + 10) {
          dragging = b;
          dragOffX = b.x - pos.x;
          dragOffY = b.y - pos.y;
          break;
        }
      }
    }

    function onMove(e) {
      if (completed) return;
      const pos = getPos(e);
      if (pos.y > groundY() - 25) {
        trail.push({ x: pos.x, y: pos.y, r: 8, alpha: 0.7 });
      }
      if (!dragging) return;
      dragging.x = Math.max(dragging.r, Math.min(width - dragging.r, pos.x + dragOffX));
      dragging.y = Math.max(dragging.r, Math.min(groundY() - dragging.r, pos.y + dragOffY));
    }

    function onUp() {
      if (!dragging || completed) return;
      dragging = null;
      checkStackComplete();
    }

    snowCanvas.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    snowCanvas.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);

    render();
  }

  // Phase 3: Cannon Cutscene (Crack for Reject, Confetti for Accept)
  function spawnConfetti(count = 75) {
    const colors = ["#ef4444", "#22c55e", "#eab308", "#3b82f6", "#ec4899", "#f97316", "#a855f7"];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${45 + Math.random() * 20}%`;
      piece.style.top = `${45 + Math.random() * 10}%`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      const speed = 220 + Math.random() * 520;
      piece.style.setProperty("--tx", `${Math.cos(angle) * speed}px`);
      piece.style.setProperty("--ty", `${Math.sin(angle) * speed + 260}px`);
      piece.style.setProperty("--rot", `${(Math.random() - 0.5) * 900}deg`);
      confettiLayer.appendChild(piece);
    }
  }

  async function playCannonCutscene(isConfetti) {
    if (isPlaying) return;
    isPlaying = true;
    giftActive = false;
    playSantaLaugh();

    resetCannonCutscene();
    cannonOverlay.setAttribute("aria-hidden", "false");
    cannonOverlay.classList.add("active");

    await wait(250);
    cannonOverlay.classList.add("climb");
    await wait(1350);

    cannonOverlay.classList.add("aim");
    await wait(550);

    cannonOverlay.classList.add("shoot");
    if (isConfetti) {
      cannonOverlay.classList.add("confetti");
      spawnConfetti(85);
      await wait(2100);
    } else {
      await wait(180);
      cannonOverlay.classList.add("crack");
      playGlassCrackle();
      await wait(1850);
    }

    cannonOverlay.classList.add("exit");
    await wait(800);

    cannonOverlay.classList.remove("active");
    cannonOverlay.setAttribute("aria-hidden", "true");
    await wait(450);

    resetCannonCutscene();
    isPlaying = false;

    if (isConfetti) {
      hideGiftSection();
      merrySection.setAttribute("aria-hidden", "false");
      merrySection.classList.add("visible");
      playJingleBells();
    } else {
      giftActive = true;
    }
  }

  // Phase 3: Gift Accept teleports on touch/hover and must be touched 3 times
  function teleportGiftAccept() {
    if (!giftActive || isPlaying) return;
    giftTouches += 1;

    if (giftTouches >= 3) {
      playCannonCutscene(true);
      return;
    }

    const rect = giftAcceptBtn.getBoundingClientRect();
    const pad = 28;
    const maxX = window.innerWidth - rect.width - pad;
    const maxY = window.innerHeight - rect.height - pad;
    giftAcceptBtn.classList.add("teleport");
    giftAcceptBtn.style.left = `${pad + Math.random() * Math.max(20, maxX - pad)}px`;
    giftAcceptBtn.style.top = `${pad + Math.random() * Math.max(20, maxY - pad)}px`;
  }

  giftAcceptBtn.addEventListener("click", teleportGiftAccept);
  giftRejectBtn.addEventListener("click", () => playCannonCutscene(false));

  // Loud Santa "Ha Ha!" before every cutscene climb
  function playSantaLaugh() {
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance("Ha! Ha! Ha!");
        utter.rate = 0.85;
        utter.pitch = 0.55;
        utter.volume = 1.0;
        window.speechSynthesis.speak(utter);
      }
    } catch (_) {
      // ignore if speech synthesis is blocked
    }
  }

  // Crackle / glass-break sound when the screen cracks
  function playGlassCrackle() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Short sharp white-noise burst for glass crack
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1800, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Extra crackle ticks
    for (let i = 0; i < 6; i++) {
      const tick = ctx.createOscillator();
      const tGain = ctx.createGain();
      tick.type = "square";
      tick.frequency.setValueAtTime(1200 + Math.random() * 2600, now + i * 0.055);
      tGain.gain.setValueAtTime(0.18, now + i * 0.055);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.04);
      tick.connect(tGain);
      tGain.connect(ctx.destination);
      tick.start(now + i * 0.055);
      tick.stop(now + i * 0.055 + 0.045);
    }
  }

  // Jingle Bells BGM using provided asset MP3
  let jingleAudio = null;
  function playJingleBells() {
    if (!jingleAudio) {
      jingleAudio = new Audio("assets/Jingle-Bells-3(chosic.com).mp3");
      jingleAudio.loop = true;
      jingleAudio.volume = 0.7;
    }
    jingleAudio.currentTime = 0;
    jingleAudio.play().catch(() => {});
  }

  // Wire Phase 1 & Phase 2 buttons
  acceptBtn.addEventListener("click", playCookieCutscene);
  rejectBtn.addEventListener("click", playCookieCutscene);
  orderRejectBtn.addEventListener("click", playTauntCutscene);
  orderAcceptBtn.addEventListener("click", startSnowGame);
})();
