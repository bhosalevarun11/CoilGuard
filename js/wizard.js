import { db } from "./firebase-config.js";
import { collection, doc, setDoc, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { MOTOR_TYPES, REASON_LABELS, BUSINESS } from "./data.js";
import { jumpTo } from "./nav.js";
import { escapeHTML, sanitizeLength, isValidPhone } from "./utils.js";
import { sendEmailNotification } from "./email-service.js";

const TOTAL_STEPS = 5;
let wizardStep = 1;
let booking = defaultBooking();

function defaultBooking() {
  return { reason: null, urgency: null, motorType: "", size: "", photoName: "", customerType: null, location: "", preferredTime: "", name: "", phone: "", amcTier: null };
}

export function startBooking(urgency, amcTier, reasonKey) {
  booking = defaultBooking();
  booking.urgency = urgency ? sanitizeLength(urgency, 20) : null;
  booking.reason = reasonKey ? sanitizeLength(reasonKey, 30) : null;
  booking.amcTier = amcTier ? sanitizeLength(amcTier, 30) : null;
  if (amcTier) booking.reason = "routine";
  wizardStep = 1;
  renderWizard();
  jumpTo("book");
}

function renderProgress() {
  const bar = document.getElementById("wizardProgress");
  if (!bar) return;
  bar.innerHTML = Array.from({ length: TOTAL_STEPS }).map((_, i) =>
    `<div class="seg ${i < wizardStep ? "active" : ""}"></div>`
  ).join("");
}

function renderWizard() {
  renderProgress();
  const body = document.getElementById("wizardBody");
  if (!body) return;

  if (wizardStep === 1) {
    body.innerHTML = `
      <div class="wizard-step-label">Step 1 of 5</div>
      <h3 style="margin-bottom:16px;">What's wrong?</h3>
      <div class="field">
        <label for="reasonSelect">Issue</label>
        <select id="reasonSelect">
          <option value="">Select an issue…</option>
          ${Object.entries(REASON_LABELS).map(([k, v]) => `<option value="${escapeHTML(k)}" ${booking.reason === k ? "selected" : ""}>${escapeHTML(v)}</option>`).join("")}
        </select>
      </div>
      <div class="error-msg" id="err1">Please choose what's wrong so we can route this correctly.</div>
      <div class="wizard-nav"><span></span><button class="btn btn-ink" id="next1">Continue</button></div>
    `;
    document.getElementById("next1").addEventListener("click", () => {
      const val = sanitizeLength(document.getElementById("reasonSelect").value, 30);
      if (!val) { document.getElementById("err1").classList.add("show"); return; }
      booking.reason = val;
      wizardStep = 2;
      renderWizard();
    });

  } else if (wizardStep === 2) {
    body.innerHTML = `
      <div class="wizard-step-label">Step 2 of 5</div>
      <h3 style="margin-bottom:16px;">Motor type &amp; size</h3>
      <div class="field">
        <label for="motorTypeSelect">Motor type</label>
        <select id="motorTypeSelect">
          <option value="">Not sure — technician will identify it</option>
          ${MOTOR_TYPES.map(m => `<option value="${escapeHTML(m.name)}" ${booking.motorType === m.name ? "selected" : ""}>${escapeHTML(m.name)}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label for="sizeInput">Approximate HP / size (optional)</label>
        <input type="text" id="sizeInput" placeholder="e.g. 2 HP, or 'not sure'" value="${escapeHTML(booking.size)}" maxlength="50">
      </div>
      <div class="field">
        <label>Photo of the motor or nameplate (optional)</label>
        <div class="file-drop">
          Attaching a photo helps the technician prep the right parts.
          <br><input type="file" id="photoInput" accept="image/*">
        </div>
      </div>
      <div class="wizard-nav">
        <button class="btn btn-outline btn-sm" id="back2">Back</button>
        <button class="btn btn-ink" id="next2">Continue</button>
      </div>
    `;
    document.getElementById("back2").addEventListener("click", () => { wizardStep = 1; renderWizard(); });
    document.getElementById("next2").addEventListener("click", () => {
      booking.motorType = sanitizeLength(document.getElementById("motorTypeSelect").value, 50);
      booking.size = sanitizeLength(document.getElementById("sizeInput").value, 50);
      const photoInput = document.getElementById("photoInput");
      booking.photoName = (photoInput.files && photoInput.files[0]) ? sanitizeLength(photoInput.files[0].name, 100) : "";
      wizardStep = 3;
      renderWizard();
    });

  } else if (wizardStep === 3) {
    body.innerHTML = `
      <div class="wizard-step-label">Step 3 of 5</div>
      <h3 style="margin-bottom:16px;">Home or business?</h3>
      <div class="option-grid">
        <button class="option-pick ${booking.customerType === "home" ? "selected" : ""}" id="pickHome">
          <svg class="icon" viewBox="0 0 24 24"><path d="M3 11 12 3l9 8M5 10v10h14V10"/></svg> Home
        </button>
        <button class="option-pick ${booking.customerType === "business" ? "selected" : ""}" id="pickBusiness">
          <svg class="icon" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18"/><path d="M9 8h1M9 12h1M9 16h1M14 8h1M14 12h1M14 16h1"/></svg> Business
        </button>
      </div>
      <div class="error-msg" id="err3">Pick one so we can route you to the right intake.</div>
      <div class="wizard-nav">
        <button class="btn btn-outline btn-sm" id="back3">Back</button>
        <button class="btn btn-ink" id="next3">Continue</button>
      </div>
    `;
    document.getElementById("pickHome").addEventListener("click", () => { booking.customerType = "home"; renderWizard(); });
    document.getElementById("pickBusiness").addEventListener("click", () => { booking.customerType = "business"; renderWizard(); });
    document.getElementById("back3").addEventListener("click", () => { wizardStep = 2; renderWizard(); });
    document.getElementById("next3").addEventListener("click", () => {
      if (!booking.customerType) { document.getElementById("err3").classList.add("show"); return; }
      wizardStep = 4;
      renderWizard();
    });

  } else if (wizardStep === 4) {
    body.innerHTML = `
      <div class="wizard-step-label">Step 4 of 5</div>
      <h3 style="margin-bottom:16px;">Location &amp; preferred time</h3>
      <div class="field"><label for="locationInput">Location / area</label>
        <input type="text" id="locationInput" placeholder="e.g. Powai, Mumbai" value="${escapeHTML(booking.location)}" maxlength="150" autocomplete="street-address"></div>
      <div class="field"><label for="timeSelect">Preferred time</label>
        <select id="timeSelect">
          <option value="">Select…</option>
          <option ${booking.preferredTime === "asap" ? "selected" : ""} value="asap">As soon as possible</option>
          <option ${booking.preferredTime === "today" ? "selected" : ""} value="today">Later today</option>
          <option ${booking.preferredTime === "tomorrow" ? "selected" : ""} value="tomorrow">Tomorrow</option>
          <option ${booking.preferredTime === "week" ? "selected" : ""} value="week">Within the week</option>
        </select></div>
      <div class="field"><label for="nameInput">Your name</label>
        <input type="text" id="nameInput" placeholder="Full name" value="${escapeHTML(booking.name)}" maxlength="100" autocomplete="name"></div>
      <div class="field"><label for="phoneInput">Phone number</label>
        <input type="tel" id="phoneInput" placeholder="10-digit mobile number" value="${escapeHTML(booking.phone)}" maxlength="20" autocomplete="tel"></div>
      <div class="error-msg" id="err4">Location, name and a valid phone number are needed to send a technician.</div>
      <div class="wizard-nav">
        <button class="btn btn-outline btn-sm" id="back4">Back</button>
        <button class="btn btn-ink" id="next4">Review &amp; confirm</button>
      </div>
    `;
    document.getElementById("back4").addEventListener("click", () => { wizardStep = 3; renderWizard(); });
    document.getElementById("next4").addEventListener("click", () => {
      const location = sanitizeLength(document.getElementById("locationInput").value, 150);
      const time = sanitizeLength(document.getElementById("timeSelect").value, 30);
      const name = sanitizeLength(document.getElementById("nameInput").value, 100);
      const phone = sanitizeLength(document.getElementById("phoneInput").value, 20);
      const phoneOk = isValidPhone(phone);
      if (!location || !time || !name || !phoneOk) { document.getElementById("err4").classList.add("show"); return; }
      booking.location = location; booking.preferredTime = time; booking.name = name; booking.phone = phone;
      wizardStep = 5;
      renderWizard();
    });

  } else if (wizardStep === 5) {
    const etaMap = { asap: "Within 4 hours", today: "By end of day", tomorrow: "Tomorrow, morning slot", week: "Within the week" };
    const eta = etaMap[booking.preferredTime] || (booking.urgency === "urgent" ? "Within 4–6 hours" : "Within 24 hours");
    body.innerHTML = `
      <div class="wizard-step-label">Step 5 of 5</div>
      <h3 style="margin-bottom:16px;">Review your booking</h3>
      <div class="field" style="background:var(--paper); border-radius:6px; padding:16px 18px;">
        <div class="mono" style="font-size:0.85rem; line-height:2;">
          <div><strong>Issue:</strong> ${escapeHTML(REASON_LABELS[booking.reason] || "Not specified")}</div>
          <div><strong>Motor:</strong> ${escapeHTML(booking.motorType || "Not sure")} ${booking.size ? "· " + escapeHTML(booking.size) : ""}</div>
          <div><strong>Customer type:</strong> ${booking.customerType === "business" ? "Business" : "Home"}</div>
          <div><strong>Location:</strong> ${escapeHTML(booking.location)}</div>
          <div><strong>Preferred time:</strong> ${escapeHTML(booking.preferredTime)}</div>
          <div><strong>Contact:</strong> ${escapeHTML(booking.name)}, ${escapeHTML(booking.phone)}</div>
          ${booking.amcTier ? `<div><strong>AMC interest:</strong> ${escapeHTML(booking.amcTier)}</div>` : ""}
        </div>
      </div>
      <p style="font-size:0.82rem;">Estimated technician response: <strong style="color:var(--ink)">${escapeHTML(eta)}</strong></p>
      <div class="wizard-nav">
        <button class="btn btn-outline btn-sm" id="back5">Back</button>
        <button class="btn btn-amber" id="submitBtn">Confirm booking</button>
      </div>
    `;
    document.getElementById("back5").addEventListener("click", () => { wizardStep = 4; renderWizard(); });
    document.getElementById("submitBtn").addEventListener("click", submitBooking);
  }
}

function genRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "CG-";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

async function submitBooking() {
  const submitBtn = document.getElementById("submitBtn");
  if (!submitBtn) return;
  submitBtn.disabled = true;
  submitBtn.textContent = "Saving…";
  const ref = genRef();

  // Sanitize record fields before writing to Firestore
  const record = {
    ref,
    reason: sanitizeLength(booking.reason, 30),
    urgency: sanitizeLength(booking.urgency, 20),
    motorType: sanitizeLength(booking.motorType, 50),
    size: sanitizeLength(booking.size, 50),
    photoName: sanitizeLength(booking.photoName, 100),
    customerType: sanitizeLength(booking.customerType, 20),
    location: sanitizeLength(booking.location, 150),
    preferredTime: sanitizeLength(booking.preferredTime, 30),
    name: sanitizeLength(booking.name, 100),
    phone: sanitizeLength(booking.phone, 20),
    amcTier: sanitizeLength(booking.amcTier, 30),
    submittedAt: serverTimestamp(),
    submittedAtLocal: new Date().toISOString()
  };

  try {
    // 1. Save the booking doc ID = unguessable reference code
    await setDoc(doc(db, "bookings", ref), record);

    // 2. Dispatch EmailJS notification directly to owner
    sendEmailNotification({
      from_name: record.name,
      from_phone: record.phone,
      booking_ref: ref,
      issue: REASON_LABELS[record.reason] || record.reason || "Service request",
      motor_type: `${record.motorType || "Not sure"} ${record.size ? "(" + record.size + ")" : ""}`,
      customer_type: record.customerType === "business" ? "Business" : "Home",
      location: record.location,
      preferred_time: record.preferredTime,
      amc_tier: record.amcTier || "None",
      message: `New booking ${ref}: ${REASON_LABELS[record.reason] || "Service request"} for ${record.name} (${record.phone}) at ${record.location}.`
    });

    // 3. Drop notification document into "mail" collection
    await addDoc(collection(db, "mail"), {
      to: [BUSINESS.ownerNotifyEmail],
      message: {
        subject: `New booking ${ref} — ${REASON_LABELS[record.reason] || "Service request"}`,
        html: `
          <h2>New booking: ${escapeHTML(ref)}</h2>
          <p><strong>Issue:</strong> ${escapeHTML(REASON_LABELS[record.reason] || "—")}</p>
          <p><strong>Motor:</strong> ${escapeHTML(record.motorType || "Not sure")} ${record.size ? "(" + escapeHTML(record.size) + ")" : ""}</p>
          <p><strong>Customer type:</strong> ${escapeHTML(record.customerType)}</p>
          <p><strong>Location:</strong> ${escapeHTML(record.location)}</p>
          <p><strong>Preferred time:</strong> ${escapeHTML(record.preferredTime)}</p>
          <p><strong>Contact:</strong> ${escapeHTML(record.name)} — ${escapeHTML(record.phone)}</p>
          ${record.amcTier ? `<p><strong>AMC interest:</strong> ${escapeHTML(record.amcTier)}</p>` : ""}
        `,
      },
    });

    renderConfirmation(ref, record);
  } catch (e) {
    submitBtn.disabled = false;
    submitBtn.textContent = "Confirm booking";
    const existingErr = document.getElementById("submitError");
    if (existingErr) existingErr.remove();
    // Safe generic error message to prevent exposing internal exceptions (OWASP A02:2025)
    document.getElementById("wizardBody").insertAdjacentHTML("beforeend",
      `<div class="error-msg show" id="submitError" style="margin-top:14px;">Unable to save your booking right now. Please check your internet connection or call/WhatsApp us directly.</div>`);
  }
}

function renderConfirmation(ref, record) {
  const etaMap = { asap: "Within 4 hours", today: "By end of day", tomorrow: "Tomorrow, morning slot", week: "Within the week" };
  const eta = etaMap[record.preferredTime] || (record.urgency === "urgent" ? "Within 4–6 hours" : "Within 24 hours");
  const waText = encodeURIComponent(`Hi ${BUSINESS.name}, my booking reference is ${ref}. Issue: ${REASON_LABELS[record.reason] || "—"}. Location: ${record.location}.`);
  const body = document.getElementById("wizardBody");
  if (!body) return;

  const progress = document.getElementById("wizardProgress");
  if (progress) progress.innerHTML = Array.from({ length: TOTAL_STEPS }).map(() => `<div class="seg active"></div>`).join("");

  body.innerHTML = `
    <div class="confirm-box">
      <svg class="icon" style="width:40px;height:40px;color:var(--green); margin:0 auto 10px;" viewBox="0 0 24 24" stroke-width="1.6"><path d="m5 13 4 4L19 7"/></svg>
      <h3 style="margin-bottom:4px;">Booking confirmed</h3>
      <p>Save this reference — you can check its status anytime below.</p>
      <div class="confirm-ref">${escapeHTML(ref)}</div>
      <div class="confirm-eta">Estimated response: ${escapeHTML(eta)}</div>
      <p style="font-size:0.88rem;">A technician will call <strong>${escapeHTML(record.name)}</strong> at <strong>${escapeHTML(record.phone)}</strong> to confirm the visit to ${escapeHTML(record.location || "your location")}.</p>
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:14px;">
        <a class="btn btn-ink btn-sm" href="${BUSINESS.phoneHref}">Call us now</a>
        <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="https://wa.me/${BUSINESS.whatsappNumber}?text=${waText}">Message on WhatsApp</a>
      </div>
      ${record.customerType === "business" ? `<p style="margin-top:20px; font-size:0.88rem;">Managing several sites? <a href="#amc" style="color:var(--copper); font-weight:600;" data-jump="amc">Turn this into an AMC plan →</a></p>` : ""}
      <button class="btn btn-outline btn-sm" style="margin-top:18px;" id="bookAnother">Book another service</button>
    </div>
  `;
  document.getElementById("bookAnother").addEventListener("click", () => startBooking(null));
  body.querySelectorAll("[data-jump]").forEach(el => el.addEventListener("click", (e) => { e.preventDefault(); jumpTo(el.dataset.jump); }));
}

export function initWizard() {
  renderWizard();
}
