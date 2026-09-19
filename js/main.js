import { initNav, jumpTo } from "./nav.js";
import { renderMotorTypes, renderSymptoms, renderTestimonials } from "./render.js";
import { startBooking, initWizard } from "./wizard.js";
import { initStatusCheck, initContactForm } from "./status.js";

initNav();
renderMotorTypes();
renderTestimonials();
renderSymptoms((symptomKey) => startBooking("urgent", null, symptomKey));
initWizard();
initStatusCheck();
initContactForm();

const yearEl = document.getElementById("copyrightYear");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Wire up every button that opens the booking wizard with a preset.
document.querySelectorAll("[data-book]").forEach(el => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    const urgency = el.dataset.book || null;
    const amcTier = el.dataset.amcTier || null;
    startBooking(urgency, amcTier);
  });
});

document.querySelectorAll("[data-jump]").forEach(el => {
  el.addEventListener("click", (e) => { e.preventDefault(); jumpTo(el.dataset.jump); });
});
