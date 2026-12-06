const previews = [...document.querySelectorAll(".take video")];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const toggle = document.querySelector("#film-toggle");
let wantsPlayback = !motion.matches && !navigator.connection?.saveData;
let filmVisible = false;

function updatePreviews() {
  toggle.classList.toggle("paused", !wantsPlayback);
  toggle.querySelector("span").textContent = wantsPlayback ? "Pause previews" : "Play previews";
  for (const video of previews) {
    if (!wantsPlayback || !filmVisible || document.hidden) {
      video.pause();
      continue;
    }
    if (!video.hasAttribute("src")) video.src = video.dataset.src;
    video.play().catch(error => {
      if (error.name === "NotAllowedError" && wantsPlayback) {
        wantsPlayback = false;
        updatePreviews();
      }
    });
  }
}

toggle.hidden = false;
toggle.addEventListener("click", () => {
  wantsPlayback = !wantsPlayback;
  updatePreviews();
});
motion.addEventListener("change", () => {
  wantsPlayback = !motion.matches && !navigator.connection?.saveData;
  updatePreviews();
});
document.addEventListener("visibilitychange", updatePreviews);
new IntersectionObserver(([entry]) => {
  filmVisible = entry.isIntersecting;
  updatePreviews();
}).observe(document.querySelector(".takes"));
updatePreviews();

const experiments = [...document.querySelectorAll(".experiment")];
const chapterLinks = document.querySelectorAll(".experiment-nav a");

function selectExperiment(id) {
  const chosen = experiments.find(panel => panel.id === id);
  if (!chosen) return;
  for (const panel of experiments) {
    panel.hidden = panel !== chosen;
    if (panel.hidden) panel.querySelectorAll("video").forEach(video => video.pause());
  }
  for (const link of chapterLinks) {
    if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

selectExperiment(experiments.some(panel => "#" + panel.id === location.hash) ? location.hash.slice(1) : "sps");
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) selectExperiment(link.hash.slice(1));
});
window.addEventListener("hashchange", () => {
  const panel = experiments.find(panel => "#" + panel.id === location.hash);
  if (panel?.hidden) {
    selectExperiment(panel.id);
    panel.scrollIntoView();
  }
});

const factoryFilm = document.querySelector("#factory-film");
document.querySelectorAll(".cues a").forEach(link => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    factoryFilm.currentTime = Number(link.dataset.time);
    factoryFilm.play().catch(() => factoryFilm.focus());
  });
});
const citation = document.querySelector("#bibtex");
const copyButton = document.querySelector("#copy-bib");
const copyLabel = copyButton.querySelector("span");
const status = document.querySelector("#copy-status");
let feedbackTimer;

copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  clearTimeout(feedbackTimer);
  try {
    await navigator.clipboard.writeText(citation.textContent);
    copyLabel.textContent = "Copied";
    status.textContent = "BibTeX copied to clipboard.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(citation);
    selection.removeAllRanges();
    selection.addRange(range);
    copyLabel.textContent = "Press Ctrl/Cmd+C";
    status.textContent = "Citation selected. Use your device’s copy command.";
  }
  feedbackTimer = setTimeout(() => {
    copyLabel.textContent = "Copy";
    status.textContent = "";
  }, 3500);
});
