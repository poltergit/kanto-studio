const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

function updateClock() {
  const clock = document.querySelector("#studio-clock");
  if (!clock) return;
  clock.textContent = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date());
}
updateClock();
setInterval(updateClock, 1000);

const canvas = document.querySelector("#kanto-canvas");
const stage = document.querySelector(".street-stage");
const ctx = canvas?.getContext("2d");
let seed = 813;
let pointer = { x: 0, y: 0, tx: 0, ty: 0 };

function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

function drawMap() {
  if (!canvas || !ctx) return;
  const drawingSeed = seed;
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const w = rect.width;
  const h = rect.height;
  ctx.fillStyle = "#CFCABF";
  ctx.fillRect(0, 0, w, h);

  const ox = pointer.x * 18;
  const oy = pointer.y * 12;
  ctx.save();
  ctx.translate(ox, oy);

  ctx.strokeStyle = "rgba(24,26,27,.20)";
  ctx.lineWidth = 1;
  for (let x = -80; x < w + 120; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, -20);
    ctx.lineTo(x + 70, h + 20);
    ctx.stroke();
  }
  for (let y = -40; y < h + 80; y += 78) {
    ctx.beginPath();
    ctx.moveTo(-80, y);
    ctx.lineTo(w + 80, y + 32);
    ctx.stroke();
  }

  for (let i = 0; i < 18; i++) {
    const x = random() * (w + 220) - 70;
    const y = random() * (h + 180) - 90;
    const bw = 60 + random() * 150;
    const bh = 42 + random() * 110;
    const tone = random();
    ctx.fillStyle = tone > .72 ? "#181A1B" : tone > .48 ? "#E4DFD2" : "#B9B1A1";
    ctx.globalAlpha = .85;
    ctx.fillRect(x, y, bw, bh);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(24,26,27,.32)";
    ctx.strokeRect(x + 5, y + 5, bw - 10, bh - 10);

    if (tone > .72) {
      ctx.fillStyle = "#22C55E";
      ctx.fillRect(x + bw * .72, y + bh * .18, 6, 6);
    }
  }

  ctx.restore();

  ctx.save();
  ctx.translate(w * .68 + pointer.x * -24, h * .46 + pointer.y * -15);
  ctx.rotate(-.08);
  ctx.fillStyle = "#181A1B";
  ctx.fillRect(-32, -56, 205, 112);
  ctx.fillStyle = "#F3EFEA";
  ctx.font = "700 86px " + getComputedStyle(document.documentElement).getPropertyValue("--display");
  ctx.fillText("K", 10, 62);
  ctx.fillStyle = "#22C55E";
  ctx.fillRect(119, 28, 30, 7);
  ctx.restore();

  seed = drawingSeed;
}

stage?.addEventListener("pointermove", (event) => {
  const rect = stage.getBoundingClientRect();
  pointer.tx = (event.clientX - rect.left) / rect.width - .5;
  pointer.ty = (event.clientY - rect.top) / rect.height - .5;
  pointer.x = pointer.tx;
  pointer.y = pointer.ty;
  stage.style.setProperty("--world-x", `${pointer.tx * -8}deg`);
  stage.style.setProperty("--world-y", `${pointer.ty * 6}deg`);
  drawMap();
});
stage?.addEventListener("pointerleave", () => {
  pointer.tx = 0;
  pointer.ty = 0;
  pointer.x = 0;
  pointer.y = 0;
  drawMap();
});

document.querySelector(".regen-button")?.addEventListener("click", () => {
  seed = (seed + Math.floor(Math.random() * 100000)) >>> 0;
  drawMap();
  if (window.gsap) {
    gsap.fromTo(".kanto-world",
      { rotateZ: -4, scale: .94, opacity: .7 },
      { rotateZ: 0, scale: 1, opacity: 1, duration: .9, ease: "back.out(1.7)" }
    );
  }
});

document.querySelectorAll(".drag-cue").forEach((button) => {
  button.addEventListener("click", () => {
    seed = (seed + 7919) >>> 0;
    drawMap();
  });
});

window.addEventListener("resize", drawMap);
drawMap();

const initDimensionalMotion = () => {
  if (!window.gsap) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".stage-title", {
    y: 90,
    opacity: 0,
    rotateX: 18,
    transformOrigin: "bottom center",
    duration: 1.15,
    ease: "power4.out",
    delay: .15
  });
  gsap.from(".kanto-world", {
    scale: .72,
    x: 180,
    y: 60,
    rotateY: -22,
    opacity: 0,
    duration: 1.8,
    ease: "power3.out"
  });
  gsap.to(".world-floor", {
    y: 90,
    rotateX: 68,
    ease: "none",
    scrollTrigger: { trigger: ".street-stage", start: "top top", end: "bottom top", scrub: 1 }
  });
  gsap.to(".kanto-world", {
    y: 180,
    rotateX: 12,
    rotateZ: -2,
    scale: .86,
    ease: "none",
    scrollTrigger: { trigger: ".street-stage", start: "top top", end: "bottom top", scrub: 1.2 }
  });

  gsap.utils.toArray(".manifesto-object,.identity-graphic,.service-art,.field-image").forEach((element) => {
    gsap.to(element, {
      y: -55,
      rotateX: 8,
      transformPerspective: 900,
      ease: "none",
      scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: 1.1 }
    });
  });

  gsap.utils.toArray(".identity-grid article,.service-row,.process-map article").forEach((element) => {
    gsap.from(element, {
      y: 70,
      opacity: 0,
      rotateX: 7,
      transformPerspective: 1000,
      duration: .9,
      ease: "power3.out",
      scrollTrigger: { trigger: element, start: "top 88%", once: true }
    });
  });

  gsap.to(".manifesto-copy h2", {
    xPercent: -4,
    ease: "none",
    scrollTrigger: { trigger: ".manifesto", start: "top bottom", end: "bottom top", scrub: 1 }
  });
};

window.addEventListener("load", initDimensionalMotion);

document.querySelectorAll(".service-row").forEach((row) => {
  row.addEventListener("mouseenter", () => row.classList.add("is-open"));
  row.addEventListener("mouseleave", () => row.classList.remove("is-open"));
});

const steps = [...document.querySelectorAll(".process-map article")];
steps.forEach((step) => {
  step.addEventListener("mouseenter", () => {
    steps.forEach((item) => item.classList.remove("active"));
    step.classList.add("active");
  });
});

if (window.matchMedia("(pointer:fine)").matches) {
  const orbit = document.querySelector(".cursor-orbit");
  window.addEventListener("pointermove", (event) => {
    if (!orbit) return;
    orbit.style.left = `${event.clientX}px`;
    orbit.style.top = `${event.clientY}px`;
  });
  document.querySelectorAll("a,button,.service-row").forEach((element) => {
    element.addEventListener("mouseenter", () => document.body.classList.add("cursor-active"));
    element.addEventListener("mouseleave", () => document.body.classList.remove("cursor-active"));
  });
}
