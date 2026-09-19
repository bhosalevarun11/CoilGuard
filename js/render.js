import { MOTOR_TYPES, SYMPTOMS, TESTIMONIALS } from "./data.js";
import { escapeHTML } from "./utils.js";

export function renderMotorTypes() {
  const grid = document.getElementById("motorTypeGrid");
  if (!grid) return;
  grid.innerHTML = MOTOR_TYPES.map(m => `
    <div class="nameplate motor-card">
      <div class="motor-img-wrap">
        <img src="${escapeHTML(m.image)}" alt="${escapeHTML(m.alt)}" class="motor-card-img" loading="lazy" width="400" height="300">
      </div>
      <div class="np-eyebrow" style="margin-top:12px;">Motor Class</div>
      <h3>${escapeHTML(m.name)}</h3>
      <div class="np-spec"><span>HP range</span><span>${escapeHTML(m.hp)}</span></div>
      <div class="np-spec"><span>Typical use</span><span>${escapeHTML(m.use)}</span></div>
    </div>
  `).join("");
}

export function renderSymptoms(onPick) {
  const grid = document.getElementById("symptomGrid");
  if (!grid) return;
  grid.innerHTML = SYMPTOMS.map(s => `
    <button class="symptom-btn" data-symptom="${escapeHTML(s.key)}">
      <svg class="icon" viewBox="0 0 24 24"><path d="${s.icon}" stroke-linejoin="round" stroke-linecap="round"/></svg>
      ${escapeHTML(s.label)}
    </button>
  `).join("");
  grid.querySelectorAll("[data-symptom]").forEach(btn => {
    btn.addEventListener("click", () => onPick(btn.dataset.symptom));
  });
}

export function renderTestimonials() {
  const grid = document.getElementById("testimonialGrid");
  if (!grid) return;
  grid.innerHTML = TESTIMONIALS.map(t => `
    <div class="testi-card">
      <p class="testi-quote">"${escapeHTML(t.quote)}"</p>
      <p class="testi-name">${escapeHTML(t.name)}</p>
    </div>
  `).join("");
}
