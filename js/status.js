import { db } from "./firebase-config.js";
import { doc, getDoc, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { REASON_LABELS, BUSINESS } from "./data.js";
import { escapeHTML, isValidRef, isValidPhone, sanitizeLength } from "./utils.js";
import { sendEmailNotification } from "./email-service.js";

export function initStatusCheck() {
  const input = document.getElementById("statusRefInput");
  const btn = document.getElementById("statusCheckBtn");
  const resultBox = document.getElementById("statusResult");
  if (!input || !btn || !resultBox) return;

  async function check() {
    const rawRef = input.value.trim().toUpperCase();
    if (!rawRef) return;

    if (!isValidRef(rawRef)) {
      resultBox.className = "status-result show notfound";
      resultBox.innerHTML = `Invalid reference format. Reference codes look like <strong>CG-XXXXXX</strong>.`;
      return;
    }

    const ref = sanitizeLength(rawRef, 10);
    resultBox.className = "status-result show";
    resultBox.innerHTML = "Checking…";

    try {
      const snap = await getDoc(doc(db, "bookings", ref));
      if (!snap.exists()) throw new Error("not-found");
      const record = snap.data();
      const when = record.submittedAtLocal ? new Date(record.submittedAtLocal).toLocaleString() : "—";
      
      resultBox.className = "status-result show";
      resultBox.innerHTML = `
        <strong>${escapeHTML(ref)}</strong> — ${escapeHTML(REASON_LABELS[record.reason] || "Booking")} <br>
        <span class="mono" style="font-size:0.82rem;">Location: ${escapeHTML(record.location || "—")} · Preferred time: ${escapeHTML(record.preferredTime || "—")} · Contact: ${escapeHTML(record.name || "—")}</span><br>
        <span class="mono" style="font-size:0.82rem;">Submitted ${escapeHTML(when)}</span>
      `;
    } catch (e) {
      resultBox.className = "status-result show notfound";
      resultBox.innerHTML = `No booking found for <strong>${escapeHTML(ref)}</strong>. Double-check the reference, or call us if you need help.`;
    }
  }

  btn.addEventListener("click", check);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
}

export function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const statusEl = document.getElementById("contactFormStatus");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = sanitizeLength(form.name.value, 100);
    const phone = sanitizeLength(form.phone.value, 20);
    const message = sanitizeLength(form.message.value, 1000);

    if (!name || !phone || !message || !isValidPhone(phone)) {
      if (statusEl) {
        statusEl.textContent = "Please provide your name, valid phone number, and a message.";
        statusEl.style.color = "var(--red)";
      }
      return;
    }

    const submitBtn = form.querySelector("button[type=submit]");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
    }

    try {
      await addDoc(collection(db, "contacts"), {
        name,
        phone,
        message,
        submittedAt: serverTimestamp(),
        submittedAtLocal: new Date().toISOString(),
      });

      // Dispatch EmailJS notification directly
      sendEmailNotification({
        from_name: name,
        from_phone: phone,
        message: message,
        issue: "Contact Form Message",
        subject: `New contact message from ${name}`,
      });

      // Notification mail doc in Firestore
      await addDoc(collection(db, "mail"), {
        to: [BUSINESS.ownerNotifyEmail],
        message: {
          subject: `New contact message from ${name}`,
          html: `<p><strong>Name:</strong> ${escapeHTML(name)}</p><p><strong>Phone:</strong> ${escapeHTML(phone)}</p><p><strong>Message:</strong> ${escapeHTML(message)}</p>`,
        },
      });

      if (statusEl) {
        statusEl.textContent = "Message sent — we'll get back to you shortly.";
        statusEl.style.color = "var(--green)";
      }
      form.reset();
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = "Unable to send message right now. Please call or WhatsApp us directly.";
        statusEl.style.color = "var(--red)";
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send message";
      }
    }
  });
}
