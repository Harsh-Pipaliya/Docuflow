export const el = (name, text) => {
  const n = document.createElement(name);
  if (text !== undefined) n.textContent = text;
  return n;
};

export const time = s =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).format(new Date(s)) + " IST";

export const message = text => {
  const node = document.querySelector("#message");
  if (node) node.textContent = text;
};

const FLOW_LABELS = [
  "1. PDF uploaded to private bucket",
  "2. Eventarc routes object to Flask pypdf worker",
  "3. Firestore commits document metadata and history",
  "4. Cloud Logging writes audit and timing entries",
];

const STAGE_CLASSES = [
  "is-stage-input",
  "is-stage-chip",
  "is-stage-db",
  "is-stage-audit",
];

/**
 * Cycles active step highlight on the "How DocuFlow Works" chip pipeline with Pause/Play.
 */
export function initPipelineLoop() {
  const band = document.querySelector(".flow-band");
  const steps = [...document.querySelectorAll("[data-flow-step]")];
  const chipWrap = document.querySelector(".chip-core-wrap");
  const statusEl = document.getElementById("flow-status-text");
  const toggleBtn = document.getElementById("flow-toggle");
  if (!band || !steps.length || !statusEl) return;

  let index = 0;
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer = 0;

  const PAUSE_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="3.5" width="2.8" height="9" rx="0.8"/><rect x="9.2" y="3.5" width="2.8" height="9" rx="0.8"/></svg>';
  const PLAY_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5 12.5 8 5 12.5z"/></svg>';

  const render = () => {
    steps.forEach((step) => {
      const stepIndex = Number(step.dataset.flowStep);
      step.classList.toggle("is-active", stepIndex === index);
    });
    chipWrap?.classList.toggle("is-processing", index === 1);
    STAGE_CLASSES.forEach((cls, i) => band.classList.toggle(cls, i === index));
    statusEl.textContent = FLOW_LABELS[index] || FLOW_LABELS[0];
  };

  const syncControls = () => {
    band.classList.toggle("is-paused", paused);
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", String(paused));
      toggleBtn.setAttribute("aria-label", paused ? "Play pipeline animation" : "Pause pipeline animation");
      toggleBtn.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
    }
  };

  const startTimer = () => {
    clearInterval(timer);
    if (paused) return;
    timer = setInterval(() => {
      if (document.hidden) return;
      index = (index + 1) % steps.length;
      render();
    }, 950);
  };

  steps.forEach((step) => {
    step.addEventListener("click", () => {
      index = Number(step.dataset.flowStep) || 0;
      render();
    });
  });

  toggleBtn?.addEventListener("click", () => {
    paused = !paused;
    syncControls();
    startTimer();
  });

  render();
  syncControls();
  startTimer();
}
