const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  primaryNav?.classList.toggle("is-open", !isOpen);
});

primaryNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const progressBar = document.querySelector(".scroll-progress span");
let scrollFrame = 0;
const updateScrollProgress = () => {
  if (!progressBar) return;
  const available = document.documentElement.scrollHeight - window.innerHeight;
  const progress = available > 0 ? Math.min(1, window.scrollY / available) : 0;
  progressBar.style.width = `${progress * 100}%`;
};
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    updateScrollProgress();
    scrollFrame = 0;
  });
}, { passive: true });
updateScrollProgress();

const heroScene = document.querySelector(".hero-scene");
if (heroScene && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  heroScene.addEventListener("pointermove", (event) => {
    const bounds = heroScene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroScene.style.setProperty("--code-x", `${x * -8}px`);
    heroScene.style.setProperty("--code-y", `${y * -8}px`);
    heroScene.style.setProperty("--paper-x", `${x * 12}px`);
    heroScene.style.setProperty("--paper-y", `${y * 12}px`);
    heroScene.style.setProperty("--mark-x", `${x * 17}px`);
    heroScene.style.setProperty("--mark-y", `${y * -14}px`);
  });
  heroScene.addEventListener("pointerleave", () => {
    ["--code-x", "--code-y", "--paper-x", "--paper-y", "--mark-x", "--mark-y"].forEach((name) => heroScene.style.removeProperty(name));
  });
}

const journey = document.querySelector(".journey-visual");
const journeySteps = [...document.querySelectorAll(".journey-step")];
const journeyCurrent = document.querySelector("#journey-current");
const journeyProgress = document.querySelector(".journey-progress span");
let activeJourneyStep = 1;
const setJourneyStep = (step) => {
  const nextStep = Math.max(1, Math.min(journeySteps.length, step));
  activeJourneyStep = nextStep;
  journey?.setAttribute("data-active", String(nextStep));
  journeySteps.forEach((item, index) => item.classList.toggle("is-active", index + 1 === nextStep));
  if (journeyCurrent) journeyCurrent.textContent = `${String(nextStep).padStart(2, "0")} — 04`;
  if (journeyProgress) journeyProgress.style.width = `${nextStep * 25}%`;
  window.dispatchEvent(new CustomEvent("kanto:journey-step", { detail: { step: nextStep } }));
};

document.querySelector(".journey-prev")?.addEventListener("click", () => {
  const step = journeySteps[activeJourneyStep - 2];
  if (!step) return;
  setJourneyStep(activeJourneyStep - 1);
  step.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
});
document.querySelector(".journey-next")?.addEventListener("click", () => {
  const step = journeySteps[activeJourneyStep];
  if (!step) return;
  setJourneyStep(activeJourneyStep + 1);
  step.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
});

if ("IntersectionObserver" in window) {
  const journeyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setJourneyStep(Number(entry.target.dataset.journeyStep));
    });
  }, { rootMargin: "-38% 0px -38% 0px", threshold: 0 });
  journeySteps.forEach((step) => journeyObserver.observe(step));

  document.body.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14 });
  document.querySelectorAll(".identity-card,.service-row,.process-steps article").forEach((item) => revealObserver.observe(item));
}
