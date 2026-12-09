(() => {
  const canvasEls = [...document.querySelectorAll(".world-canvas")];
  if (!canvasEls.length) return;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvases = canvasEls.map((element) => ({ element, context: element.getContext("2d"), width: 1, height: 1, visible: false, lookX: 0, lookY: 0 }));
  if (canvases.some((canvas) => !canvas.context)) return;

  let stage = 1;
  let frame = 0;
  let lastTime = 0;
  let angle = 0;
  const journey = document.querySelector("#approach");
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  function resize(scene) {
    const bounds = scene.element.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    scene.width = bounds.width;
    scene.height = bounds.height;
    scene.element.width = Math.round(bounds.width * ratio);
    scene.element.height = Math.round(bounds.height * ratio);
    scene.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(scene, angle);
  }

  function polygon(ctx, points, fill, stroke, lineWidth = 1) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }

  function draw(scene, time) {
    const { context: ctx, width, height } = scene;
    if (width < 2 || height < 2) return;
    ctx.clearRect(0, 0, width, height);
    const scale = Math.min(width, height) * (scene.element.classList.contains("hero-world") ? .115 : .126);
    const centerX = width * .51;
    const centerY = height * .58;
    const phase = time * .00022;
    const rot = Math.sin(phase) * .11 + scene.lookX * .24;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const depth = stage;
    const progress = clamp(depth - 1, 0, 1);
    const isDark = depth > 2.55;
    const colors = isDark
      ? { grid: "rgba(180,208,177,.24)", side: "rgba(44,72,52,.9)", front: "rgba(69,119,77,.94)", top: "rgba(126,181,121,.96)", edge: "rgba(202,231,195,.72)", accent: "#7be294", amber: "#f5b45f" }
      : { grid: "rgba(24,26,27,.26)", side: "rgba(24,26,27,.76)", front: "rgba(42,55,47,.9)", top: "rgba(239,235,225,.96)", edge: "rgba(24,26,27,.68)", accent: "#22c55e", amber: "#d97706" };

    const project = (x, y, z) => {
      const rx = x * cos - z * sin;
      const rz = x * sin + z * cos;
      const perspective = 1 + rz * .025;
      const sway = scene.lookY * scale * .08;
      return [centerX + (rx - rz) * scale * .71 * perspective, centerY + (rx + rz) * scale * .38 * perspective - y * scale * perspective + sway];
    };

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = colors.grid;
    ctx.lineWidth = .75;
    for (let i = -3; i <= 3; i += .5) {
      const a = project(i, 0, -3);
      const b = project(i, 0, 3);
      const c = project(-3, 0, i);
      const d = project(3, 0, i);
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(...c); ctx.lineTo(...d); ctx.stroke();
    }

    // The Kanto block resolves from loose outlines into connected, working systems.
    const blocks = [];
    for (let z = -2; z <= 2; z++) {
      for (let x = -2; x <= 2; x++) {
        const seed = Math.abs(Math.sin((x + 2.7) * 1.61 + (z - 1.3) * 2.17));
        const finalHeight = .26 + seed * .7 + ((x === 0 && z === 0) ? .44 : 0);
        const lift = .04 + progress * finalHeight;
        const assemble = clamp((depth - 1.12 + seed * .16) / 1.05, .08, 1);
        blocks.push({ x: x * .88, z: z * .88, half: .31, height: lift, assemble, seed, sort: x + z });
      }
    }
    blocks.sort((a, b) => a.sort - b.sort);

    blocks.forEach((block) => {
      const { x, z, half: h, height: y, assemble, seed } = block;
      const a = project(x - h, 0, z - h); const b = project(x + h, 0, z - h);
      const c = project(x + h, 0, z + h); const d = project(x - h, 0, z + h);
      const at = project(x - h, y, z - h); const bt = project(x + h, y, z - h);
      const ct = project(x + h, y, z + h); const dt = project(x - h, y, z + h);
      const center = x === 0 && z === 0;
      if (assemble < .24) {
        polygon(ctx, [at, bt, ct, dt], null, colors.edge, 1.05);
        polygon(ctx, [a, at, dt, d], null, colors.edge, .9);
        polygon(ctx, [b, bt, ct, c], null, colors.edge, .9);
      } else {
        const fade = .56 + assemble * .42;
        polygon(ctx, [a, at, dt, d], colors.side.replace(/\.\d+\)/, `${fade})`), colors.edge, .8);
        polygon(ctx, [b, bt, ct, c], colors.front.replace(/\.\d+\)/, `${fade})`), colors.edge, .8);
        polygon(ctx, [at, bt, ct, dt], center ? colors.accent : colors.top, colors.edge, .8);
        if (depth > 2.4 && seed > .48) {
          const w1 = project(x - h * .2, y * .56, z - h - .012);
          const w2 = project(x + h * .2, y * .56, z - h - .012);
          const w3 = project(x + h * .2, y * .76, z - h - .012);
          const w4 = project(x - h * .2, y * .76, z - h - .012);
          polygon(ctx, [w1, w2, w3, w4], "rgba(245,180,95,.82)", null);
        }
      }
    });

    if (depth > 1.25) {
      const route = [[-2.2, .14, -.9], [-1.05, .22, -.9], [-.2, .58, -.2], [.88, .42, .7], [2.1, .25, .7]];
      const routeAlpha = clamp((depth - 1.2) / 1.15, .08, .75);
      ctx.beginPath();
      route.forEach(([x, y, z], index) => { const [sx, sy] = project(x, y, z); index ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
      ctx.strokeStyle = isDark ? `rgba(123,226,148,${routeAlpha})` : `rgba(217,119,6,${routeAlpha})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
      const [px, py] = project(route[2][0], route[2][1] + .25 + Math.sin(phase * 2) * .1, route[2][2]);
      ctx.beginPath(); ctx.arc(px, py, 3 + Math.sin(phase * 3) * .7, 0, Math.PI * 2);
      ctx.fillStyle = colors.accent; ctx.shadowColor = colors.accent; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0;
    }

    // Soft corner light keeps the scene tied to the warm physical mood board.
    const glowAt = project(0, .05, 0);
    const glow = ctx.createRadialGradient(glowAt[0], glowAt[1], 0, glowAt[0], glowAt[1], scale * 1.4);
    glow.addColorStop(0, isDark ? "rgba(34,197,94,.14)" : "rgba(217,119,6,.13)");
    glow.addColorStop(1, "rgba(217,119,6,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function drawFrame(time) {
    const delta = Math.min(40, time - (lastTime || time));
    lastTime = time;
    if (!prefersReducedMotion) angle += delta;
    let visible = false;
    canvases.forEach((scene) => {
      if (scene.visible) { visible = true; draw(scene, time); }
    });
    frame = visible ? requestAnimationFrame(drawFrame) : 0;
  }

  function requestDraw() {
    if (prefersReducedMotion) {
      canvases.forEach((scene) => { if (scene.visible) draw(scene, performance.now()); });
      return;
    }
    if (!frame && canvases.some((scene) => scene.visible)) frame = requestAnimationFrame(drawFrame);
  }

  if ("IntersectionObserver" in window) {
    const visibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const scene = canvases.find((item) => item.element === entry.target);
        if (scene) scene.visible = entry.isIntersecting;
      });
      requestDraw();
    }, { threshold: .01 });
    canvases.forEach((scene) => visibilityObserver.observe(scene.element));
  } else {
    canvases.forEach((scene) => scene.visible = true);
  }

  const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(() => canvases.forEach(resize)) : null;
  canvases.forEach((scene) => { resizeObserver?.observe(scene.element); resize(scene); });
  window.addEventListener("resize", () => canvases.forEach(resize), { passive: true });

  document.querySelector(".hero-scene")?.addEventListener("pointermove", (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    canvases.forEach((scene) => {
      scene.lookX = (event.clientX - bounds.left) / bounds.width - .5;
      scene.lookY = (event.clientY - bounds.top) / bounds.height - .5;
    });
  }, { passive: true });

  document.querySelector(".journey-visual")?.addEventListener("pointermove", (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const journeyCanvas = canvases.find((scene) => scene.element.classList.contains("journey-canvas"));
    if (journeyCanvas) {
      journeyCanvas.lookX = (event.clientX - bounds.left) / bounds.width - .5;
      journeyCanvas.lookY = (event.clientY - bounds.top) / bounds.height - .5;
    }
  }, { passive: true });

  window.addEventListener("kanto:journey-step", (event) => {
    stage = clamp(Number(event.detail?.step) || 1, 1, 4);
    requestDraw();
  });

  if (journey) {
    const updateStageFromScroll = () => {
      const bounds = journey.getBoundingClientRect();
      const travel = Math.max(1, bounds.height - window.innerHeight);
      const progress = clamp((window.innerHeight * .56 - bounds.top) / travel, 0, 1);
      stage = 1 + progress * 3;
      requestDraw();
    };
    window.addEventListener("scroll", updateStageFromScroll, { passive: true });
    updateStageFromScroll();
  }
  requestDraw();
})();
