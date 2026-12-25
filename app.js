(() => {
  const FRAME_COUNT = 240;
  const PRELOAD_CONCURRENCY = 8;
  const KEYFRAME_STEP = 12;
  const DAMPING = 10;
  const EPSILON = 0.0001;

  const canvas = document.getElementById("scroll-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const images = new Array(FRAME_COUNT);
  const frameReady = new Uint8Array(FRAME_COUNT);

  let targetProgress = 0;
  let currentProgress = 0;
  let renderedFrame = -1;
  let needsRedraw = true;
  let rafId = 0;
  let lastTime = 0;

  function getFrameUrl(index) {
    const num = String(index + 1).padStart(3, "0");
    return `./frames/ezgif-frame-${num}.jpg`;
  }

  function getScrollProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return 0;
    return Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(window.innerWidth * dpr));
    const height = Math.max(1, Math.round(window.innerHeight * dpr));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      needsRedraw = true;
      startLoop();
    }
  }

  function findNearestReadyFrame(targetIndex) {
    if (frameReady[targetIndex]) return targetIndex;

    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      const forward = targetIndex + offset;
      if (forward < FRAME_COUNT && frameReady[forward]) return forward;

      const backward = targetIndex - offset;
      if (backward >= 0 && frameReady[backward]) return backward;
    }

    return -1;
  }

  function drawFrame(frameIndex) {
    const readyIndex = findNearestReadyFrame(frameIndex);
    if (readyIndex === -1) return;

    if (!needsRedraw && readyIndex === renderedFrame) return;

    const img = images[readyIndex];
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;

    ctx.drawImage(img, dx, dy, dw, dh);
    renderedFrame = readyIndex;
    needsRedraw = false;
  }

  function tick(now) {
    rafId = 0;

    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (reducedMotionQuery.matches) {
      currentProgress = targetProgress;
    } else {
      const factor = 1 - Math.exp(-DAMPING * dt);
      currentProgress += (targetProgress - currentProgress) * factor;
    }

    const settled = Math.abs(targetProgress - currentProgress) < EPSILON;
    if (settled) {
      currentProgress = targetProgress;
    }

    const desiredFrame = Math.min(
      FRAME_COUNT - 1,
      Math.max(0, Math.round(currentProgress * (FRAME_COUNT - 1)))
    );

    drawFrame(desiredFrame);

    if (!settled) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      lastTime = 0;
    }
  }

  function startLoop() {
    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function onScroll() {
    targetProgress = getScrollProgress();
    startLoop();
  }

  function loadSingleFrame(index) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      let done = false;

      const resolveOnce = () => {
        if (!done) {
          done = true;
          resolve();
        }
      };

      const finish = () => {
        if (done) return;
        images[index] = img;
        frameReady[index] = 1;

        const desiredFrame = Math.round(currentProgress * (FRAME_COUNT - 1));
        if (
          renderedFrame === -1 ||
          index === desiredFrame ||
          Math.abs(index - desiredFrame) < Math.abs(renderedFrame - desiredFrame)
        ) {
          needsRedraw = true;
          startLoop();
        }
        resolveOnce();
      };

      const onImageLoaded = () => {
        if (typeof img.decode === "function") {
          img.decode().then(finish, finish);
        } else {
          finish();
        }
      };

      img.onload = onImageLoaded;
      img.onerror = resolveOnce;
      img.src = getFrameUrl(index);

      if (img.complete && img.naturalWidth > 0) {
        onImageLoaded();
      }
    });
  }

  function buildPreloadOrder() {
    const order = [];
    const seen = new Uint8Array(FRAME_COUNT);

    const push = (idx) => {
      if (!seen[idx]) {
        seen[idx] = 1;
        order.push(idx);
      }
    };

    push(0);
    for (let i = KEYFRAME_STEP; i < FRAME_COUNT; i += KEYFRAME_STEP) {
      push(i);
    }
    push(FRAME_COUNT - 1);
    for (let i = 0; i < FRAME_COUNT; i++) {
      push(i);
    }

    return order;
  }

  async function preloadFrames() {
    await loadSingleFrame(0);

    const queue = buildPreloadOrder().slice(1);
    let cursor = 0;

    async function worker() {
      while (cursor < queue.length) {
        const idx = queue[cursor++];
        await loadSingleFrame(idx);
      }
    }

    const workers = [];
    const count = Math.min(PRELOAD_CONCURRENCY, queue.length);
    for (let i = 0; i < count; i++) {
      workers.push(worker());
    }
    await Promise.all(workers);
  }

  targetProgress = getScrollProgress();
  currentProgress = targetProgress;
  resizeCanvas();

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", resizeCanvas, { passive: true });

  preloadFrames();
})();
